/**
 * O programa de estudos: módulo → seção → tópico, do básico ao avançado.
 *
 * A ordem deste arquivo é a ordem de estudo. Dela saem a numeração, as páginas de
 * módulo, o breadcrumb e os botões de anterior e próximo. Um tópico só deve
 * depender do que veio antes dele ou dos pré-requisitos da tecnologia
 * (`prerequisites`, em `tracks.ts`).
 *
 * - Todo artigo aparece uma única vez, como texto: `"funcoes"`.
 * - `{ planned: "Título" }` mostra um tópico ainda sem artigo, sem criar link.
 * - `unnumbered` serve para aberturas, como “Visão geral”. Com artigo pronto, use
 *   `{ article: "slug", unnumbered: true }`.
 * - Módulos recebem números romanos em sequência. `number` recomeça a contagem.
 * - As seções são numeradas de forma contínua entre os módulos. Sem `title`, os
 *   tópicos ficam direto no módulo.
 */
interface PlannedTopic {
  planned: string;
  unnumbered?: boolean;
}

interface OpeningArticle {
  article: string;
  unnumbered: true;
}

interface ModuleOutline {
  title: string;
  number?: number;
  sections: readonly {
    title?: string;
    topics: readonly (string | PlannedTopic | OpeningArticle)[];
  }[];
}

