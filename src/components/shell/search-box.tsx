"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { normalize, prepare, searchEntries, type SearchEntry } from "@/lib/search";

const messages = {
  carregando: "Carregando a busca…",
  pronto: "Nenhum conceito encontrado.",
  falhou: "Não foi possível carregar a busca. Digite de novo para tentar.",
};

/** Artigos são a maioria e ficam sem rótulo. */
const kinds: Partial<Record<SearchEntry["kind"], string>> = {
  dominio: "Área",
  tecnologia: "Tecnologia",
  formacao: "Formação",
  modulo: "Módulo",
  pagina: "Página",
};

type Index = { status: "carregando" | "pronto" | "falhou"; entries: SearchEntry[] };

async function download<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(response.statusText);
  return response.json();
}

/**
 * Baixa o índice ao usar a busca, e não em toda página. Os títulos chegam primeiro e já respondem;
 * os outros nomes e as palavras-chave completam em seguida. Depois de uma falha, tenta de novo.
 */
function useSearchIndex() {
  const [index, setIndex] = useState<Index>({ status: "carregando", entries: [] });
  const request = useRef<Promise<void>>(undefined);

  async function fill() {
    const terms = download<[aliases: string[], keywords: string[]][]>("/busca-termos.json");
    terms.catch(() => {}); // tratado no `await` abaixo, mesmo que a falha venha antes dos títulos
    const titles = (await download<Omit<SearchEntry, "aliases" | "keywords">[]>("/busca.json")).map(
      (entry): SearchEntry => ({ ...entry, aliases: [], keywords: [] }),
    );
    setIndex({ status: "carregando", entries: titles });
    const more = await terms;
    const entries = titles.map((entry, i): SearchEntry => ({ ...entry, aliases: more[i][0], keywords: more[i][1] }));
    entries.forEach(prepare);
    setIndex({ status: "pronto", entries });
  }

  function load() {
    if (request.current) return;
    if (index.status === "falhou") setIndex({ status: "carregando", entries: index.entries });
    request.current = fill().catch(() => {
      request.current = undefined;
      setIndex(({ entries }) => ({ status: "falhou", entries }));
    });
  }
  return { ...index, load };
}

export function SearchBox() {
  const { status, entries, load } = useSearchIndex();
  const router = useRouter();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const focusBefore = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const showPopup = open && normalize(query) !== "";
  const showResults = showPopup && results.length > 0;
  const optionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    function focusSearch(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      // Com a gaveta aberta o restante da página fica inerte.
      document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
      if (document.activeElement !== input.current) {
        focusBefore.current = document.activeElement as HTMLElement | null;
      }
      input.current?.focus();
      input.current?.select();
      setOpen(true);
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function goTo(entry: SearchEntry) {
    setOpen(false);
    setQuery("");
    setActive(0);
    focusBefore.current = null;
    input.current?.blur();
    router.push(entry.href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      if (showPopup) {
        setOpen(false);
        return;
      }
      setQuery("");
      input.current?.blur();
      focusBefore.current?.focus();
      focusBefore.current = null;
      return;
    }
    if (results.length === 0) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!showResults) {
        setOpen(true);
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + results.length) % results.length);
    } else if (event.key === "Enter" && showResults) {
      event.preventDefault();
      goTo(results[active]);
    }
  }

  return (
    <div role="search" className="relative w-full lg:w-[300px] min-[87.5rem]:w-[398px]">
      <Search
        size={18}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2"
      />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="Buscar um conceito"
        aria-autocomplete="list"
        aria-expanded={showResults}
        aria-controls={listId}
        aria-activedescendant={showResults ? optionId(active) : undefined}
        aria-keyshortcuts="Control+K Meta+K"
        autoComplete="off"
        spellCheck={false}
        placeholder="Buscar um conceito..."
        value={query}
        onChange={(event) => {
          load();
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onPointerEnter={load}
        onFocus={() => {
          load();
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className="h-10 w-full rounded-[7px] border border-linha-forte/70 bg-superficie pr-3 pl-[47px] text-base placeholder:text-texto-2 hover:border-linha-forte md:h-[34px] md:text-[15px] pointer-coarse:h-10 lg:pr-[74px]"
      />
      {!query && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[7px] hidden -translate-y-1/2 rounded-[5px] border border-linha px-1.5 font-sans text-[12px] leading-5 text-texto-2 lg:block"
        >
          Ctrl K
        </kbd>
      )}

      {showPopup && (
        <div
          // Evita que o clique tire o foco do campo antes de navegar.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full right-0 left-0 z-40 mt-2 max-h-[min(440px,70dvh)] overflow-y-auto overscroll-contain rounded-cartao border border-linha-forte bg-superficie p-1.5 [scrollbar-color:var(--linha-forte)_transparent] [scrollbar-width:thin] shadow-2xl shadow-black/60"
        >
          {showResults ? (
            <ul id={listId} role="listbox" aria-label="Resultados da busca">
              {results.map((entry, index) => (
                <li
                  key={entry.href}
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === active}
                  ref={(element) => {
                    if (index === active) element?.scrollIntoView({ block: "nearest" });
                  }}
                  onMouseMove={() => setActive(index)}
                  onClick={() => goTo(entry)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 aria-selected:bg-verde-fundo aria-selected:text-verde"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-[22px] font-semibold">{entry.title}</span>
                    {entry.kind !== "dominio" && <span className="block truncate text-[13px] text-texto-2">{entry.domain}</span>}
                  </span>
                  {kinds[entry.kind] && (
                    <span className="shrink-0 rounded-full border border-linha-forte px-2 text-[12px] leading-5 text-texto-2">
                      {kinds[entry.kind]}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-[15px] text-texto-2">
              {status === "pronto" ? `Nenhum conceito encontrado para “${query.trim()}”.` : messages[status]}
            </p>
          )}
        </div>
      )}
      <p role="status" className="sr-only">
        {showPopup &&
          (results.length === 0
            ? messages[status]
            : `${results.length} ${results.length === 1 ? "resultado" : "resultados"}.`)}
      </p>
    </div>
  );
}
