import Link from "next/link";
import { copyright } from "@/content/about";
import { ABOUT_PAGE } from "@/lib/trail";

/** Só o site publicado tem login; o porteiro está em `netlify/edge-functions`. */
const hasLogin = process.env.CODEX_ESTATICO === "1";

export function Footer() {
  return (
    <footer className="px-(--margem) text-[14px] text-texto-2">
      <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-linha py-3">
        <p className="py-2">{copyright}. Todos os direitos reservados.</p>
        <div className="flex gap-x-6">
          <Link href={ABOUT_PAGE.href} className="rounded py-2.5 font-semibold hover:text-verde">{ABOUT_PAGE.label}</Link>
          {hasLogin && <a href="/sair" className="rounded py-2.5 font-semibold hover:text-verde">Sair</a>}
        </div>
      </div>
    </footer>
  );
}
