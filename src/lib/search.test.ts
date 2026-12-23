import { describe, expect, it } from "vitest";
import { searchIndex } from "@/content/catalog";
import { normalize, searchEntries } from "./search";

const titles = (query: string) => searchEntries(searchIndex, query).map((entry) => entry.title);

describe("normalize", () => {
  it("ignora caixa, acentos, pontuação e espaços extras", () => {
    expect(normalize("  Árvores  Binárias ")).toBe("arvores binarias");
    expect(normalize("Big-O")).toBe("big o");
    expect(normalize("CONTÊINERES")).toBe("conteineres");
    expect(normalize("O(n log n)")).toBe("o n log n");
  });
});

describe("searchEntries", () => {
  it.each([
    ["arvore", "Árvores binárias de busca"],
    ["POO", "Programação orientada a objetos"],
    ["oop", "Programação orientada a objetos"],
    ["EDA", "Arquitetura orientada a eventos"],
    ["event-driven", "Arquitetura orientada a eventos"],
    ["Big-O", "Complexidade Big O"],
    ["big o", "Complexidade Big O"],
    ["indice", "Índices"],
    ["redes", "HTTP"],
    ["js", "JavaScript"],
    ["useState", "Estado no React"],
    ["n+1", "Consultas N+1"],
    ["s3", "Amazon S3"],
    ["k8s", "Kubernetes"],
    ["docker", "Docker"],
    ["git", "Git & GitHub"],
    ["github", "Git & GitHub"],
    ["github actions", "GitHub Actions"],
    ["argocd", "Argo CD"],
    ["ci/cd", "CI/CD"],
    ["terraform", "Terraform"],
    ["html", "HTML & CSS"],
    ["css", "HTML & CSS"],
    ["scss", "Sass/SCSS"],
    ["tailwind", "Tailwind CSS"],
    ["three.js", "Three.js"],
    ["redis", "Redis"],
    ["bull", "Bull & BullMQ"],
    ["rabbitmq", "RabbitMQ"],
    ["socket.io", "WebSocket & Socket.IO"],
    ["grpc", "gRPC"],
    ["dry", "DRY"],
    ["kiss", "KISS"],
    ["yagni", "YAGNI"],
    ["solid", "SOLID"],
    ["singleton", "Singleton"],
    ["module", "Module"],
    ["adapter", "Adapter"],
    ["facade", "Facade"],
    ["proxy", "Proxy"],
    ["decorator", "Decorator"],
    ["composite", "Composite"],
    ["bridge", "Bridge"],
    ["abstract factory", "Abstract Factory"],
    ["builder", "Builder"],
    ["prototype", "Prototype"],
    ["dependency injection", "Dependency Injection"],
    ["factory", "Factory Method"],
    ["padroes estruturais", "Introdução aos Padrões Estruturais"],
    ["padroes comportamentais", "Introdução aos Padrões Comportamentais"],
    ["padroes criacionais", "Introdução aos Padrões Criacionais"],
    ["srp", "SOLID"],
    ["design patterns", "Introdução a Design Patterns"],
    ["strategy", "Strategy"],
    ["chain of responsibility", "Chain of Responsibility"],
    ["observer", "Observer"],
    ["command", "Command"],
    ["template method", "Template Method"],
    ["state", "State"],
    ["mediator", "Mediator"],
    ["matematica", "Matemática"],
    ["trafego pago", "Tráfego Pago"],
    ["python", "Linguagem Python"],
    ["c++", "Linguagem C++"],
    ["lua", "Linguagem Lua"],
    ["variantes", "Variantes do Programador"],
    ["bibliotecas", "Bibliotecas e Complementos"],
    ["otel", "OpenTelemetry"],
    ["grafana", "Prometheus & Grafana"],
    ["sonar", "SonarQube"],
    ["observabilidade", "Observabilidade e Qualidade"],
    ["sql", "Linguagem SQL"],
    ["front end", "Front-End"],
    ["encapsulamento", "Programação orientada a objetos"],
  ])("%s traz primeiro %s", (query, expected) => {
    expect(titles(query)[0]).toBe(expected);
  });

  it("coloca correspondência exata antes de prefixo", () => {
    const entry = { kind: "conceito" as const, domain: "X", keywords: [] };
    const entries = [
      { ...entry, href: "/a", title: "Filas de prioridade", aliases: [] },
      { ...entry, href: "/b", title: "Outro", aliases: ["filas"] },
      { ...entry, href: "/c", title: "Perfilas", aliases: [] },
    ];
    expect(searchEntries(entries, "Filas").map((item) => item.href)).toEqual(["/b", "/a", "/c"]);
  });

  it("encontra pela área", () => {
    expect(titles("fundamentos")).toEqual(
      expect.arrayContaining(["Fundamentos da Programação", "JavaScript", "TypeScript"]),
    );
  });

  it("deixa os módulos por último", () => {
    const kinds = searchEntries(searchIndex, "fundamentos", 50).map((entry) => entry.kind);
    expect(kinds.indexOf("modulo")).toBeGreaterThan(0);
    expect(kinds.slice(kinds.indexOf("modulo")).every((kind) => kind === "modulo")).toBe(true);
  });

  it("devolve lista vazia sem consulta ou sem correspondência", () => {
    expect(titles("   ")).toEqual([]);
    expect(titles("-")).toEqual([]);
    expect(titles("xilofone")).toEqual([]);
  });
});
