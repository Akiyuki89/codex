import { Fragment } from "react";

/** Converte trechos entre crases em <code>. */
export function RichText({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded bg-superficie-2 px-1.5 py-0.5 font-mono text-[0.88em] text-texto [overflow-wrap:anywhere]">
        {part.split(/((?<=\s)-\S+)/).map((piece, j) =>
          // A opção de um comando (`-A`, `--dry-run`) muda de linha inteira, sem quebrar no hífen.
          j % 2 === 1 ? <span key={j} className="inline-block max-w-full">{piece}</span> : piece,
        )}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
