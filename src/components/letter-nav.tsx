import Link from "next/link";
import { letters } from "@/content/index-a-z";
import { INDEX_PAGE, letterLabel, OTHER_LETTERS } from "@/lib/trail";

/** Botões com as letras do índice. */
export function LetterNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Letras" className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {[...letters.keys()].map((slug) => (
          <li key={slug}>
            <Link
              href={`${INDEX_PAGE.href}/${slug}`}
              prefetch={false}
              aria-label={letterLabel(slug)}
              aria-current={slug === current ? "page" : undefined}
              className={`grid h-10 min-w-10 place-items-center rounded-lg border px-2 font-semibold hover:border-verde hover:text-verde ${
                slug === current ? "border-verde bg-verde-fundo text-verde" : "border-linha"
              }`}
            >
              {slug === OTHER_LETTERS ? "0–9" : slug.toUpperCase()}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
