import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import * as sorting from "./sorting";
import { sampleList, shellSortList, valuesOf, type SortFrame } from "./sorting";

type Sort = (list: number[]) => number[] | void;
type Call = [name: string, input: number[][], output: number[]];

const articles = {
  "bubble-sort": { run: "bubbleSort", trace: sorting.traceBubbleSort },
  "selection-sort": { run: "selectionSort", trace: sorting.traceSelectionSort },
  "insertion-sort": { run: "insertionSort", trace: sorting.traceInsertionSort },
  "shell-sort": { run: "shellSort", trace: sorting.traceShellSort },
  "merge-sort": { run: "mergeSort", trace: sorting.traceMergeSort },
  "quick-sort": { run: "quickSort", trace: sorting.traceQuickSort },
};
type Slug = keyof typeof articles;

const lists: readonly number[][] = [
  [...sampleList],
  [...shellSortList],
  [64, 34, 25, 12, 22, 11, 90],
  [5, 4, 3, 2, 1],
  [1, 2, 3],
  [3, -1, 3, 0, -1, 3],
  [14, 3, 9, 1, 12, 7, 5, 13, 2, 10, 6, 11, 4, 8],
  [2, 1],
  [7],
  [],
];
const cases = (Object.keys(articles) as Slug[]).flatMap((slug) => lists.map((list) => [slug, list] as const));

const textOf = (slug: Slug) => readFileSync(`src/content/texts/${slug}.md`, "utf8");
const codeOf = (slug: Slug) => textOf(slug).match(/^```js \S+\n([\s\S]*?)^```/m)![1];

/** Carrega o código do artigo. `calls` guarda as chamadas das funções em `watched`. */
function load(slug: Slug, watched: string[] = []) {
  const calls: Call[] = [];
  const log = vi.fn();
  const watch = (name: string, original: (...input: number[][]) => number[]) => (...input: number[][]) => {
    const output = original(...input);
    calls.push([name, input.map((list) => [...list]), [...output]]);
    return output;
  };
  const wrap = watched.map((name) => `${name} = watch("${name}", ${name});`).join("\n");
  const sort = new Function("console", "watch", `${codeOf(slug)}\n${wrap}\nreturn ${articles[slug].run};`)({ log }, watch) as Sort;
  calls.length = 0;
  return { sort, calls, log };
}

/** A lista depois de cada escrita que o código do artigo faz no array. */
function writesOf(slug: Slug, list: readonly number[]): number[][] {
  const writes: number[][] = [];
  load(slug).sort(
    new Proxy([...list], {
      set(target, key, value) {
        Reflect.set(target, key, value);
        writes.push([...target]);
        return true;
      },
    }),
  );
  return writes;
}

const ordered = (list: readonly number[]) => [...list].sort((a, b) => a - b);
const only = (frames: SortFrame[], ...actions: string[]) => frames.filter(({ action }) => actions.includes(action));

