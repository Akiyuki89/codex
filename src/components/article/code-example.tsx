import type { CodeSample } from "@/content/types";
import { highlight } from "@/lib/highlight";
import { compileTailwind } from "@/lib/tailwind";
import { CodeTabs } from "./code-tabs";
import { LivePreview } from "./live-preview";

type Preview = Parameters<typeof LivePreview>[0] & { tailwind?: boolean };

/** Colore o código no build. O navegador recebe só o resultado. */
export async function CodeExample({ samples, preview }: { samples: CodeSample[]; preview?: Preview }) {
  const rendered = await Promise.all(
    samples.map(async (sample) => ({ file: sample.file, language: sample.language, html: await highlight(sample) })),
  );
  if (!preview) return <CodeTabs samples={rendered} />;
  const { tailwind, ...frame } = preview;
  return (
    <CodeTabs samples={rendered}>
      <LivePreview {...frame} css={tailwind ? await compileTailwind(frame.html, frame.css) : frame.css} />
    </CodeTabs>
  );
}
