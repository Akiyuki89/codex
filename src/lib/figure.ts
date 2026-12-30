/**
 * Figuras matemáticas descritas em texto, dentro de um bloco ```figura do artigo.
 *
 *   titulo: A parábola abre e fecha
 *   plano: -4 4 -2 8            x mínimo, x máximo, y mínimo, y máximo
 *   passo: O ponto mais baixo fica na origem.
 *   curva verde: x^2 | y = x² @ 2.6 5
 *   ponto lilas: 0 0 | vértice
 *
 * Os valores são separados por espaço, então uma conta não pode ter espaços: `2*x+1`.
 * `| texto @ x y` põe um rótulo. Cada `passo:` abre um quadro, e o que vem antes do primeiro
 * aparece em todos. Com `controle: a -3 3 1 0.5` (nome, mínimo, máximo, início, passo), a pessoa
 * escolhe o valor de `a`, e `leitura: y = {a}x²` mostra a fórmula com ele.
 *
 * `soma(conta,inicio,fim)` soma a conta para k de início a fim: serve para séries e retângulos.
 * `normal(z)` é a área da curva normal padrão até z, e `gama(x)` é o fatorial que aceita números quebrados.
 * Em 3D (`superficie`, `curva3`, `seta3`…), `vista: 35 25` diz o giro e a altura de quem olha, em
 * graus, e pode usar um controle. O plano passa a ser o da tela, com o zero no meio dos eixos.
 */

export type Expression = number | string | { operation: string; parts: Expression[] };
export type Scope = Record<string, number>;

/** Função gama (aproximação de Lanczos): gama(n) = (n − 1)!, e vale também para números quebrados. */
function gamma(value: number): number {
  if (value < 0.5) return Math.PI / (Math.sin(Math.PI * value) * gamma(1 - value));
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
  const total = coefficients.reduce((sum, coefficient, index) => sum + coefficient / (value + index), 0.9999999999998099);
  const base = value + 6.5;
  return Math.sqrt(2 * Math.PI) * base ** (value - 0.5) * Math.exp(-base) * total;
}

/** Área da curva normal padrão até o valor (regra de Simpson), com erro menor que um milionésimo. */
function normalArea(value: number): number {
  const limit = Math.max(-8, Math.min(8, value));
  const steps = 60;
  const width = limit / steps;
  let total = 1 + Math.exp((-limit * limit) / 2);
  for (let index = 1; index < steps; index++) total += (index % 2 ? 4 : 2) * Math.exp(-((index * width) ** 2) / 2);
  return 0.5 + (total * width) / 3 / Math.sqrt(2 * Math.PI);
}

const functions: Record<string, (...values: number[]) => number> = {
  sen: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asen: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  raiz: Math.sqrt,
  raiz3: Math.cbrt,
  exp: Math.exp,
  ln: Math.log,
  log2: Math.log2,
  log10: Math.log10,
  abs: Math.abs,
  piso: Math.floor,
  teto: Math.ceil,
  sinal: Math.sign,
  resto: (value, divisor) => value - divisor * Math.floor(value / divisor),
  fat: (value) => Array.from({ length: value }, (_, index) => index + 1).reduce((total, factor) => total * factor, 1),
  gama: gamma,
  normal: normalArea,
  // A soma repete a primeira conta, então não recebe os valores prontos: ver evaluate.
  soma: () => NaN,
};

const constants: Scope = { pi: Math.PI, e: Math.E };

