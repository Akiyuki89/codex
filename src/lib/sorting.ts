export type Tone = "neutro" | "apagado" | "foco" | "exame" | "movimento" | "pronto";

export type SortAction = "inicio" | "marca" | "compara" | "troca" | "desloca" | "insere" | "divide" | "sobe" | "desce" | "junta" | "fim";

/** Um valor da lista. O `id` é a posição inicial: distingue valores iguais e identifica a peça na tela. */
export interface SortItem {
  id: number;
  value: number;
  column: number;
  /** Nível da recursão, a partir de 0. Os algoritmos que ordenam no próprio array usam só o 0. */
  row: number;
  /** Peça levantada: o valor guardado em `key`, fora do array. */
  raised: boolean;
  tone: Tone;
}

/** Sublista de uma chamada recursiva. */
export interface SortGroup {
  row: number;
  from: number;
  to: number;
}

/** Um quadro da animação: onde está cada valor e o que acabou de acontecer. */
export interface SortFrame {
  action: SortAction;
  /** Sempre na ordem dos ids, para a peça de cada valor não mudar entre os quadros. */
  items: SortItem[];
  groups: SortGroup[];
  heading: string;
  /** Variável do código do artigo que explica o passo. */
  variable?: string;
  message: string;
}

/** A mesma lista em todos os artigos, para comparar os algoritmos. */
export const sampleList: readonly number[] = [5, 1, 4, 2, 3];

/** Sete valores: com menos, o Shell Sort quase não teria pares distantes para comparar. */
export const shellSortList: readonly number[] = [7, 3, 6, 4, 1, 2, 5];

/** A lista como está no quadro, da esquerda para a direita. */
export const valuesOf = ({ items }: SortFrame) => [...items].sort((a, b) => a.column - b.column).map(({ value }) => value);

const show = (items: readonly { value: number }[]) => `[${items.map(({ value }) => value).join(", ")}]`;

/** Grava os quadros dos algoritmos que ordenam no próprio array. */
function recordInPlace(list: readonly number[]) {
  const order = list.map((value, id) => ({ id, value }));
  const frames: SortFrame[] = [];

  return {
    order,
    frames,
    swap(a: number, b: number) {
      [order[a], order[b]] = [order[b], order[a]];
    },
    add(
      frame: Pick<SortFrame, "action" | "heading" | "variable" | "message">,
      toneAt: (index: number) => Tone = () => "neutro",
      raised?: number,
    ) {
      const items = order.map((item, column) => ({ ...item, column, row: 0, raised: column === raised, tone: toneAt(column) }));
      frames.push({ ...frame, groups: [], items: items.sort((a, b) => a.id - b.id) });
    },
  };
}

/** Segue o código publicado em `bubble-sort.md`. */
export function traceBubbleSort(list: readonly number[]): SortFrame[] {
  const { order, frames, swap, add } = recordInPlace(list);
  const n = order.length;
  let pass = 0;
  let swapped = false;

  const record = (action: SortAction, message: string, done: number, active?: number) =>
    add({ action, heading: `Volta ${pass}`, variable: `swapped = ${swapped}`, message }, (index) => {
      if (index === active || index - 1 === active) return action === "troca" ? "movimento" : "foco";
      return index >= n - done ? "pronto" : "neutro";
    });

  add({ action: "inicio", heading: "Início", message: "A lista está fora de ordem. Vamos comparar os vizinhos, dois a dois, da esquerda para a direita." });
  do {
    swapped = false;
    pass++;
    for (let i = 0; i < n - 1; i++) {
      const [left, right] = [order[i].value, order[i + 1].value];
      if (left > right) {
        record("compara", `${left} é maior que ${right}. Estão fora de ordem.`, pass - 1, i);
        swap(i, i + 1);
        swapped = true;
        record("troca", `Troca: o ${left} anda uma casa para a direita.`, pass - 1, i);
      } else {
        record("compara", `${left} ${left === right ? "é igual a" : "é menor que"} ${right}. Ficam como estão.`, pass - 1, i);
      }
    }
    // A cada volta com troca, mais um dos maiores valores chega ao fim da lista.
    if (swapped) record("marca", `Fim da volta ${pass}. O ${order[n - pass].value} chegou ao lugar dele. Como houve troca, começa outra volta.`, pass);
  } while (swapped);

  record("fim", `A volta ${pass} terminou sem nenhuma troca. A lista está ordenada!`, n);
  return frames;
}

