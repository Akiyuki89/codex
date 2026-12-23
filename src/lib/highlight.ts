import { createCssVariablesTheme, createHighlighter, type BundledLanguage } from "shiki";
import type { CodeLanguage, CodeSample } from "@/content/types";

/** Nome de cada linguagem no Shiki. As ausentes aparecem sem cores. */
const grammars: Partial<Record<CodeLanguage, BundledLanguage>> = {
  TypeScript: "typescript",
  TSX: "tsx",
  JavaScript: "javascript",
  Python: "python",
  "C++": "cpp",
  Lua: "lua",
  SQL: "sql",
  JSON: "json",
  YAML: "yaml",
  Bash: "bash",
  HTTP: "http",
  Dockerfile: "dockerfile",
  HCL: "hcl",
  Properties: "properties",
  HTML: "html",
  CSS: "css",
  SCSS: "scss",
  Protobuf: "proto",
};

/** As cores ficam em `globals.css`, nas variáveis `--codigo-*`. */
const theme = createCssVariablesTheme({ name: "codex", variablePrefix: "--codigo-" });
const highlighter = createHighlighter({ themes: [theme], langs: Object.values(grammars) });

export async function highlight({ code, language }: CodeSample) {
  const lang = grammars[language] ?? "text";
  return (await highlighter).codeToTokensBase(code, { lang, theme });
}