export function parseExpression(source: string): Expression {
  const tokens = source.match(/\d+(?:\.\d+)?|[a-zA-Z]\w*|[-+*/^(),]/g) ?? [];
  if (tokens.join("") !== source || !source) throw new Error(`Conta inválida: ${source}`);
  let position = 0;
  const take = (token: string) => tokens[position] === token && ++position > 0;
  const expect = (token: string) => {
    if (!take(token)) throw new Error(`Falta “${token}” em ${source}`);
  };

  function sum(): Expression {
    let left = product();
    while (tokens[position] === "+" || tokens[position] === "-") left = { operation: tokens[position++], parts: [left, product()] };
    return left;
  }
  function product(): Expression {
    let left = signed();
    while (tokens[position] === "*" || tokens[position] === "/") left = { operation: tokens[position++], parts: [left, signed()] };
    return left;
  }
  // O sinal vem depois da potência: -2^2 é -(2^2).
  function signed(): Expression {
    return take("-") ? { operation: "-", parts: [0, signed()] } : power();
  }
  function power(): Expression {
    const base = atom();
    return take("^") ? { operation: "^", parts: [base, signed()] } : base;
  }
  function atom(): Expression {
    if (take("(")) {
      const inside = sum();
      expect(")");
      return inside;
    }
    const token = tokens[position++];
    if (token && /^\d/.test(token)) return Number(token);
    if (!token || !/^[a-zA-Z]/.test(token)) throw new Error(`Conta incompleta: ${source}`);
    if (!take("(")) return token;
    if (!(token in functions)) throw new Error(`Função desconhecida em ${source}: ${token}`);
    const parts = [sum()];
    while (take(",")) parts.push(sum());
    expect(")");
    return { operation: token, parts };
  }

  const result = sum();
  if (position < tokens.length) throw new Error(`Sobrou “${tokens.slice(position).join("")}” em ${source}`);
  return result;
}

export function evaluate(expression: Expression, scope: Scope = {}): number {
  if (typeof expression === "number") return expression;
  if (typeof expression === "string") {
    const value = scope[expression] ?? constants[expression];
    if (value === undefined) throw new Error(`Letra sem valor: ${expression}`);
    return value;
  }
  const { operation, parts } = expression;
  if (operation === "soma") {
    const [first, last] = [parts[1], parts[2]].map((part) => Math.round(evaluate(part, scope)));
    let total = 0;
    for (let k = first; k <= last; k++) total += evaluate(parts[0], { ...scope, k });
    return total;
  }
  const [a, b] = parts.map((part) => evaluate(part, scope));
  if (operation === "+") return a + b;
  if (operation === "-") return a - b;
  if (operation === "*") return a * b;
  if (operation === "/") return a / b;
  if (operation === "^") return a ** b;
  return functions[operation](a, b);
}

/** Quantos valores cada forma recebe. */
const shapes = {
  curva: [1, 3], // conta com x, e o intervalo de x
  parametrica: [4, 4], // x(t), y(t), t inicial, t final
  area: [3, 3], // conta com x, e o intervalo de x
  ponto: [2, 2],
  aberto: [2, 2],
  segmento: [4, 4],
  tracejado: [4, 4],
  seta: [4, 4],
  poligono: [6, 40],
  retangulo: [4, 4], // canto inferior esquerdo, largura e altura
  circulo: [3, 3],
  disco: [3, 3],
  arco: [5, 5], // centro, raio, ângulo inicial e final em graus
  texto: [2, 2],
  entre: [4, 4], // duas contas com x, e o intervalo: pinta o espaço entre as curvas
  retangulos: [5, 5], // conta com x, intervalo, quantidade e onde medir a altura (0 esquerda, 0.5 meio, 1 direita)
  trapezios: [4, 4], // conta com x, intervalo e quantidade
  pontos: [3, 3], // conta com k, primeiro e último k: os termos de uma sequência
  nivel: [2, 9], // conta com x e y, e as alturas: curvas de nível
  campo: [3, 3], // duas contas com x e y, e a distância entre as setas
  direcoes: [2, 2], // conta com x e y que dá a inclinação, e a distância entre os traços
  superficie: [5, 5], // altura z com x e y, e os intervalos de x e de y
  superficie3: [7, 7], // x, y e z com u e v, e os intervalos de u e de v
  curva3: [5, 5], // x, y e z com t, e o intervalo de t
  poligono3: [9, 36],
  ponto3: [3, 3],
  segmento3: [6, 6],
  tracejado3: [6, 6],
  seta3: [6, 6],
  eixos3: [3, 3], // tamanho dos eixos x, y e z
} as const;

