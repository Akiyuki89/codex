import Link from "next/link";
import { copyright } from "@/content/about";
import { ABOUT_PAGE } from "@/lib/trail";

export function Footer() {
  return (
    <footer className="mx-(--margem) flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-linha py-5 text-[14px] text-texto-2">
      <p>{copyright}. Todos os direitos reservados.</p>
      <Link href={ABOUT_PAGE.href} className="rounded font-semibold hover:text-verde">{ABOUT_PAGE.label}</Link>
    </footer>
  );
}
