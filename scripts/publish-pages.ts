import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer, type Plugin } from 'vite';

const root = path.resolve(__dirname, '..');
/** Key-order-independent comparison; the PDF generator writes the snapshot with sorted keys. */
const canonical = (value: unknown): string => Array.isArray(value) ? `[${value.map(canonical).join(',')}]` : value && typeof value === 'object' ? `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`).join(',')}}` : JSON.stringify(value);
const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Publish step: stop when the résumé PDFs no longer match the résumé data, then write one HTML
 * file per public page with that page's own language, title, description, and share tags.
 */
export function publishPages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'publish-pages',
    apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    async closeBundle() {
      const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false }, resolve: { alias: { '@': path.join(root, 'src') } } });
      try {
        const { resumeData } = await server.ssrLoadModule('/src/components/sillage/resumeData.ts');
        const snapshot = JSON.parse(await readFile(path.join(root, 'public/downloads/resume-source.json'), 'utf8'));
        const current = JSON.parse(JSON.stringify({ en: resumeData('en'), es: resumeData('es') }));
        if (canonical(snapshot) !== canonical(current)) throw new Error('Résumé PDFs are out of date with the résumé page. Run: python3 scripts/generate-resume-pdfs.py');
        const { allPageMeta } = await server.ssrLoadModule('/src/components/sillage/pageMeta.ts');
        const shell = await readFile(path.join(outDir, 'index.html'), 'utf8');
        for (const meta of allPageMeta()) {
          const html = shell
            .replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`)
            .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
            .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(meta.description)}"`)
            .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${esc(meta.title)}"`)
            .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${meta.url}"`)
            .replace(/(<meta property="og:locale" content=")[^"]*"/, `$1${meta.lang === 'es' ? 'es_US' : 'en_US'}"`)
            .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${meta.url}"`)
            .replace(/(<meta (?:name|property)="(?:og:image|twitter:image)" content=")[^"]*"/g, `$1${meta.image}"`)
            .replace(/(<meta property="og:image:alt" content=")[^"]*"/, `$1${esc(meta.imageAlt)}"`);
          const file = meta.path === '/' ? path.join(outDir, 'index.html') : path.join(outDir, meta.path, 'index.html');
          await mkdir(path.dirname(file), { recursive: true });
          await writeFile(file, html);
        }
        for (const privatePath of ['/consulting/portal', '/consulting/auth']) {
          const html = shell.replace('</head>', '<meta name="robots" content="noindex, nofollow, noarchive" /></head>')
            .replace(/<title>[^<]*<\/title>/, '<title>MKQ Consulting LLC | Private owner portal</title>')
            .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, '$1Private MKQ workspace for clients, project scopes, and billing."')
            .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g, '$1MKQ Consulting LLC | Private owner portal"');
          const file = path.join(outDir, privatePath, 'index.html');
          await mkdir(path.dirname(file), { recursive: true });
          await writeFile(file, html);
        }
      } finally { await server.close(); }
    },
  };
}
