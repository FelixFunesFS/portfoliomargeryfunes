import { jsPDF } from 'jspdf';
import { careerPdfFilename, parseCareerMarkdown, parseInlineMarkdown, type InlineRun } from './careerDocument';

type FontStyle = 'normal' | 'bold' | 'italic' | 'bolditalic';
type TextToken = InlineRun & { width: number };
type TextLine = { tokens: TextToken[] };

const NAVY: [number, number, number] = [17, 35, 58];
const BODY: [number, number, number] = [42, 47, 54];
const MUTED: [number, number, number] = [100, 108, 118];
const RULE: [number, number, number] = [196, 201, 207];
const LIME: [number, number, number] = [190, 239, 74];

function styleFor(run: InlineRun): FontStyle {
  if (run.bold && run.italic) return 'bolditalic';
  if (run.bold) return 'bold';
  if (run.italic) return 'italic';
  return 'normal';
}

export function createCareerPdf(markdown: string, kind: string, company: string): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'letter', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 54;
  const contentWidth = pageWidth - margin * 2;
  const bottom = pageHeight - 56;
  let y = 58;

  doc.setProperties({
    title: `Margery Funes — ${kind === 'resume' ? 'Résumé' : 'Pitch'} — ${company}`,
    subject: `Application material for ${company}`,
    author: 'Margery Funes',
    creator: 'MKQ Career Desk',
  });

  const setFont = (run: InlineRun, size: number) => {
    doc.setFont(run.code ? 'courier' : 'helvetica', run.code ? 'normal' : styleFor(run));
    doc.setFontSize(size);
  };
  const widthOf = (text: string, run: InlineRun, size: number) => {
    setFont(run, size);
    return doc.getTextWidth(text);
  };

  const drawPageHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(`MARGERY FUNES  /  ${kind === 'resume' ? 'RESUME' : 'PITCH'}  /  ${company.toUpperCase()}`, margin, 31, { maxWidth: contentWidth });
    doc.setDrawColor(...RULE);
    doc.setLineWidth(0.6);
    doc.line(margin, 41, pageWidth - margin, 41);
    y = 62;
  };
  const addPage = () => { doc.addPage(); drawPageHeader(); };
  const ensureSpace = (height: number) => { if (y + height > bottom) addPage(); };

  const layoutLines = (text: string, width: number, size: number, bold = false): TextLine[] => {
    const lines: TextLine[] = [];
    let tokens: TextToken[] = [];
    let used = 0;
    const trimEnd = () => {
      while (tokens.length && /^\s+$/.test(tokens[tokens.length - 1].text)) {
        used -= tokens[tokens.length - 1].width;
        tokens.pop();
      }
    };
    const flush = () => {
      trimEnd();
      if (tokens.length) lines.push({ tokens });
      tokens = [];
      used = 0;
    };

    for (const sourceRun of parseInlineMarkdown(text)) {
      const run = bold ? { ...sourceRun, bold: true } : sourceRun;
      for (const part of run.text.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          if (tokens.length && !/^\s+$/.test(tokens[tokens.length - 1]?.text ?? '')) {
            const token = { ...run, text: ' ', width: widthOf(' ', run, size) };
            tokens.push(token);
            used += token.width;
          }
          continue;
        }
        let remaining = part;
        while (remaining) {
          let tokenWidth = widthOf(remaining, run, size);
          if (used + tokenWidth > width && tokens.length) { flush(); continue; }
          if (tokenWidth > width) {
            let cutoff = remaining.length;
            while (cutoff > 1 && widthOf(remaining.slice(0, cutoff), run, size) > width) cutoff -= 1;
            const chunk = remaining.slice(0, Math.max(1, cutoff));
            tokens.push({ ...run, text: chunk, width: widthOf(chunk, run, size) });
            flush();
            remaining = remaining.slice(chunk.length);
            continue;
          }
          tokenWidth = widthOf(remaining, run, size);
          tokens.push({ ...run, text: remaining, width: tokenWidth });
          used += tokenWidth;
          remaining = '';
        }
      }
    }
    flush();
    return lines;
  };

  const renderText = (text: string, options: {
    size?: number;
    color?: [number, number, number];
    left?: number;
    width?: number;
    lineHeight?: number;
    after?: number;
    prefix?: string;
    bold?: boolean;
    keepTogether?: boolean;
  } = {}) => {
    const size = options.size ?? 10;
    const left = options.left ?? margin;
    const width = options.width ?? contentWidth;
    const lineHeight = options.lineHeight ?? size * 1.42;
    const color = options.color ?? BODY;
    const lines = layoutLines(text, width, size, options.bold);
    if (options.keepTogether) ensureSpace(lines.length * lineHeight + (options.after ?? 5));
    lines.forEach((line, lineIndex) => {
      ensureSpace(lineHeight);
      let x = left;
      if (lineIndex === 0 && options.prefix) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(size);
        doc.setTextColor(...NAVY);
        doc.text(options.prefix, margin, y);
      }
      for (const token of line.tokens) {
        setFont(token, size);
        doc.setTextColor(...(token.url ? NAVY : color));
        if (token.url) doc.textWithLink(token.text, x, y, { url: token.url });
        else doc.text(token.text, x, y);
        if (token.url) {
          doc.setDrawColor(...NAVY);
          doc.setLineWidth(0.35);
          doc.line(x, y + 1.2, x + token.width, y + 1.2);
        }
        x += token.width;
      }
      y += lineHeight;
    });
    y += options.after ?? 5;
  };

  doc.setFillColor(...NAVY);
  doc.rect(margin, 28, contentWidth, 3, 'F');
  doc.setFillColor(...LIME);
  doc.rect(margin, 28, 72, 3, 'F');

  const blocks = parseCareerMarkdown(markdown);
  for (const block of blocks) {
    if (block.type === 'heading') {
      if (block.level === 1) {
        ensureSpace(54);
        renderText(block.text, { size: 23, lineHeight: 27, after: 10, color: NAVY, bold: true });
      } else if (block.level === 2) {
        ensureSpace(62);
        y += 8;
        renderText(block.text.toUpperCase(), { size: 10.5, lineHeight: 14, after: 3, color: NAVY, bold: true });
        doc.setDrawColor(...NAVY);
        doc.setLineWidth(0.8);
        doc.line(margin, y, pageWidth - margin, y);
        y += 12;
      } else {
        ensureSpace(42);
        y += 4;
        renderText(block.text, { size: 11.2, lineHeight: 15, after: 3, color: NAVY, bold: true });
      }
      continue;
    }
    if (block.type === 'paragraph') { renderText(block.text); continue; }
    if (block.type === 'quote') {
      ensureSpace(34);
      doc.setDrawColor(...LIME);
      doc.setLineWidth(3);
      doc.line(margin, y - 9, margin, y + 12);
      renderText(block.text, { left: margin + 14, width: contentWidth - 14, size: 10.2, color: MUTED });
      continue;
    }
    if (block.type === 'rule') {
      ensureSpace(20);
      doc.setDrawColor(...RULE);
      doc.line(margin, y, pageWidth - margin, y);
      y += 14;
      continue;
    }
    block.items.forEach((item, index) => {
      renderText(item, {
        left: margin + 18,
        width: contentWidth - 18,
        size: 9.8,
        lineHeight: 13.8,
        after: 2.5,
        prefix: block.ordered ? `${index + 1}.` : '•',
        keepTogether: true,
      });
    });
    y += 4;
  }

  const total = doc.getNumberOfPages();
  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...RULE);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 40, pageWidth - margin, pageHeight - 40);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(`Margery Funes  /  ${company}`, margin, pageHeight - 27, { maxWidth: contentWidth - 60 });
    doc.text(`${page} / ${total}`, pageWidth - margin, pageHeight - 27, { align: 'right' });
  }
  return doc;
}

export function downloadCareerPdf(markdown: string, kind: string, company: string) {
  const doc = createCareerPdf(markdown, kind, company);
  doc.save(careerPdfFilename(kind, company));
}
