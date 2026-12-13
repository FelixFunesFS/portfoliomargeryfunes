import { parseCareerMarkdown, parseInlineMarkdown, type InlineRun } from './careerDocument';

function Inline({ text }: { text: string }) {
  return <>{parseInlineMarkdown(text).map((run: InlineRun, index) => {
    let content: React.ReactNode = run.text;
    if (run.code) content = <code>{content}</code>;
    if (run.italic) content = <em>{content}</em>;
    if (run.bold) content = <strong>{content}</strong>;
    if (run.url) content = <a href={run.url} target="_blank" rel="noreferrer">{content}</a>;
    return <span key={`${index}-${run.text}`}>{content}</span>;
  })}</>;
}

export default function CareerMarkdown({ markdown }: { markdown: string }) {
  const blocks = parseCareerMarkdown(markdown);
  if (!blocks.length) return <p className="career-preview-empty">This draft is empty.</p>;
  return <div className="career-document-preview">
    {blocks.map((block, index) => {
      if (block.type === 'heading') {
        if (block.level === 1) return <h1 key={index}><Inline text={block.text} /></h1>;
        if (block.level === 2) return <h2 key={index}><Inline text={block.text} /></h2>;
        return <h3 key={index}><Inline text={block.text} /></h3>;
      }
      if (block.type === 'list') {
        const List = block.ordered ? 'ol' : 'ul';
        return <List key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}><Inline text={item} /></li>)}</List>;
      }
      if (block.type === 'quote') return <blockquote key={index}><Inline text={block.text} /></blockquote>;
      if (block.type === 'rule') return <hr key={index} />;
      return <p key={index}><Inline text={block.text} /></p>;
    })}
  </div>;
}
