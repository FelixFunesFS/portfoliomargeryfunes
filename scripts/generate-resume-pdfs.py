"""Rebuild both public resume PDFs: python3 scripts/generate-resume-pdfs.py.

Requires ReportLab and fontconfig. Content comes from the same dataset as the page.
"""
import json
import subprocess
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether

ROOT = Path(__file__).resolve().parent.parent
data = json.loads(subprocess.check_output(['bun', 'run', 'scripts/export-resume.ts'], cwd=ROOT, text=True))
for name, query in [('Resume', 'DejaVu Sans'), ('ResumeBold', 'DejaVu Sans:style=Bold')]:
    font = subprocess.check_output(['fc-match', '-f', '%{file}', query], text=True).strip()
    pdfmetrics.registerFont(TTFont(name, font))
pdfmetrics.registerFontFamily('Resume', normal='Resume', bold='ResumeBold')
# Paper document equivalents of the Sillage ink and secondary tokens.
ink = colors.HexColor('#242421')
secondary = colors.HexColor('#595953')
styles = {
    'name': ParagraphStyle('name', fontName='ResumeBold', fontSize=25, leading=30, textColor=ink, spaceAfter=7),
    'title': ParagraphStyle('title', fontName='Resume', fontSize=11, leading=15, textColor=ink, spaceAfter=9),
    'body': ParagraphStyle('body', fontName='Resume', fontSize=9, leading=13.5, textColor=ink, spaceAfter=7),
    'section': ParagraphStyle('section', fontName='ResumeBold', fontSize=10, leading=14, textColor=ink, spaceBefore=15, spaceAfter=10),
    'entry': ParagraphStyle('entry', fontName='ResumeBold', fontSize=11, leading=15, textColor=ink, spaceAfter=5),
    'meta': ParagraphStyle('meta', fontName='Resume', fontSize=8, leading=12, textColor=secondary, spaceAfter=6),
}

def para(text, style='body'):
    return Paragraph(escape(text), styles[style])

def footer(canvas, doc):
    canvas.setStrokeColor(secondary)
    canvas.setLineWidth(.4)
    canvas.line(42, 38, A4[0]-42, 38)
    canvas.setFont('Resume', 7)
    canvas.setFillColor(secondary)
    canvas.drawString(42, 25, 'Margery Funes | margeryfunes.com')
    canvas.drawRightString(A4[0]-42, 25, str(doc.page))

out = ROOT / 'public/downloads'
out.mkdir(parents=True, exist_ok=True)
# Publishing compares this snapshot to the live résumé data and stops if the PDFs are stale.
(out / 'resume-source.json').write_text(json.dumps(data, ensure_ascii=False, sort_keys=True, indent=1) + '\n')
for language, d in data.items():
    story = [para(d['name'], 'name'), para(d['title'], 'title'),
             para(f"{d['location']} | {d['email']} | margeryfunes.com", 'meta'),
             para(f"{d['linkedin']} | {d['github']}", 'meta'), para(d['summary']),
             para(d['labels']['experience'].upper(), 'section'),
             para(f"{d['consulting']['organization']} | {d['consulting']['dates']}", 'entry'),
             para(d['consulting']['role'], 'meta'), para(d['consulting']['scope']),
             para(d['labels']['clients'], 'section')]
    for project in d['consulting']['projects']:
        link = project['url']  # resolved by the site's own route helpers
        heading = Paragraph(f'<a href="{link}"><b>{escape(project["title"])}</b></a>', styles['entry'])
        story.append(KeepTogether([heading, para(project['context'], 'meta'), para(f"{project['result']}. {project['summary']}"), Spacer(1, 7)]))
    story.append(PageBreak())
    story.append(para(d['labels']['experience'].upper(), 'section'))
    for item in d['previous']:
        story.extend([para(f"{item['organization']} | {item['years']}", 'entry'), para(item['role'], 'meta'), para(item['perspective'])])
        for outcome in item['outcomes']:
            story.append(para(f'• {outcome}'))
        story.append(Spacer(1, 5))
    story.append(para(d['labels']['skills'].upper(), 'section'))
    for item in d['skills']:
        story.append(para(f"{item['title']}: {', '.join(item['methods'])}"))
    story.append(para(d['labels']['education'].upper(), 'section'))
    for item in d['education']:
        story.append(para(f"{item['institution']} — {item['program']} — {item['status']}"))
    story.append(para(' · '.join(f"{item['issuer']}: {item['name']}" for item in d['credentials'])))
    story.append(para(d['labels']['recognition'].upper(), 'section'))
    for item in d['recognition']:
        story.append(para(f"{item['organization']}: {item['text']}"))
    path = out / f'margery-funes-resume-{language}.pdf'
    SimpleDocTemplate(str(path), pagesize=A4, rightMargin=42, leftMargin=42, topMargin=34, bottomMargin=50,
                      title=f"Margery Funes | {d['labels']['resume']}", author='Margery Funes').build(story, onFirstPage=footer, onLaterPages=footer)
    print(f'Generated {path.relative_to(ROOT)}')