export type ShapeKind = keyof typeof shapes;
export const figureTones = ["neutro", "verde", "lilas", "ambar", "erro"] as const;
export type FigureTone = (typeof figureTones)[number];

export interface FigureShape {
  kind: ShapeKind;
  tone: FigureTone;
  values: Expression[];
  label?: string;
  /** Lugar do rótulo no plano. Sem ele, o rótulo fica junto da forma. */
  labelAt?: [Expression, Expression];
}

export interface FigureControl {
  name: string;
  min: number;
  max: number;
  start: number;
  step: number;
}

export interface Figure {
  title: string;
  x: [number, number];
  y: [number, number];
  height: number;
  axes: "xy" | "x" | "nenhum";
  /** Distância entre os números de cada eixo. Zero tira os números. */
  marks: [number, number];
  /** Os números do eixo x aparecem como frações de π. */
  inPi: boolean;
  controls: FigureControl[];
  /** Giro e altura de quem olha uma figura em 3D, em graus. */
  view: [Expression, Expression];
  readout?: string;
  frames: { caption: string; shapes: FigureShape[] }[];
}

export const figureWidth = 360;
export const figureMargin = 14;

const spacing = (range: number) => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((step) => range / step <= 8) ?? range;

export function parseFigure(source: string): Figure {
  const settings: Record<string, string> = {};
  const controls: FigureControl[] = [];
  const common: FigureShape[] = [];
  const frames: Figure["frames"] = [];
  const list = (text: string) => text.split(/\s+/).map((part) => evaluate(parseExpression(part)));

  for (const line of source.split("\n").filter((text) => text.trim())) {
    const [, head, rest] = line.match(/^([^:]+):\s*(.+)$/) ?? [];
    if (!head) throw new Error(`Linha de figura sem “:”: ${line}`);
    const [name, tone = "neutro"] = head.trim().split(/\s+/);
    if (name === "passo") {
      frames.push({ caption: rest, shapes: [] });
    } else if (name === "controle") {
      const [letter, ...numbers] = rest.split(/\s+/);
      const [min, max, start, step] = numbers.map((number) => evaluate(parseExpression(number)));
      if (step === undefined) throw new Error(`Controle incompleto: ${line}`);
      controls.push({ name: letter, min, max, start, step });
    } else if (name in shapes) {
      if (!figureTones.includes(tone as FigureTone)) throw new Error(`Cor desconhecida: ${line}`);
      const [body, label] = rest.split(/\s*\|\s*/);
      const values = body.trim().split(/\s+/).map(parseExpression);
      const [least, most] = shapes[name as ShapeKind];
      if (values.length < least || values.length > most) throw new Error(`Quantidade de valores errada: ${line}`);
      const [text, place] = label?.split(/\s*@\s*/) ?? [];
      const target = frames.at(-1)?.shapes ?? common;
      if (name === "eixos3") {
        // Três setas, com o nome na ponta.
        values.forEach((length, axis) => {
          const tip: Expression[] = [0, 0, 0];
          tip[axis] = length;
          target.push({ kind: "seta3", tone: tone as FigureTone, values: [0, 0, 0, ...tip], label: "xyz"[axis] });
        });
        continue;
      }
      target.push({
        kind: name as ShapeKind,
        tone: tone as FigureTone,
        values,
        ...(text && { label: text }),
        ...(place && { labelAt: place.split(/\s+/).map(parseExpression) as [Expression, Expression] }),
      });
    } else if (["titulo", "plano", "altura", "eixos", "marcas", "vista", "leitura"].includes(name)) {
      settings[name] = rest;
    } else {
      throw new Error(`Linha de figura desconhecida: ${line}`);
    }
  }

  if (!settings.titulo || !settings.plano) throw new Error(`Figura sem título ou plano: ${source}`);
  if (controls.length && frames.length) throw new Error(`Figura com passos e controles ao mesmo tempo: ${settings.titulo}`);
  const [x1, x2, y1, y2] = list(settings.plano);
  const axes = (settings.eixos ?? "xy") as Figure["axes"];
  const marks = settings.marcas ? (list(settings.marcas) as [number, number]) : ([spacing(x2 - x1), spacing(y2 - y1)] as [number, number]);
  // `altura: igual` usa a mesma escala nos dois eixos: o círculo sai redondo.
  const inner = figureWidth - 2 * figureMargin;
  const height = settings.altura === "igual" ? Math.round((inner * (y2 - y1)) / (x2 - x1)) + 2 * figureMargin : Number(settings.altura ?? 250);
  return {
    title: settings.titulo,
    x: [x1, x2],
    y: [y1, y2],
    height,
    axes,
    marks,
    inPi: settings.marcas?.includes("pi") ?? false,
    controls,
    view: (settings.vista ?? "35 25").split(/\s+/).map(parseExpression) as Figure["view"],
    readout: settings.leitura,
    frames: frames.length ? frames.map((frame) => ({ ...frame, shapes: [...common, ...frame.shapes] })) : [{ caption: "", shapes: common }],
  };
}