/** Segue o código publicado em `selection-sort.md`. */
export function traceSelectionSort(list: readonly number[]): SortFrame[] {
  const { order, frames, swap, add } = recordInPlace(list);
  const n = order.length;

  add({ action: "inicio", heading: "Início", message: "Toda a lista ainda está fora de ordem. Vamos procurar o menor valor." });
  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    const record = (action: SortAction, message: string, toneAt: (index: number) => Tone) =>
      add({ action, heading: `Posição ${i}`, variable: `minIndex = ${minIndex}`, message }, (index) => (index < i ? "pronto" : toneAt(index)));

    record("marca", `Quem fica na posição ${i}? Por enquanto, o menor é o ${order[i].value}.`, (index) => (index === i ? "foco" : "neutro"));
    for (let j = i + 1; j < n; j++) {
      const [current, smallest] = [order[j].value, order[minIndex].value];
      const previous = minIndex;
      if (current < smallest) minIndex = j;
      record(
        "compara",
        current < smallest ? `${current} é menor que ${smallest}. O menor agora é o ${current}.` : `${current} não é menor que ${smallest}. O menor continua sendo o ${smallest}.`,
        (index) => (index === minIndex ? "foco" : index === j || index === previous ? "exame" : "neutro"),
      );
    }

    const smallest = order[minIndex].value;
    if (minIndex !== i) {
      const other = order[i].value;
      swap(i, minIndex);
      record("troca", `Troca: o ${smallest} vai para a posição ${i}, e o ${other} fica onde o ${smallest} estava.`, (index) => (index === i || index === minIndex ? "movimento" : "neutro"));
    } else {
      record("marca", `O ${smallest} já está na posição ${i}. Não precisa trocar.`, (index) => (index === i ? "pronto" : "neutro"));
    }
  }

  add({ action: "fim", heading: "Fim", message: "Só sobrou o maior valor, que já está no fim. A lista está ordenada!" }, () => "pronto");
  return frames;
}

type Recorder = ReturnType<typeof recordInPlace>;

/** O laço que o Insertion Sort e o Shell Sort têm em comum: insere cada valor entre os que estão a `interval` casas. */
function insertAll({ order, swap, add }: Recorder, interval: number, heading: (index: number) => string, variable: (key: number) => string) {
  for (let i = interval; i < order.length; i++) {
    const key = order[i].value;
    let j = i;
    const record = (action: SortAction, message: string, moved?: number, raised?: number) =>
      add(
        { action, heading: heading(i), variable: variable(key), message },
        (index) => {
          if (index === j) return "foco";
          if (index === moved) return "movimento";
          if (index % interval !== i % interval) return "apagado";
          return index <= i ? "pronto" : "neutro";
        },
        raised,
      );
    const steps = interval === 1 ? "uma casa" : `${interval} casas`;

    if (order[i - interval].value <= key) {
      record("insere", `${key} não é menor que ${order[i - interval].value}. O ${key} fica onde está.`);
      continue;
    }

    record("marca", `Pegamos o ${key}. O ${order[i - interval].value}, à esquerda, é maior.`, undefined, j);
    while (j >= interval && order[j - interval].value > key) {
      const larger = order[j - interval].value;
      swap(j, j - interval);
      j -= interval;
      record("desloca", `${larger} é maior que ${key}: o ${larger} anda ${steps} para a direita.`, j + interval, j);
    }
    record("insere", j >= interval ? `${order[j - interval].value} não é maior que ${key}: o ${key} entra logo depois dele.` : `Não há mais ninguém para comparar: o ${key} entra aqui.`);
  }
}

