"""Render one 1200x630 share card per public page into public/og/ from pageMeta (real app screens only).
Run with the dev server up:  python3 scripts/generate-og-images.py"""
import asyncio, html, json, subprocess
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
BASE = 'http://localhost:8080'
FONTS = {k: json.loads((ROOT / f'src/assets/sillage/{k}.woff2.asset.json').read_text())['url'] for k in ('mozilla-headline', 'instrument-sans')}
metas = json.loads(subprocess.check_output(['bun', str(ROOT / 'scripts/og-meta.ts')], cwd=ROOT))

def card(m):
    e = html.escape
    parts = [p for p in m['title'].split(' | ') if p != 'Margery Funes']
    head = parts[0] if parts else 'Margery Funes'
    mkq = m['theme'] == 'mkq'
    bg, ink, accent, line = ('#06142e', '#eef3ff', '#c8ff2e', '#1d3160') if mkq else ('#0d0f12', '#f2efe9', '#e8c39e', '#2a2d33')
    shot = m.get('screen')
    shot_url = shot if shot and shot.startswith(('https://', 'http://')) else f'{BASE}{shot}'
    visual = f'''<div class="frame"><img src="{shot_url}"></div>''' if shot else f'''<div class="mono">{'MKQ' if mkq else 'MF'}</div>'''
    return f'''<html><head><style>
@font-face{{font-family:H;src:url({BASE}{FONTS['mozilla-headline']})}}@font-face{{font-family:B;src:url({BASE}{FONTS['instrument-sans']})}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:{bg};color:{ink};font-family:B;overflow:hidden;position:relative}}
.grid{{position:absolute;inset:0;background-image:linear-gradient({line} 1px,transparent 1px),linear-gradient(90deg,{line} 1px,transparent 1px);background-size:60px 60px;opacity:.45;mask:linear-gradient(90deg,#000,transparent 70%)}}
.text{{position:absolute;left:64px;top:60px;bottom:56px;width:{'540px' if shot else '600px'};display:flex;flex-direction:column}}
.k{{font-size:17px;letter-spacing:.16em;text-transform:uppercase;color:{accent};display:flex;gap:12px;align-items:center}}.k:before{{content:"";width:28px;height:2px;background:{accent}}}
h1{{font-family:H;font-weight:400;font-size:{58 if len(head)<40 else 46}px;line-height:1.02;margin-top:28px;letter-spacing:-.01em}}
p{{font-size:21px;line-height:1.4;opacity:.72;margin-top:22px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}}
.f{{margin-top:auto;font-size:16px;letter-spacing:.12em;text-transform:uppercase;opacity:.8;border-top:1px solid {line};padding-top:18px}}
.frame{{position:absolute;right:-70px;top:70px;width:590px;height:620px;border-radius:18px;overflow:hidden;border:1px solid {line};box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 10px rgba(255,255,255,.03);transform:rotate(-4deg)}}
.frame img{{width:100%;height:100%;object-fit:cover;object-position:top left}}
.mono{{position:absolute;right:56px;bottom:40px;font-family:H;font-size:240px;line-height:1;color:transparent;-webkit-text-stroke:2px {accent};opacity:.85}}
</style></head><body><div class="grid"></div>{visual}<div class="text"><div class="k">{e(m['kicker'])}</div><h1>{e(head)}</h1><p>{e(m['description'])}</p>
<div class="f">{'MKQ Consulting LLC' if mkq else 'Margery Funes'} · margeryfunes.com</div></div></body></html>'''

async def main():
    out = ROOT / 'public/og'; out.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for m in metas:
            await pg.set_content(card(m), wait_until='networkidle'); await pg.evaluate('document.fonts.ready')
            slug = 'home' if m['path'] == '/' else m['path'][1:].replace('/', '-')
            await pg.screenshot(path=str(out / f'{slug}.jpg'), type='jpeg', quality=84)
        await b.close()
    print(len(metas), 'cards')
asyncio.run(main())
