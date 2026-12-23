import type { CodeSample } from "@/content/types";
import { highlight } from "@/lib/highlight";
import { CodeTabs } from "./code-tabs";

/** Colore o código no build. O navegador recebe só o resultado. */
export async function CodeExample({ samples }: { samples: CodeSample[] }) {
  const rendered = await Promise.all(
    samples.map(async (sample) => ({ file: sample.file, language: sample.language, html: await highlight(sample) })),
  );
  return <CodeTabs samples={rendered} />;
}
