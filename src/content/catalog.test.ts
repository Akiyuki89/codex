import ts from "typescript";
import { describe, expect, it } from "vitest";
import { visuals } from "@/components/diagrams/registry";
import { allConcepts, allDomains, allTracks, concepts, features, generalModulesOf, linkTo, modulesOf, publishedModules, searchIndex, stepOf, tracksOf } from "./catalog";
import { domains } from "./domains";
import { navigation } from "./navigation";
import { resolveStep } from "./career-steps";
import { allCareers, careerFamilies, findCareer, tastes } from "./careers";
import { cardFor, cardsOf, headingId, headingsOf, parseTree, readText, textSlugs, type TreeNode } from "./texts";
import { tracks } from "./tracks";
import { curriculum } from "./curriculum";
import { domainSlugs, type TrackSlug } from "./types";
import { pagesOf } from "@/lib/trail";
import { readRecaps } from "./recaps";

const hrefs = new Set(searchIndex.map((entry) => entry.href));

describe("integridade do catálogo", () => {
  it("usa a mesma chave e slug, em formato de URL e sem repetição", () => {
    for (const [key, item] of [...Object.entries(concepts), ...Object.entries(domains), ...Object.entries(tracks)]) {
      expect(item.slug).toBe(key);
      expect(item.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(hrefs.size).toBe(allConcepts.length + allDomains.length + allTracks.length + publishedModules.length + allCareers.length + 3);
  });

  it("não deixa área vazia nem visual sem registro", () => {
    for (const domain of allDomains) {
      expect(tracksOf(domain.slug).length + generalModulesOf(domain.slug).length, domain.slug).toBeGreaterThan(0);
      expect(visuals[domain.visual]).toBeDefined();
    }
  });

  it("só tem links para rotas existentes", () => {
    expect(navigation.map((area) => area.slug)).toEqual(["formacoes", ...domainSlugs]);
    const links = navigation.flatMap(pagesOf);
    expect(new Set([...links, "/indice-a-z", "/sobre"])).toEqual(hrefs);
    links.forEach((href) => expect(hrefs.has(href), href).toBe(true));
    allTracks.forEach((track) => {
      track.prerequisites.forEach((slug) => expect(hrefs.has(linkTo(slug).href), `${track.slug}: ${slug}`).toBe(true));
    });
    features.forEach((feature) => expect(concepts[feature.concept]).toBeDefined());
  });

  it("não usa itálico em Markdown, que as páginas não interpretam", () => {
    allConcepts.forEach((concept) => {
      // Nomes alternativos podem ser código, como `*ngIf`.
      const prose = JSON.stringify(concept, (key, value) => (["samples", "sample", "result", "aliases", "keywords"].includes(key) ? undefined : value));
      expect(prose.replace(/`[^`]*`/g, ""), concept.slug).not.toMatch(/\*\p{L}[^*]*\*/u);
    });
  });

  it("tem um arquivo de texto para cada artigo de texto livre", () => {
    const authored = allConcepts.filter((concept) => "authored" in concept).map((concept) => concept.slug);
    expect(textSlugs().sort()).toEqual(authored.sort());
  });

  it("separa avisos seguidos com uma linha em branco, senão o segundo aparece como texto", () => {
    const glued = textSlugs().filter((slug) => {
      const text = readText(slug);
      // Quase nenhum texto chega à parte cara, que tira os blocos de código.
      return /^>.*\n> \[!/m.test(text) && /^>.*\n> \[!/m.test(text.replace(/^```[\s\S]*?^```/gm, ""));
    });
    expect(glued).toEqual([]);
    // Lê todos os artigos do disco: com a máquina ocupada, passa dos 5 s de costume.
  }, 30_000);

  it("tem um resumo curto para cada artigo, usado no fim do módulo", () => {
    const recaps = readRecaps();
    expect(recaps.map(([slug]) => slug).sort()).toEqual(allConcepts.map((concept) => concept.slug).sort());
    for (const [slug, points] of recaps) {
      expect(points.length, slug).toBeGreaterThan(0);
      for (const point of points) {
        expect(point.length, `${slug}: ${point}`).toBeLessThanOrEqual(240);
        // A página só interpreta crases.
        expect(point.split("`").length % 2, `${slug}: ${point}`).toBe(1);
        expect(point.replace(/`[^`]*`/g, ""), slug).not.toMatch(/\*|\]\(/);
      }
    }
  });

  it("tem uma ficha para cada item das árvores de pastas, e vice-versa", () => {
    const pathsOf = (nodes: TreeNode[]): string[] => nodes.flatMap((node) => [node.path, ...pathsOf(node.children)]);
    const trees = textSlugs().flatMap((slug) => [...readText(slug).matchAll(/^```arvore ([^\n]+)\n([\s\S]*?)^```/gm)]);
    expect(trees.length).toBeGreaterThan(0);
    for (const [, article, source] of trees) {
      const files = cardsOf(readText(article));
      const linked = pathsOf(parseTree(source)).map((path) => cardFor(path, files) ?? path);
      expect(files.sort(), article).toEqual([...new Set(linked)].sort());
    }
  });

  it("coloca cada artigo em um único módulo, na sua tecnologia ou área", () => {
    expect(new Set(allConcepts).size).toBe(allConcepts.length);
    expect(allConcepts).toHaveLength(Object.keys(concepts).length);
    publishedModules.forEach(({ trail, articles }) => {
      articles.forEach((concept) => expect(concept.track ?? concept.domain, concept.slug).toBe(trail));
    });
    allTracks.forEach((track) => expect(curriculum[track.slug].length, track.slug).toBeGreaterThan(0));
  });

  it("leva cada passo das formações a uma página que existe", () => {
    expect(new Set(allCareers.map(({ slug }) => slug)).size).toBe(allCareers.length);
    const slugs = [...allCareers, ...careerFamilies].map(({ slug }) => slug);
    slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
    for (const { slug, path, similar } of allCareers) {
      expect(path.length, slug).toBeGreaterThan(2);
      expect(new Set(path.map(({ title }) => title)).size, slug).toBe(path.length);
      for (const { title, steps, project } of path) {
        expect(new Set(steps).size, `${slug}: ${title}`).toBe(steps.length);
        if (project) expect(steps).toContain(project);
        for (const step of steps) {
          const { href } = resolveStep(step);
          if (href) expect(hrefs.has(href), `${slug}: ${step}`).toBe(true);
        }
      }
      similar.forEach(({ career }) => expect(career !== slug && findCareer(career), `${slug}: ${career}`).toBeTruthy());
    }
    tastes.forEach(({ careers }) => careers.forEach((slug) => expect(findCareer(slug), slug).toBeDefined()));
  });

  it("numera módulos, seções e tópicos", () => {
    const performance = modulesOf("engenharia-de-performance");
    expect(performance.map((module) => module.label).slice(5, 9)).toEqual([
      "Módulo VI",
      "Módulo VII",
      "Módulo IX",
      "Módulo X",
    ]);
    expect(performance.at(-1)!.label).toBe("Módulo XXIX");
    // As seções continuam de um módulo para o outro, e os tópicos recomeçam.
    expect(performance[1].sections.map((section) => section.number)).toEqual([5, 6, 7, 8]);
    const [opening, latency] = performance[0].sections[0].topics;
    expect(opening).toEqual({ title: "Visão geral" });
    expect(latency).toEqual({ title: "Latência (Latency)", number: 1 });
    expect(performance[0].sections[1].topics[3].concept).toBe(concepts["percentis-de-latencia"]);
  });

  it("junta os submódulos em um módulo", () => {
    const [preCalculus, calculus] = modulesOf("matematica");
    expect(calculus).toMatchObject({ title: "Cálculo", label: "Módulo II", href: "/modulos/matematica-2", sections: [] });
    expect(calculus.submodules[1]).toMatchObject({ label: "Submódulo II.2", href: "/modulos/matematica-2-2", parent: calculus });
    expect(calculus.articles).toEqual(calculus.submodules.flatMap(({ articles }) => articles));
    // O estudo atravessa os submódulos sem interrupção.
    expect(stepOf(preCalculus.articles.at(-1)!).next).toBe(calculus.articles[0]);
    expect(stepOf(calculus.submodules[0].articles.at(-1)!).next).toBe(calculus.submodules[1].articles[0]);
  });

  it("não tem pré-requisitos circulares", () => {
    const visit = (slug: TrackSlug, path: TrackSlug[]) => {
      expect(path, [...path, slug].join(" → ")).not.toContain(slug);
      tracks[slug].prerequisites.forEach((required) => {
        const next = required in tracks ? (required as TrackSlug) : concepts[required as keyof typeof concepts].track;
        if (next) visit(next, [...path, slug]);
      });
    };
    allTracks.forEach((track) => visit(track.slug, []));
  });

  it("liga cada artigo ao anterior e ao próximo da área", () => {
    expect(stepOf(concepts.funcoes)).toMatchObject({
      module: { label: "Módulo II", href: "/modulos/javascript-2" },
      section: { number: 5, title: "Funções em Profundidade" },
      topic: { number: 1 },
      previous: concepts["retorno-antecipado-em-javascript"],
      next: concepts["arrow-functions-e-function"],
    });
    expect(stepOf(concepts["quick-sort"]).next).toBe(concepts["heap-sort"]);
    expect(stepOf(concepts["planilha-em-javascript-desempenho-e-entrega"]).next).toBe(concepts["o-que-e-typescript"]);
    expect(stepOf(concepts.http).next).toBe(concepts["api-do-tempo"]);
    expect(stepOf(concepts["api-do-tempo-desempenho-e-entrega"]).next).toBe(concepts["introducao-ao-nodejs"]);
    allConcepts.forEach((concept) => {
      const { next } = stepOf(concept);
      if (next) expect(stepOf(next).previous).toBe(concept);
    });
  });

  it.each(allConcepts.map((concept) => [concept.slug, concept] as const))(
    "%s está completo",
    (_, concept) => {
      expect(concept.related.length).toBeGreaterThan(0);
      expect(concept.related).not.toContain(concept.slug);
      expect(new Set(concept.related).size).toBe(concept.related.length);
      if (concept.track) expect(tracks[concept.track].domain).toBe(concept.domain);
      if ("authored" in concept) {
        const text = readText(concept.slug);
        const headings = headingsOf(text).map(headingId);
        expect(headings.length).toBeGreaterThan(0);
        expect(new Set(headings).size).toBe(headings.length);
        expect(text.replace(/^```[\s\S]*?^```/gm, ""), "o título vem do catálogo").not.toMatch(/^# /m);
        const links = [...text.matchAll(/\]\((\/[^)#]*)/g)].map((match) => match[1]);
        links.forEach((href) => expect(hrefs.has(href), href).toBe(true));
        return;
      }
      const lists = [concept.whatItIs, concept.problem, concept.howItWorks, concept.whenToUse, concept.limitations];
      lists.forEach((list) => expect(list.length).toBeGreaterThan(0));
      expect(concept.example.samples.length).toBeGreaterThan(0);
      expect(concept.example.result).not.toBe("");
      if (typeof concept.visual === "string") expect(visuals[concept.visual]).toBeDefined();
    },
  );
});

describe("exemplos executáveis", () => {
  const samples = allConcepts.flatMap((concept) => {
    if ("authored" in concept) return [];
    const { samples, result } = concept.example;
    return samples
      .filter((sample) => !sample.external && ["TypeScript", "JavaScript"].includes(sample.language))
      .map((sample) => [concept.slug, sample.code, result] as const);
  });
  const AsyncFunction = (async () => {}).constructor as FunctionConstructor;

  it.each(samples)("%s imprime o resultado publicado", async (_, code, result) => {
    const { outputText } = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022 } });
    const lines: string[] = [];
    const log = (...values: unknown[]) => lines.push(values.map(String).join(" "));
    await new AsyncFunction("console", outputText)({ log });
    await new Promise((resolve) => setTimeout(resolve, 40)); // temporizadores dos exemplos
    expect(lines.join("\n")).toBe(result);
  });
});