/** Segue o código publicado em `insertion-sort.md`. */
export function traceInsertionSort(list: readonly number[]): SortFrame[] {
  const recorder = recordInPlace(list);
  const { frames, add } = recorder;

  add({ action: "inicio", heading: "Início", message: "A parte ordenada começa só com o primeiro valor. Os outros vão entrar nela, um por vez." }, (index) =>
    index === 0 ? "pronto" : "neutro",
  );
  insertAll(recorder, 1, (index) => `Posição ${index}`, (key) => `key = ${key}`);
  add({ action: "fim", heading: "Fim", message: "Todos entraram na parte ordenada. A lista está ordenada!" }, () => "pronto");
  return frames;
}

/** Segue o código publicado em `shell-sort.md`. */
export function traceShellSort(list: readonly number[]): SortFrame[] {
  const recorder = recordInPlace(list);
  const { frames, add } = recorder;
  const n = list.length;
  let interval = 1;
  while (interval < n / 3) interval = interval * 3 + 1;

  add({ action: "inicio", heading: "Início", message: "Primeiro vamos comparar valores distantes. Depois, os vizinhos." });
  while (interval > 0) {
    const variable = `interval = ${interval}`;
    const heading = `Incremento ${interval}`;
    const message = interval === 1 ? "Incremento 1: agora é um Insertion Sort comum, e a lista já está quase em ordem." : `Incremento ${interval}: comparamos cada valor com o que está ${interval} casas antes.`;
    add({ action: "marca", heading, variable, message });
    insertAll(recorder, interval, () => heading, () => variable);
    interval = (interval - 1) / 3;
  }

  add({ action: "fim", heading: "Fim", message: "O incremento 1 terminou. A lista está ordenada!" }, () => "pronto");
  return frames;
}

/** Grava os quadros dos algoritmos recursivos: cada chamada trabalha um nível abaixo de quem a chamou. */
function recordRecursive(list: readonly number[]) {
  const items: SortItem[] = list.map((value, column) => ({ id: column, value, column, row: 0, raised: false, tone: "neutro" }));
  const groups: SortGroup[] = [{ row: 0, from: 0, to: list.length - 1 }];
  const frames: SortFrame[] = [];

  return {
    items,
    frames,
    open(row: number, from: number, length: number) {
      if (length > 0) groups.push({ row, from, to: from + length - 1 });
    },
    place(moved: readonly SortItem[], row: number, from: number, tone: Tone) {
      moved.forEach((item, index) => Object.assign(item, { row, column: from + index, tone }));
    },
    add(action: SortAction, heading: string, message: string, variable?: string) {
      frames.push({ action, heading, message, variable, groups: [...groups], items: items.map((item) => ({ ...item })) });
    },
  };
}

/** Segue o código publicado em `merge-sort.md`. */
export function traceMergeSort(list: readonly number[]): SortFrame[] {
  const { items, frames, open, place, add } = recordRecursive(list);

  const merge = (left: SortItem[], right: SortItem[], row: number, from: number) => {
    const result: SortItem[] = [];
    let leftIndex = 0;
    let rightIndex = 0;
    const heading = `Juntando ${show(left)} e ${show(right)}`;

    const rise = (moved: SortItem[], message: string) => {
      result.forEach((item) => (item.tone = "pronto"));
      place(moved, row, from + result.length, "foco");
      result.push(...moved);
      add("sobe", heading, message);
    };

    while (leftIndex < left.length && rightIndex < right.length) {
      const [a, b] = [left[leftIndex], right[rightIndex]];
      if (a.value <= b.value) {
        leftIndex++;
        rise([a], a.value === b.value ? `Empate entre os dois ${a.value}: sobe o da esquerda, que veio antes.` : `${a.value} é menor que ${b.value}: sobe o ${a.value}.`);
      } else {
        rightIndex++;
        rise([b], `${b.value} é menor que ${a.value}: sobe o ${b.value}.`);
      }
    }

    const rest = [...left.slice(leftIndex), ...right.slice(rightIndex)];
    rise(rest, rest.length === 1 ? `Só sobrou o ${rest[0].value}: ele sobe direto.` : `Só sobrou um lado: ${show(rest)} sobe direto, já em ordem.`);
    result.forEach((item) => (item.tone = "pronto"));
    return result;
  };

  const sort = (sublist: SortItem[], row: number, from: number): SortItem[] => {
    if (sublist.length <= 1) return sublist;
    const middle = Math.floor(sublist.length / 2);
    const left = sublist.slice(0, middle);
    const right = sublist.slice(middle);
    open(row + 1, from, left.length);
    open(row + 1, from + middle, right.length);
    // Uma sublista de um elemento já está ordenada.
    place(left, row + 1, from, left.length === 1 ? "pronto" : "neutro");
    place(right, row + 1, from + middle, right.length === 1 ? "pronto" : "neutro");
    add("divide", `Dividindo ${show(sublist)}`, `Dividimos ${show(sublist)} ao meio: ${show(left)} e ${show(right)}.`);
    const sortedLeft = sort(left, row + 1, from);
    return merge(sortedLeft, sort(right, row + 1, from + middle), row, from);
  };

  add("inicio", "Início", "Vamos dividir a lista ao meio até cada parte ter um só valor.");
  const sorted = sort([...items], 0, 0);
  place(sorted, 0, 0, "pronto");
  add("fim", "Fim", "Tudo voltou para uma lista só. Ela está ordenada!");
  return frames;
}

