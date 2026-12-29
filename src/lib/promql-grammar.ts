import type { LanguageRegistration } from "shiki";

const block = (open: string, close: string, patterns: LanguageRegistration["patterns"]) => ({
  begin: open,
  end: close,
  beginCaptures: { 0: { name: "punctuation.definition" } },
  endCaptures: { 0: { name: "punctuation.definition" } },
  patterns,
});

const strings = {
  patterns: [
    { name: "string.quoted.double", match: String.raw`"(?:\\.|[^"\\])*"` },
    { name: "string.quoted.single", match: String.raw`'(?:\\.|[^'\\])*'` },
    { name: "string.quoted.other", match: "`[^`]*`" },
  ],
};

/** PromQL e LogQL: o Shiki não traz nenhuma das duas. */
export const promqlGrammar: LanguageRegistration = {
  name: "promql",
  scopeName: "source.promql",
  repository: { strings },
  patterns: [
    { name: "comment.line", match: "#.*$" },
    { include: "#strings" },
    block(String.raw`\{`, String.raw`\}`, [{ include: "#strings" }]),
    block(String.raw`\[`, String.raw`\]`, [{ name: "constant.numeric", match: String.raw`\$?[\w.]+` }]),
    {
      name: "keyword.operator",
      match: String.raw`\b(?:by|without|on|ignoring|group_left|group_right|offset|bool|and|or|unless|atan2|fill|fill_left|fill_right)\b`,
    },
    { name: "entity.name.function", match: String.raw`\b[a-z_][a-z0-9_]*(?=\s*(?:\(|(?:by|without)\s*\())` },
    { name: "constant.numeric", match: String.raw`(?<![\w:.])\d[\d.]*(?:e[+-]?\d+)?(?:ms|[smhdwy])?\b` },
  ],
} as unknown as LanguageRegistration;
