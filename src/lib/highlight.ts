import { createCssVariablesTheme, createHighlighter, type BundledLanguage } from "shiki";
import type { CodeLanguage, CodeSample } from "@/content/types";
import { promqlGrammar } from "./promql-grammar";

/** Nome de cada linguagem no Shiki. As ausentes aparecem sem cores. */
const grammars: Partial<Record<CodeLanguage, BundledLanguage | "promql">> = {
  TypeScript: "typescript",
  TSX: "tsx",
  JavaScript: "javascript",
  Python: "python",
  "C++": "cpp",
  Java: "java",
  Lua: "lua",
  SQL: "sql",
  JSON: "json",
  YAML: "yaml",
  Bash: "bash",
  HTTP: "http",
  Dockerfile: "dockerfile",
  Nginx: "nginx",
  INI: "ini",
  C: "c",
  HCL: "hcl",
  Go: "go",
  Rust: "rust",
  "C#": "csharp",
  Kotlin: "kotlin",
  PHP: "php",
  Blade: "blade",
  Twig: "twig",
  Swift: "swift",
  Dart: "dart",
  Vue: "vue",
  TOML: "toml",
  CSV: "csv",
  Jinja: "jinja",
  Diff: "diff",
  Properties: "properties",
  HTML: "html",
  CSS: "css",
  SCSS: "scss",
  Protobuf: "proto",
  Prisma: "prisma",
  GraphQL: "graphql",
  Bicep: "bicep",
  XML: "xml",
  KQL: "kusto",
  CMake: "cmake",
  GLSL: "glsl",
  HLSL: "hlsl",
  Razor: "razor",
  PromQL: "promql",
  LogQL: "promql",
};

/** As cores ficam em `globals.css`, nas classes `c-*`. */
const theme = createCssVariablesTheme({ name: "codex", variablePrefix: "--codigo-" });
const highlighter = createHighlighter({
  themes: [theme],
  langs: [...Object.values(grammars).filter((name) => name !== "promql"), promqlGrammar],
});

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const escapeHtml = (text: string) => text.replace(/[&<>]/g, (character) => escapes[character]);

/** Ex.: `var(--codigo-token-string)` → `string`. As que têm a cor do texto ficam sem marcação. */
const tokenName = (color = "") => color.match(/--codigo-token-(?!parameter)([a-z-]+)/)?.[1];

/**
 * Código colorido em HTML. Vai como um texto só porque um elemento do React para cada
 * palavra multiplicava o tamanho das páginas com muito código.
 */
export async function highlight({ code, language }: CodeSample): Promise<string> {
  const lang = grammars[language] ?? "text";
  const lines = (await highlighter).codeToTokensBase(code, { lang: lang as BundledLanguage, theme });

  const runs: { name?: string; content: string }[] = [];
  lines.flatMap((tokens, line) => (line > 0 ? [{ content: "\n", color: "" }, ...tokens] : tokens)).forEach(({ content, color }) => {
    const last = runs.at(-1);
    // Espaços não têm cor: entram no trecho anterior.
    const name = content.trim() === "" ? last?.name : tokenName(color);
    if (last && last.name === name) last.content += content;
    else runs.push({ name, content });
  });
  return runs
    .map(({ name, content }) => (name ? `<i class="c-${name}">${escapeHtml(content)}</i>` : escapeHtml(content)))
    .join("");
}
