export type InlineRun = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  url?: string;
};

export type DocumentBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'rule' };

const SECTION_LABELS = new Set([
  'PROFILE', 'SUMMARY', 'CAPABILITIES', 'CORE SKILLS', 'PROFESSIONAL EXPERIENCE',
  'EXPERIENCE', 'EDUCATION', 'EDUCATION & SELECTED CREDENTIALS', 'RECOGNITION',
]);
const ROLE_HEADINGS = new Set([
  'Western Governors University', 'Community College of the Air Force',
  'Soul Train’s Eatery | Catering operations', 'Drake Fitness | Studio operations',
  'ContractorPro | Jobsite estimating and invoicing',
]);
const ROLE_SUBTITLES = new Set([
  'Senior Systems Analyst, C-17 engines',
  'C-17 maintenance planner and documentation specialist',
]);

/** Restore structure in early imports that were saved from PDF text instead of Markdown. */
export function normalizeCareerSource(markdown: string): string {
  const source = markdown.replace(/\r/g, '').replace(/<br\s*\/?>/gi, '\n');
  if (/^#{1,3}\s+/m.test(source)) return source;
  const output: string[] = [];
  let sawName = false;
  let previousWasRole = false;
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    if (!line) { output.push(''); previousWasRole = false; continue; }
    if (/^\d+$/.test(line) || /^Margery Funes\s*\|\s*margeryfunes\.com$/i.test(line)) continue;
    if (/^UX Research, Product Design & Engineering\s*\|/i.test(line)) continue;
    if (/^UX Research, Product Design & Engineering$/i.test(line) || /^Charleston,/i.test(line) || /^margeryfunes\.com\s*\|/i.test(line)) {
      output.push(line, '');
      previousWasRole = false;
      continue;
    }
    if (line === 'Margery Funes') {
      if (sawName) continue;
      sawName = true;
      output.push('# Margery Funes', '');
      previousWasRole = false;
      continue;
    }
    if (SECTION_LABELS.has(line)) {
      output.push(`## ${line}`, '');
      previousWasRole = false;
      continue;
    }
    const datedRole = /\|\s*(?:\d{4}|Annual\b)/.test(line);
    if (datedRole || ROLE_HEADINGS.has(line)) {
      output.push(`### ${line}`, '');
      previousWasRole = true;
      continue;
    }
    if (ROLE_SUBTITLES.has(line) || (previousWasRole && line.includes('|'))) {
      output.push(`**${line}**`, '');
      previousWasRole = false;
      continue;
    }
    output.push(line);
    previousWasRole = false;
  }
  return output.join('\n');
}

/** Parse the small Markdown subset used by career materials. Raw HTML is never rendered. */
export function parseCareerMarkdown(markdown: string): DocumentBlock[] {
  const lines = normalizeCareerSource(markdown).split('\n');
  const blocks: DocumentBlock[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    const text = paragraph.join(' ').trim();
    if (text) blocks.push({ type: 'paragraph', text });
    paragraph = [];
  };
  const flushList = () => {
    if (list?.items.length) blocks.push({ type: 'list', ordered: list.ordered, items: list.items });
    list = null;
  };
  const flushAll = () => { flushParagraph(); flushList(); };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flushAll(); continue; }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushAll();
      blocks.push({ type: 'heading', level: heading[1].length as 1 | 2 | 3, text: heading[2].trim() });
      continue;
    }
    if (/^([-*_]\s*){3,}$/.test(line)) { flushAll(); blocks.push({ type: 'rule' }); continue; }
    const bullet = /^[-*•]\s+(.+)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    if (bullet || numbered) {
      flushParagraph();
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) { flushList(); list = { ordered, items: [] }; }
      list.items.push((bullet?.[1] ?? numbered?.[1] ?? '').trim());
      continue;
    }
    if (line.startsWith('> ')) {
      flushAll();
      blocks.push({ type: 'quote', text: line.slice(2).trim() });
      continue;
    }
    if (list && !paragraph.length) {
      list.items[list.items.length - 1] += ` ${line}`;
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushAll();
  return blocks;
}

export function parseInlineMarkdown(text: string): InlineRun[] {
  const pattern = /(\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`)/g;
  const runs: InlineRun[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) runs.push({ text: text.slice(cursor, index) });
    const token = match[0];
    if (token.startsWith('[')) {
      const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (link) runs.push({ text: link[1], url: link[2] });
    } else if (token.startsWith('**') || token.startsWith('__')) {
      runs.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith('`')) {
      runs.push({ text: token.slice(1, -1), code: true });
    } else {
      runs.push({ text: token.slice(1, -1), italic: true });
    }
    cursor = index + token.length;
  }
  if (cursor < text.length) runs.push({ text: text.slice(cursor) });
  return runs.length ? runs : [{ text }];
}

export function plainMarkdownText(text: string): string {
  return parseInlineMarkdown(text).map(run => run.text).join('');
}

export function careerPdfFilename(kind: string, company: string): string {
  const clean = (value: string) => value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${clean('Margery Funes')}_${clean(kind === 'resume' ? 'Resume' : 'Pitch')}_${clean(company) || 'Application'}.pdf`;
}