describe("animações de ordenação", () => {
  it.each(cases)("%s termina com %j em ordem, na animação e no código do artigo", (slug, list) => {
    const input = [...list];
    const last = articles[slug].trace(input).at(-1)!;
    expect(input).toEqual(list);
    expect(valuesOf(last)).toEqual(ordered(list));
    expect(last.items.every(({ tone, row }) => tone === "pronto" && row === 0)).toBe(true);
    expect(load(slug).sort(input) ?? input).toEqual(ordered(list));
  });

  it.each(cases)("%s não põe duas peças no mesmo lugar com %j", (slug, list) => {
    articles[slug].trace(list).forEach(({ items }) => {
      expect(items.map(({ id }) => id)).toEqual(list.map((_, id) => id));
      expect(new Set(items.map(({ row, column }) => `${row}-${column}`)).size).toBe(list.length);
    });
  });

  it.each(lists)("Bubble e Selection Sort fazem as mesmas trocas que os artigos", (...list) => {
    for (const slug of ["bubble-sort", "selection-sort"] as const) {
      const swaps = writesOf(slug, list).filter((_, index) => index % 2 === 1);
      expect(only(articles[slug].trace(list), "troca").map(valuesOf)).toEqual(swaps);
    }
  });

  it.each(lists)("Insertion e Shell Sort fazem os mesmos deslocamentos que os artigos", (...list) => {
    for (const slug of ["insertion-sort", "shell-sort"] as const) {
      const frames = only(articles[slug].trace(list), "desloca", "insere").map((frame) => {
        const values = valuesOf(frame);
        // Enquanto `key` está fora do array, a casa dele ainda guarda o valor que acabou de andar.
        const gap = frame.items.find(({ raised }) => raised)?.column;
        const moved = frame.items.find(({ tone }) => tone === "movimento");
        if (gap !== undefined) values[gap] = moved!.value;
        return values;
      });
      expect(frames).toEqual(writesOf(slug, list));
    }
  });

  it.each(lists)("Merge Sort divide e junta as mesmas sublistas que o artigo", (...list) => {
    const { sort, calls } = load("merge-sort", ["merge"]);
    sort([...list]);
    const headings = only(sorting.traceMergeSort(list), "sobe").map(({ heading }) => heading);
    const merges = calls.map(([, [left, right]]) => `Juntando [${left.join(", ")}] e [${right.join(", ")}]`);
    expect(headings.filter((heading, index) => heading !== headings[index - 1])).toEqual(merges.filter((heading, index) => heading !== merges[index - 1]));
  });

  it.each(lists)("Quick Sort junta as mesmas sublistas que o artigo", (...list) => {
    const { sort, calls } = load("quick-sort", ["quickSort"]);
    sort([...list]);
    const joined = only(sorting.traceQuickSort(list), "junta").map(({ message }) => message);
    const inner = calls.slice(0, -1).filter(([, [input]]) => input.length > 1);
    expect(joined).toEqual(inner.map(([, , output]) => `Juntamos menores, pivot e maiores: [${output.join(", ")}].`));
  });

  it("no Quick Sort, quem recebe o verde não sai mais da coluna", () => {
    lists.forEach((list) => {
      const settled = new Map<number, number>();
      sorting.traceQuickSort(list).forEach(({ items }) =>
        items.forEach(({ id, tone, column }) => {
          if (settled.has(id)) expect(column).toBe(settled.get(id));
          if (tone === "pronto") settled.set(id, column);
        }),
      );
    });
  });
});

describe("o que os artigos afirmam", () => {
  it.each(Object.keys(articles) as Slug[])("%s mostra a saída que o código imprime", (slug) => {
    const code = codeOf(slug);
    const input = JSON.parse(code.match(/const array = (\[.*\]);/)![1]) as number[];
    const print = (list: number[]) => `[${list.join(", ")}]`;
    expect(textOf(slug)).toContain(`Array não ordenado: ${print(input)}\nArray ordenado: ${print(ordered(input))}\n`);
    expect(load(slug).log).toHaveBeenLastCalledWith("Array ordenado:", ordered(input));
  });

  const tied = (value: number, id: string) => ({ id, valueOf: () => value }) as unknown as number;
  const idsAfter = (slug: Slug) => {
    const list = [tied(2, "2a"), tied(2, "2b"), tied(1, "1")];
    return ((load(slug).sort(list) ?? list) as unknown as { id: string }[]).map(({ id }) => id);
  };

  it("Insertion, Merge e esta versão do Quick Sort mantêm a ordem dos empates; o Selection Sort não", () => {
    expect(idsAfter("insertion-sort")).toEqual(["1", "2a", "2b"]);
    expect(idsAfter("merge-sort")).toEqual(["1", "2a", "2b"]);
    expect(idsAfter("quick-sort")).toEqual(["1", "2a", "2b"]);
    expect(idsAfter("selection-sort")).toEqual(["1", "2b", "2a"]);
  });

  it("o Shell Sort desloca menos valores que o Insertion Sort na lista da animação", () => {
    const moves = (trace: typeof sorting.traceShellSort) => only(trace(shellSortList), "desloca").length;
    const [shell, insertion] = [moves(sorting.traceShellSort), moves(sorting.traceInsertionSort)];
    expect(textOf("shell-sort")).toContain(`são ${shell} deslocamentos, contra ${insertion} do Insertion Sort`);
  });
});