/** Segue o código publicado em `quick-sort.md`. */
export function traceQuickSort(list: readonly number[]): SortFrame[] {
  const { items, frames, open, place, add } = recordRecursive(list);

  const sort = (sublist: SortItem[], row: number, from: number): SortItem[] => {
    if (sublist.length === 0) return sublist;
    if (sublist.length === 1) {
      sublist[0].tone = "pronto";
      add("marca", `Lista ${show(sublist)}`, `O ${sublist[0].value} está sozinho: já está no lugar certo.`);
      return sublist;
    }

    const heading = `Lista ${show(sublist)}`;
    const middle = sublist[Math.floor(sublist.length / 2)];
    const pivot = middle.value;
    const variable = `pivot = ${pivot}`;
    middle.tone = "foco";
    add("marca", heading, `O valor do meio, ${pivot}, é o pivot. Vamos separar os outros em volta dele.`, variable);

    const left: SortItem[] = [];
    const equal: SortItem[] = [];
    const right: SortItem[] = [];
    const smaller = sublist.filter(({ value }) => value < pivot).length;
    const same = sublist.filter(({ value }) => value === pivot).length;
    const rightStart = from + smaller + same;
    open(row + 1, from, smaller);
    open(row + 1, rightStart, sublist.length - smaller - same);

    for (const item of sublist) {
      const [side, start] = item.value < pivot ? [left, from] : item.value > pivot ? [right, rightStart] : [equal, 0];
      side.push(item);
      if (side === equal) {
        item.tone = "foco";
        if (item !== middle) add("compara", heading, `Este ${item.value} é igual ao pivot: fica junto dele.`, variable);
        continue;
      }
      place([item], row + 1, start + side.length - 1, "exame");
      add("desce", heading, side === left ? `${item.value} é menor que ${pivot}: vai para a esquerda.` : `${item.value} é maior que ${pivot}: vai para a direita.`, variable);
      item.tone = "neutro";
    }

    place(equal, row, from + smaller, "pronto");
    add("marca", heading, `Menores à esquerda, maiores à direita: o ${pivot} já está no lugar certo.`, variable);

    const sortedLeft = sort(left, row + 1, from);
    const result = [...sortedLeft, ...equal, ...sort(right, row + 1, rightStart)];
    place(result, row, from, "pronto");
    if (row > 0) add("junta", heading, `Juntamos menores, pivot e maiores: ${show(result)}.`);
    return result;
  };

  add("inicio", "Início", "Vamos escolher um valor de referência, o pivot, e separar os outros em menores e maiores.");
  sort([...items], 0, 0);
  add("fim", "Fim", "Juntamos menores, pivot e maiores. A lista está ordenada!");
  return frames;
}
