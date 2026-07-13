import { Fragment, type ReactNode } from "react";

/** Renders **bold**, `inline code`, "- " bullet lists, and ```fenced code blocks``` as
 * React elements. Deliberately not a full markdown parser (no npm dependency) — covers
 * the patterns an LLM chat response realistically uses. Never uses dangerouslySetInnerHTML,
 * so there's no HTML/script injection risk regardless of what the model outputs. */
export function renderMarkdownLite(text: string): ReactNode {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc pl-4 space-y-0.5 my-1">
          {listBuffer.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listBuffer = [];
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      flushList();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <pre key={`code-${blocks.length}`} className="my-1.5 p-2.5 rounded-lg text-[11px] overflow-x-auto" style={{ background: "#0F0D10" }}>
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    if (/^[-*]\s+/.test(line.trim())) {
      listBuffer.push(line.trim().replace(/^[-*]\s+/, ""));
      i++;
      continue;
    }

    flushList();
    if (line.trim() === "") {
      blocks.push(<div key={`sp-${blocks.length}`} className="h-1.5" />);
    } else {
      blocks.push(
        <p key={`p-${blocks.length}`} className="leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
    i++;
  }
  flushList();

  return <>{blocks}</>;
}

function renderInline(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code key={i} className="px-1 py-0.5 rounded text-[0.9em]" style={{ background: "#0F0D10" }}>
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
