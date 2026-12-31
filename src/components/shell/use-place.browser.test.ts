import { afterEach, expect, it, vi } from "vitest";

const place = { area: "ci-cd" as const, crumbs: [{ label: "CI/CD" }] };
const html = (data?: string) => vi.stubGlobal("document", { getElementById: () => (data ? { dataset: { place: data } } : null) });

vi.mock("react", () => ({ useSyncExternalStore: (_: unknown, read: () => unknown) => read() }));

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

it("lê o lugar escrito no HTML e só muda quando a página muda", async () => {
  html(JSON.stringify(place));
  const { publishPlace, usePlace } = await import("./use-place.browser");
  const first = usePlace();
  expect(first).toEqual(place);
  publishPlace({ ...place });
  expect(usePlace()).toBe(first);
  publishPlace({ crumbs: [{ label: "Visão geral" }] });
  expect(usePlace().crumbs[0].label).toBe("Visão geral");
});

it("sem o lugar no HTML, a trilha fica vazia em vez de quebrar", async () => {
  html();
  const { usePlace } = await import("./use-place.browser");
  expect(usePlace()).toEqual({ crumbs: [] });
});
