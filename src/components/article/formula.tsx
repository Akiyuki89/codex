import "katex/dist/katex.min.css";
import katex from "katex";

/** Cores das figuras, para ligar uma parte da fórmula ao desenho: `\verde{a}`. */
const macros = {
  "\\verde": "\\textcolor{67f5c5}{#1}",
  "\\lilas": "\\textcolor{c68aff}{#1}",
  "\\ambar": "\\textcolor{ffc46b}{#1}",
  "\\erro": "\\textcolor{ff8f8f}{#1}",
  "\\sen": "\\operatorname{sen}",
  "\\tg": "\\operatorname{tg}",
  "\\arcsen": "\\operatorname{arcsen}",
  "\\arctg": "\\operatorname{arctg}",
  "\\mdc": "\\operatorname{mdc}",
  "\\mmc": "\\operatorname{mmc}",
};

/** Escreve a fórmula no build. Um erro de escrita interrompe o build em vez de aparecer na página. */
export function renderFormula(source: string, displayMode = false): string {
  // Em português, a casa decimal usa vírgula; sem as chaves, sobraria um espaço depois dela.
  const text = source.replace(/(\d),(?=\d)/g, "$1{,}");
  return katex.renderToString(text, { displayMode, macros: { ...macros }, throwOnError: true, strict: "error" });
}

/**
 * Divide uma fórmula longa nas setas e nos espaços largos, fora de chaves: no celular, cada parte
 * desce inteira para a linha de baixo. Sistemas e contas alinhadas (`\begin`) ficam em um bloco só.
 */
export function splitFormula(source: string): string[] {
  if (source.includes("\\begin")) return [source];
  const parts = [""];
  let depth = 0;
  for (const token of source.match(/\\[a-zA-Z]+|\\.|[\s\S]/g) ?? []) {
    if (token === "{" || token === "\\left") depth += 1;
    if (token === "}" || token === "\\right") depth -= 1;
    const isGap = token === "\\quad" || token === "\\qquad";
    // A seta fica com o que vem depois dela, mesmo com um espaço no meio.
    const afterArrow = /^\\(Rightarrow|Leftrightarrow|to)\s*$/.test(parts[parts.length - 1]);
    if (depth === 0 && ((isGap && !afterArrow) || ["\\Rightarrow", "\\Leftrightarrow", "\\to"].includes(token))) parts.push("");
    if (depth > 0 || !isGap) parts[parts.length - 1] += token;
  }
  return parts.map((part) => part.replace(/^(\s|\\[;,])+|(\s|\\[;,])+$/g, "")).filter(Boolean);
}

export function Formula({ children, block }: { children: string; block?: boolean }) {
  // Uma fórmula curta não se divide entre duas linhas do texto.
  if (!block) return <span className={`formula ${children.length <= 34 ? "whitespace-nowrap" : ""}`} dangerouslySetInnerHTML={{ __html: renderFormula(children) }} />;
  const parts = splitFormula(children);
  // Fora do modo de bloco, o KaTeX também quebra a linha depois de um sinal de igual.
  const canWrap = !children.includes("\\begin");
  return (
    <div className="formula-bloco rola" tabIndex={0} role="region" aria-label="Fórmula">
      {parts.map((part, index) => (
        <span key={index} dangerouslySetInnerHTML={{ __html: canWrap ? renderFormula(`\\displaystyle ${part}`) : renderFormula(part, true) }} />
      ))}
    </div>
  );
}
