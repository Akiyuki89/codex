import { describe, expect, it } from "vitest";
import { readText, textSlugs } from "@/content/texts";
import { pieceHeight, stage, type Scene } from "./scene";
import { scenes } from "./scenes";

/** Textos em que cada animação aparece. Montado uma vez: são milhares de cenas e de textos. */
const textsByScene = new Map<string, string[]>();
for (const slug of textSlugs()) {
  const ids = new Set([...readText(slug).matchAll(/```animacao\n(.+?)\n```/g)].map(([, id]) => id));
  for (const id of ids) textsByScene.set(id, [...(textsByScene.get(id) ?? []), slug]);
}

it("tem cena para toda animação citada nos textos", () => {
  expect([...textsByScene.keys()].filter((id) => !(id in scenes))).toEqual([]);
});

describe.each(Object.entries(scenes) as [string, Scene][])("cena %s", (id, { pieces, frames }) => {
  const box = (places: Scene["frames"][number]["places"], piece: string) => {
    const [x, y] = places[piece];
    const [w, h] = [pieces[piece].width / 2, pieceHeight(pieces[piece]) / 2];
    return { left: x - w, right: x + w, top: y - h, bottom: y + h };
  };

  it("mostra o problema antes da solução", () => {
    expect(frames.map(({ good }) => good)).toEqual([false, false, true, true]);
  });

  it("usa todas as peças, com nomes que cabem nelas", () => {
    const used = new Set(frames.flatMap(({ places }) => Object.keys(places)));
    expect([...used].sort()).toEqual(Object.keys(pieces).sort());
    for (const { label, width } of Object.values(pieces)) expect(label.length * 7.6 + 8, label).toBeLessThanOrEqual(width);
  });

  it.each(frames.map((frame, index) => [index + 1, frame] as const))("passo %i cabe no palco, sem peças sobrepostas", (_, { places, links = [] }) => {
    const ids = Object.keys(places);
    for (const piece of ids) {
      const { left, right, top, bottom } = box(places, piece);
      expect(Math.min(left, top), piece).toBeGreaterThanOrEqual(4);
      expect(right, piece).toBeLessThanOrEqual(stage.width - 4);
      expect(bottom, piece).toBeLessThanOrEqual(stage.height - 4);
    }
    ids.forEach((a, index) =>
      ids.slice(index + 1).forEach((b) => {
        const [one, two] = [box(places, a), box(places, b)];
        const apart = one.right < two.left || two.right < one.left || one.bottom < two.top || two.bottom < one.top;
        const nested = [[one, two], [two, one]].some(
          ([outer, inner]) => outer.left < inner.left && outer.right > inner.right && outer.top + 24 < inner.top && outer.bottom > inner.bottom,
        );
        expect(apart || ((pieces[a].group || pieces[b].group) && nested), `${a} e ${b}`).toBe(true);
      }),
    );
    for (const { from, to } of links) expect(ids).toEqual(expect.arrayContaining([from, to]));
  });

  it("aparece em um único texto", () => {
    expect(textsByScene.get(id) ?? []).toHaveLength(1);
  });
});