/** Navegadores divergem na última casa de seno e raiz; arredondar evita o aviso de hidratação. */
const round = (value: number) => Math.round(value * 100) / 100;

export function projection({ x, y, height }: Figure) {
  const [width, tall] = [figureWidth - 2 * figureMargin, height - 2 * figureMargin];
  return {
    toX: (value: number) => round(figureMargin + ((value - x[0]) / (x[1] - x[0])) * width),
    toY: (value: number) => round(figureMargin + ((y[1] - value) / (y[1] - y[0])) * tall),
  };
}

type Point = [number, number];

export interface Drawing {
  kind: ShapeKind;
  tone: FigureTone;
  /** Contorno, já em pixels. */
  path?: string;
  /** Lugar de um ponto. */
  at?: Point;
  arrow?: { at: Point; angle: number };
  label?: { text: string; at: Point };
}

const samples = 240;
const surfaceLines = 16;

/** Uma curva de nível: em cada quadradinho da grade, liga os lados em que a altura passa pelo valor. */
function contour(height: (x: number, y: number) => number, level: number, [x1, x2]: Point, [y1, y2]: Point): [Point, Point][] {
  const cells = 56;
  const [dx, dy] = [(x2 - x1) / cells, (y2 - y1) / cells];
  // O desvio minúsculo evita que o valor caia bem em cima de um canto.
  const grid = Array.from({ length: cells + 1 }, (_, column) => Array.from({ length: cells + 1 }, (_, row) => height(x1 + column * dx, y1 + row * dy) - level + 1e-9));
  const pieces: [Point, Point][] = [];
  for (let column = 0; column < cells; column++) {
    for (let row = 0; row < cells; row++) {
      const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
      const values = corners.map(([right, up]) => grid[column + right][row + up]);
      const crossings = corners.flatMap(([right, up], index): Point[] => {
        const next = (index + 1) % 4;
        if (values[index] > 0 === values[next] > 0 || !Number.isFinite(values[index] + values[next])) return [];
        const part = values[index] / (values[index] - values[next]);
        return [[x1 + (column + right + (corners[next][0] - right) * part) * dx, y1 + (row + up + (corners[next][1] - up) * part) * dy]];
      });
      for (let index = 0; index + 1 < crossings.length; index += 2) pieces.push([crossings[index], crossings[index + 1]]);
    }
  }
  return pieces;
}