/** Uma chave para cada tecnologia e para cada área com conceitos gerais. */
export const curriculum = {
  // Fundamentos da Programação
  "git-github": [
    {
      title: "Fundamentos do Git",
      sections: [
        { title: "Registro de mudanças", topics: ["commits-no-git"] },
        { title: "Trabalho em paralelo", topics: ["branches-e-merge"] },
      ],
    },
    {
      title: "Colaboração no GitHub",
      sections: [
        { title: "Revisão de código", topics: ["pull-requests"] },
      ],
    },
  ],
  "html-css": [
    {
      title: "Fundamentos do HTML",
      sections: [
        { title: "Estrutura da página", topics: ["estrutura-html"] },
      ],
    },
    {
      title: "Fundamentos do CSS",
      sections: [
        { title: "Regras e conflitos", topics: ["seletores-e-cascata"] },
        { title: "Tamanho e espaço", topics: ["box-model"] },
      ],
    },
    {
      title: "Layout",
      sections: [
        { title: "Posicionamento", topics: ["flexbox-e-grid"] },
        { title: "Adaptação às telas", topics: ["design-responsivo"] },
      ],
    },
  ],
  javascript: [
    {
      title: "Explorando a Ilha dos Fundamentos",
      sections: [
        { title: "Introdução ao JavaScript", topics: [] },
        { title: "Tipos de Dados e Variáveis", topics: ["variaveis-e-tipos"] },
        { title: "Operadores e Expressões", topics: [] },
        { title: "Controle de Fluxo", topics: ["condicionais", "lacos-de-repeticao"] },
      ],
    },
    {
      title: "Erguendo os Pilares da Programação",
      sections: [
        { title: "Funções em Profundidade", topics: ["funcoes", "escopo-e-closures"] },
        { title: "Arrays e Objetos", topics: ["arrays-e-objetos"] },
        { title: "Módulos e Organização", topics: ["modulos-es"] },
      ],
    },
    {
      title: "Domando a Magia da Orientação a Objetos",
      sections: [
        { title: "Fundamentos de POO", topics: [] },
        { title: "Objetos no JavaScript", topics: [] },
        { title: "Prototype", topics: [] },
        { title: "Classes", topics: [] },
        { title: "Herança e Polimorfismo", topics: [] },
        { title: "Composição", topics: [] },
        { title: "Boas Práticas", topics: [] },
      ],
    },
    {
      title: "A Vida Selvagem do Navegador",
      sections: [
        { title: "DOM (Document Object Model)", topics: [] },
        { title: "Eventos", topics: [] },
        { title: "Web APIs Essenciais", topics: [] },
      ],
    },
    {
      title: "Navegando pelos Mares da Assincronia",
      sections: [
        { title: "Paralelismo e Concorrência", topics: ["event-loop"] },
        { title: "Callbacks", topics: [] },
        { title: "Promises", topics: ["promises-e-async-await"] },
        { title: "Async/Await", topics: [] },
        { title: "Requisições entre Front e Back", topics: [] },
      ],
    },
    {
      title: "Tratamento de Erros e Debugging",
      sections: [
        { title: "try / catch / finally", topics: [] },
        { title: "Erros personalizados (Error, TypeError, RangeError etc.)", topics: [] },
        { title: "throw", topics: [] },
        { title: "Uso de console e debugger", topics: [] },
        { title: "DevTools no navegador", topics: [] },
      ],
    },
    {
      title: "Laboratório da Qualidade de Código",
      sections: [
        {
          title: "Testes Automatizados",
          topics: [
            { planned: "Testes unitários: Jest, Vitest, Mocha, Chai" },
            { planned: "Testes de integração e mocks" },
            { planned: "Testes E2E com Cypress ou Playwright" },
          ],
        },
        {
          title: "Qualidade e Manutenção",
          topics: [
            { planned: "ESLint e regras comuns" },
            { planned: "Prettier para formatação" },
            { planned: "Husky, lint-staged, commitlint" },
            { planned: "Convenções de código (Airbnb, Standard)" },
          ],
        },
      ],
    },
    {
      title: "Otimização e Performance",
      sections: [
        { title: "Gerenciamento de Memória", topics: [] },
        { title: "Debounce, Throttle", topics: [] },
        { title: "Lazy loading, prefetch e preconnect", topics: [] },
        { title: "Memoização", topics: [] },
        { title: "Renderização e reflow/repaint", topics: [] },
        { title: "Uso de memória", topics: [] },
        { title: "Web Workers", topics: [] },
      ],
    },
    {
      title: "Conceitos Avançados e Reflexivos",
      sections: [
        { title: "Currying e composição de funções", topics: [] },
        { title: "Imutabilidade e programação funcional", topics: [] },
        { title: "Generators e Iterators", topics: [] },
        { title: "Proxy e Reflect", topics: [] },
        { title: "Symbol e metadata", topics: [] },
      ],
    },
    {
      title: "Estruturas de dados complexas",
      sections: [
        { title: "Notação Big-O", topics: [] },
        { title: "Algoritmos de Ordenação", topics: [] },
        { title: "Vetores", topics: [] },
        { title: "Recursão", topics: [] },
        { title: "Filas", topics: [] },
        { title: "Filas de Prioridade", topics: [] },
        { title: "Pilhas", topics: [] },
        { title: "Deques", topics: [] },
        { title: "Listas Encadeadas", topics: [] },
        { title: "Árvores Binárias", topics: [] },
        { title: "Grafos", topics: [] },
      ],
    },
  ],
  typescript: [
    {
      title: "Comece pelo Começo: O que é TypeScript?",
      sections: [
        { title: "Por que TypeScript?", topics: [] },
        { title: "Diferença entre JavaScript e TypeScript", topics: [] },
        { title: "Instalação do TypeScript na prática", topics: [] },
        { title: "Compilando seu primeiro código (tsc)", topics: [] },
      ],
    },
    {
      title: "Fundamentos Sólidos: Tipos em TypeScript",
      sections: [
        { title: "Tipos primitivos (string, number, boolean, null, undefined)", topics: ["tipos-basicos"] },
        { title: "Tipagem de arrays e objetos", topics: [] },
        { title: "Tipos literais e enums", topics: [] },
        { title: "Union e Intersection Types", topics: [] },
        { title: "Type Aliases vs Interfaces", topics: ["tipagem-estrutural"] },
        { title: "any, unknown, never, void: o que significam?", topics: [] },
      ],
    },
    {
      title: "Mão na Massa: Funções com Tipos",
      sections: [
        { title: "Declarando funções com tipos", topics: [] },
        { title: "Tipando parâmetros e retorno", topics: [] },
        { title: "Funções anônimas e arrow functions", topics: [] },
        { title: "Parâmetros opcionais e default", topics: [] },
        { title: "Overloads de função", topics: [] },
      ],
    },
    {
      title: "Dominando Objetos e Classes",
      sections: [
        { title: "Classes e Construtores", topics: [] },
        { title: "Modificadores de acesso (public, private, protected)", topics: [] },
        { title: "Herança e Polimorfismo", topics: [] },
        { title: "implements e extends", topics: [] },
        { title: "Interfaces com classes", topics: [] },
      ],
    },
    {
      title: "Genéricos: Escreva Código Reutilizável",
      sections: [
        { title: "O que são Generics?", topics: ["generics"] },
        { title: "Funções genéricas", topics: [] },
        { title: "Interfaces e classes genéricas", topics: [] },
        { title: "Constraints: limitando generics", topics: [] },
      ],
    },
    {
      title: "Segurança no Código com Type Narrowing",
      sections: [
        { title: "Type Guards", topics: [] },
        { title: "in, instanceof, typeof", topics: [] },
        { title: "Uniões Discriminadas (Discriminated Unions)", topics: ["unioes-discriminadas"] },
      ],
    },
    {
      title: "Interoperabilidade: Integrando com JavaScript",
      sections: [
        { title: "Usando bibliotecas JS em projetos TS", topics: [] },
        { title: "Arquivos .d.ts e tipos de terceiros", topics: [] },
        { title: "Instalação de tipos com @types", topics: [] },
      ],
    },
    {
      title: "Subindo de Nível: Conceitos Avançados",
      sections: [
        { title: "Mapped Types", topics: [] },
        { title: "Conditional Types (T extends U ? X : Y)", topics: [] },
        { title: "Utility Types (Partial, Pick, Omit, Record)", topics: [] },
        { title: "Inferência avançada com infer", topics: [] },
        { title: "Template Literal Types", topics: [] },
        { title: "Decoradores", topics: [] },
      ],
    },
  ],
  "fundamentos-da-programacao": [
    {
      title: "Paradigmas de programação",
      sections: [
        {
          title: "Formas de organizar um programa",
          topics: [
            "programacao-orientada-a-objetos",
            "programacao-funcional",
          ],
        },
      ],
    },
    {
      title: "Estruturas de dados",
      sections: [
        { title: "Estruturas lineares", topics: ["listas-encadeadas"] },
        { title: "Árvores", topics: ["arvores-binarias-de-busca"] },
      ],
    },
  ],

  // Front-End
  react: [
    {
      title: "Fundamentos do React",
      sections: [
        { title: "Componentes", topics: ["componentes-e-props"] },
        { title: "Interatividade", topics: ["estado-no-react"] },
      ],
    },
    {
      title: "Sincronização com o exterior",
      sections: [
        { title: "Efeitos", topics: ["efeitos-no-react"] },
      ],
    },
  ],
  nextjs: [
    {
      title: "Estrutura da aplicação",
      sections: [
        { title: "Rotas", topics: ["app-router"] },
      ],
    },
    {
      title: "Renderização",
      sections: [
        { title: "Servidor e cliente", topics: ["server-components"] },
        { title: "Momento da renderização", topics: ["estrategias-de-renderizacao"] },
      ],
    },
  ],

  // Back-End
  "back-end": [
    {
      title: "Comunicação na web",
      sections: [
        { title: "Protocolos", topics: ["http"] },
      ],
    },
  ],
  nodejs: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "Projeto e pacotes", topics: ["npm-e-pacotes"] },
        { title: "Servidores", topics: ["servidor-http-no-node"] },
      ],
    },
    {
      title: "Aplicações em produção",
      sections: [
        { title: "Configuração", topics: ["variaveis-de-ambiente"] },
        { title: "Processamento de dados", topics: ["streams"] },
      ],
    },
  ],
  nestjs: [
    {
      title: "Estrutura da aplicação",
      sections: [
        { title: "Módulos e rotas", topics: ["modulos-do-nestjs", "controladores-do-nestjs"] },
      ],
    },
    {
      title: "Regras e validação",
      sections: [
        { title: "Dependências", topics: ["injecao-de-dependencia"] },
        { title: "Entrada de dados", topics: ["validacao-com-dto"] },
      ],
    },
  ],

  // Bibliotecas e Complementos
  sass: [
    {
      title: "Fundamentos do Sass",
      sections: [
        { title: "Sintaxe", topics: ["variaveis-e-aninhamento-no-sass"] },
        { title: "Reutilização", topics: ["mixins-e-modulos-no-sass"] },
      ],
    },
  ],
  "styled-components": [
    {
      title: "Fundamentos do Styled Components",
      sections: [
        { title: "Componentes", topics: ["componentes-estilizados"] },
        { title: "Temas", topics: ["temas-no-styled-components"] },
      ],
    },
  ],
  tailwindcss: [
    {
      title: "Fundamentos do Tailwind CSS",
      sections: [
        { title: "Utilitários", topics: ["classes-utilitarias"] },
        { title: "Personalização", topics: ["tema-no-tailwind"] },
      ],
    },
  ],
  threejs: [
    {
      title: "Fundamentos do Three.js",
      sections: [
        { title: "Primeira cena", topics: ["cena-camera-e-renderizador"] },
        { title: "Movimento", topics: ["animacao-no-threejs"] },
      ],
    },
  ],
  redis: [
    {
      title: "Fundamentos do Redis",
      sections: [
        { title: "Chaves e valores", topics: ["chaves-e-expiracao-no-redis"] },
        { title: "Tipos de dados", topics: ["estruturas-do-redis"] },
      ],
    },
  ],
  bullmq: [
    {
      title: "Fundamentos de filas",
      sections: [
        { title: "Tarefas e workers", topics: ["filas-de-tarefas"] },
        { title: "Tratamento de falhas", topics: ["novas-tentativas-no-bullmq"] },
      ],
    },
  ],
  rabbitmq: [
    {
      title: "Fundamentos do RabbitMQ",
      sections: [
        { title: "Roteamento", topics: ["exchanges-e-filas"] },
        { title: "Entrega confiável", topics: ["confirmacao-de-mensagens"] },
      ],
    },
  ],
  websocket: [
    {
      title: "WebSocket",
      sections: [
        { title: "Protocolo", topics: ["conexao-websocket"] },
      ],
    },
    {
      title: "Socket.IO",
      sections: [
        { title: "Grupos de conexões", topics: ["salas-no-socket-io"] },
      ],
    },
  ],
  grpc: [
    {
      title: "Fundamentos do gRPC",
      sections: [
        { title: "Contrato", topics: ["protocol-buffers"] },
        { title: "Comunicação", topics: ["chamadas-grpc"] },
      ],
    },
  ],

  // Banco de Dados
  sql: [
    {
      title: "Consultas",
      sections: [
        { title: "Leitura", topics: ["select-e-filtros"] },
        { title: "Combinação e resumo", topics: ["join", "agregacao-com-group-by"] },
      ],
    },
    {
      title: "Modelagem e acesso",
      sections: [
        { title: "Modelagem", topics: ["normalizacao"] },
        { title: "Desempenho", topics: ["indices"] },
      ],
    },
    {
      title: "Consultas avançadas",
      sections: [
        { title: "Composição", topics: ["cte"] },
      ],
    },
  ],
  postgresql: [
    {
      title: "Fundamentos do PostgreSQL",
      sections: [
        { title: "Estrutura dos dados", topics: ["tabelas-e-restricoes"] },
        { title: "Consistência", topics: ["transacoes"] },
      ],
    },
    {
      title: "Recursos avançados",
      sections: [
        { title: "Dados flexíveis", topics: ["jsonb"] },
        { title: "Análise de consultas", topics: ["plano-de-execucao"] },
      ],
    },
  ],
  mongodb: [
    {
      title: "Fundamentos do MongoDB",
      sections: [
        { title: "Leitura e gravação", topics: ["documentos-e-colecoes"] },
        { title: "Modelagem", topics: ["modelagem-de-documentos"] },
      ],
    },
    {
      title: "Análise e operação",
      sections: [
        { title: "Agregação", topics: ["pipeline-de-agregacao"] },
        { title: "Alta disponibilidade", topics: ["replica-set"] },
      ],
    },
  ],

  // CI/CD
  "ci-cd": [
    {
      title: "Fundamentos de CI/CD",
      sections: [
        { title: "Conceitos fundamentais", topics: ["integracao-e-entrega-continuas"] },
      ],
    },
  ],
  "github-actions": [
    {
      title: "Automação do repositório",
      sections: [
        { title: "Workflows", topics: ["workflow-do-github-actions"] },
        { title: "Segurança", topics: ["segredos-no-github-actions"] },
      ],
    },
  ],
  argocd: [
    {
      title: "Entrega contínua com Argo CD",
      sections: [
        { title: "Modelo de entrega", topics: ["gitops"] },
        { title: "Operação", topics: ["sincronizacao-no-argo-cd"] },
      ],
    },
  ],

  // Infraestrutura & DevOps
  docker: [
    {
      title: "Fundamentos da containerização",
      sections: [
        { topics: ["conteineres"] },
      ],
    },
    { title: "Instalação, ambiente e Docker CLI", sections: [] },
    {
      title: "Imagens e Dockerfile",
      sections: [
        { topics: ["camadas-de-imagem"] },
      ],
    },
    { title: "BuildKit e engenharia de build", sections: [] },
    { title: "Ciclo de vida, configuração e recursos", sections: [] },
    { title: "Docker Networking", sections: [] },
    { title: "Storage e persistência", sections: [] },
    {
      title: "Docker Compose",
      sections: [
        { topics: ["docker-compose"] },
      ],
    },
    { title: "Registries e distribuição de imagens", sections: [] },
    { title: "Segurança e DevSecOps", sections: [] },
    { title: "Performance e otimização de containers", sections: [] },
    { title: "Observabilidade e troubleshooting", sections: [] },
    { title: "CI/CD e automação", sections: [] },
    { title: "Orquestração e ecossistema Docker", sections: [] },
    { title: "Projetos práticos e consolidação", sections: [] },
  ],
  kubernetes: [
    { title: "Fundamentos de orquestração", sections: [] },
    { title: "Arquitetura interna do Kubernetes", sections: [] },
    { title: "Kubernetes API, manifests e kubectl", sections: [] },
    {
      title: "Pods e workloads",
      sections: [
        { topics: ["pods-e-deployments"] },
      ],
    },
    { title: "Namespaces, configuração e secrets", sections: [] },
    {
      title: "Networking e Services",
      sections: [
        { topics: ["services-no-kubernetes"] },
      ],
    },
    { title: "Ingress, Gateway API e tráfego externo", sections: [] },
    { title: "Storage e workloads stateful", sections: [] },
    { title: "Scheduling e gerenciamento de recursos", sections: [] },
    { title: "Scaling e capacity planning", sections: [] },
    { title: "Segurança, identidade e controle de acesso", sections: [] },
    { title: "Helm, Kustomize e configuração declarativa", sections: [] },
    { title: "CI/CD, GitOps e estratégias de deploy", sections: [] },
    { title: "Observabilidade e SRE", sections: [] },
    { title: "Troubleshooting e performance", sections: [] },
    { title: "Administração, upgrades e disaster recovery", sections: [] },
    { title: "Extensibilidade e programação de Kubernetes", sections: [] },
    { title: "Service Mesh e networking avançado", sections: [] },
    { title: "Amazon EKS e Kubernetes em cloud", sections: [] },
    { title: "FinOps, arquitetura de produção e platform engineering", sections: [] },
    { title: "Projetos práticos e consolidação", sections: [] },
  ],
  terraform: [
    {
      title: "Fundamentos de Infrastructure as Code",
      sections: [
        { topics: ["infraestrutura-como-codigo"] },
      ],
    },
    { title: "HCL e configuração", sections: [] },
    { title: "Providers, resources e data sources", sections: [] },
    { title: "CLI e ciclo de execução", sections: [] },
    {
      title: "State, backends e locking",
      sections: [
        { topics: ["estado-do-terraform"] },
      ],
    },
    { title: "Módulos reutilizáveis", sections: [] },
    { title: "Ambientes e arquitetura IaC", sections: [] },
    { title: "Segurança e governança", sections: [] },
    { title: "Testes, qualidade e troubleshooting", sections: [] },
    { title: "CI/CD e automação", sections: [] },
    { title: "Terraform na AWS", sections: [] },
    { title: "Terraform na GCP e Azure", sections: [] },
    { title: "Projetos e consolidação", sections: [] },
  ],
  ansible: [
    { title: "Fundamentos de automação e Ansible", sections: [] },
    { title: "Inventories e conectividade", sections: [] },
    { title: "YAML, variáveis e templates", sections: [] },
    { title: "Comandos e módulos", sections: [] },
    { title: "Playbooks e controle de execução", sections: [] },
    { title: "Roles, collections e organização", sections: [] },
    { title: "Secrets e segurança", sections: [] },
    { title: "Automação de infraestrutura e aplicações", sections: [] },
    { title: "Performance, testes e troubleshooting", sections: [] },
    { title: "CI/CD e automação corporativa", sections: [] },
    { title: "Projetos práticos e consolidação", sections: [] },
  ],
  aws: [
    {
      title: "Fundamentos da AWS",
      sections: [
        { title: "Identidade e acesso", topics: ["iam-na-aws"] },
        { title: "Armazenamento", topics: ["amazon-s3"] },
        { title: "Computação", topics: ["aws-lambda"] },
      ],
    },
  ],
  gcp: [
    { title: "Fundamentos do Google Cloud e arquitetura", sections: [] },
    { title: "Identidade, projetos e governança", sections: [] },
    { title: "Networking e conectividade", sections: [] },
    { title: "Compute Engine", sections: [] },
    { title: "Containers e Kubernetes", sections: [] },
    {
      title: "Serverless e APIs",
      sections: [
        { topics: ["cloud-run"] },
      ],
    },
    { title: "Storage e distribuição", sections: [] },
    { title: "Bancos de dados e caching", sections: [] },
    { title: "Mensageria e integração", sections: [] },
    { title: "Segurança e DevSecOps", sections: [] },
    { title: "Observabilidade e SRE", sections: [] },
    { title: "IaC, CI/CD e platform engineering", sections: [] },
    {
      title: "Data engineering, analytics e AI",
      sections: [
        { topics: ["bigquery"] },
      ],
    },
    { title: "Resiliência e FinOps", sections: [] },
    { title: "Arquiteturas e projetos", sections: [] },
  ],
  azure: [
    { title: "Fundamentos do Microsoft Azure e arquitetura", sections: [] },
    {
      title: "Identidade, organização e governança",
      sections: [
        { topics: ["microsoft-entra-id"] },
      ],
    },
    { title: "Networking e conectividade", sections: [] },
    { title: "Virtual Machines e compute", sections: [] },
    { title: "Containers e Kubernetes", sections: [] },
    {
      title: "Serverless, aplicações e APIs",
      sections: [
        { topics: ["azure-app-service"] },
      ],
    },
    { title: "Storage e distribuição de conteúdo", sections: [] },
    { title: "Bancos de dados e caching", sections: [] },
    { title: "Mensageria e arquitetura orientada a eventos", sections: [] },
    { title: "Segurança e DevSecOps", sections: [] },
    { title: "Observabilidade e SRE", sections: [] },
    { title: "IaC, CI/CD e platform engineering", sections: [] },
    { title: "Data engineering, analytics e AI", sections: [] },
    { title: "Resiliência, recuperação e FinOps", sections: [] },
    { title: "Arquiteturas e projetos", sections: [] },
  ],

  // Observabilidade e Qualidade
  "observabilidade-e-qualidade": [
    {
      title: "Fundamentos de observabilidade",
      sections: [
        { title: "Sinais", topics: ["logs-metricas-e-traces"] },
      ],
    },
  ],
  opentelemetry: [
    {
      title: "Instrumentação",
      sections: [
        { title: "Traces", topics: ["rastreamento-distribuido"] },
        { title: "Emissão de sinais", topics: ["instrumentacao-com-opentelemetry"] },
      ],
    },
    {
      title: "Coleta",
      sections: [
        { title: "Processamento e envio", topics: ["opentelemetry-collector"] },
      ],
    },
  ],
  "prometheus-grafana": [
    {
      title: "Métricas",
      sections: [
        { title: "Coleta", topics: ["metricas-do-prometheus"] },
        { title: "Consultas", topics: ["promql"] },
      ],
    },
    {
      title: "Painéis e alertas",
      sections: [
        { title: "Visualização", topics: ["paineis-no-grafana"] },
        { title: "Notificação", topics: ["alertas-no-prometheus"] },
      ],
    },
  ],
  sonarqube: [
    {
      title: "Qualidade contínua",
      sections: [
        { title: "Análise do código", topics: ["analise-com-sonarqube"] },
        { title: "Critérios de aprovação", topics: ["quality-gate"] },
      ],
    },
  ],

  // Arquitetura de Software
  "arquitetura-de-software": [
    {
      title: "Design Patterns",
      sections: [
        { title: "Introdução", topics: ["introducao-a-design-patterns"] },
        {
          title: "Padrões Criacionais",
          topics: [
            { article: "introducao-aos-padroes-criacionais", unnumbered: true },
            "singleton",
            "factory-method",
            "abstract-factory",
            "builder",
            "prototype",
            "dependency-injection",
          ],
        },
        {
          title: "Padrões Estruturais",
          topics: [
            { article: "introducao-aos-padroes-estruturais", unnumbered: true },
            "module",
            "adapter",
            "facade",
            "proxy",
            "decorator",
            "composite",
            "bridge",
          ],
        },
        {
          title: "Padrões Comportamentais",
          topics: [
            { article: "introducao-aos-padroes-comportamentais", unnumbered: true },
            "strategy",
            "chain-of-responsibility",
            "observer",
            "command",
            "template-method",
            "state",
            "mediator",
          ],
        },
        { title: "Fixação", topics: ["fixacao-de-design-patterns"] },
        {
          title: "Princípios",
          topics: [
            "dry",
            "kiss",
            "yagni",
            "solid",
          ],
        },
      ],
    },
    {
      title: "Organização do código",
      sections: [
        { title: "Camadas", topics: ["arquitetura-em-camadas"] },
      ],
    },
    {
      title: "Divisão do sistema",
      sections: [
        { title: "Estilos de arquitetura", topics: ["monolito-e-microsservicos"] },
        { title: "Comunicação entre serviços", topics: ["api-gateway", "arquitetura-orientada-a-eventos"] },
      ],
    },
    {
      title: "Sistemas distribuídos",
      sections: [
        { title: "Tolerância a falhas", topics: ["idempotencia", "circuit-breaker"] },
      ],
    },
  ],

  // Engenharia de Performance
  "engenharia-de-performance": [
    {
      title: "Fundamentos de engenharia de performance",
      sections: [
        {
          title: "Conceitos fundamentais",
          topics: [
            { planned: "Visão geral", unnumbered: true },
            { planned: "Latência (Latency)" },
            { planned: "Throughput (Vazão)" },
            { planned: "Response Time (Tempo de resposta)" },
            { planned: "Service Time (Tempo de atendimento)" },
            { planned: "Wait Time (Tempo de espera)" },
            { planned: "Utilização (Utilization)" },
            { planned: "Saturação (Saturation)" },
            { planned: "Capacidade (Capacity)" },
            { planned: "Eficiência (Efficiency)" },
            { planned: "Escalabilidade (Scalability)" },
            { planned: "Elasticidade (Elasticity)" },
            { planned: "Disponibilidade (Availability)" },
            { planned: "Resiliência (Resilience)" },
            { planned: "Performance percebida (Perceived Performance)" },
            { planned: "Lei de Little (Little’s Law)" },
            { planned: "Relação entre todos os conceitos" },
            { planned: "Exemplo completo: análise de performance" },
            { planned: "Metodologias de monitoramento" },
            { planned: "Formulário de engenharia de performance" },
            { planned: "Resumo mental e laboratório interativo" },
          ],
        },
        {
          title: "Métricas e objetivos",
          topics: [
            { planned: "Visão geral", unnumbered: true },
            { planned: "Média (Mean)" },
            { planned: "Mediana (Median)" },
            "percentis-de-latencia",
            { planned: "Variância (Variance)" },
            { planned: "Desvio padrão (Standard Deviation)" },
            { planned: "Histograma (Histogram)" },
            { planned: "Tail Latency" },
            { planned: "SLI — Service Level Indicator" },
            { planned: "SLO — Service Level Objective" },
            { planned: "SLA — Service Level Agreement" },
            { planned: "Error Budget (Orçamento de erros)" },
            { planned: "Performance Budget (Orçamento de performance)" },
            { planned: "Baseline (Linha de base)" },
            { planned: "KPIs técnicos (Key Performance Indicators)" },
            { planned: "Implementação prática com TypeScript e Prometheus" },
            { planned: "Estudo de caso — API de checkout em produção" },
            { planned: "Formulário de consulta rápida" },
            { planned: "Exercícios práticos" },
            { planned: "Laboratório interativo" },
          ],
        },
        {
          title: "Modelos matemáticos",
          topics: [
            { planned: "Visão geral", unnumbered: true },
            { planned: "Convenções e símbolos", unnumbered: true },
            { planned: "Lei de Little (Little’s Law)" },
            { planned: "Lei de Amdahl (Amdahl’s Law)" },
            { planned: "Lei de Gustafson (Gustafson’s Law)" },
            { planned: "Teoria das filas (Queueing Theory)" },
            { planned: "Taxa de chegada (Arrival Rate)" },
            { planned: "Taxa de serviço (Service Rate)" },
            { planned: "Tempo de espera (Wait Time)" },
            { planned: "Utilização de recursos (Resource Utilization)" },
            { planned: "Capacidade máxima (Maximum Capacity)" },
            { planned: "Speedup" },
            { planned: "Eficiência paralela (Parallel Efficiency)" },
            { planned: "Universal Scalability Law (USL)" },
            { planned: "Comparação dos modelos" },
            { planned: "Estudo de caso — pipeline de eventos" },
            { planned: "Implementações práticas em TypeScript" },
            { planned: "Guia de fórmulas para consulta rápida" },
            { planned: "Exercícios resolvidos" },
            { planned: "Laboratório interativo" },
          ],
        },
        {
          title: "Metodologia de otimização",
          topics: [
            { planned: "Visão geral", unnumbered: true },
            { planned: "Ciclo de otimização", unnumbered: true },
            { planned: "Definição de hipóteses" },
            { planned: "Medição inicial (Baseline Measurement)" },
            { planned: "Identificação de gargalos (Bottleneck Analysis)" },
            { planned: "Critical Path (Caminho crítico)" },
            { planned: "Root Cause Analysis (RCA)" },
            { planned: "Método USE (Utilization, Saturation, Errors)" },
            { planned: "Método RED (Rate, Errors, Duration)" },
            { planned: "Análise de trade-offs" },
            { planned: "Otimização incremental" },
            { planned: "Comparação antes e depois" },
            { planned: "Regressão de performance" },
            { planned: "Custo de oportunidade (Opportunity Cost)" },
            { planned: "Estudo de caso completo — Checkout NestJS em AWS" },
            { planned: "Aplicações no frontend, Node.js e Three.js" },
            { planned: "Playbook operacional e templates" },
            { planned: "Formulário de consulta rápida" },
            { planned: "Exercícios resolvidos" },
            { planned: "Laboratório interativo" },
          ],
        },
      ],
    },
    {
      title: "Algoritmos, estruturas de dados e complexidade",
      sections: [
        { title: "Análise assintótica", topics: ["complexidade-big-o"] },
        { title: "Estruturas de dados", topics: [] },
        { title: "Algoritmos fundamentais", topics: ["busca-binaria"] },
        { title: "Algoritmos para alto desempenho", topics: [] },
      ],
    },
    { title: "Arquitetura de computadores e sistemas operacionais", sections: [] },
    { title: "JavaScript e TypeScript de alta performance", sections: [] },
    { title: "Redes, protocolos e performance web", sections: [] },
    { title: "Browser internals e rendering pipeline", sections: [] },
    { title: "Otimização de frontend e assets", sections: [] },
    // A lista de origem passa do módulo VII para o IX.
    { title: "React: estado, dados e interfaces complexas", number: 9, sections: [] },
    { title: "Next.js: arquitetura e estratégias de renderização", sections: [] },
    { title: "Next.js: caching, assets e produção", sections: [] },
    { title: "Node.js internals e runtime", sections: [] },
    { title: "Node.js: APIs, I/O e otimização avançada", sections: [] },
    { title: "NestJS: arquitetura e ciclo de requisição", sections: [] },
    { title: "NestJS: escalabilidade, microsserviços e processamento assíncrono", sections: [] },
    {
      title: "Bancos de dados: fundamentos e modelagem",
      sections: [
        { topics: ["consultas-n-mais-1"] },
      ],
    },
    { title: "PostgreSQL de alta performance", sections: [] },
    { title: "MongoDB de alta performance", sections: [] },
    {
      title: "Redis, Valkey e estratégias de caching",
      sections: [
        { topics: ["cache"] },
      ],
    },
    { title: "Sistemas distribuídos e arquitetura de alta performance", sections: [] },
    { title: "Observabilidade e análise de gargalos", sections: [] },
    { title: "Benchmarking, testes de carga e capacity planning", sections: [] },
    { title: "Infraestrutura, cloud e FinOps", sections: [] },
    { title: "Segurança, disponibilidade e performance", sections: [] },
    { title: "Bônus: animações, UX e frontend avançado", sections: [] },
    { title: "Bônus: Three.js e computação gráfica para web", sections: [] },
    { title: "Bônus: React Three Fiber e experiências 3D", sections: [] },
    { title: "Projetos práticos e consolidação", sections: [] },
  ],

  // Variantes do Programador
  matematica: [
    {
      title: "Lógica",
      sections: [
        { title: "Verdadeiro e falso", topics: ["logica-booleana"] },
      ],
    },
    {
      title: "Números",
      sections: [
        { title: "Crescimento", topics: ["potencias-e-logaritmos"] },
        { title: "Incerteza", topics: ["probabilidade"] },
      ],
    },
  ],
  "trafego-pago": [
    {
      title: "Fundamentos de tráfego pago",
      sections: [
        { title: "Estrutura dos anúncios", topics: ["campanhas-e-leilao"] },
        { title: "Análise de resultados", topics: ["metricas-de-anuncios"] },
      ],
    },
    {
      title: "Medição",
      sections: [
        { title: "Conversões", topics: ["rastreamento-de-conversoes"] },
      ],
    },
  ],
  python: [
    {
      title: "Fundamentos do Python",
      sections: [
        { title: "Primeiros passos", topics: ["sintaxe-do-python"] },
        { title: "Coleções", topics: ["listas-e-dicionarios"] },
      ],
    },
    {
      title: "Recursos avançados",
      sections: [
        { title: "Processamento sob demanda", topics: ["geradores-em-python"] },
      ],
    },
  ],
  cpp: [
    {
      title: "Fundamentos do C++",
      sections: [
        { title: "Primeiros passos", topics: ["compilacao-em-cpp"] },
      ],
    },
    {
      title: "Memória",
      sections: [
        { title: "Acesso a valores", topics: ["referencias-e-ponteiros"] },
        { title: "Gestão de recursos", topics: ["raii-em-cpp"] },
      ],
    },
  ],
  lua: [
    {
      title: "Fundamentos da Lua",
      sections: [
        { title: "Primeiros passos", topics: ["sintaxe-da-lua"] },
        { title: "Estrutura de dados", topics: ["tabelas-em-lua"] },
      ],
    },
    {
      title: "Objetos",
      sections: [
        { title: "Metatabelas", topics: ["metatabelas-em-lua"] },
      ],
    },
  ],
} as const satisfies Record<string, readonly ModuleOutline[]>;
