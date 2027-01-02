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
  const html = katex.renderToString(text, { displayMode, macros: { ...macros }, throwOnError: true, strict: "error" });
  // O MathML fica para o leitor de tela. A cópia do LaTeX dentro dele não serve a ninguém e pesa um décimo da página.
  return html.replace(/<annotation[\s\S]*?<\/annotation>|<\/?semantics>| xmlns="[^"]+"/g, "");
}

/**
 * Divide uma fórmula longa nas setas e nos espaços largos, fora de chaves: no celular, cada parte
 * desce inteira para a linha de baixo. O que está dentro de um `\begin … \end` nunca se divide.
 */
export function splitFormula(source: string): string[] {
  const parts = [""];
  let depth = 0;
  for (const token of source.match(/\\[a-zA-Z]+|\\.|[\s\S]/g) ?? []) {
    if (["{", "\\left", "\\begin"].includes(token)) depth += 1;
    if (["}", "\\right", "\\end"].includes(token)) depth -= 1;
    const isGap = token === "\\quad" || token === "\\qquad";
    // A seta fica com o que vem depois dela, mesmo com um espaço no meio.
    const afterArrow = /^\\(Rightarrow|Leftrightarrow|to)\s*$/.test(parts[parts.length - 1]);
    if (depth === 0 && ((isGap && !afterArrow) || ["\\Rightarrow", "\\Leftrightarrow", "\\to"].includes(token))) parts.push("");
    if (depth > 0 || !isGap) parts[parts.length - 1] += token;
  }
  return parts.map((part) => part.replace(/^(\\[;,\s]|\s)+|(\\[;,\s]|\s)+$/g, "")).filter(Boolean);
}

/** Fora do modo de bloco, o KaTeX também quebra a linha depois de um sinal de igual. Matrizes e sistemas ficam inteiros. */
const renderPart = (part: string) => (part.includes("\\begin") ? renderFormula(part, true) : renderFormula(`\\displaystyle ${part}`));

export function Formula({ children, block }: { children: string; block?: boolean }) {
  // Uma fórmula curta não se divide entre duas linhas do texto.
  if (!block) return <span className={`formula ${children.length <= 34 ? "whitespace-nowrap" : ""}`} dangerouslySetInnerHTML={{ __html: renderFormula(children) }} />;
  const parts = splitFormula(children);
  return (
    <div className="formula-bloco rola" tabIndex={0} role="region" aria-label="Fórmula">
      {parts.map((part, index) => (
        <span key={index} dangerouslySetInnerHTML={{ __html: renderPart(part) }} />
      ))}
    </div>
  );
}