/** Transforma uma forma do plano em desenho. */
export function drawShape(figure: Figure, { kind, tone, values, label, labelAt }: FigureShape, scope: Scope): Drawing {
  const { toX, toY } = projection(figure);
  const [lowest, highest] = figure.y;
  const span = highest - lowest;
  const at = (point: Point): Point => [toX(point[0]), toY(point[1])];
  const line = (points: Point[], close = false) =>
    points.map((point, index) => `${index ? "L" : "M"}${at(point).join(" ")}`).join("") + (close ? "Z" : "");
  const between = (from: number, to: number) => Array.from({ length: samples + 1 }, (_, index) => from + ((to - from) * index) / samples);
  const numberAt = (index: number) => evaluate(values[index], scope);

  /** Curva com pausas: onde a função não existe ou salta de uma ponta à outra, o traço para. */
  const trace = (points: Point[]) => {
    let previous: Point | undefined;
    let result = "";
    for (const [px, py] of points) {
      if (!Number.isFinite(py) || !Number.isFinite(px)) {
        previous = undefined;
        continue;
      }
      const inside: Point = [px, Math.min(highest + span, Math.max(lowest - span, py))];
      const jumps = previous && Math.abs(inside[1] - previous[1]) > span * 1.2;
      result += `${previous && !jumps ? "L" : "M"}${at(inside).join(" ")}`;
      previous = inside;
    }
    return result;
  };
  const round360 = (cx: number, cy: number, radius: number, from: number, to: number): Point[] =>
    Array.from({ length: 73 }, (_, index) => {
      const angle = ((from + ((to - from) * index) / 72) * Math.PI) / 180;
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });

  /** Pontos da grade em que cabem as setas de um campo. */
  const cells = (step: number): Point[] => {
    const along = ([from, to]: Point) => Array.from({ length: Math.floor((to - from) / step + 1e-9) + 1 }, (_, index) => from + ((to - from) % step) / 2 + index * step);
    return along(figure.x).flatMap((x) => along(figure.y).map((y): Point => [x, y]));
  };
  /** Do espaço para o plano da tela. */
  const flatten = ([x, y, z]: number[]): Point => {
    const [turn, tilt] = figure.view.map((part) => (evaluate(part, scope) * Math.PI) / 180);
    return [y * Math.cos(turn) - x * Math.sin(turn), z * Math.cos(tilt) - (x * Math.cos(turn) + y * Math.sin(turn)) * Math.sin(tilt)];
  };
  const triples = () => values.flatMap((_, index) => (index % 3 ? [] : [flatten([0, 1, 2].map((axis) => numberAt(index + axis)))]));

  const drawing: Drawing = { kind, tone };
  let place: Point = [0, 0];
  let offset: Point = [0, -10];

  if (kind === "curva" || kind === "area") {
    const [from, to] = values.length === 3 ? [numberAt(1), numberAt(2)] : figure.x;
    const points = between(from, to).map((x): Point => [x, evaluate(values[0], { ...scope, x })]);
    drawing.path = kind === "curva" ? trace(points) : line([[from, 0], ...points, [to, 0]], true);
    place = points[samples / 2];
  } else if (kind === "parametrica") {
    const points = between(numberAt(2), numberAt(3)).map((t): Point => [evaluate(values[0], { ...scope, t }), evaluate(values[1], { ...scope, t })]);
    drawing.path = trace(points);
    place = points[samples / 2];
  } else if (kind === "ponto" || kind === "aberto") {
    place = [numberAt(0), numberAt(1)];
    drawing.at = at(place);
    offset = [0, -13];
  } else if (kind === "texto") {
    place = [numberAt(0), numberAt(1)];
    offset = [0, 0];
  } else if (kind === "segmento" || kind === "tracejado" || kind === "seta") {
    const [from, to]: Point[] = [[numberAt(0), numberAt(1)], [numberAt(2), numberAt(3)]];
    drawing.path = line([from, to]);
    if (kind === "seta") {
      const [[ax, ay], [bx, by]] = [at(from), at(to)];
      drawing.arrow = { at: [bx, by], angle: round((Math.atan2(by - ay, bx - ax) * 180) / Math.PI) };
    }
    place = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  } else if (kind === "poligono") {
    const points = values.flatMap((_, index): Point[] => (index % 2 ? [] : [[numberAt(index), numberAt(index + 1)]]));
    drawing.path = line(points, true);
    place = [0, 1].map((axis) => points.reduce((total, point) => total + point[axis], 0) / points.length) as Point;
    offset = [0, 0];
  } else if (kind === "retangulo") {
    const [x, y, width, height] = [0, 1, 2, 3].map(numberAt);
    drawing.path = line([[x, y], [x + width, y], [x + width, y + height], [x, y + height]], true);
    place = [x + width / 2, y + height / 2];
    offset = [0, 0];
  } else if (kind === "entre") {
    const xs = between(numberAt(2), numberAt(3));
    const [upper, lower] = [0, 1].map((index) => xs.map((x): Point => [x, evaluate(values[index], { ...scope, x })]));
    drawing.path = line([...upper, ...lower.toReversed()], true);
    place = [upper[samples / 2][0], (upper[samples / 2][1] + lower[samples / 2][1]) / 2];
    offset = [0, 0];
  } else if (kind === "retangulos" || kind === "trapezios") {
    const [from, to, count] = [numberAt(1), numberAt(2), Math.round(numberAt(3))];
    const width = (to - from) / count;
    const heightAt = (x: number) => evaluate(values[0], { ...scope, x });
    drawing.path = Array.from({ length: count }, (_, index) => {
      const x = from + index * width;
      const [left, right] = kind === "trapezios" ? [heightAt(x), heightAt(x + width)] : Array(2).fill(heightAt(x + width * numberAt(4)));
      return line([[x, 0], [x, left], [x + width, right], [x + width, 0]], true);
    }).join("");
    place = [(from + to) / 2, 0];
  } else if (kind === "pontos") {
    const [first, last] = [Math.round(numberAt(1)), Math.round(numberAt(2))];
    drawing.path = Array.from({ length: last - first + 1 }, (_, index) => {
      const [px, py] = at([first + index, evaluate(values[0], { ...scope, k: first + index })]);
      return `M${round(px - 3.2)} ${py}a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z`;
    }).join("");
  } else if (kind === "nivel") {
    const height = (x: number, y: number) => evaluate(values[0], { ...scope, x, y });
    drawing.path = values.slice(1).flatMap((level) => contour(height, evaluate(level, scope), figure.x, figure.y)).map((piece) => line(piece)).join("");
  } else if (kind === "campo") {
    const step = numberAt(2);
    const arrows = cells(step).map(([x, y]) => ({ x, y, vector: [0, 1].map((index) => evaluate(values[index], { ...scope, x, y })) }));
    const longest = Math.max(...arrows.map(({ vector: [p, q] }) => Math.hypot(p, q)).filter(Number.isFinite), 1e-9);
    drawing.path = arrows.map(({ x, y, vector: [p, q] }) => {
      const size = Math.hypot(p, q);
      if (!Number.isFinite(size) || size < longest * 1e-3) return "";
      // A raiz deixa ver as setas pequenas sem perder a ordem de tamanho.
      const scale = (0.86 * step * Math.sqrt(size / longest)) / size;
      const [[ax, ay], [bx, by]] = [at([x, y]), at([x + p * scale, y + q * scale])];
      const angle = Math.atan2(by - ay, bx - ax);
      const wing = (turn: number) => `${round(bx - 5 * Math.cos(angle + turn))} ${round(by - 5 * Math.sin(angle + turn))}`;
      return `M${ax} ${ay}L${bx} ${by}M${wing(0.5)}L${bx} ${by}L${wing(-0.5)}`;
    }).join("");
  } else if (kind === "direcoes") {
    const step = numberAt(1);
    drawing.path = cells(step).map(([x, y]) => {
      const slope = evaluate(values[0], { ...scope, x, y });
      const run = Number.isFinite(slope) ? (0.33 * step) / Math.hypot(1, slope) : 0;
      const rise = Number.isFinite(slope) ? run * slope : 0.33 * step;
      return line([[x - run, y - rise], [x + run, y + rise]]);
    }).join("");
  } else if (kind === "superficie" || kind === "superficie3") {
    const flat = kind === "superficie";
    const [u1, u2, v1, v2] = [0, 1, 2, 3].map((index) => numberAt(index + (flat ? 1 : 3)));
    const grid = Array.from({ length: surfaceLines + 1 }, (_, row) =>
      Array.from({ length: surfaceLines + 1 }, (_, column) => {
        const [u, v] = [u1 + ((u2 - u1) * row) / surfaceLines, v1 + ((v2 - v1) * column) / surfaceLines];
        return flatten(flat ? [u, v, evaluate(values[0], { ...scope, x: u, y: v })] : [0, 1, 2].map((axis) => evaluate(values[axis], { ...scope, u, v })));
      }),
    );
    drawing.path = grid.slice(1).flatMap((row, index) => row.slice(1).map((point, column) => line([grid[index][column], grid[index][column + 1], point, row[column]], true))).join("");
    place = grid[surfaceLines / 2][surfaceLines / 2];
  } else if (kind === "curva3") {
    const points = between(numberAt(3), numberAt(4)).map((t) => flatten([0, 1, 2].map((axis) => evaluate(values[axis], { ...scope, t }))));
    drawing.path = line(points);
    place = points[samples / 2];
  } else if (kind === "ponto3") {
    [place] = triples();
    drawing.at = at(place);
    offset = [0, -13];
  } else if (kind === "poligono3") {
    const points = triples();
    drawing.path = line(points, true);
    place = [0, 1].map((axis) => points.reduce((total, point) => total + point[axis], 0) / points.length) as Point;
    offset = [0, 0];
  } else if (kind === "segmento3" || kind === "tracejado3" || kind === "seta3") {
    const [from, to] = triples();
    drawing.path = line([from, to]);
    place = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    if (kind === "seta3") {
      const [[ax, ay], [bx, by]] = [at(from), at(to)];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      drawing.arrow = { at: [bx, by], angle: round((Math.atan2(by - ay, bx - ax) * 180) / Math.PI) };
      place = to;
      offset = [((bx - ax) / length) * 12, ((by - ay) / length) * 12];
    }
  } else {
    const [cx, cy, radius] = [0, 1, 2].map(numberAt);
    const [from, to] = kind === "arco" ? [numberAt(3), numberAt(4)] : [0, 360];
    drawing.path = line(round360(cx, cy, radius, from, to), kind !== "arco");
    place = [cx, cy];
    offset = [0, 0];
  }

  if (label) {
    if (labelAt) [place, offset] = [labelAt.map((part) => evaluate(part, scope)) as Point, [0, 0]];
    const [x, y] = at(place);
    drawing.label = { text: fillText(label, scope), at: [round(x + offset[0]), round(y + offset[1])] };
  }
  return drawing;
}

