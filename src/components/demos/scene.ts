/** Formato das animações por passos. As coordenadas são o centro de cada peça no palco. */
export const stage = { width: 360, height: 250 };

export type SceneTone = "neutro" | "verde" | "lilas" | "erro";

/** `group` é uma caixa com o nome no topo, desenhada atrás das outras peças. */
export interface Piece {
  label: string;
  width: number;
  height?: number;
  group?: boolean;
}

export interface SceneLink {
  from: string;
  to: string;
  tone: SceneTone;
  label?: string;
}

export interface Frame {
  good: boolean;
  caption: string;
  /** Peças visíveis neste passo. As demais somem. */
  places: Record<string, [x: number, y: number, tone?: SceneTone]>;
  links?: SceneLink[];
}

export interface Scene {
  title: string;
  /** Só explica uma sequência, sem comparar um jeito ruim com um melhor. Tira o selo e o vermelho dos passos. */
  neutral?: boolean;
  pieces: Record<string, Piece>;
  frames: Frame[];
}

export const pieceHeight = ({ height = 32 }: Piece) => height;
