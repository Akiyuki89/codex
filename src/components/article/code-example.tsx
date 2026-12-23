import type { CodeSample } from "@/content/types";
import { highlight } from "@/lib/highlight";
import { CodeTabs } from "./code-tabs";

/** Colore o código no build. O navegador recebe só o resultado. */
export async function CodeExample({ samples }: { samples: CodeSample[] }) {
  const lines = await Promise.all(samples.map(highlight));
  const rendered = lines.map((sampleLines, index) => (
    <code key={index}>
      {sampleLines.map((tokens, line) => (
        <span key={line}>
          {line > 0 && "\n"}
          {tokens.map(({ content, color }, token) => <span key={token} style={{ color }}>{content}</span>)}
        </span>
      ))}
    </code>
  ));
  return <CodeTabs samples={samples} rendered={rendered} />;
}
