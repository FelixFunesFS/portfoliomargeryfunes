import { describe, expect, test } from 'bun:test';
import { careerRecognition } from './previewData';
import { resumeData } from './resumeData';

const documents = careerRecognition.boeing.documents;
const lines = documents.map((document) => [document.award, document.authority].filter(Boolean).join(' · '));

describe('recognition attribution stays un-repeated', () => {
  test('the company name is stated once, as the section source', () => {
    expect(careerRecognition.boeing.source).toBe('The Boeing Company');
    expect(lines.filter((line) => line.includes('The Boeing Company'))).toEqual([]);
  });

  test('award lines name the program, not the company again', () => {
    expect(lines.filter((line) => line.startsWith('Boeing Cash Award'))).toHaveLength(3);
    expect(lines).toContain('Boeing Cash Award · C-17 Chief Engineer');
    expect(lines).toContain('Pride@Boeing Award');
    expect(lines.filter((line) => line.includes('Recognition Program'))).toEqual([]);
  });

  test('only the C-17 Chief Engineer signature detail is kept as an authority', () => {
    expect(documents.filter((document) => document.authority).map((document) => document.authority)).toEqual(['C-17 Chief Engineer']);
  });

  test('the resume recognition line drops the award tally', () => {
    const text = resumeData('en').recognition.find((item) => item.organization === 'The Boeing Company')?.text ?? '';
    expect(text).not.toContain('3 Cash Awards');
    expect(text).toContain('Pride@Boeing');
  });
});
