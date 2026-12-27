import { FileCode, Folder } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { cardFor, cardsOf, fileId, parseTree, readText, type TreeNode } from "@/content/texts";

function Branch({ nodes, href, cards }: { nodes: TreeNode[]; href?: string; cards: string[] }) {
  return (
    <ul className="arvore">
      {nodes.map(({ path, name, note, children }) => {
        const folder = name.endsWith("/") || children.length > 0;
        const Icon = folder ? Folder : FileCode;
        const content = (
          <>
            <Icon size={17} aria-hidden="true" className={`mt-1 shrink-0 ${folder ? "text-verde" : "text-lilas"}`} />
            <span className="min-w-0 sm:flex sm:gap-3">
              <span className="block font-mono text-[14px] leading-6 font-semibold text-texto [overflow-wrap:anywhere]">
                {/* Nome longo quebra depois de um ponto, sem separar a extensão. */}
                {name.split(/(?<=\.)(?=.*\.)/).map((part, index) => <Fragment key={index}>{index > 0 && <wbr />}{part}</Fragment>)}
              </span>
              {note && <span className="block text-[14px] leading-6 text-texto-2">{note}</span>}
            </span>
          </>
        );
        const row = "flex gap-2 rounded-md px-2 py-1";
        return (
          <li key={path}>
            {href ? (
              <Link href={`${href}#${fileId(cardFor(path, cards) ?? path)}`} className={`${row} hover:bg-superficie-2`}>{content}</Link>
            ) : (
              <span className={row}>{content}</span>
            )}
            {children.length > 0 && <Branch nodes={children} href={href} cards={cards} />}
          </li>
        );
      })}
    </ul>
  );
}

/** Bloco ```arvore: com um slug depois do nome, cada item leva à sua ficha naquele artigo. */
export function FileTree({ source, article }: { source: string; article?: string }) {
  return (
    <div className="rounded-cartao border border-linha bg-superficie p-3 sm:p-4">
      <Branch nodes={parseTree(source)} href={article && `/conceitos/${article}`} cards={article ? cardsOf(readText(article)) : []} />
    </div>
  );
}