export const formatNumber = (value: number) =>
  (Math.abs(value) < 0.005 ? 0 : value).toLocaleString("pt-BR", { maximumFractionDigits: 2 }).replace("-", "−");

/** Troca `{a+1}` pelo valor da conta. “+ −3” vira “− 3”. */
export function fillText(text: string, scope: Scope): string {
  return text
    .replace(/\{([^}]+)\}/g, (_, source: string) => {
      const value = evaluate(parseExpression(source), scope);
      return Number.isFinite(value) ? formatNumber(value) : "não existe";
    })
    .replace(/\+ −/g, "− ");
}

/** 1,5707… → “π/2”. */
function piLabel(value: number): string {
  const [top, bottom] = [1, 2, 3, 4, 6].map((divisor) => [(value / Math.PI) * divisor, divisor]).find(([part]) => Math.abs(part - Math.round(part)) < 1e-6) ?? [value, 1];
  const times = Math.round(top);
  const name = Math.abs(times) === 1 ? "π" : `${Math.abs(times)}π`;
  return (times < 0 ? "−" : "") + name + (bottom === 1 ? "" : `/${bottom}`);
}

/** Números de um eixo, sem o zero, que ficaria em cima do cruzamento. */
export function axisMarks([from, to]: [number, number], step: number, inPi = false): { value: number; text: string }[] {
  if (!step) return [];
  const count = Math.floor((to - from) / step + 1e-9) + 1;
  const first = Math.ceil(from / step - 1e-9);
  return Array.from({ length: count + 1 }, (_, index) => (first + index) * step)
    .filter((value) => value <= to + 1e-9 && Math.abs(value) > 1e-9)
    .map((value) => ({ value, text: inPi ? piLabel(value) : formatNumber(value) }));
}
