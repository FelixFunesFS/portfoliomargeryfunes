import { describe, expect, test } from 'bun:test';
import { careerPdfFilename, parseCareerMarkdown, parseInlineMarkdown } from './careerDocument';
import { createCareerPdf } from './careerPdf';

describe('career document parsing', () => {
  test('keeps headings, paragraphs, bullets, and numbered steps structured', () => {
    const blocks = parseCareerMarkdown('# Margery Funes\n\n## Experience\n\nLed **workflow design**.\n\n- Researched operations\n- Built the system\n\n1. Review\n2. Send');
    expect(blocks).toEqual([
      { type: 'heading', level: 1, text: 'Margery Funes' },
      { type: 'heading', level: 2, text: 'Experience' },
      { type: 'paragraph', text: 'Led **workflow design**.' },
      { type: 'list', ordered: false, items: ['Researched operations', 'Built the system'] },
      { type: 'list', ordered: true, items: ['Review', 'Send'] },
    ]);
  });

  test('preserves bold text and safe web links without rendering raw HTML', () => {
    expect(parseInlineMarkdown('**Lead designer** · [Portfolio](https://margeryfunes.com)')).toEqual([
      { text: 'Lead designer', bold: true },
      { text: ' · ' },
      { text: 'Portfolio', url: 'https://margeryfunes.com' },
    ]);
  });

  test('restores structure from résumés imported as flattened PDF text', () => {
    const blocks = parseCareerMarkdown('Margery Funes | margeryfunes.com\n1\nMargery Funes\nUX Research, Product Design & Engineering\nPROFILE\nI design workflows.\nCAPABILITIES\n • React, TypeScript, and human review\n checkpoints.\nPROFESSIONAL EXPERIENCE\nMKQ Consulting LLC | 2021–Present\nSystems consultant | Research, design, and engineering\nLead research and implementation.');
    expect(blocks).toContainEqual({ type: 'heading', level: 1, text: 'Margery Funes' });
    expect(blocks).toContainEqual({ type: 'heading', level: 2, text: 'PROFILE' });
    expect(blocks).toContainEqual({ type: 'heading', level: 3, text: 'MKQ Consulting LLC | 2021–Present' });
    expect(blocks).toContainEqual({ type: 'paragraph', text: '**Systems consultant | Research, design, and engineering**' });
    expect(blocks).toContainEqual({ type: 'list', ordered: false, items: ['React, TypeScript, and human review checkpoints.'] });
  });

  test('uses clean, document-specific PDF filenames', () => {
    expect(careerPdfFilename('resume', 'Lockheed Martin / F-35')).toBe('Margery_Funes_Resume_Lockheed_Martin_F_35.pdf');
  });
});

describe('career PDF output', () => {
  test('creates a real PDF with text, metadata, and page furniture', () => {
    const pdf = createCareerPdf('# Margery Funes\n\n## Summary\n\nUX engineer for **complex operations**.\n\n- Research\n- Design\n- Engineering', 'resume', 'Lockheed Martin');
    const bytes = new Uint8Array(pdf.output('arraybuffer'));
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-');
    expect(pdf.getNumberOfPages()).toBe(1);
    expect(bytes.length).toBeGreaterThan(1000);
  });

  test('paginates long materials instead of clipping them', () => {
    const markdown = `# Margery Funes\n\n## Experience\n\n${Array.from({ length: 140 }, (_, index) => `- Designed workflow ${index + 1} with clear handoffs and review checkpoints.`).join('\n')}`;
    const pdf = createCareerPdf(markdown, 'resume', 'American Airlines');
    expect(pdf.getNumberOfPages()).toBeGreaterThan(2);
  });
});
