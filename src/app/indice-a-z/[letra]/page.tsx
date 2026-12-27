import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LetterNav } from "@/components/letter-nav";
import { letters } from "@/content/index-a-z";
import { letterLabel } from "@/lib/trail";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...letters.keys()].map((letra) => ({ letra }));
}

export async function generateMetadata({ params }: PageProps<"/indice-a-z/[letra]">): Promise<Metadata> {
  const label = letterLabel((await params).letra);
  return { title: `Índice A–Z: ${label}`, description: `Verbetes da enciclopédia: ${label}.` };
}

export default async function LetterPage({ params }: PageProps<"/indice-a-z/[letra]">) {
  const { letra } = await params;
  const entries = letters.get(letra);
  if (!entries) notFound();

  return (
    <div className="mx-auto max-w-[1120px] py-6 md:py-9">
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">{letterLabel(letra)}</h1>
      <p className="mt-3 text-[17px] leading-7 text-texto-2">
        {entries.length.toLocaleString("pt-BR")} {entries.length === 1 ? "verbete" : "verbetes"} do Índice A–Z.
      </p>
      <LetterNav current={letra} />
      <ul className="verbetes mt-8 columns-1 gap-8 border-t border-linha pt-6 sm:columns-2 lg:columns-3">
        {entries.map((entry) => (
          <li key={`${entry.term}-${entry.href}`}>
            <Link href={entry.href} prefetch={false}>
              {entry.term}
              <small>{entry.seeAlso ? `ver ${entry.seeAlso}` : entry.context}</small>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
