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
    ["EDA", "Introdução à Arquitetura Orientada a Eventos"],
    ["event-driven", "Introdução à Arquitetura Orientada a Eventos"],
    ["Big-O", "Complexidade Big O"],
    ["big o", "Complexidade Big O"],
    ["indice", "Índices"],
    ["redes", "HTTP"],
    ["js", "JavaScript"],
    ["useState", "useState"],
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
    ["html", "HTML"],
    ["css", "CSS"],
    ["scss", "Sass/SCSS"],
    ["tailwind", "Tailwind CSS"],
    ["three.js", "Three.js"],
    ["redis", "Redis"],
    ["bull", "Bull & BullMQ"],
    ["rabbitmq", "RabbitMQ"],
    ["socket.io", "WebSocket & Socket.IO"],
    ["grpc", "gRPC"],
    ["opentelemetry collector", "OpenTelemetry Collector"],
    ["traceparent", "Contexto e baggage"],
    ["tail sampling", "Sampling e controle de volume"],
    ["sampling", "Sampling e controle de volume"],
    ["jaeger", "Jaeger para traces"],
    ["oidc no github actions", "OIDC: acessar a nuvem sem guardar senha"],
    ["workflow_dispatch", "Execução manual e agendada"],
    ["github actions", "GitHub Actions"],
    ["graphql", "GraphQL"],
    ["azure", "Azure"],
    ["aks", "Azure Kubernetes Service (AKS)"],
    ["entra id", "Microsoft Entra ID"],
    ["azure functions", "Azure Functions"],
    ["cosmos db", "Azure Cosmos DB"],
    ["bicep", "Bicep"],
    ["kql", "KQL (Kusto Query Language)"],
    ["cheat sheet azure cli", "Cheat sheet: Azure CLI"],
    ["log analytics", "Azure Monitor"],
    ["gcp", "GCP"],
    ["gke", "Google Kubernetes Engine (GKE)"],
    ["cloud run", "Cloud Run"],
    ["bigquery", "BigQuery"],
    ["pub/sub", "Pub/Sub"],
    ["compute engine", "Compute Engine"],
    ["cloud sql", "Cloud SQL"],
    ["spanner", "Cloud Spanner"],
    ["cheat sheet gcloud", "Cheat sheet: gcloud"],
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
    ["mvc", "Introdução à Arquitetura MVC"],
    ["estrutura de pastas", "Estrutura de pastas"],
    ["conceitos do mvc", "Conceitos do MVC"],
    ["hexagonal", "Introdução à Arquitetura Hexagonal"],
    ["ports and adapters", "Introdução à Arquitetura Hexagonal"],
    ["driven adapter", "Conceitos da Hexagonal"],
    ["ddd", "Introdução ao DDD"],
    ["agregado", "Conceitos do DDD"],
    ["conceitos da eda", "Conceitos da EDA"],
    ["outbox", "Outbox pattern / inbox pattern"],
    ["multitenant", "Introdução à Arquitetura Multi-Tenant"],
    ["multi-tenant", "Introdução à Arquitetura Multi-Tenant"],
    ["rls", "Row Level Security"],
    ["conceitos da multi-tenant", "Conceitos da Multi-Tenant"],
    ["microsservicos", "Introdução à Arquitetura de Microsserviços"],
    ["estrutura base dos microsservicos", "Estrutura base dos Microsserviços"],
    ["bubble sort", "Bubble Sort"],
    ["ordenacao por bolha", "Bubble Sort"],
    ["ordenacao por selecao", "Selection Sort"],
    ["ordenacao por insercao", "Insertion Sort"],
    ["shellsort", "Shell Sort"],
    ["mergesort", "Merge Sort"],
    ["quicksort", "Quick Sort"],
    ["conceitos dos microsservicos", "Conceitos dos Microsserviços"],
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
    ["go", "Linguagem Go"],
    ["rust", "Linguagem Rust"],
    ["vue", "Vue.js"],
    ["argo cd", "Argo CD"],
    ["golang", "Linguagem Go"],
    ["ownership", "Ownership: cada valor tem um dono"],
    ["tokio", "Tokio: o motor do async"],
    ["golang", "Linguagem Go"],
    ["variantes", "Variantes do Programador"],
    ["lideranca", "Manual da Idempotência do Rei"],
    ["cio", "Manual da Idempotência do Rei"],
    ["lider para liderados", "O Comandante e sua Tropa"],
    ["jogo dos tronos", "O Jogo dos Tronos"],
    ["cinco variaveis", "As 5 Variáveis"],
    ["lideranca servidora", "Servant Leadership (Liderança Servidora)"],
    ["conway", "Lei de Conway"],
    ["estudos de caso", "Estudos de Caso de Empresas de Tecnologia"],
    ["governanca de tecnologia", "Introdução à Governança, Liderança e Gestão de Tecnologia"],
    ["triade", "A Tríade Tecnológica"],
    ["adr", "Architecture Decision Records (ADR)"],
    ["dri", "Directly Responsible Individual (DRI)"],
    ["mvp", "Minimum Viable Product (MVP)"],
    ["slo", "SLI, SLO & SLA"],
    ["cinco porques", "5 Whys"],
    ["pragmatismo", "Pragmatismo Arquitetural"],
    ["idempotencia", "Idempotência"],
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
    expect(titles("fundamentos")[0]).toBe("Fundamentos da Programação");
    const all = searchEntries(searchIndex, "fundamentos", searchIndex.length).map(({ title }) => title);
    expect(all).toEqual(expect.arrayContaining(["JavaScript", "TypeScript"]));
  });

  it("deixa os módulos por último", () => {
    const kinds = searchEntries(searchIndex, "fundamentos", searchIndex.length).map((entry) => entry.kind);
    expect(kinds.indexOf("modulo")).toBeGreaterThan(0);
    expect(kinds.slice(kinds.indexOf("modulo")).every((kind) => kind === "modulo")).toBe(true);
  });

  it("devolve lista vazia sem consulta ou sem correspondência", () => {
    expect(titles("   ")).toEqual([]);
    expect(titles("-")).toEqual([]);
    expect(titles("xilofone")).toEqual([]);
  });
});
