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
 * - `{ reference: "slug", title: "Título" }` aponta para um artigo que mora em outro módulo.
 * - Módulos recebem números romanos em sequência. `number` recomeça a contagem.
 * - As seções são numeradas de forma contínua entre os módulos. Sem `title`, os
 *   tópicos ficam direto no módulo.
 */
interface PlannedTopic {
  planned: string;
  unnumbered?: boolean;
}

interface OpeningArticle<Slug> {
  article: Slug;
  unnumbered: true;
}

interface ReferenceTopic<Slug> {
  reference: Slug;
  title: string;
}

export interface ModuleOutline<Slug extends string = string> {
  title: string;
  number?: number;
  sections: readonly {
    title?: string;
    /** Tradução ou explicação curta do título. */
    subtitle?: string;
    topics: readonly (Slug | PlannedTopic | OpeningArticle<Slug> | ReferenceTopic<Slug>)[];
  }[];
}

/** Uma chave para cada tecnologia e para cada área com conceitos gerais. */
export const curriculum = {
  // Fundamentos da Programação
  linux: [
    {
      title: "Fundamentos do Linux",
      sections: [
        {
          topics: [
            "o-que-e-o-linux",
            "distribuicoes-linux",
            "terminal-shell-e-console",
            "wsl",
            "estrutura-de-diretorios",
            "arquivos-e-links",
          ],
        },
      ],
    },
    {
      title: "Linha de comando e shell",
      sections: [
        {
          topics: [
            "anatomia-de-um-comando",
            "navegacao-e-arquivos",
            "leitura-de-arquivos",
            "pipes-e-redirecionamentos",
            "grep-e-find",
            "sed-e-awk",
            "aspas-e-variaveis-no-shell",
            "jobs-e-tmux",
            "vim-e-nano",
            "shell-script",
          ],
        },
      ],
    },
    {
      title: "Administração de sistema",
      sections: [
        {
          title: "Usuários e permissões",
          topics: [
            "usuarios-e-grupos",
            "permissoes-no-linux",
            "permissoes-especiais-e-acl",
          ],
        },
        {
          title: "Programas e serviços",
          topics: [
            "gerenciamento-de-pacotes",
            "processos-no-linux",
            "sinais-e-prioridade",
            "systemd-e-servicos",
            "criando-um-servico-systemd",
            "logs-no-linux",
          ],
        },
        {
          title: "Armazenamento",
          topics: [
            "disco-e-armazenamento",
            "montagem-e-fstab",
            "lvm-e-raid",
          ],
        },
      ],
    },
    {
      title: "Networking",
      sections: [
        {
          topics: [
            "fundamentos-de-rede-no-linux",
            "comandos-de-rede",
            "curl-e-wget",
            "dns-no-linux",
            "configuracao-de-rede",
            "ssh",
            "tuneis-e-transferencia-por-ssh",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          topics: [
            "seguranca-basica-do-servidor",
            "firewall-no-linux",
            "ssh-seguro",
            "selinux-e-apparmor",
            "auditoria-e-fail2ban",
          ],
        },
      ],
    },
    {
      title: "Virtualização e containers",
      sections: [
        {
          topics: [
            "maquinas-virtuais-no-linux",
            "namespaces-do-linux",
            "cgroups",
            "containers-no-linux",
          ],
        },
      ],
    },
    {
      title: "Automação e IaC",
      sections: [
        {
          topics: [
            "automacao-no-linux",
            "cron",
            "systemd-timers",
            "cloud-init",
          ],
        },
      ],
    },
    {
      title: "Monitoramento e observabilidade",
      sections: [
        {
          topics: [
            "metodo-use",
            "cpu-e-load-average",
            "memoria-swap-e-oom",
            "disco-e-rede-em-numeros",
            "node-exporter-e-alertas",
          ],
        },
      ],
    },
    {
      title: "Kernel e system programming",
      sections: [
        {
          topics: [
            "kernel-e-boot",
            "modulos-e-sysctl",
            "chamadas-de-sistema",
            "fork-e-exec",
            "descritores-de-arquivo",
            "memoria-virtual",
            "ebpf",
          ],
        },
      ],
    },
    {
      title: "Troubleshooting avançado",
      sections: [
        {
          topics: [
            "metodo-de-diagnostico",
            "servidor-lento",
            "servico-fora-do-ar",
            "disco-cheio",
            "permissao-negada",
            "strace-lsof-e-tcpdump",
            "perf-e-flame-graphs",
          ],
        },
      ],
    },
    {
      title: "High availability e disaster recovery",
      sections: [
        {
          topics: [
            "backup-e-restore",
            "ferramentas-de-backup",
            "alta-disponibilidade",
            "balanceamento-e-failover",
            "quorum-e-split-brain",
            "recuperacao-de-desastres",
          ],
        },
      ],
    },
    {
      title: "Cloud e DevOps",
      sections: [
        {
          topics: [
            "linux-na-nuvem",
            "provisionando-um-servidor",
            "nginx-como-proxy-reverso",
            "deploy-em-um-servidor-linux",
          ],
        },
      ],
    },
    {
      title: "Especialização por área",
      sections: [
        {
          topics: [
            "linux-para-back-end",
            "linux-para-devops-e-sre",
            "linux-para-seguranca",
            "linux-para-bancos-de-dados",
            "linux-para-kernel-e-embarcados",
            "certificacoes-de-linux",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-comandos-linux",
          ],
        },
      ],
    },
  ],
  "git-github": [
    {
      title: "Fundamentos do controle de versão",
      sections: [
        {
          topics: [
            "o-que-e-git",
            "as-tres-areas-do-git",
            "configuracao-inicial-do-git",
            "criar-e-clonar-repositorios",
          ],
        },
      ],
    },
    {
      title: "Operações básicas",
      sections: [
        {
          topics: [
            "commits-no-git",
            "status-e-diff",
            "gitignore",
            "historico-e-inspecao",
            "mover-remover-e-restaurar",
          ],
        },
      ],
    },
    {
      title: "Operações intermediárias",
      sections: [
        {
          topics: [
            "branches-no-git",
            "branches-e-merge",
            "conflitos-de-merge",
            "desfazer-no-git",
            "git-revert",
            "stash-no-git",
            "tags-no-git",
          ],
        },
      ],
    },
    {
      title: "Branching avançado",
      sections: [
        {
          topics: [
            "rebase-no-git",
            "rebase-ou-merge",
            "rebase-interativo",
            "force-push-com-seguranca",
            "cherry-pick",
            "git-worktree",
          ],
        },
      ],
    },
    {
      title: "Colaboração e remotes",
      sections: [
        {
          topics: [
            "autenticacao-no-github",
            "remotos-no-git",
            "fetch-pull-e-push",
            "forks",
          ],
        },
      ],
    },
    {
      title: "GitHub Platform",
      sections: [
        {
          topics: [
            "conhecendo-o-github",
            "issues-e-projects",
            "pull-requests",
            "revisao-de-codigo",
            "metodos-de-merge-no-github",
            "pull-requests-empilhados",
            "releases-no-github",
          ],
        },
      ],
    },
    {
      title: "CI/CD e automação",
      sections: [
        {
          topics: [
            "git-hooks",
            "ci-no-pull-request",
            { reference: "workflow-do-github-actions", title: "Workflows do GitHub Actions" },
            "dependabot",
            "release-automatizada",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          topics: [
            "segredos-no-repositorio",
            { reference: "segredos-no-github-actions", title: "Segredos no GitHub Actions" },
            "protecao-de-branches",
            "assinatura-de-commits",
          ],
        },
      ],
    },
    {
      title: "Ferramentas avançadas",
      sections: [
        {
          topics: [
            "git-bisect",
            "blame-e-busca-no-historico",
            "submodules-e-subtrees",
            "git-lfs",
            "repositorios-grandes",
          ],
        },
      ],
    },
    {
      title: "Workflows empresariais",
      sections: [
        {
          topics: [
            "github-flow",
            "git-flow",
            { reference: "trunk-based-development", title: "Trunk-Based Development" },
            "codeowners",
            "fila-de-merge",
            "monorepo-no-git",
          ],
        },
      ],
    },
    {
      title: "Integração e APIs",
      sections: [
        {
          topics: [
            "github-cli",
            "api-do-github",
            "webhooks-do-github",
            "github-apps",
          ],
        },
      ],
    },
    {
      title: "Migração e backup",
      sections: [
        {
          topics: [
            "backup-de-repositorios",
            "migrar-repositorios",
            "patches-no-git",
            "limpar-o-historico",
          ],
        },
      ],
    },
    {
      title: "Troubleshooting",
      sections: [
        {
          topics: [
            "push-rejeitado",
            "detached-head",
            "recuperar-commits-perdidos",
            "conflitos-complexos",
            "recuperar-o-vinculo-com-o-remoto",
            "finais-de-linha",
            "manutencao-do-git",
          ],
        },
      ],
    },
    {
      title: "Best practices e patterns",
      sections: [
        {
          topics: [
            "commits-de-respeito",
            "fluxo-profissional",
            "documentacao-do-repositorio",
          ],
        },
      ],
    },
    {
      title: "Especialização avançada",
      sections: [
        {
          topics: [
            "objetos-do-git",
            "head-e-referencias",
            "plumbing-do-git",
            "sha-256-e-git-3",
            "servidor-git-proprio",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-comandos-git",
          ],
        },
      ],
    },
  ],
  html: [
    {
      title: "Introdução ao HTML",
      sections: [
        {
          topics: [
            "o-que-e-html",
            "como-criar-uma-pagina-html",
            "tags-elementos-e-atributos",
            "comentarios-e-entidades-html",
          ],
        },
      ],
    },
    {
      title: "Estrutura do Documento HTML",
      sections: [
        {
          topics: [
            "estrutura-html",
            "codificacao-e-meta-tags",
            "titulos-e-cabecalhos",
            "paragrafos-e-divisoes",
            "listas-em-html",
            "listas-de-descricao",
            "favicon",
            "do-html-ao-dom",
          ],
        },
      ],
    },
    {
      title: "Formatação de Texto",
      sections: [
        {
          topics: [
            "formatacao-de-texto-em-html",
            "marcacao-de-texto",
            "citacao-e-codigo-em-html",
            "datas-abreviacoes-e-idioma",
            "aparencia-do-texto",
          ],
        },
      ],
    },
    {
      title: "Links e âncoras",
      sections: [
        {
          topics: [
            "links-em-html",
            "links-internos-e-externos",
            "ancoras-na-pagina",
            "links-de-contato-e-download",
          ],
        },
      ],
    },
    {
      title: "Imagens em HTML",
      sections: [
        {
          topics: [
            "imagens-em-html",
            "texto-alternativo",
            "formatos-de-imagem",
            "dimensoes-de-imagens",
            "imagens-responsivas",
            "carregamento-de-imagens",
            "mapas-de-imagens",
          ],
        },
      ],
    },
    {
      title: "Tabelas em HTML",
      sections: [
        {
          topics: [
            "tabelas-em-html",
            "cabecalhos-de-tabela",
            "mesclagem-de-celulas",
            "estilizacao-de-tabelas",
            "tabelas-responsivas",
          ],
        },
      ],
    },
    {
      title: "Formulários em HTML",
      sections: [
        {
          topics: [
            "formularios-em-html",
            "campos-de-formulario",
            "rotulos-e-grupos",
            "tipos-de-input",
            "checkbox-radio-e-campo-oculto",
            "campos-de-senha",
            "botoes-de-formulario",
            "validacao-de-formularios-em-html",
            "formularios-avancados",
          ],
        },
      ],
    },
    {
      title: "Elementos Semânticos",
      sections: [
        {
          topics: [
            "elementos-de-secao",
            "elemento-search",
            "acessibilidade-no-html",
            "aria-basico",
          ],
        },
      ],
    },
    {
      title: "Incorporando Multimídia",
      sections: [
        {
          topics: [
            "audio-em-html",
            "video-em-html",
            "legendas-de-video",
            "iframe",
            "svg-e-canvas",
          ],
        },
      ],
    },
    {
      title: "Elementos Avançados",
      sections: [
        {
          topics: [
            "details-e-acordeoes",
            "elemento-dialog",
            "popover",
            "command-e-commandfor",
            "conteudo-inativo",
            "atributos-data",
            "template-e-slot",
            "shadow-dom-declarativo",
          ],
        },
      ],
    },
    {
      title: "Publicação e Qualidade",
      sections: [
        {
          topics: [
            "scripts-na-pagina",
            "seo-e-open-graph",
            "validador-de-html",
          ],
        },
      ],
    },
  ],
  css: [
    {
      title: "Introdução ao CSS",
      sections: [
        {
          topics: [
            "o-que-e-css",
            "como-incorporar-css",
            "sintaxe-do-css",
            "historia-do-css",
          ],
        },
      ],
    },
    {
      title: "Dimensões e Unidades de Medida",
      sections: [
        {
          title: "Tamanhos",
          topics: [
            "largura-e-altura",
          ],
        },
        {
          title: "Unidades",
          topics: [
            "unidades-absolutas",
            "em-e-rem",
            "unidades-de-viewport",
            "unidades-de-linha",
            "angulo-tempo-e-resolucao",
          ],
        },
        {
          title: "Contas e ajustes",
          topics: [
            "calc-min-max-e-clamp",
            "funcoes-matematicas-do-css",
            "field-sizing",
          ],
        },
      ],
    },
    {
      title: "Seletores, Combinadores e Especificidade",
      sections: [
        {
          title: "Escolher elementos",
          topics: [
            "seletores-basicos",
            "seletores-de-atributo",
            "combinadores",
            "pseudo-classes",
            "pseudo-elementos",
            "not-is-e-where",
            "seletor-has",
          ],
        },
        {
          title: "Resolver conflitos",
          topics: [
            "heranca-no-css",
            "especificidade",
            "seletores-e-cascata",
          ],
        },
        {
          title: "Organizar as regras",
          topics: [
            "css-nesting",
            "camadas-da-cascata",
            "css-scope",
          ],
        },
      ],
    },
    {
      title: "Propriedades CSS",
      sections: [
        {
          title: "A caixa",
          topics: [
            "box-model",
            "margens-que-colapsam",
            "bordas-e-sombras",
          ],
        },
        {
          title: "Texto",
          topics: [
            "fontes-e-texto",
            "fontes-web",
            "espacamento-e-decoracao-do-texto",
            "quebra-de-texto",
            "titulos-equilibrados",
          ],
        },
        {
          title: "Cores e fundos",
          topics: [
            "cores-no-css",
            "variaveis-css",
            "cores-modernas",
            "tema-claro-e-escuro",
            "contraste-automatico",
            "fundos-no-css",
            "gradientes-no-css",
          ],
        },
        {
          title: "Imagens, tabelas e formulários",
          topics: [
            "imagens-no-css",
            "tabelas-no-css",
            "formularios-no-css",
          ],
        },
      ],
    },
    {
      title: "Layout e Posicionamento",
      sections: [
        {
          title: "Fluxo e posição",
          topics: [
            "fluxo-e-display",
            "posicionamento-css",
            "z-index-e-empilhamento",
            "overflow-e-rolagem",
            "float-e-clear",
          ],
        },
        {
          title: "Flexbox e Grid",
          topics: [
            "flexbox",
            "itens-flexiveis",
            "css-grid",
            "areas-do-grid",
            "grid-que-se-adapta",
            "flexbox-e-grid",
            "centralizar-no-css",
            "subgrid",
            "propriedades-logicas",
          ],
        },
        {
          title: "Responsividade",
          topics: [
            "design-responsivo",
            "media-queries",
            "tipografia-fluida",
            "container-queries",
            "anchor-positioning",
          ],
        },
      ],
    },
    {
      title: "CSS Avançado",
      sections: [
        {
          title: "Movimento",
          topics: [
            "transformacoes-css",
            "transicoes-css",
            "animacoes-com-keyframes",
            "animar-em-um-caminho",
          ],
        },
        {
          title: "Efeitos e desenhos",
          topics: [
            "recorte-com-clip-path",
            "filtros-e-mistura",
            "svg-com-css",
            "graficos-com-css",
          ],
        },
        {
          title: "Entradas, trocas e rolagem",
          topics: [
            "animacoes-de-entrada",
            "modais-com-css",
            "view-transitions",
            "animacoes-com-rolagem",
          ],
        },
        {
          title: "Valores que se calculam",
          topics: [
            "propriedades-registradas",
            "contagem-de-irmaos",
            "atributos-como-valores",
          ],
        },
      ],
    },
    {
      title: "Práticas Avançadas",
      sections: [
        {
          title: "Organização",
          topics: [
            "reset-css",
            "metodologias-css",
            "temas-no-css",
            "css-com-javascript",
          ],
        },
        {
          title: "Qualidade",
          topics: [
            "acessibilidade-visual",
            "css-no-devtools",
            "compatibilidade-no-css",
            "desempenho-de-renderizacao",
          ],
        },
      ],
    },
  ],
  javascript: [
    {
      title: "Explorando a Ilha dos Fundamentos",
      sections: [
        {
          title: "Introdução ao JavaScript",
          topics: [
            { planned: "O que é JavaScript e onde ele roda" },
            { planned: "História e versões: ECMAScript e TC39" },
            { planned: "Seu primeiro programa: console, navegador e Node.js" },
            { planned: "A tag script: defer, async e type=\"module\"" },
            { planned: "Sintaxe: instruções, blocos e ponto e vírgula" },
            { planned: "Comentários e strict mode" },
          ],
        },
        {
          title: "Tipos de Dados e Variáveis",
          topics: [
            "variaveis-e-tipos",
            { planned: "var, let e const: qual usar" },
            { planned: "Strings e template literals" },
            { planned: "Métodos de string mais usados" },
            { planned: "Números, NaN, Infinity e BigInt" },
            { planned: "null e undefined" },
            { planned: "typeof e checagem de tipos" },
            { planned: "Conversão e coerção de tipos" },
            { planned: "Valor e referência" },
          ],
        },
        {
          title: "Operadores e Expressões",
          topics: [
            { planned: "Operadores aritméticos e de atribuição" },
            { planned: "Comparação: == e ===" },
            { planned: "Operadores lógicos e curto-circuito" },
            { planned: "Truthy e falsy" },
            { planned: "Operador ternário" },
            { planned: "Nullish coalescing (??) e optional chaining (?.)" },
            { planned: "Spread e rest (...)" },
            { planned: "Precedência de operadores" },
          ],
        },
        {
          title: "Controle de Fluxo",
          topics: [
            "condicionais",
            { planned: "switch" },
            "lacos-de-repeticao",
            { planned: "for...of e for...in" },
            { planned: "break, continue e labels" },
            { planned: "Retorno antecipado (early return)" },
          ],
        },
      ],
    },
    {
      title: "Erguendo os Pilares da Programação",
      sections: [
        {
          title: "Funções em Profundidade",
          topics: [
            "funcoes",
            { planned: "Arrow functions e function: as diferenças" },
            { planned: "Parâmetros padrão, rest e desestruturados" },
            "escopo-e-closures",
            { planned: "Hoisting e zona morta temporal" },
            { planned: "Funções de ordem superior" },
            { planned: "IIFE" },
            { planned: "O valor de this em cada tipo de função" },
            { planned: "call, apply e bind" },
          ],
        },
        {
          title: "Arrays e Objetos",
          topics: [
            "arrays-e-objetos",
            { planned: "Adicionar e remover itens: push, pop, shift, unshift e splice" },
            { planned: "map, filter e reduce" },
            { planned: "find, some, every e includes" },
            { planned: "Ordenar com sort e toSorted" },
            { planned: "Métodos que não alteram o array: toSpliced, toReversed e with" },
            { planned: "Desestruturação de arrays e objetos" },
            { planned: "Object.keys, values, entries e fromEntries" },
            { planned: "Cópia rasa e cópia profunda: spread e structuredClone" },
            { planned: "Map e Set" },
            { planned: "WeakMap e WeakSet" },
            { planned: "JSON: parse e stringify" },
            { planned: "Datas: Date, Intl e Temporal" },
            { planned: "Expressões regulares" },
          ],
        },
        {
          title: "Módulos e Organização",
          topics: [
            "modulos-es",
            { planned: "Exportação nomeada e exportação padrão" },
            { planned: "import() dinâmico" },
            { planned: "CommonJS e ES Modules" },
            { planned: "npm e package.json" },
            { planned: "Bundlers: Vite, Rollup e esbuild" },
            { planned: "Como organizar pastas e arquivos" },
          ],
        },
      ],
    },
    {
      title: "Domando a Magia da Orientação a Objetos",
      sections: [
        {
          title: "Fundamentos de POO",
          topics: [
            { planned: "Por que orientar a objetos" },
            { planned: "Abstração" },
            { planned: "Encapsulamento" },
            { planned: "Herança" },
            { planned: "Polimorfismo" },
          ],
        },
        {
          title: "Objetos no JavaScript",
          topics: [
            { planned: "Criar objetos: literal, função fábrica e Object.create" },
            { planned: "Propriedades, métodos e this" },
            { planned: "Getters e setters" },
            { planned: "Descritores de propriedade" },
            { planned: "Object.freeze, seal e preventExtensions" },
          ],
        },
        {
          title: "Prototype",
          topics: [
            { planned: "O que é o prototype" },
            { planned: "A cadeia de protótipos" },
            { planned: "Funções construtoras e new" },
            { planned: "Propriedade própria e herdada: Object.hasOwn" },
            { planned: "Por que não alterar protótipos nativos" },
          ],
        },
        {
          title: "Classes",
          topics: [
            { planned: "class e constructor" },
            { planned: "Campos públicos e campos privados (#)" },
            { planned: "Métodos e campos estáticos" },
            { planned: "Getters e setters em classes" },
            { planned: "Classes por baixo dos panos" },
          ],
        },
        {
          title: "Herança e Polimorfismo",
          topics: [
            { planned: "extends e super" },
            { planned: "Sobrescrita de métodos" },
            { planned: "instanceof" },
            { planned: "Classes abstratas em JavaScript" },
            { planned: "Duck typing" },
          ],
        },
        {
          title: "Composição",
          topics: [
            { planned: "Composição no lugar da herança" },
            { planned: "Mixins" },
            { planned: "Delegação" },
            { planned: "Injeção de dependência sem framework" },
          ],
        },
        {
          title: "Boas Práticas",
          topics: [
            { planned: "Responsabilidade única em classes" },
            { planned: "Quando uma função basta" },
            { planned: "Sinais de alerta: classe-deus e herança profunda" },
            { planned: "SOLID no JavaScript" },
          ],
        },
      ],
    },
    {
      title: "A Vida Selvagem do Navegador",
      sections: [
        {
          title: "DOM (Document Object Model)",
          topics: [
            { planned: "O que é o DOM" },
            { planned: "Selecionar elementos: querySelector e querySelectorAll" },
            { planned: "Alterar texto, atributos, classes e estilos" },
            { planned: "Criar, inserir e remover elementos" },
            { planned: "Percorrer a árvore: pais, filhos e irmãos" },
            { planned: "textContent, innerHTML e o risco de XSS" },
            { planned: "Atributos data-* e dataset" },
            { planned: "A tag template e o DocumentFragment" },
          ],
        },
        {
          title: "Eventos",
          topics: [
            { planned: "addEventListener e o objeto do evento" },
            { planned: "Propagação: captura e bubbling" },
            { planned: "Delegação de eventos" },
            { planned: "preventDefault e stopPropagation" },
            { planned: "Eventos de mouse, teclado, toque e ponteiro" },
            { planned: "Formulários: submit, input, change e FormData" },
            { planned: "Eventos personalizados com CustomEvent" },
            { planned: "Carregamento da página: DOMContentLoaded e load" },
          ],
        },
        {
          title: "Web APIs Essenciais",
          topics: [
            { planned: "localStorage e sessionStorage" },
            { planned: "IndexedDB" },
            { planned: "Cookies no navegador" },
            { planned: "URL e URLSearchParams" },
            { planned: "History API" },
            { planned: "IntersectionObserver, ResizeObserver e MutationObserver" },
            { planned: "Clipboard, Geolocation e Notifications" },
            { planned: "Canvas: o básico" },
            { planned: "Service Workers e PWA" },
          ],
        },
      ],
    },
    {
      title: "Navegando pelos Mares da Assincronia",
      sections: [
        {
          title: "Paralelismo e Concorrência",
          topics: [
            { planned: "Síncrono e assíncrono" },
            { planned: "Concorrência e paralelismo: a diferença" },
            { planned: "A call stack" },
            "event-loop",
            { planned: "Microtarefas e macrotarefas" },
            { planned: "setTimeout, setInterval e queueMicrotask" },
          ],
        },
        {
          title: "Callbacks",
          topics: [
            { planned: "O que é um callback" },
            { planned: "O padrão erro primeiro (error-first)" },
            { planned: "Callback hell e como sair dele" },
            { planned: "Transformar callback em Promise" },
          ],
        },
        {
          title: "Promises",
          topics: [
            "promises-e-async-await",
            { planned: "Os três estados de uma Promise" },
            { planned: "Encadear com then, catch e finally" },
            { planned: "Promise.all e Promise.allSettled" },
            { planned: "Promise.race e Promise.any" },
            { planned: "Criar Promises: new Promise e Promise.withResolvers" },
          ],
        },
        {
          title: "Async/Await",
          topics: [
            { planned: "async e await na prática" },
            { planned: "Tratar erros com try/catch" },
            { planned: "Em sequência ou ao mesmo tempo" },
            { planned: "await dentro de laços" },
            { planned: "await no topo do módulo" },
            { planned: "for await...of" },
          ],
        },
        {
          title: "Requisições entre Front e Back",
          topics: [
            { planned: "fetch: a primeira requisição" },
            { planned: "Enviar JSON, formulários e arquivos" },
            { planned: "Status, cabeçalhos e erros HTTP" },
            { planned: "Cancelar com AbortController e definir tempo limite" },
            { planned: "Repetir a requisição com espera crescente" },
            { planned: "CORS visto pelo navegador" },
            { planned: "Autenticação: cookies e tokens" },
            { planned: "Tempo real: WebSocket e Server-Sent Events" },
          ],
        },
      ],
    },
    {
      title: "Tratamento de Erros e Debugging",
      sections: [
        {
          title: "try / catch / finally",
          topics: [
            { planned: "Como o try/catch funciona" },
            { planned: "O papel do finally" },
            { planned: "catch em código assíncrono" },
            { planned: "Erros não tratados: window.onerror e unhandledrejection" },
          ],
        },
        {
          title: "Erros personalizados (Error, TypeError, RangeError etc.)",
          topics: [
            { planned: "O objeto Error: name, message e stack" },
            { planned: "Os tipos de erro nativos" },
            { planned: "Criar a sua própria classe de erro" },
            { planned: "Encadear erros com cause" },
            { planned: "AggregateError" },
          ],
        },
        {
          title: "throw",
          topics: [
            { planned: "Quando lançar um erro" },
            { planned: "O que lançar, e o que nunca lançar" },
            { planned: "Relançar um erro" },
            { planned: "Lançar erro ou devolver um resultado" },
          ],
        },
        {
          title: "Uso de console e debugger",
          topics: [
            { planned: "console além do log: table, group, time e trace" },
            { planned: "A instrução debugger" },
            { planned: "Pontos de parada condicionais" },
            { planned: "Ler uma stack trace" },
          ],
        },
        {
          title: "DevTools no navegador",
          topics: [
            { planned: "Elements: inspecionar HTML e CSS" },
            { planned: "Console e Sources" },
            { planned: "Network: acompanhar requisições" },
            { planned: "Performance e Memory" },
            { planned: "Application: armazenamento e service workers" },
            { planned: "Source maps" },
          ],
        },
      ],
    },
    {
      title: "Laboratório da Qualidade de Código",
      sections: [
        {
          title: "Testes Automatizados",
          topics: [
            { planned: "Por que testar, e a pirâmide de testes" },
            { planned: "Testes unitários: Jest, Vitest, Mocha, Chai" },
            { planned: "Testes de integração e mocks" },
            { planned: "Testes E2E com Cypress ou Playwright" },
            { planned: "Testar código assíncrono" },
            { planned: "Cobertura de testes" },
            { planned: "TDD: teste primeiro" },
          ],
        },
        {
          title: "Qualidade e Manutenção",
          topics: [
            { planned: "ESLint e regras comuns" },
            { planned: "Prettier para formatação" },
            { planned: "Husky, lint-staged, commitlint" },
            { planned: "Convenções de código (Airbnb, Standard)" },
            { planned: "Tipos com JSDoc" },
            { planned: "Refatorar com segurança" },
          ],
        },
      ],
    },
    {
      title: "Otimização e Performance",
      sections: [
        {
          title: "Gerenciamento de Memória",
          topics: [
            { planned: "Stack e heap" },
            { planned: "Como o garbage collector trabalha" },
            { planned: "Vazamentos de memória comuns" },
            { planned: "WeakRef e FinalizationRegistry" },
          ],
        },
        {
          title: "Debounce, Throttle",
          topics: [
            { planned: "Debounce: esperar parar" },
            { planned: "Throttle: limitar o ritmo" },
            { planned: "Qual usar em busca, rolagem e redimensionamento" },
          ],
        },
        {
          title: "Lazy loading, prefetch e preconnect",
          topics: [
            { planned: "Lazy loading de imagens e iframes" },
            { planned: "Dividir o código com import()" },
            { planned: "preload, prefetch e preconnect" },
            { planned: "Prioridade de carregamento: fetchpriority" },
          ],
        },
        {
          title: "Memoização",
          topics: [
            { planned: "O que é memoização" },
            { planned: "Uma função memoize" },
            { planned: "Limites do cache e quando limpar" },
          ],
        },
        {
          title: "Renderização e reflow/repaint",
          topics: [
            { planned: "Do HTML à tela: o caminho da renderização" },
            { planned: "Reflow e repaint" },
            { planned: "Layout thrashing: ler e escrever na hora errada" },
            { planned: "requestAnimationFrame" },
            { planned: "Animações com transform e opacity" },
            { planned: "Core Web Vitals: LCP, INP e CLS" },
          ],
        },
        {
          title: "Uso de memória",
          topics: [
            { planned: "Medir com o painel Memory" },
            { planned: "Comparar heap snapshots" },
            { planned: "Listas grandes: paginação e virtualização" },
          ],
        },
        {
          title: "Web Workers",
          topics: [
            { planned: "Tirar trabalho pesado da tela" },
            { planned: "Trocar mensagens com postMessage" },
            { planned: "Objetos transferíveis e SharedArrayBuffer" },
            { planned: "Dedicated, Shared e Service Workers" },
          ],
        },
      ],
    },
    {
      title: "Conceitos Avançados e Reflexivos",
      sections: [
        {
          title: "Currying e composição de funções",
          topics: [
            { planned: "Currying" },
            { planned: "Aplicação parcial" },
            { planned: "Composição: compose e pipe" },
            { planned: "Point-free: quando ajuda e quando atrapalha" },
          ],
        },
        {
          title: "Imutabilidade e programação funcional",
          topics: [
            { planned: "Funções puras e efeitos colaterais" },
            { planned: "Atualizar sem mutar" },
            { planned: "Dados aninhados e a ideia do Immer" },
            { planned: "Programação declarativa e imperativa" },
          ],
        },
        {
          title: "Generators e Iterators",
          topics: [
            { planned: "O protocolo de iteração" },
            { planned: "Criar um iterável com Symbol.iterator" },
            { planned: "Generators e yield" },
            { planned: "Sequências infinitas e avaliação preguiçosa" },
            { planned: "Métodos de iterador: map, filter e take" },
            { planned: "Generators assíncronos" },
          ],
        },
        {
          title: "Proxy e Reflect",
          topics: [
            { planned: "Proxy: interceptar operações" },
            { planned: "Validar e observar objetos" },
            { planned: "Reflect" },
            { planned: "Como frameworks usam Proxy na reatividade" },
          ],
        },
        {
          title: "Symbol e metadata",
          topics: [
            { planned: "O que é um Symbol" },
            { planned: "Symbols conhecidos: iterator, toPrimitive e toStringTag" },
            { planned: "Symbol.for e o registro global" },
            { planned: "Decorators e metadata" },
          ],
        },
      ],
    },
    {
      title: "Estruturas de dados complexas",
      sections: [
        {
          title: "Notação Big-O",
          topics: [
            { reference: "complexidade-big-o", title: "O que é a notação Big O" },
            { planned: "Tempo e espaço" },
            { planned: "As classes mais comuns, de O(1) a O(2ⁿ)" },
            { planned: "Calcular o Big O do seu código" },
            { planned: "O custo dos métodos nativos de array" },
          ],
        },
        {
          title: "Algoritmos de Ordenação",
          topics: [
            "bubble-sort",
            "selection-sort",
            "insertion-sort",
            "shell-sort",
            "merge-sort",
            "quick-sort",
            { planned: "Heap Sort" },
            { planned: "Counting Sort e Radix Sort" },
            { planned: "Comparação: qual algoritmo escolher" },
          ],
        },
        {
          title: "Vetores",
          topics: [
            { planned: "Arrays por dentro" },
            { planned: "Matrizes" },
            { planned: "Dois ponteiros" },
            { planned: "Janela deslizante" },
            { planned: "Soma de prefixos" },
            { reference: "busca-binaria", title: "Busca binária" },
            { planned: "Typed Arrays" },
          ],
        },
        {
          title: "Recursão",
          topics: [
            { planned: "Caso base e caso recursivo" },
            { planned: "A pilha de chamadas e o estouro" },
            { planned: "Recursão ou laço" },
            { planned: "Backtracking" },
            { planned: "Programação dinâmica: a primeira ideia" },
          ],
        },
        {
          title: "Filas",
          topics: [
            { planned: "O que é uma fila (FIFO)" },
            { planned: "Implementar uma fila eficiente" },
            { planned: "Fila circular" },
            { planned: "Filas no dia a dia: tarefas e impressão" },
          ],
        },
        {
          title: "Filas de Prioridade",
          topics: [
            { planned: "O que é uma fila de prioridade" },
            { planned: "Heap binário" },
            { planned: "Inserir e remover do heap" },
            { planned: "Top K e agendamento de tarefas" },
          ],
        },
        {
          title: "Pilhas",
          topics: [
            { planned: "O que é uma pilha (LIFO)" },
            { planned: "Implementar uma pilha" },
            { planned: "Parênteses balanceados" },
            { planned: "Desfazer e refazer" },
          ],
        },
        {
          title: "Deques",
          topics: [
            { planned: "O que é um deque" },
            { planned: "Implementar um deque" },
            { planned: "Janela deslizante com deque" },
          ],
        },
        {
          title: "Listas Encadeadas",
          topics: [
            { reference: "listas-encadeadas", title: "O que é uma lista encadeada" },
            { planned: "Implementar: inserir, buscar e remover" },
            { planned: "Lista duplamente encadeada" },
            { planned: "Inverter uma lista" },
            { planned: "Detectar ciclos" },
            { planned: "LRU Cache" },
          ],
        },
        {
          title: "Árvores Binárias",
          topics: [
            { planned: "O que é uma árvore binária" },
            { planned: "Percursos: pré-ordem, em ordem, pós-ordem e por nível" },
            { reference: "arvores-binarias-de-busca", title: "Árvore binária de busca" },
            { planned: "Árvores balanceadas: AVL e rubro-negra" },
            { planned: "Trie: árvore de prefixos" },
          ],
        },
        {
          title: "Grafos",
          topics: [
            { planned: "O que é um grafo" },
            { planned: "Representar: lista e matriz de adjacência" },
            { planned: "Busca em largura (BFS)" },
            { planned: "Busca em profundidade (DFS)" },
            { planned: "Menor caminho: Dijkstra" },
            { planned: "Ordenação topológica" },
          ],
        },
      ],
    },
  ],
  typescript: [
    {
      title: "Comece pelo Começo: O que é TypeScript?",
      sections: [
        {
          title: "Por que TypeScript?",
          topics: [
            { planned: "O que é TypeScript" },
            { planned: "Os erros que ele pega antes de rodar" },
            { planned: "Autocompletar e refatorar com segurança" },
            { planned: "Quando vale a pena, e quando não" },
          ],
        },
        {
          title: "Diferença entre JavaScript e TypeScript",
          topics: [
            { planned: "Todo JavaScript é TypeScript?" },
            { planned: "Os tipos somem na compilação" },
            { planned: "Erro de tipo e erro de execução" },
            { planned: "O que o TypeScript não protege" },
          ],
        },
        {
          title: "Instalação do TypeScript na prática",
          topics: [
            { planned: "Instalar com npm e criar o projeto" },
            { planned: "Preparar o editor" },
            { planned: "O arquivo tsconfig.json" },
            { planned: "strict: por que ligar" },
            { planned: "O TypeScript Playground" },
          ],
        },
        {
          title: "Compilando seu primeiro código (tsc)",
          topics: [
            { planned: "O primeiro arquivo .ts" },
            { planned: "Rodar o tsc e ler o resultado" },
            { planned: "Modo watch" },
            { planned: "Checar sem gerar arquivos: noEmit" },
            { planned: "target, module e lib" },
            { planned: "Rodar TypeScript direto no Node.js" },
            { planned: "Como ler uma mensagem de erro" },
          ],
        },
      ],
    },
    {
      title: "Fundamentos Sólidos: Tipos em TypeScript",
      sections: [
        {
          title: "Tipos primitivos (string, number, boolean, null, undefined)",
          topics: [
            "tipos-basicos",
            { planned: "Inferência: quando não anotar" },
            { planned: "null, undefined e strictNullChecks" },
            { planned: "bigint e symbol" },
            { planned: "const e let: o tipo muda" },
          ],
        },
        {
          title: "Tipagem de arrays e objetos",
          topics: [
            { planned: "Arrays e readonly arrays" },
            { planned: "Tuplas" },
            { planned: "Objetos: propriedades opcionais e readonly" },
            { planned: "Assinaturas de índice" },
            { planned: "Objetos aninhados" },
            { planned: "noUncheckedIndexedAccess" },
            { planned: "Checagem de propriedades a mais" },
          ],
        },
        {
          title: "Tipos literais e enums",
          topics: [
            { planned: "Tipos literais" },
            { planned: "as const" },
            { planned: "Enums numéricos e de texto" },
            { planned: "Enum ou união de literais" },
          ],
        },
        {
          title: "Union e Intersection Types",
          topics: [
            { planned: "União: um ou outro" },
            { planned: "Interseção: os dois ao mesmo tempo" },
            { planned: "Conflitos em interseções" },
            { planned: "Uniões com null e undefined" },
          ],
        },
        {
          title: "Type Aliases vs Interfaces",
          topics: [
            { planned: "Type alias" },
            { planned: "Interface" },
            { planned: "Diferenças, e qual escolher" },
            { planned: "Junção de declarações (declaration merging)" },
            "tipagem-estrutural",
          ],
        },
        {
          title: "any, unknown, never, void: o que significam?",
          topics: [
            { planned: "any: a porta sem tranca" },
            { planned: "unknown: confira antes de usar" },
            { planned: "never: o que não acontece" },
            { planned: "void e undefined" },
            { planned: "object, {} e Object" },
            { planned: "Afirmações de tipo: as e !" },
            { planned: "satisfies" },
          ],
        },
      ],
    },
    {
      title: "Mão na Massa: Funções com Tipos",
      sections: [
        {
          title: "Declarando funções com tipos",
          topics: [
            { planned: "Anatomia de uma função tipada" },
            { planned: "Tipo de função com type" },
            { planned: "Assinaturas de chamada e de construtor" },
            { planned: "Funções como parâmetro" },
          ],
        },
        {
          title: "Tipando parâmetros e retorno",
          topics: [
            { planned: "Anotar ou inferir o retorno" },
            { planned: "Parâmetros desestruturados" },
            { planned: "Parâmetros rest" },
            { planned: "Funções assíncronas e Promise<T>" },
            { planned: "O tipo de this" },
          ],
        },
        {
          title: "Funções anônimas e arrow functions",
          topics: [
            { planned: "Tipagem pelo contexto" },
            { planned: "Callbacks de map, filter e reduce" },
            { planned: "Arrow functions em arquivos .tsx" },
          ],
        },
        {
          title: "Parâmetros opcionais e default",
          topics: [
            { planned: "Parâmetros opcionais (?)" },
            { planned: "Valores padrão" },
            { planned: "Opcional ou união com undefined" },
            { planned: "Objeto de opções" },
          ],
        },
        {
          title: "Overloads de função",
          topics: [
            { planned: "O que é sobrecarga" },
            { planned: "Escrever assinaturas e implementação" },
            { planned: "Quando uma união resolve melhor" },
          ],
        },
      ],
    },
    {
      title: "Dominando Objetos e Classes",
      sections: [
        {
          title: "Classes e Construtores",
          topics: [
            { planned: "Campos e construtor tipados" },
            { planned: "Propriedades declaradas no construtor" },
            { planned: "strictPropertyInitialization" },
            { planned: "Membros estáticos" },
            { planned: "Getters e setters" },
          ],
        },
        {
          title: "Modificadores de acesso (public, private, protected)",
          topics: [
            { planned: "public, private e protected" },
            { planned: "private e #privado: a diferença" },
            { planned: "readonly em classes" },
          ],
        },
        {
          title: "Herança e Polimorfismo",
          topics: [
            { planned: "extends e super em TypeScript" },
            { planned: "A palavra override" },
            { planned: "Classes abstratas" },
            { planned: "Polimorfismo com tipos" },
          ],
        },
        {
          title: "implements e extends",
          topics: [
            { planned: "implements: cumprir um contrato" },
            { planned: "extends em classes e em interfaces" },
            { planned: "Implementar várias interfaces" },
          ],
        },
        {
          title: "Interfaces com classes",
          topics: [
            { planned: "A classe como tipo" },
            { planned: "Programar para a interface" },
            { planned: "Injeção de dependência com interfaces" },
            { planned: "Interface ou classe abstrata" },
          ],
        },
      ],
    },
    {
      title: "Genéricos: Escreva Código Reutilizável",
      sections: [
        {
          title: "O que são Generics?",
          topics: [
            "generics",
            { planned: "O problema que os generics resolvem" },
            { planned: "Generics que você já usa: Array, Promise e Map" },
          ],
        },
        {
          title: "Funções genéricas",
          topics: [
            { planned: "A primeira função genérica" },
            { planned: "Inferência do parâmetro de tipo" },
            { planned: "Vários parâmetros de tipo" },
            { planned: "Parâmetros de tipo const" },
          ],
        },
        {
          title: "Interfaces e classes genéricas",
          topics: [
            { planned: "Interface genérica: resposta de API" },
            { planned: "Classe genérica: repositório" },
            { planned: "Valor padrão para o tipo" },
          ],
        },
        {
          title: "Constraints: limitando generics",
          topics: [
            { planned: "extends em generics" },
            { planned: "keyof e acesso indexado" },
            { planned: "typeof em tipos" },
            { planned: "Generics demais: quando parar" },
            { planned: "Covariância e contravariância" },
          ],
        },
      ],
    },
    {
      title: "Segurança no Código com Type Narrowing",
      sections: [
        {
          title: "Type Guards",
          topics: [
            { planned: "O que é estreitamento (narrowing)" },
            { planned: "Funções guarda com is" },
            { planned: "Funções de afirmação com asserts" },
            { planned: "Validar dados de fora com Zod" },
          ],
        },
        {
          title: "in, instanceof, typeof",
          topics: [
            { planned: "typeof" },
            { planned: "instanceof" },
            { planned: "in" },
            { planned: "Igualdade e verdade (truthiness)" },
            { planned: "Quando o estreitamento se perde" },
          ],
        },
        {
          title: "Uniões Discriminadas (Discriminated Unions)",
          topics: [
            "unioes-discriminadas",
            { planned: "Checagem de exaustividade com never" },
            { planned: "Estados de tela: carregando, erro e sucesso" },
            { planned: "O tipo Result: sucesso ou falha" },
          ],
        },
      ],
    },
    {
      title: "Interoperabilidade: Integrando com JavaScript",
      sections: [
        {
          title: "Usando bibliotecas JS em projetos TS",
          topics: [
            { planned: "allowJs e checkJs" },
            { planned: "Biblioteca sem tipos: o que fazer" },
            { planned: "JSDoc: tipos dentro do JavaScript" },
            { planned: "Migrar um projeto aos poucos" },
            { planned: "ES Modules, CommonJS e esModuleInterop" },
          ],
        },
        {
          title: "Arquivos .d.ts e tipos de terceiros",
          topics: [
            { planned: "O que é um arquivo .d.ts" },
            { planned: "declare module e declare global" },
            { planned: "Estender tipos de uma biblioteca" },
            { planned: "Publicar uma biblioteca com tipos" },
          ],
        },
        {
          title: "Instalação de tipos com @types",
          topics: [
            { planned: "DefinitelyTyped e @types" },
            { planned: "Quando a biblioteca já traz os tipos" },
            { planned: "Versões que não combinam" },
            { planned: "skipLibCheck" },
          ],
        },
      ],
    },
    {
      title: "Subindo de Nível: Conceitos Avançados",
      sections: [
        {
          title: "Mapped Types",
          topics: [
            { planned: "O que é um tipo mapeado" },
            { planned: "Pôr e tirar readonly e ?" },
            { planned: "Renomear chaves com as" },
          ],
        },
        {
          title: "Conditional Types (T extends U ? X : Y)",
          topics: [
            { planned: "O primeiro tipo condicional" },
            { planned: "Distribuição sobre uniões" },
            { planned: "Filtrar tipos: Exclude e Extract" },
          ],
        },
        {
          title: "Utility Types (Partial, Pick, Omit, Record)",
          topics: [
            { planned: "Partial e Required" },
            { planned: "Pick e Omit" },
            { planned: "Record" },
            { planned: "Readonly" },
            { planned: "Exclude, Extract e NonNullable" },
            { planned: "ReturnType, Parameters e Awaited" },
          ],
        },
        {
          title: "Inferência avançada com infer",
          topics: [
            { planned: "O que o infer faz" },
            { planned: "Extrair o tipo de uma Promise ou de um array" },
            { planned: "Tipos recursivos" },
          ],
        },
        {
          title: "Template Literal Types",
          topics: [
            { planned: "Montar textos no nível dos tipos" },
            { planned: "Nomes de eventos e rotas tipadas" },
            { planned: "Uppercase, Lowercase e Capitalize" },
          ],
        },
        {
          title: "Decoradores",
          topics: [
            { planned: "O que é um decorador" },
            { planned: "Decoradores de classe e de método" },
            { planned: "Decoradores padrão e os antigos (experimentalDecorators)" },
            { planned: "Onde aparecem: NestJS e Angular" },
          ],
        },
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
      title: "Introdução ao React",
      sections: [
        {
          topics: [
            "o-que-e-o-react",
            "instalacao-do-react",
            "estrutura-de-pastas-do-react",
          ],
        },
      ],
    },
    {
      title: "Componentes",
      sections: [
        {
          title: "O básico",
          topics: [
            "o-que-e-um-componente",
            "criando-e-aninhando-componentes",
            "componentes-elementos-e-instancias",
            "jsx",
            "fragments-no-react",
            "componentes-e-props",
            "children-e-composicao",
          ],
        },
        {
          title: "Estado",
          topics: [
            "estado-no-react",
            "renderizacao-condicional",
            "atualizar-objetos-e-listas-no-estado",
            "compartilhar-estado-entre-componentes",
            "como-organizar-o-estado",
            "preservar-e-resetar-o-estado",
          ],
        },
        {
          title: "Tipos e regras",
          topics: [
            "componentes-funcionais",
            "componentes-de-classe",
            "componentes-puros-e-strict-mode",
            "metadados-no-componente",
          ],
        },
      ],
    },
    {
      title: "Renderização",
      sections: [
        {
          title: "Como funciona",
          topics: [
            "como-o-react-renderiza",
            "batching-e-fila-de-atualizacoes",
            "ciclo-de-vida-de-componentes",
            "listas-e-chaves",
          ],
        },
        {
          title: "Eventos",
          topics: [
            "introducao-aos-eventos",
            "manipulacao-de-eventos",
            "eventos-sinteticos",
            "eventos-de-formulario",
            "prevencao-do-comportamento-padrao",
            "propagacao-de-eventos",
            "eventos-personalizados",
          ],
        },
        {
          title: "Refs e padrões",
          topics: [
            "refs-no-react",
            "ref-como-prop",
            "render-props",
            "componentes-de-alta-ordem",
            "compound-components",
            "componentes-headless",
            "portals-no-react",
            "error-boundaries",
            "activity",
          ],
        },
      ],
    },
    {
      title: "Hooks",
      sections: [
        {
          topics: [
            "introducao-aos-hooks",
            "use-state",
            "efeitos-no-react",
            "array-de-dependencias",
            "closures-velhas-no-react",
            "cleanup-do-use-effect",
            "quando-nao-usar-use-effect",
          ],
        },
      ],
    },
    {
      title: "React Router",
      sections: [
        {
          topics: [
            "o-que-e-o-react-router",
            "modos-do-react-router",
            "configurando-o-react-router",
            "navegacao-entre-paginas",
            "link-ativo",
            "rotas-dinamicas",
            "rotas-aninhadas",
            "pagina-404",
            "search-params",
            "redirecionamento-de-url",
            "carregando-dados-com-loaders",
            "protegendo-rotas",
            "react-router-8",
          ],
        },
      ],
    },
    {
      title: "Gerenciamento de estado",
      sections: [
        {
          title: "Visão geral",
          topics: [
            "introducao-ao-gerenciamento-de-estado",
            "qual-estado-usar-onde",
          ],
        },
        {
          title: "Context API",
          topics: [
            "introducao-ao-contexto",
            "contexto-em-um-hook",
            "contexto-mais-complexo",
            "consumindo-contexto",
            "atualizacoes-do-contexto",
            "estado-local-e-contexto",
            "multiplos-contextos",
            "dados-assincronos-no-contexto",
          ],
        },
        {
          title: "Redux",
          topics: [
            "introducao-ao-redux",
            "configurando-o-redux",
            "conceitos-do-redux",
            "fluxo-de-dados-do-redux",
            "actions-do-redux",
            "reducers-do-redux",
            "store-do-redux",
            "normalizacao-no-redux",
            "selectors-do-redux",
            "middleware-do-redux",
            "redux-devtools",
            "rtk-query",
          ],
        },
        {
          title: "Alternativas",
          topics: [
            "zustand",
            "jotai",
            "maquinas-de-estado-no-react",
          ],
        },
      ],
    },
    {
      title: "Hooks avançados",
      sections: [
        {
          title: "Hooks comuns",
          topics: [
            "use-ref",
            "use-reducer",
            "use-context",
            "use-memo",
            "use-callback",
            "use-layout-effect-e-use-id",
            "hooks-personalizados",
            "receitas-de-hooks-no-react",
            "use-sync-external-store",
            "use-imperative-handle",
          ],
        },
        {
          title: "Atualizações",
          topics: [
            "use-transition",
            "use-deferred-value",
            "use-optimistic",
            "use-effect-event",
          ],
        },
      ],
    },
    {
      title: "Estilização",
      sections: [
        {
          topics: [
            "introducao-a-estilizacao-no-react",
            "css-modules-no-react",
            "styled-components-no-react",
            "material-ui",
            "tokens-e-tema-escuro",
            "folhas-de-estilo-no-componente",
          ],
        },
      ],
    },
    {
      title: "APIs",
      sections: [
        {
          topics: [
            "introducao-as-apis-no-react",
            "buscando-dados-com-fetch",
            "corrida-de-requisicoes-no-react",
            "axios-no-react",
            "axios-erros-e-interceptors",
            "tanstack-query",
            "tanstack-query-mutations",
            "paginacao-e-scroll-infinito-no-react",
            "apollo-client",
            "busca-de-dados-com-use",
            "tempo-real-no-react",
          ],
        },
      ],
    },
    {
      title: "Formulários",
      sections: [
        {
          title: "O básico",
          topics: [
            "criando-formularios",
            "inputs-controlados",
            "textarea-e-select-no-react",
            "resetando-formularios",
          ],
        },
        {
          title: "React 19",
          topics: [
            "action-de-formulario",
            "use-action-state",
            "use-form-status",
          ],
        },
        {
          title: "Bibliotecas",
          topics: [
            "react-hook-form",
            "validacao-de-formularios-com-zod",
            "listas-dinamicas-em-formularios",
            "formulario-em-etapas",
            "upload-de-arquivos-no-react",
          ],
        },
      ],
    },
    {
      title: "Desempenho",
      sections: [
        {
          topics: [
            "medir-desempenho-no-react",
            "evitar-renderizacoes-desnecessarias",
            "listas-virtualizadas-no-react",
            "tamanho-do-bundle-no-react",
          ],
        },
      ],
    },
    {
      title: "Testes",
      sections: [
        {
          topics: [
            "introducao-aos-testes-no-react",
            "testing-library-no-react",
            "testar-hooks-e-formularios-no-react",
            "simular-api-com-msw",
            "testes-de-ponta-a-ponta-no-react",
          ],
        },
      ],
    },
    {
      title: "Qualidade para quem usa",
      sections: [
        {
          topics: [
            "acessibilidade-no-react",
            "foco-e-modais-no-react",
            "internacionalizacao-no-react",
            "seguranca-no-react",
          ],
        },
      ],
    },
    {
      title: "Tópicos avançados",
      sections: [
        {
          topics: [
            "suspense-e-lazy-loading",
            "react-compiler",
            "animacoes-em-react",
            "view-transition",
            "typescript-com-react",
            "ssr-e-csr",
            "conteudo-so-do-navegador",
            "fragment-refs",
            "novidades-do-react-19",
          ],
        },
      ],
    },
    {
      title: "Aplicações de verdade",
      sections: [
        {
          topics: [
            "organizar-por-funcionalidade-no-react",
            "autenticacao-no-react",
            "design-system-e-storybook",
            "micro-frontends-com-react",
            "publicar-uma-aplicacao-react",
            "erros-comuns-no-react",
            "projeto-completo-em-react",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-react",
            "cheat-sheet-de-hooks",
          ],
        },
      ],
    },
  ],
  nextjs: [
    {
      title: "Introdução ao Next.js",
      sections: [
        { title: "Primeiros passos", topics: ["o-que-e-nextjs", "criar-projeto-nextjs", "estrutura-de-pastas-do-nextjs", "typescript-no-nextjs", "next-config"] },
        { title: "Ambiente de desenvolvimento", topics: ["turbopack", "fast-refresh", "variaveis-de-ambiente-no-nextjs", "nextjs-devtools", "agentes-de-ia-no-nextjs"] },
      ],
    },
    {
      title: "Rotas e navegação",
      sections: [
        { title: "Rotas por arquivos", topics: ["app-router", "paginas-e-layouts-no-nextjs", "rotas-dinamicas-no-nextjs", "grupos-de-rotas-no-nextjs"] },
        { title: "Navegação", topics: ["componente-link", "hooks-de-navegacao-no-nextjs", "estado-na-url-no-nextjs", "redirecionamentos-no-nextjs"] },
        { title: "Estados da rota", topics: ["loading-no-nextjs", "erros-no-nextjs", "pagina-nao-encontrada-no-nextjs"] },
        { title: "Rotas avançadas", topics: ["rotas-paralelas", "rotas-interceptadas", "template-no-nextjs"] },
      ],
    },
    {
      title: "Server e Client Components",
      sections: [
        { title: "Servidor e cliente", topics: ["server-components", "use-client", "props-serializaveis", "provedores-de-contexto-no-nextjs", "server-only"] },
        { title: "Do servidor à tela", topics: ["rsc-payload-e-hidratacao", "erros-de-hidratacao"] },
      ],
    },
    {
      title: "Renderização",
      sections: [
        { title: "Momento da renderização", topics: ["estrategias-de-renderizacao", "generate-static-params", "dados-da-requisicao-no-nextjs", "connection-e-io"] },
        { title: "Streaming", topics: ["streaming-no-nextjs", "partial-prerendering", "dados-fora-do-suspense", "status-durante-o-streaming"] },
      ],
    },
    {
      title: "Busca de dados",
      sections: [
        { title: "Dados no servidor", topics: ["busca-em-server-components", "banco-de-dados-no-nextjs", "buscas-em-paralelo", "react-cache"] },
        { title: "Dados no cliente", topics: ["promise-lida-com-use", "swr-e-tanstack-query"] },
      ],
    },
    {
      title: "Cache e revalidação",
      sections: [
        { title: "Cache Components", topics: ["cache-components", "use-cache", "chaves-do-use-cache", "cache-life", "use-cache-private-e-remote"] },
        { title: "Revalidação", topics: ["cache-tag", "update-tag-e-revalidate-tag", "revalidate-path-e-refresh"] },
        { title: "Visão completa do cache", topics: ["camadas-de-cache-no-nextjs"] },
        { title: "ISR e modelo anterior", topics: ["isr", "cache-sem-cache-components", "migrar-para-cache-components"] },
      ],
    },
    {
      title: "Alteração de dados e APIs",
      sections: [
        { title: "Server Functions", topics: ["use-server", "formularios-com-server-actions", "validacao-no-nextjs", "erros-em-server-actions", "envio-pendente-e-otimista", "upload-de-arquivos-no-nextjs", "after-no-nextjs"] },
        { title: "Route Handlers", topics: ["route-handlers", "next-request-e-next-response", "nextjs-como-bff", "cors-no-nextjs", "webhooks-no-nextjs"] },
        { title: "Proxy", topics: ["proxy-no-nextjs", "redirecionar-e-reescrever-no-proxy", "regras-de-rota-no-next-config"] },
      ],
    },
    {
      title: "Interface, mídia e SEO",
      sections: [
        { title: "Estilos", topics: ["css-modules-no-nextjs", "tailwind-css-no-nextjs", "sass-e-css-in-js-no-nextjs", "tema-escuro-no-nextjs"] },
        { title: "Imagens, fontes e scripts", topics: ["next-image", "next-font", "next-script", "videos-no-nextjs"] },
        { title: "Metadados e SEO", topics: ["metadata-no-nextjs", "image-response", "sitemap-e-robots", "json-ld", "icones-e-manifest-no-nextjs"] },
      ],
    },
    {
      title: "Autenticação e segurança",
      sections: [
        { title: "Autenticação", topics: ["cadastro-e-login-no-nextjs", "sessoes-no-nextjs", "data-access-layer", "forbidden-e-unauthorized", "autenticacao-com-cache-components", "bibliotecas-de-autenticacao-no-nextjs"] },
        { title: "Proteção da aplicação", topics: ["seguranca-em-server-actions", "dtos-e-dados-expostos", "content-security-policy", "limite-de-requisicoes-no-nextjs"] },
      ],
    },
    {
      title: "Performance",
      sections: [
        { title: "Navegação instantânea", topics: ["prefetching-no-nextjs", "partial-prefetching", "instant-no-nextjs", "activity-no-nextjs", "view-transitions-no-nextjs"] },
        { title: "Otimização do cliente", topics: ["next-dynamic", "analise-dos-pacotes", "react-compiler-no-nextjs", "core-web-vitals"] },
      ],
    },
    {
      title: "Recursos avançados",
      sections: [
        { title: "Conteúdo", topics: ["internacionalizacao-no-nextjs", "markdown-e-mdx", "draft-mode"] },
        { title: "Tipos de aplicação", topics: ["pwa-com-nextjs", "multi-tenant-no-nextjs", "multi-zones", "ia-em-streaming-no-nextjs", "tempo-real-no-nextjs", "tarefas-em-segundo-plano-no-nextjs"] },
      ],
    },
    {
      title: "Testes e observabilidade",
      sections: [
        { title: "Testes", topics: ["testes-unitarios-no-nextjs", "testes-e2e-no-nextjs"] },
        { title: "Diagnóstico", topics: ["depuracao-no-nextjs", "instrumentation-no-nextjs", "opentelemetry-no-nextjs", "use-report-web-vitals"] },
      ],
    },
    {
      title: "Build e deploy",
      sections: [
        { title: "Build de produção", topics: ["next-build", "cache-de-build-do-nextjs-no-ci", "checklist-de-producao-do-nextjs"] },
        { title: "Hospedagem", topics: ["hospedar-nextjs", "nextjs-em-servidor-proprio", "exportacao-estatica-no-nextjs", "cdn-com-nextjs", "varias-instancias-do-nextjs"] },
      ],
    },
    {
      title: "Atualização e migração",
      sections: [
        { title: "Atualização", topics: ["codemods-do-nextjs", "nextjs-15-para-16"] },
        { title: "Migração", topics: ["pages-router", "pages-router-para-app-router", "migrar-de-cra-ou-vite-para-nextjs", "webpack-para-turbopack"] },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        { topics: ["projeto-blog-com-nextjs", "projeto-painel-com-nextjs", "projeto-loja-com-nextjs"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-nextjs", "cheat-sheet-de-cache-no-nextjs"] },
      ],
    },
  ],
  vuejs: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "O básico", topics: ["o-que-e-vue", "primeiro-projeto-vue", "componente-de-arquivo-unico", "script-setup"] },
        { title: "Por dentro do projeto", topics: ["estrutura-do-projeto-vue", "createapp-no-vue", "ferramentas-do-vue"] },
      ],
    },
    {
      title: "Template",
      sections: [
        { title: "Mostrar dados", topics: ["interpolacao-no-vue", "v-bind", "classes-e-estilos-no-vue"] },
        { title: "Decidir e repetir", topics: ["v-if-e-v-show", "v-for-e-key"] },
        { title: "Ouvir a pessoa", topics: ["eventos-no-vue", "modificadores-de-evento-no-vue"] },
        { title: "Outras diretivas", topics: ["diretivas-do-vue"] },
      ],
    },
    {
      title: "Reatividade",
      sections: [
        { title: "Fundamentos", topics: ["reatividade-no-vue", "ref-no-vue", "reactive-no-vue", "computed-no-vue"] },
        { title: "Reagir a mudanças", topics: ["watch-no-vue", "watcheffect", "nexttick"] },
        { title: "Por dentro", topics: ["torefs-e-tovalue", "como-a-reatividade-funciona", "reatividade-rasa-no-vue"] },
      ],
    },
    {
      title: "Formulários",
      sections: [
        { topics: ["v-model", "v-model-em-cada-campo", "formulario-completo-no-vue", "validacao-de-formularios-no-vue", "upload-de-arquivos-no-vue"] },
      ],
    },
    {
      title: "Componentes",
      sections: [
        { title: "Conversa entre componentes", topics: ["componentes-no-vue", "props-no-vue", "emits-no-vue", "definemodel", "v-model-em-componentes"] },
        { title: "Conteúdo e atributos", topics: ["slots-no-vue", "slots-com-escopo-no-vue", "atributos-herdados-no-vue"] },
        { title: "Ligações à distância", topics: ["provide-e-inject", "componentes-dinamicos-no-vue"] },
      ],
    },
    {
      title: "Ciclo de vida e acesso ao DOM",
      sections: [
        { topics: ["ciclo-de-vida-no-vue", "refs-de-template-no-vue", "diretivas-personalizadas-no-vue"] },
      ],
    },
    {
      title: "Reaproveitar lógica",
      sections: [
        { topics: ["composables", "composables-flexiveis", "vueuse", "plugins-do-vue"] },
      ],
    },
    {
      title: "Estilos e movimento",
      sections: [
        { topics: ["estilos-com-escopo-no-vue", "transition-no-vue", "transitiongroup"] },
      ],
    },
    {
      title: "Componentes prontos do Vue",
      sections: [
        { topics: ["teleport", "keepalive", "componentes-assincronos-no-vue", "suspense-no-vue"] },
      ],
    },
    {
      title: "Vue Router",
      sections: [
        { title: "Páginas", topics: ["vue-router", "navegacao-no-vue-router", "rotas-dinamicas-no-vue", "rotas-aninhadas-no-vue"] },
        { title: "Controle", topics: ["guardas-de-rota-no-vue", "filtros-na-url-com-vue", "carregamento-de-rotas-no-vue", "rotas-por-arquivos-no-vue"] },
      ],
    },
    {
      title: "Pinia",
      sections: [
        { topics: ["pinia", "getters-e-actions-no-pinia", "persistencia-e-plugins-no-pinia", "estado-compartilhado-no-vue"] },
      ],
    },
    {
      title: "Buscar dados",
      sections: [
        { topics: ["buscar-dados-no-vue", "composable-de-busca-no-vue", "tanstack-query-no-vue", "erros-no-vue"] },
      ],
    },
    {
      title: "TypeScript",
      sections: [
        { topics: ["typescript-no-vue", "tipar-componentes-no-vue", "componentes-genericos-no-vue"] },
      ],
    },
    {
      title: "Testes",
      sections: [
        { topics: ["testes-no-vue", "testar-componentes-no-vue", "testar-composables-e-stores-no-vue", "testar-rotas-e-requisicoes-no-vue"] },
      ],
    },
    {
      title: "Qualidade e produção",
      sections: [
        { title: "Bom para todos", topics: ["acessibilidade-no-vue", "seguranca-no-vue"] },
        { title: "Rápido e organizado", topics: ["desempenho-no-vue", "listas-grandes-no-vue", "organizacao-de-projeto-vue", "build-e-deploy-no-vue"] },
      ],
    },
    {
      title: "Por dentro do Vue",
      sections: [
        { topics: ["como-o-vue-renderiza", "funcoes-de-renderizacao-no-vue", "ssr-no-vue", "vapor-mode"] },
      ],
    },
    {
      title: "Código antigo e escolhas",
      sections: [
        { topics: ["options-api", "migrar-do-vue-2", "vue-ou-react", "erros-comuns-no-vue"] },
      ],
    },
    {
      title: "Projeto guiado",
      sections: [
        { topics: ["projeto-loja-de-plantas-com-vue", "projeto-loja-de-plantas-dados-e-testes"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-vue", "cheat-sheet-de-vue-router-e-pinia"] },
      ],
    },
  ],
  nuxtjs: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "O básico", topics: ["o-que-e-nuxt", "nuxt-vue-ou-next", "primeiro-projeto-nuxt"] },
        { title: "Por dentro do projeto", topics: ["estrutura-de-pastas-do-nuxt", "nuxt-config", "comandos-do-nuxt"] },
      ],
    },
    {
      title: "Páginas e navegação",
      sections: [
        { title: "Rotas por arquivos", topics: ["paginas-no-nuxt", "rotas-dinamicas-no-nuxt", "rotas-aninhadas-no-nuxt"] },
        { title: "Andar pelo site", topics: ["nuxtlink"] },
        { title: "Regras da página", topics: ["layouts-no-nuxt", "definepagemeta", "middleware-de-rota-no-nuxt"] },
      ],
    },
    {
      title: "Componentes e auto-imports",
      sections: [
        { topics: ["auto-imports-no-nuxt", "componentes-no-nuxt", "composables-no-nuxt", "pasta-shared-no-nuxt", "typescript-no-nuxt"] },
      ],
    },
    {
      title: "Renderização",
      sections: [
        { title: "Servidor e navegador", topics: ["renderizacao-universal", "hidratacao-no-nuxt", "clientonly", "payload-do-nuxt"] },
        { title: "Escolher o modo", topics: ["spa-com-nuxt", "geracao-estatica-no-nuxt", "route-rules", "swr-e-isr-no-nuxt"] },
        { title: "Menos JavaScript", topics: ["server-components-no-nuxt", "hidratacao-tardia-no-nuxt"] },
      ],
    },
    {
      title: "Busca de dados",
      sections: [
        { title: "As três ferramentas", topics: ["buscar-dados-no-nuxt", "usefetch", "useasyncdata"] },
        { title: "Controle", topics: ["chaves-de-dados-no-nuxt", "atualizar-dados-no-nuxt", "estados-da-busca-no-nuxt", "transformar-dados-no-nuxt"] },
        { title: "No projeto real", topics: ["cliente-de-api-no-nuxt"] },
      ],
    },
    {
      title: "Estado",
      sections: [
        { topics: ["usestate-no-nuxt", "usecookie", "pinia-no-nuxt"] },
      ],
    },
    {
      title: "Servidor com Nitro",
      sections: [
        { title: "Rotas de API", topics: ["nitro", "rotas-de-api-no-nuxt", "ler-a-requisicao-no-nuxt", "validacao-no-nuxt", "erros-na-api-do-nuxt"] },
        { title: "Em toda requisição", topics: ["middleware-de-servidor-no-nuxt", "plugins-do-nitro"] },
        { title: "Guardar dados", topics: ["storage-no-nitro", "banco-de-dados-no-nuxt", "cache-no-nitro"] },
        { title: "Além do pedido e resposta", topics: ["upload-de-arquivos-no-nuxt", "tarefas-no-nitro", "tempo-real-no-nuxt"] },
      ],
    },
    {
      title: "Configuração",
      sections: [
        { topics: ["runtime-config", "app-config-no-nuxt"] },
      ],
    },
    {
      title: "Aparência e mídia",
      sections: [
        { title: "Estilos", topics: ["estilos-no-nuxt", "tailwind-no-nuxt", "transicoes-no-nuxt"] },
        { title: "Arquivos e mídia", topics: ["assets-e-public-no-nuxt", "nuxt-image", "nuxt-fonts", "nuxt-scripts"] },
      ],
    },
    {
      title: "SEO",
      sections: [
        { topics: ["meta-tags-no-nuxt", "sitemap-e-robots-no-nuxt"] },
      ],
    },
    {
      title: "Estender o Nuxt",
      sections: [
        { title: "Plugins e módulos", topics: ["plugins-do-nuxt", "modulos-do-nuxt", "criar-um-modulo-nuxt"] },
        { title: "Reaproveitar um projeto", topics: ["layers-do-nuxt"] },
      ],
    },
    {
      title: "Conteúdo e idiomas",
      sections: [
        { topics: ["nuxt-content", "i18n-no-nuxt"] },
      ],
    },
    {
      title: "Login e segurança",
      sections: [
        { title: "Quem é você", topics: ["sessoes-no-nuxt", "login-no-nuxt", "proteger-rotas-no-nuxt"] },
        { title: "Proteção", topics: ["seguranca-no-nuxt"] },
      ],
    },
    {
      title: "Erros e testes",
      sections: [
        { title: "Quando algo falha", topics: ["pagina-de-erro-no-nuxt"] },
        { title: "Testes", topics: ["testes-no-nuxt", "testes-de-ponta-a-ponta-no-nuxt"] },
      ],
    },
    {
      title: "Qualidade e desempenho",
      sections: [
        { topics: ["acessibilidade-no-nuxt", "desempenho-no-nuxt", "observabilidade-no-nuxt"] },
      ],
    },
    {
      title: "Publicar",
      sections: [
        { topics: ["build-do-nuxt", "deploy-do-nuxt-em-servidor-node", "deploy-do-nuxt-na-borda"] },
      ],
    },
    {
      title: "Manter e evoluir",
      sections: [
        { topics: ["atualizar-o-nuxt", "migrar-do-nuxt-3-para-o-4", "erros-comuns-no-nuxt"] },
      ],
    },
    {
      title: "Projeto guiado",
      sections: [
        { topics: ["projeto-pousada-com-nuxt", "projeto-pousada-reservas-e-painel"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-nuxt", "cheat-sheet-do-servidor-nuxt"] },
      ],
    },
  ],
  angular: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "O básico", topics: ["o-que-e-angular", "primeiro-projeto-angular", "angular-cli"] },
        { title: "Por dentro do projeto", topics: ["estrutura-do-projeto-angular", "inicializacao-do-angular", "ferramentas-do-angular"] },
      ],
    },
    {
      title: "Componentes e templates",
      sections: [
        { title: "O componente", topics: ["componentes-no-angular", "interpolacao-no-angular", "propriedades-no-template-do-angular", "classes-e-estilos-no-angular", "eventos-no-angular", "variaveis-no-template-do-angular"] },
        { title: "Controle de fluxo", topics: ["if-no-angular", "for-e-track-no-angular", "switch-no-angular"] },
      ],
    },
    {
      title: "Signals",
      sections: [
        { title: "Fundamentos", topics: ["signals-no-angular", "signals-com-objetos-e-listas", "computed-no-angular", "effect-no-angular"] },
        { title: "Casos especiais", topics: ["linked-signal", "untracked-e-igualdade-no-angular"] },
        { title: "Por dentro", topics: ["deteccao-de-mudancas-no-angular", "angular-sem-zonejs"] },
      ],
    },
    {
      title: "Conversa entre componentes",
      sections: [
        { title: "Entradas e saídas", topics: ["input-no-angular", "output-no-angular", "model-no-angular"] },
        { title: "Conteúdo e acesso", topics: ["projecao-de-conteudo-no-angular", "ng-template-no-angular", "elemento-host-no-angular", "consultas-no-angular"] },
        { title: "Tempo de vida", topics: ["ciclo-de-vida-no-angular", "componentes-dinamicos-no-angular"] },
      ],
    },
    {
      title: "Diretivas e pipes",
      sections: [
        { title: "Diretivas", topics: ["diretivas-no-angular", "diretivas-estruturais-no-angular"] },
        { title: "Pipes", topics: ["pipes-no-angular", "pipe-personalizado-no-angular"] },
      ],
    },
    {
      title: "Serviços e injeção de dependência",
      sections: [
        { title: "Fundamentos", topics: ["servicos-no-angular", "injecao-de-dependencia-no-angular"] },
        { title: "Configurar", topics: ["providers-no-angular", "tokens-de-injecao-no-angular", "hierarquia-de-injetores-no-angular", "contexto-de-injecao-no-angular"] },
      ],
    },
    {
      title: "RxJS essencial",
      sections: [
        { title: "Fluxos", topics: ["observables-no-angular", "operadores-do-rxjs", "subjects-no-angular"] },
        { title: "Uso no Angular", topics: ["switchmap-e-companhia", "inscricoes-no-angular", "rxjs-com-signals-no-angular"] },
      ],
    },
    {
      title: "Buscar e enviar dados",
      sections: [
        { title: "HTTP", topics: ["httpclient-no-angular", "salvar-dados-no-angular", "interceptadores-no-angular"] },
        { title: "Dados com signals", topics: ["resource-no-angular", "http-resource-no-angular", "busca-com-espera-no-angular"] },
        { title: "Quando algo falha", topics: ["erros-de-http-no-angular", "tratamento-de-erros-no-angular"] },
      ],
    },
    {
      title: "Rotas",
      sections: [
        { title: "Páginas", topics: ["rotas-no-angular", "navegacao-no-angular", "parametros-de-rota-no-angular", "filtros-na-url-com-angular", "rotas-aninhadas-no-angular"] },
        { title: "Controle", topics: ["carregamento-sob-demanda-no-angular", "guards-no-angular", "resolvers-no-angular", "titulos-e-transicoes-no-angular"] },
      ],
    },
    {
      title: "Formulários",
      sections: [
        { title: "Signal Forms", topics: ["formularios-no-angular", "signal-forms", "validacao-com-signal-forms", "envio-com-signal-forms", "listas-em-formularios-no-angular", "controles-personalizados-no-angular"] },
        { title: "Os modelos anteriores", topics: ["formularios-reativos-no-angular", "formularios-por-template-no-angular"] },
      ],
    },
    {
      title: "Estado da aplicação",
      sections: [
        { topics: ["estado-no-angular", "signal-store", "entidades-e-features-no-signal-store", "ngrx-store", "persistir-estado-no-angular"] },
      ],
    },
    {
      title: "Aparência e interface",
      sections: [
        { title: "Estilos", topics: ["estilos-de-componente-no-angular", "animacoes-no-angular"] },
        { title: "Peças prontas", topics: ["angular-material", "angular-cdk", "angular-aria"] },
        { title: "Para todos", topics: ["acessibilidade-no-angular"] },
      ],
    },
    {
      title: "Desempenho",
      sections: [
        { topics: ["desempenho-no-angular", "defer-no-angular", "tamanho-do-pacote-no-angular", "imagens-no-angular"] },
      ],
    },
    {
      title: "Renderização no servidor",
      sections: [
        { topics: ["ssr-no-angular", "modos-de-renderizacao-no-angular", "hidratacao-no-angular", "hidratacao-incremental-no-angular"] },
      ],
    },
    {
      title: "Testes",
      sections: [
        { title: "Fundamentos", topics: ["testes-no-angular", "testar-componentes-no-angular", "testar-servicos-no-angular"] },
        { title: "Casos comuns", topics: ["testar-http-no-angular", "testar-rotas-no-angular"] },
        { title: "Mais alto nível", topics: ["harnesses-no-angular", "testes-e2e-no-angular"] },
      ],
    },
    {
      title: "Segurança, idiomas e PWA",
      sections: [
        { title: "Segurança", topics: ["seguranca-no-angular", "autenticacao-no-angular"] },
        { title: "Alcance", topics: ["internacionalizacao-no-angular", "pwa-com-angular"] },
      ],
    },
    {
      title: "Projeto grande e produção",
      sections: [
        { title: "Organização", topics: ["organizacao-de-projeto-angular", "bibliotecas-no-angular", "monorepo-com-angular", "angular-elements"] },
        { title: "No ar", topics: ["build-do-angular", "deploy-do-angular"] },
      ],
    },
    {
      title: "Versões, código antigo e escolhas",
      sections: [
        { title: "Manter em dia", topics: ["ng-update"] },
        { title: "Código que você vai encontrar", topics: ["angularjs-e-angular", "ngmodules-no-angular", "sintaxe-antiga-do-angular"] },
        { title: "Escolhas", topics: ["angular-react-ou-vue", "erros-comuns-no-angular"] },
      ],
    },
    {
      title: "Projeto guiado",
      sections: [
        { topics: ["projeto-clinica-com-angular", "projeto-clinica-agendamento-com-angular", "projeto-clinica-testes-e-publicacao-com-angular"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-angular", "cheat-sheet-de-rxjs-rotas-e-formularios-no-angular"] },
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
      title: "Introdução ao Node.js",
      sections: [
        {
          topics: [
            { article: "introducao-ao-nodejs", unnumbered: true },
            "npm-e-pacotes",
          ],
        },
      ],
    },
    {
      title: "JavaScript no Node.js",
      sections: [
        {
          topics: [
            "commonjs",
            "es-modules-no-node",
          ],
        },
        {
          title: "Assincronismo",
          topics: [
            "callbacks",
            "promises",
            "async-await",
          ],
        },
      ],
    },
    {
      title: "Core Modules Essenciais",
      sections: [
        {
          topics: [
            "file-system",
            "path-module",
            "os-module",
            "timers-module",
            "url-module",
          ],
        },
      ],
    },
    {
      title: "Core Modules Intermediários",
      sections: [
        {
          topics: [
            "events-module",
            "streams",
            "buffer-module",
            "util-module",
            "readline-module",
          ],
        },
      ],
    },
    {
      title: "Core Modules Avançados",
      sections: [
        {
          topics: [
            "crypto-module",
            "dns-module",
            "assert-module",
          ],
        },
      ],
    },
    {
      title: "Desenvolvimento Web e APIs",
      sections: [
        {
          topics: [
            "servidor-http-no-node",
            "https-module",
            "bancos-de-dados-no-node",
            "recapitulando-crud-com-express",
            "seguranca-e-autenticacao-no-node",
            "testes-e-qualidade-no-node",
          ],
        },
      ],
    },
    {
      title: "Arquiteturas Avançadas",
      sections: [
        {
          topics: [
            "ddd-no-node",
            "microservices-no-node",
            "filas-no-node",
          ],
        },
      ],
    },
    {
      title: "Performance e Escalabilidade",
      sections: [
        {
          topics: [
            "clusterizacao-e-load-balancing",
            "worker-threads",
          ],
        },
      ],
    },
    {
      title: "Segurança Avançada",
      sections: [
        {
          topics: [
            "protecao-contra-ataques",
            "rate-limiting-e-helmet",
          ],
        },
      ],
    },
    {
      title: "Deploy e Infraestrutura",
      sections: [
        {
          topics: [
            "variaveis-de-ambiente",
            "docker-kubernetes-serverless",
            "aws-lambda-e-azure-functions",
          ],
        },
      ],
    },
    {
      title: "Observabilidade e Monitoramento",
      sections: [
        {
          topics: [
            "logging-estruturado-no-node",
            "opentelemetry-e-jaeger",
          ],
        },
      ],
    },
  ],
  express: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "O básico", topics: ["o-que-e-express", "primeiro-servidor-express", "express-ou-outro-framework"] },
        { title: "Montar o projeto", topics: ["typescript-no-express", "app-do-express", "depuracao-no-express"] },
      ],
    },
    {
      title: "Rotas",
      sections: [
        { title: "Endereços", topics: ["rotas-no-express", "parametros-de-rota-no-express", "caminhos-do-express-5", "query-string-no-express"] },
        { title: "Organizar as rotas", topics: ["router-do-express", "ordem-das-rotas-no-express"] },
      ],
    },
    {
      title: "Pedido e resposta",
      sections: [
        { title: "O que chega", topics: ["objeto-req-do-express"] },
        { title: "O que volta", topics: ["objeto-res-do-express", "status-no-express"] },
      ],
    },
    {
      title: "Middleware",
      sections: [
        { title: "A ideia", topics: ["middleware-do-express", "next-no-express"] },
        { title: "Na prática", topics: ["escrever-middleware-no-express", "middlewares-prontos-do-express", "dados-entre-middlewares-no-express"] },
      ],
    },
    {
      title: "Corpo, arquivos e páginas",
      sections: [
        { title: "Receber dados", topics: ["corpo-da-requisicao-no-express", "formularios-no-express", "webhooks-no-express", "upload-com-multer"] },
        { title: "Entregar arquivos", topics: ["arquivos-estaticos-no-express", "enviar-arquivos-no-express"] },
        { title: "Montar páginas", topics: ["templates-no-express"] },
      ],
    },
    {
      title: "Erros e validação",
      sections: [
        { title: "Tratar erros", topics: ["erros-no-express", "erros-assincronos-no-express", "formato-de-erro-no-express"] },
        { title: "Conferir os dados", topics: ["validacao-no-express", "middleware-de-validacao-no-express"] },
      ],
    },
    {
      title: "Organização do código",
      sections: [
        { topics: ["camadas-no-express", "dependencias-no-express", "configuracao-no-express"] },
      ],
    },
    {
      title: "Banco de dados",
      sections: [
        { title: "Guardar e consultar", topics: ["banco-de-dados-no-express", "postgresql-no-express", "drizzle-no-express"] },
        { title: "Manter em ordem", topics: ["transacoes-no-express"] },
      ],
    },
    {
      title: "Autenticação e autorização",
      sections: [
        { title: "Senha e sessão", topics: ["senhas-no-express", "cookies-no-express", "sessoes-no-express", "login-no-express"] },
        { title: "Token e estratégias", topics: ["jwt-no-express", "refresh-token-no-express", "passport-no-express"] },
        { title: "Quem pode o quê", topics: ["autorizacao-no-express"] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { title: "Proteger a porta", topics: ["helmet-no-express", "cors-no-express", "limite-de-requisicoes-no-express"] },
        { title: "Não confiar no que chega", topics: ["csrf-no-express", "trust-proxy-no-express", "injecoes-no-express"] },
      ],
    },
    {
      title: "Desenho de API",
      sections: [
        { topics: ["api-rest-no-express", "paginacao-no-express", "versionamento-no-express", "idempotencia-no-express", "openapi-no-express"] },
      ],
    },
    {
      title: "Tempo real e tarefas",
      sections: [
        { topics: ["sse-no-express", "websocket-no-express", "tarefas-em-segundo-plano-no-express"] },
      ],
    },
    {
      title: "Testes",
      sections: [
        { topics: ["testes-no-express", "testes-com-banco-no-express", "testes-de-login-no-express"] },
      ],
    },
    {
      title: "Desempenho e produção",
      sections: [
        { title: "Enxergar", topics: ["logs-no-express", "metricas-no-express"] },
        { title: "Responder mais rápido", topics: ["desempenho-no-express", "cache-no-express", "compressao-no-express"] },
        { title: "Ir para o ar", topics: ["tempo-limite-no-express", "encerramento-limpo-no-express", "deploy-do-express"] },
      ],
    },
    {
      title: "Por dentro e migração",
      sections: [
        { topics: ["como-o-express-funciona", "migrar-do-express-4", "erros-comuns-no-express"] },
      ],
    },
    {
      title: "Projetos e cheat sheet",
      sections: [
        { title: "Projetos guiados", topics: ["projeto-encurtador-de-links-com-express", "projeto-api-da-biblioteca-com-express", "projeto-api-da-biblioteca-testes-e-deploy"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-de-express", "cheat-sheet-de-express-em-producao"] },
      ],
    },
  ],
  fastify: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "O básico", topics: ["o-que-e-fastify", "primeiro-servidor-fastify", "fastify-ou-outro-framework"] },
        { title: "Montar o projeto", topics: ["fastify-cli", "typescript-no-fastify"] },
      ],
    },
    {
      title: "Rotas",
      sections: [
        { title: "Endereços", topics: ["rotas-no-fastify", "parametros-de-rota-no-fastify"] },
        { title: "Organizar e separar", topics: ["prefixos-de-rota-no-fastify", "restricoes-de-rota-no-fastify"] },
      ],
    },
    {
      title: "Pedido e resposta",
      sections: [
        { topics: ["objeto-request-do-fastify", "objeto-reply-do-fastify", "async-ou-reply-send"] },
      ],
    },
    {
      title: "Schemas",
      sections: [
        { title: "Entrada e saída", topics: ["json-schema-no-fastify", "validacao-no-fastify", "serializacao-no-fastify"] },
        { title: "Ir além", topics: ["ajv-no-fastify", "schemas-compartilhados-no-fastify", "mensagens-de-validacao-no-fastify"] },
        { title: "Tipos que saem do schema", topics: ["typebox-no-fastify", "zod-no-fastify"] },
      ],
    },
    {
      title: "Plugins",
      sections: [
        { title: "A ideia central", topics: ["plugins-do-fastify", "encapsulamento-no-fastify", "decorators-do-fastify", "fastify-plugin"] },
        { title: "Montar o quebra-cabeça", topics: ["ordem-de-carregamento-no-fastify", "dependencias-entre-plugins-no-fastify", "autoload-no-fastify"] },
      ],
    },
    {
      title: "Ciclo de vida e hooks",
      sections: [
        { topics: ["ciclo-de-vida-no-fastify", "hooks-do-fastify", "hooks-de-resposta-no-fastify", "hooks-da-aplicacao-no-fastify"] },
      ],
    },
    {
      title: "Erros e logs",
      sections: [
        { title: "Quando algo falha", topics: ["erros-no-fastify", "formato-de-erro-no-fastify"] },
        { title: "Saber o que aconteceu", topics: ["logs-no-fastify", "logs-em-producao-no-fastify"] },
      ],
    },
    {
      title: "Configuração, corpo e arquivos",
      sections: [
        { title: "Preparar", topics: ["configuracao-no-fastify"] },
        { title: "Receber", topics: ["corpo-da-requisicao-no-fastify", "upload-no-fastify"] },
        { title: "Entregar", topics: ["arquivos-e-paginas-no-fastify"] },
      ],
    },
    {
      title: "Banco de dados",
      sections: [
        { topics: ["banco-de-dados-no-fastify", "postgresql-no-fastify", "transacoes-no-fastify", "drizzle-no-fastify", "camadas-no-fastify"] },
      ],
    },
    {
      title: "Autenticação e autorização",
      sections: [
        { title: "Quem é você", topics: ["cookies-e-sessoes-no-fastify", "login-no-fastify", "jwt-no-fastify"] },
        { title: "O que você pode", topics: ["fastify-auth", "autorizacao-no-fastify"] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { topics: ["helmet-no-fastify", "cors-no-fastify", "limite-de-requisicoes-no-fastify", "csrf-no-fastify"] },
      ],
    },
    {
      title: "API pronta para o uso",
      sections: [
        { title: "Contrato", topics: ["openapi-no-fastify"] },
        { title: "Resposta na medida", topics: ["cache-e-compressao-no-fastify", "tempo-limite-no-fastify"] },
        { title: "Tempo real", topics: ["sse-no-fastify", "websocket-no-fastify"] },
      ],
    },
    {
      title: "Testes e desempenho",
      sections: [
        { topics: ["testes-no-fastify", "testes-com-banco-no-fastify", "desempenho-no-fastify"] },
      ],
    },
    {
      title: "Ir para o ar",
      sections: [
        { title: "Manter de pé", topics: ["health-check-no-fastify", "encerramento-limpo-no-fastify"] },
        { title: "Publicar", topics: ["proxy-reverso-no-fastify", "deploy-do-fastify", "fastify-serverless"] },
      ],
    },
    {
      title: "Migração, projeto e cheat sheet",
      sections: [
        { title: "Por dentro e migração", topics: ["como-o-fastify-funciona", "fastify-no-nestjs", "migrar-do-express-para-fastify", "migrar-do-fastify-4", "erros-comuns-no-fastify"] },
        { title: "Projeto guiado", topics: ["projeto-api-da-padaria-com-fastify", "projeto-api-da-padaria-testes-e-deploy"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-de-fastify", "cheat-sheet-de-plugins-do-fastify"] },
      ],
    },
  ],
  nestjs: [
    {
      title: "Fundamentos",
      sections: [
        {
          topics: [
            { article: "introducao-ao-nestjs", unnumbered: true },
            "modulos-do-nestjs",
            "injecao-de-dependencia",
            "lifecycle-das-requisicoes",
            "controladores-do-nestjs",
            "pipes-do-nestjs",
            "guards-do-nestjs",
            "interceptors-do-nestjs",
            "filters-do-nestjs",
            "middlewares-do-nestjs",
            "lifecycle-hooks-do-nestjs",
          ],
        },
      ],
    },
    {
      title: "HTTP e APIs",
      sections: [
        {
          topics: [
            "validacao-com-dto",
            "versionamento-no-nestjs",
            "swagger-no-nestjs",
            "serialization-no-nestjs",
            "paginacao-ordenacao-e-filtros-no-nestjs",
            "tratamento-de-erros-no-nestjs",
            "upload-de-arquivos-no-nestjs",
            "cors-helmet-rate-limit-e-compression",
            "cookies-sessions-e-csrf",
          ],
        },
      ],
    },
    {
      title: "Persistência e Dados",
      sections: [
        {
          topics: [
            "typeorm-no-nestjs",
            "prisma-no-nestjs",
            "mongoose-no-nestjs",
            "performance-de-consultas-no-nestjs",
            "validacao-no-dominio",
            "multi-tenancy-no-nestjs",
            "cache-no-nestjs",
            "armazenamento-de-arquivos-no-nestjs",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          topics: [
            "autenticacao-no-nestjs",
            "autorizacao-no-nestjs",
            "gestao-de-segredos-no-nestjs",
            "owasp-para-apis",
            "auditoria-no-nestjs",
            "rate-limiting-e-protecao-contra-bots",
            "observabilidade-de-seguranca",
          ],
        },
      ],
    },
    {
      title: "Assíncrono e Integrações",
      sections: [
        {
          topics: [
            "eventos-de-dominio-no-nestjs",
            "agendamento-no-nestjs",
            "webhooks-no-nestjs",
            "clientes-http-no-nestjs",
            "sse-no-nestjs",
          ],
        },
      ],
    },
    {
      title: "Arquitetura e Design",
      sections: [
        {
          topics: [
            "clean-architecture-no-nestjs",
            "cqrs-no-nestjs",
            "transaction-boundary-e-consistencia",
            "outbox-e-inbox",
            "idempotencia-end-to-end",
            "sagas",
            "anti-corruption-layer",
          ],
        },
      ],
    },
    {
      title: "Performance e Escalabilidade",
      sections: [
        {
          topics: [
            "profiling-no-nestjs",
            "memory-leaks",
            "backpressure",
            "connection-pooling",
            "hot-paths",
            "caching-estrategico",
            "multi-region-e-resiliencia",
            "feature-flags-e-rollout",
          ],
        },
      ],
    },
    {
      title: "Observabilidade e Operação",
      sections: [
        {
          topics: [
            "logs-estruturados",
            "metricas-no-nestjs",
            "tracing-no-nestjs",
            "health-checks",
            "alerting",
            "runbooks",
            "configuracao-por-ambiente",
            "estrategias-de-deploy",
          ],
        },
      ],
    },
    {
      title: "Testes e Qualidade",
      sections: [
        {
          topics: [
            "testes-unitarios-no-nestjs",
            "testes-de-integracao",
            "testes-e2e",
            "testes-de-contrato",
            "estrategia-de-testes",
            "linters-e-formatters",
            "analise-estatica-e-seguranca",
          ],
        },
      ],
    },
    {
      title: "Internals e Extensibilidade",
      sections: [
        {
          topics: [
            "decorators-e-metadata",
            "enhancers-avancados",
            "dynamic-modules",
            "custom-providers",
            "discovery-service",
            "escopo-de-providers",
            "testando-modulos-do-nestjs",
            "internals-do-nestjs",
          ],
        },
      ],
    },
  ],
  adonisjs: [
    {
      title: "Primeiros passos",
      sections: [
        { title: "O básico", topics: ["o-que-e-adonisjs", "adonisjs-ou-outro-framework", "criar-projeto-adonisjs"] },
        { title: "Conhecer a casa", topics: ["estrutura-de-pastas-do-adonis", "ace-do-adonis"] },
      ],
    },
    {
      title: "Rotas e controllers",
      sections: [
        { title: "Endereços", topics: ["rotas-no-adonis", "parametros-de-rota-no-adonis", "grupos-de-rotas-no-adonis", "rotas-nomeadas-no-adonis"] },
        { title: "Quem atende", topics: ["controllers-do-adonis"] },
      ],
    },
    {
      title: "Pedido, resposta e middleware",
      sections: [
        { topics: ["contexto-http-no-adonis", "request-do-adonis", "response-do-adonis", "corpo-da-requisicao-no-adonis", "middleware-do-adonis"] },
      ],
    },
    {
      title: "Validação e configuração",
      sections: [
        { title: "Conferir os dados", topics: ["validacao-no-adonis", "regras-do-vinejs", "regras-proprias-no-vinejs"] },
        { title: "Ajustar a casa", topics: ["configuracao-no-adonis"] },
      ],
    },
    {
      title: "Banco de dados com Lucid",
      sections: [
        { title: "Preparar", topics: ["lucid-no-adonis", "migrations-no-adonis"] },
        { title: "Usar", topics: ["models-do-lucid", "crud-no-lucid", "query-builder-do-lucid", "paginacao-no-lucid"] },
      ],
    },
    {
      title: "Relações e dados no dia a dia",
      sections: [
        { title: "Ligar tabelas", topics: ["relacoes-no-lucid", "muitos-para-muitos-no-lucid", "preload-no-lucid"] },
        { title: "Ir além", topics: ["escopos-e-hooks-do-lucid", "transacoes-no-lucid", "factories-e-seeders-no-adonis"] },
      ],
    },
    {
      title: "API e tipos de ponta a ponta",
      sections: [
        { topics: ["transformers-no-adonis", "api-rest-no-adonis", "cliente-tipado-do-adonis"] },
      ],
    },
    {
      title: "Telas",
      sections: [
        { title: "Páginas no servidor", topics: ["edge-no-adonis", "componentes-do-edge", "sessao-no-adonis", "formularios-no-adonis"] },
        { title: "Telas com Vue ou React", topics: ["inertia-no-adonis"] },
      ],
    },
    {
      title: "Autenticação e autorização",
      sections: [
        { title: "Quem é você", topics: ["autenticacao-no-adonis", "login-com-sessao-no-adonis", "tokens-de-acesso-no-adonis", "login-social-no-adonis"] },
        { title: "O que você pode", topics: ["bouncer-no-adonis", "policies-do-adonis"] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { topics: ["hash-e-criptografia-no-adonis", "shield-no-adonis", "cors-no-adonis", "limite-de-requisicoes-no-adonis"] },
      ],
    },
    {
      title: "Erros e observação",
      sections: [
        { topics: ["erros-no-adonis", "logs-no-adonis", "health-checks-no-adonis"] },
      ],
    },
    {
      title: "Arquivos, e-mail e tarefas",
      sections: [
        { title: "Arquivos", topics: ["upload-no-adonis", "drive-no-adonis"] },
        { title: "Avisos", topics: ["email-no-adonis", "eventos-no-adonis"] },
        { title: "Trabalho nos bastidores", topics: ["filas-no-adonis", "tarefas-agendadas-no-adonis"] },
      ],
    },
    {
      title: "Cache, tempo real e idiomas",
      sections: [
        { topics: ["cache-no-adonis", "redis-no-adonis", "tempo-real-no-adonis", "i18n-no-adonis"] },
      ],
    },
    {
      title: "Testes",
      sections: [
        { topics: ["testes-no-adonis", "testes-http-no-adonis", "testes-com-banco-no-adonis", "fakes-no-adonis", "testes-de-navegador-no-adonis"] },
      ],
    },
    {
      title: "Por dentro da casa",
      sections: [
        { title: "O contêiner", topics: ["injecao-de-dependencia-no-adonis", "providers-do-adonis", "ciclo-de-vida-do-adonis"] },
        { title: "Ferramentas suas", topics: ["comandos-ace-proprios"] },
      ],
    },
    {
      title: "Produção, migração e projetos",
      sections: [
        { title: "Ir para o ar", topics: ["deploy-do-adonis", "desempenho-no-adonis"] },
        { title: "Mudar de versão", topics: ["migrar-do-adonis-6", "erros-comuns-no-adonis"] },
        { title: "Projetos guiados", topics: ["projeto-reservas-da-pousada-com-adonis", "projeto-reservas-da-pousada-testes-e-deploy"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-do-adonis", "cheat-sheet-do-lucid"] },
      ],
    },
  ],

  // Bibliotecas e Complementos
  sass: [
    {
      title: "Introdução ao Sass",
      sections: [
        {
          title: "O que é e para que serve",
          topics: [
            "o-que-e-sass",
            "sintaxes-do-sass",
          ],
        },
        {
          title: "Preparar o projeto",
          topics: [
            "instalar-o-sass",
            "sass-no-react-e-no-nextjs",
          ],
        },
      ],
    },
    {
      title: "Sintaxe Básica",
      sections: [
        {
          title: "Variáveis e valores",
          topics: [
            "variaveis-no-sass",
            "escopo-das-variaveis-no-sass",
            "tipos-de-dados-no-sass",
          ],
        },
        {
          title: "Seletores",
          topics: [
            "aninhamento-no-sass",
            "seletor-pai-no-sass",
            "interpolacao-no-sass",
          ],
        },
        {
          title: "Módulos",
          topics: [
            "partials-e-use",
            "configurar-modulos-do-sass",
          ],
        },
      ],
    },
    {
      title: "Mixins e Extends",
      sections: [
        {
          title: "Mixins",
          topics: [
            "mixins-no-sass",
            "argumentos-de-mixins",
            "content-no-sass",
          ],
        },
        {
          title: "Extends",
          topics: [
            "extends-no-sass",
            "mixin-extend-ou-classe",
          ],
        },
      ],
    },
    {
      title: "Controle de Fluxo",
      sections: [
        {
          title: "Condições e laços",
          topics: [
            "if-e-else-no-sass",
            "for-e-while-no-sass",
          ],
        },
        {
          title: "Listas e mapas",
          topics: [
            "each-no-sass",
            "mapas-no-sass",
          ],
        },
      ],
    },
    {
      title: "Funções e Operações",
      sections: [
        {
          title: "Contas e cores",
          topics: [
            "operacoes-matematicas-no-sass",
            "funcoes-embutidas-do-sass",
            "cores-no-sass",
          ],
        },
        {
          title: "Funções próprias",
          topics: [
            "funcoes-proprias-no-sass",
            "depurar-sass",
          ],
        },
      ],
    },
    {
      title: "Estrutura de Diretórios",
      sections: [
        {
          topics: [
            "pastas-no-sass",
            "forward-no-sass",
          ],
        },
      ],
    },
    {
      title: "Avançado: Arquitetura de Estilos",
      sections: [
        {
          title: "Organização",
          topics: [
            "arquitetura-de-estilos-no-sass",
            "bem-com-sass",
          ],
        },
        {
          title: "Sistema de design",
          topics: [
            "tokens-e-temas-com-sass",
            "breakpoints-no-sass",
          ],
        },
        {
          title: "Qualidade e futuro",
          topics: [
            "css-gerado-pelo-sass",
            "migrar-para-o-sass-2",
            "sass-ou-css-moderno",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-sass",
          ],
        },
      ],
    },
  ],
  "styled-components": [
    {
      title: "Introdução ao Styled Components",
      sections: [
        {
          topics: [
            "o-que-e-styled-components",
            "como-o-styled-components-funciona",
            "instalar-o-styled-components",
          ],
        },
      ],
    },
    {
      title: "Sintaxe Básica",
      sections: [
        {
          title: "Primeiros componentes",
          topics: [
            "estilizar-elementos-basicos",
            "aninhar-no-styled-components",
          ],
        },
        {
          title: "Estilo que depende de props",
          topics: [
            "interpolacao-no-styled-components",
            "props-transientes",
            "helper-css",
          ],
        },
      ],
    },
    {
      title: "Estilizando Componentes React",
      sections: [
        {
          title: "Componentes",
          topics: [
            "estilizar-componentes-funcionais",
            "estender-estilos",
          ],
        },
        {
          title: "Atributos e tags",
          topics: [
            "attrs-do-styled-components",
            "prop-as",
          ],
        },
        {
          title: "Variações e contexto",
          topics: [
            "variantes-no-styled-components",
            "componente-como-seletor",
          ],
        },
        {
          title: "Tipos",
          topics: [
            "tipos-no-styled-components",
          ],
        },
      ],
    },
    {
      title: "Temas e Estilos Globais",
      sections: [
        {
          topics: [
            "temas-no-styled-components",
            "estilos-globais-no-styled-components",
            "tema-claro-e-escuro-no-styled-components",
          ],
        },
      ],
    },
    {
      title: "Animações e Transições",
      sections: [
        {
          topics: [
            "transicoes-no-styled-components",
            "animacoes-no-styled-components",
          ],
        },
      ],
    },
    {
      title: "Pseudo-Elementos e Pseudo-Classes",
      sections: [
        {
          topics: [
            "pseudo-classes-no-styled-components",
            "pseudo-elementos-no-styled-components",
          ],
        },
      ],
    },
    {
      title: "Styled Components no projeto",
      sections: [
        {
          title: "Organização e telas",
          topics: [
            "organizar-styled-components",
            "responsividade-no-styled-components",
          ],
        },
        {
          title: "Servidor e desempenho",
          topics: [
            "styled-components-no-nextjs",
            "desempenho-do-styled-components",
          ],
        },
        {
          title: "Qualidade",
          topics: [
            "testar-styled-components",
            "erros-comuns-no-styled-components",
          ],
        },
      ],
    },
    {
      title: "Versões e alternativas",
      sections: [
        {
          topics: [
            "versoes-do-styled-components",
            "alternativas-ao-styled-components",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-styled-components",
          ],
        },
      ],
    },
  ],
  tailwindcss: [
    {
      title: "Introdução ao Tailwind CSS",
      sections: [
        {
          topics: [
            "o-que-e-tailwind",
            "tailwind-ou-bootstrap",
          ],
        },
      ],
    },
    {
      title: "Configuração e Instalação",
      sections: [
        {
          title: "Instalação",
          topics: [
            "instalar-o-tailwind",
            "tailwind-no-react-e-no-nextjs",
          ],
        },
        {
          title: "Personalização e editor",
          topics: [
            "tema-no-tailwind",
            "editor-e-prettier-no-tailwind",
          ],
        },
      ],
    },
    {
      title: "Princípios Básicos do Tailwind",
      sections: [
        {
          title: "Como pensar em classes",
          topics: [
            "classes-utilitarias",
            "nomes-das-classes-no-tailwind",
            "preflight",
          ],
        },
        {
          title: "Espaço, texto e cor",
          topics: [
            "espacamento-no-tailwind",
            "tipografia-no-tailwind",
            "cores-no-tailwind",
            "bordas-sombras-e-fundos-no-tailwind",
          ],
        },
        {
          title: "Fora da escala",
          topics: [
            "valores-arbitrarios",
          ],
        },
      ],
    },
    {
      title: "Construção de Layouts com Flexbox e Grid",
      sections: [
        {
          title: "Flexbox e Grid",
          topics: [
            "flexbox-no-tailwind",
            "grid-no-tailwind",
          ],
        },
        {
          title: "Posição e receitas",
          topics: [
            "posicionamento-no-tailwind",
            "receitas-de-layout-no-tailwind",
          ],
        },
      ],
    },
    {
      title: "Responsividade em Tailwind",
      sections: [
        {
          topics: [
            "classes-responsivas-no-tailwind",
            "breakpoints-no-tailwind",
            "container-queries-no-tailwind",
          ],
        },
      ],
    },
    {
      title: "Estados e Variantes",
      sections: [
        {
          title: "Interação",
          topics: [
            "estados-no-tailwind",
            "group-peer-e-has",
            "data-e-aria-no-tailwind",
          ],
        },
        {
          title: "Formulários e temas",
          topics: [
            "formularios-no-tailwind",
            "modo-escuro-no-tailwind",
          ],
        },
      ],
    },
    {
      title: "Animações e Transições",
      sections: [
        {
          topics: [
            "transicoes-no-tailwind",
            "animacoes-no-tailwind",
            "entrada-e-3d-no-tailwind",
          ],
        },
      ],
    },
    {
      title: "Estilização de Componentes",
      sections: [
        {
          title: "Reaproveitar",
          topics: [
            "componentes-com-tailwind",
            "apply-no-tailwind",
          ],
        },
        {
          title: "Condições e variantes",
          topics: [
            "classes-condicionais-no-tailwind",
            "variantes-no-tailwind",
            "tailwind-merge",
          ],
        },
      ],
    },
    {
      title: "Plugins e Extensões",
      sections: [
        {
          topics: [
            "plugins-do-tailwind",
            "utilitarios-proprios-no-tailwind",
            "bibliotecas-de-componentes-com-tailwind",
          ],
        },
      ],
    },
    {
      title: "Desenvolvimento com Tailwind JIT",
      sections: [
        {
          topics: [
            "como-o-tailwind-gera-o-css",
            "deteccao-de-classes-no-tailwind",
          ],
        },
      ],
    },
    {
      title: "Configuração para Produção",
      sections: [
        {
          topics: [
            "tailwind-em-producao",
          ],
        },
      ],
    },
    {
      title: "Projetos grandes e migração",
      sections: [
        {
          title: "Padrões",
          topics: [
            "tokens-no-tailwind",
            "tailwind-em-time",
          ],
        },
        {
          title: "Decisões",
          topics: [
            "migrar-para-o-tailwind-4",
            "tailwind-ou-css",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-tailwind",
          ],
        },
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
      title: "O Começo de Tudo: Fundamentos do Redis",
      sections: [
        { title: "O que é Redis?", topics: [] },
        { title: "Características-Chave", topics: [] },
        { title: "Instalando o Redis", topics: [] },
      ],
    },
    {
      title: "Chaves, Tipos e Comandos: O ABC do Redis",
      sections: [
        { title: "Tipos de Dados", topics: ["estruturas-do-redis"] },
        { title: "Comandos Básicos e Interação", topics: [] },
        { title: "TTL e Expiração", topics: ["chaves-e-expiracao-no-redis"] },
      ],
    },
    {
      title: "Redis na Prática: Aplicações Comuns",
      sections: [
        { title: "Cache de Requisições", topics: ["cache-com-ttl-e-estrategias"] },
        { title: "Sessões de Usuário", topics: ["sessoes-de-usuario-no-redis"] },
        {
          title: "Filas e Mensageria",
          topics: [
            "filas-com-listas-e-streams",
            { planned: "Pub/Sub" },
          ],
        },
        { title: "Sistemas de Ranking", topics: ["ranking-com-sorted-sets"] },
      ],
    },
    {
      title: "Redis com Ferramentas: Integrações Essenciais",
      sections: [
        {
          title: "Redis com Linguagens Populares",
          topics: [
            { article: "integracoes-do-redis", unnumbered: true },
            "redis-com-nodejs",
            "redis-com-python",
            "redis-com-java",
            "redis-com-nestjs",
          ],
        },
        { title: "Redis + Docker", topics: ["redis-com-docker"] },
        {
          title: "Redis com ORMs e Frameworks",
          topics: [
            "cache-de-queries-com-redis",
            "filas-com-bull-e-redis",
            "cache-do-django-com-redis",
          ],
        },
      ],
    },
    {
      title: "Persistência e Durabilidade",
      sections: [
        {
          title: "RDB e AOF",
          topics: [
            { planned: "RDB (Snapshotting): configuração, intervalos" },
            { planned: "AOF (Append Only File): como funciona" },
            { planned: "Modo híbrido (AOF + RDB)" },
            { planned: "Reescrita automática de AOF (auto-aof-rewrite)" },
          ],
        },
        {
          title: "Backup e Restore",
          topics: [
            { planned: "Dump manual (SAVE, BGSAVE)" },
            { planned: "Restauração do dump.rdb e dos arquivos AOF" },
          ],
        },
      ],
    },
    {
      title: "Segurança no Redis",
      sections: [
        {
          title: "Protegendo com Autenticação",
          topics: [
            { planned: "requirepass e AUTH" },
            { planned: "ACLs (Access Control Lists)" },
          ],
        },
        {
          title: "Práticas de Segurança",
          topics: [
            { planned: "Evitar bind 0.0.0.0 sem firewall" },
            { planned: "Uso de namespaces" },
            { planned: "TLS/SSL nativo" },
          ],
        },
        {
          title: "Limitação e Proteção de Comandos",
          topics: [
            { planned: "Desabilitar comandos perigosos (CONFIG, FLUSHALL)" },
            { planned: "Rate limiting com scripts Lua" },
          ],
        },
      ],
    },
    {
      title: "Escalando o Redis: Replicação, Cluster e Alta Disponibilidade",
      sections: [
        {
          title: "Replicação Master-Réplica",
          topics: [
            { planned: "Configuração de réplica com replicaof" },
            { planned: "Failover manual" },
          ],
        },
        {
          title: "Redis Sentinel",
          topics: [
            { planned: "Monitoramento e failover automático" },
            { planned: "Eleição de novo master" },
            { planned: "Configuração e boas práticas" },
          ],
        },
        {
          title: "Redis Cluster",
          topics: [
            { planned: "Sharding automático por slots" },
            { planned: "Comandos compatíveis com cluster" },
            { planned: "Cluster em ambiente de produção" },
          ],
        },
      ],
    },
    {
      title: "Monitoramento, Diagnóstico e Performance",
      sections: [
        {
          title: "Ferramentas e Comandos de Diagnóstico",
          topics: [
            { planned: "INFO, MONITOR, SLOWLOG, CLIENT LIST" },
            { planned: "redis-benchmark" },
          ],
        },
        {
          title: "Monitoramento com Grafana, Prometheus",
          topics: [
            { planned: "Exportadores Redis" },
            { planned: "Dashboards de métricas e alertas" },
          ],
        },
        {
          title: "Ajustes de Performance",
          topics: [
            { planned: "Evitando KEYS e FLUSHALL em produção" },
            { planned: "Tuning de memória e TTL" },
            { planned: "Gerenciamento de eviction (volatile-lru, allkeys-lfu)" },
          ],
        },
      ],
    },
    {
      title: "Avançado e Mercado de Trabalho",
      sections: [
        { title: "Transações e Pipelining", topics: [{ planned: "Pipelining" }, { planned: "Transações com MULTI e EXEC" }] },
        {
          title: "Scripts Lua",
          topics: [
            { planned: "Comando EVAL" },
            { planned: "Operações atômicas e lógicas customizadas" },
            { planned: "Redis Functions" },
          ],
        },
        {
          title: "Redis Enterprise e Alternativas",
          topics: [
            { planned: "Redis Cloud" },
            { planned: "Valkey" },
            { planned: "KeyDB (compatível com Redis + multithread)" },
            { planned: "Dragonfly" },
          ],
        },
      ],
    },
  ],
  bullmq: [
    {
      title: "Conceitos base",
      sections: [
        {
          topics: [
            "filas-de-tarefas",
            "producer-queue-e-worker",
            "estados-do-job",
            "entrega-pelo-menos-uma-vez",
          ],
        },
      ],
    },
    {
      title: "Redis (o “banco” da fila)",
      sections: [
        {
          topics: [
            "redis-por-tras-da-fila",
            "persistencia-do-redis-para-filas",
            "seguranca-do-redis-nas-filas",
          ],
        },
      ],
    },
    {
      title: "Bull",
      sections: [
        {
          title: "Primeiros passos",
          topics: [
            "instalar-o-bull",
            "producer-e-processor-no-bull",
          ],
        },
        {
          title: "Recursos",
          topics: [
            "eventos-e-repeticao-no-bull",
            "falhas-e-limites-no-bull",
            "paineis-de-filas",
          ],
        },
      ],
    },
    {
      title: "BullMQ",
      sections: [
        {
          title: "Primeiros passos",
          topics: [
            "componentes-do-bullmq",
            "conexao-do-bullmq",
            "adicionar-jobs-no-bullmq",
            "worker-do-bullmq",
            "eventos-do-bullmq",
          ],
        },
        {
          title: "Agendar, dividir e limitar",
          topics: [
            "agendar-jobs-no-bullmq",
            "fluxos-no-bullmq",
            "rate-limit-no-bullmq",
            "jobs-grandes-em-partes",
          ],
        },
        {
          title: "Falhas e duplicidade",
          topics: [
            "novas-tentativas-no-bullmq",
            "jobs-travados",
            "mensagens-venenosas-na-fila",
            "jobs-sem-duplicidade",
          ],
        },
      ],
    },
    {
      title: "Filas em produção",
      sections: [
        {
          title: "Arquitetura",
          topics: [
            "arquitetura-de-filas",
            "bullmq-com-nestjs",
            "filas-multi-tenant",
          ],
        },
        {
          title: "Operação",
          topics: [
            "redis-em-alta-disponibilidade",
            "observabilidade-de-filas",
            "desligar-workers",
          ],
        },
      ],
    },
    {
      title: "Como escolher",
      sections: [
        {
          topics: [
            "bull-ou-bullmq",
            "migrar-para-o-bullmq",
            "bullmq-6",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-bullmq",
          ],
        },
      ],
    },
  ],
  rabbitmq: [
    {
      title: "Fundamentos do RabbitMQ",
      sections: [
        {
          title: "O que ele resolve",
          topics: [
            "o-que-e-rabbitmq",
            "rabbitmq-ou-kafka",
          ],
        },
        {
          title: "Mão na massa",
          topics: [
            "rodar-o-rabbitmq",
            "primeira-mensagem-no-rabbitmq",
          ],
        },
      ],
    },
    {
      title: "Componentes e roteamento",
      sections: [
        {
          topics: [
            "exchanges-e-filas",
            "tipos-de-exchange",
            "vhosts-do-rabbitmq",
            "conexoes-e-canais",
          ],
        },
      ],
    },
    {
      title: "Entrega confiável",
      sections: [
        {
          title: "De quem publica",
          topics: [
            "garantias-de-entrega",
            "durabilidade-no-rabbitmq",
            "publisher-confirms",
          ],
        },
        {
          title: "De quem consome",
          topics: [
            "confirmacao-de-mensagens",
            "prefetch-no-rabbitmq",
            "ordem-das-mensagens",
          ],
        },
      ],
    },
    {
      title: "Falhas, retries e duplicidade",
      sections: [
        {
          title: "Quando dá errado",
          topics: [
            "dead-letter-queue",
            "retry-no-rabbitmq",
            "limite-de-entregas",
          ],
        },
        {
          title: "Não repetir nem perder",
          topics: [
            "consumidor-idempotente",
            "outbox-com-rabbitmq",
          ],
        },
      ],
    },
    {
      title: "Modelagem de mensagens",
      sections: [
        {
          topics: [
            "envelope-de-mensagens",
            "nomes-no-rabbitmq",
            "comando-ou-evento",
            "versionar-mensagens",
          ],
        },
      ],
    },
    {
      title: "Operação e alta disponibilidade",
      sections: [
        {
          topics: [
            "tipos-de-fila",
            "cluster-do-rabbitmq",
            "proteger-o-broker",
            "mudar-topologia-sem-parar",
          ],
        },
      ],
    },
    {
      title: "Segurança e observabilidade",
      sections: [
        {
          title: "Segurança",
          topics: [
            "usuarios-e-permissoes-no-rabbitmq",
            "seguranca-do-rabbitmq",
          ],
        },
        {
          title: "Observabilidade",
          topics: [
            "metricas-do-rabbitmq",
            "logs-e-tracing-no-rabbitmq",
          ],
        },
      ],
    },
    {
      title: "Padrões na prática",
      sections: [
        {
          topics: [
            "work-queues",
            "pub-sub-no-rabbitmq",
            "saga-com-rabbitmq",
            "rpc-no-rabbitmq",
            "rabbitmq-com-nestjs",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-rabbitmq",
          ],
        },
      ],
    },
  ],
  websocket: [
    {
      title: "Fundamentos de tempo real",
      sections: [
        {
          topics: [
            "tempo-real-na-web",
            "conexao-websocket",
            "conexao-persistente",
            "websocket-ou-socket-io",
          ],
        },
      ],
    },
    {
      title: "WebSocket puro",
      sections: [
        {
          title: "Conexão",
          topics: [
            "handshake-do-websocket",
            "mensagens-do-websocket",
            "heartbeat-do-websocket",
            "reconexao-do-websocket",
          ],
        },
        {
          title: "O que você implementa",
          topics: [
            "ack-e-retry-no-websocket",
            "canais-no-websocket-puro",
          ],
        },
      ],
    },
    {
      title: "Socket.IO",
      sections: [
        {
          title: "Conceitos centrais",
          topics: [
            "o-que-e-socket-io",
            "ciclo-de-vida-no-socket-io",
          ],
        },
        {
          title: "Dia a dia",
          topics: [
            "salas-no-socket-io",
            "namespaces-no-socket-io",
            "contrato-de-eventos",
            "confirmacoes-no-socket-io",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          topics: [
            "autenticacao-no-websocket",
            "autorizacao-em-tempo-real",
            "seguranca-do-websocket",
          ],
        },
      ],
    },
    {
      title: "Presença e entrega",
      sections: [
        {
          topics: [
            "presenca-online",
            "entrega-de-mensagens-em-tempo-real",
          ],
        },
      ],
    },
    {
      title: "Escala horizontal",
      sections: [
        {
          title: "Vários servidores",
          topics: [
            "websocket-em-varios-servidores",
            "adapter-redis-do-socket-io",
            "sticky-sessions",
          ],
        },
        {
          title: "Muita gente",
          topics: [
            "gateway-de-tempo-real",
            "salas-em-escala",
          ],
        },
      ],
    },
    {
      title: "Desempenho e estabilidade",
      sections: [
        {
          topics: [
            "payload-em-tempo-real",
            "flood-em-tempo-real",
            "backpressure-no-websocket",
            "handlers-rapidos",
          ],
        },
      ],
    },
    {
      title: "Observabilidade",
      sections: [
        {
          topics: [
            "observabilidade-de-websocket",
          ],
        },
      ],
    },
    {
      title: "Casos de uso",
      sections: [
        {
          topics: [
            "chat-em-tempo-real",
            "notificacoes-em-tempo-real",
            "streaming-de-estado",
            "colaboracao-em-tempo-real",
            "websocket-com-nestjs",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-websocket",
          ],
        },
      ],
    },
  ],
  grpc: [
    {
      title: "Fundamentos do gRPC",
      sections: [
        {
          topics: [
            "o-que-e-grpc",
            "grpc-ou-rest",
            "http2-no-grpc",
          ],
        },
      ],
    },
    {
      title: "Protocol Buffers",
      sections: [
        {
          title: "Contrato e mensagens",
          topics: [
            "protocol-buffers",
            "estrutura-do-proto",
            "mensagens-no-protobuf",
            "presenca-de-campos",
          ],
        },
        {
          title: "Contratos que duram",
          topics: [
            "evoluir-um-proto",
            "boas-praticas-de-contrato",
          ],
        },
      ],
    },
    {
      title: "gRPC no Node.js",
      sections: [
        {
          topics: [
            "grpc-no-node",
            "tipos-gerados-do-proto",
            "grpc-com-nestjs",
            "estrutura-de-projeto-grpc",
          ],
        },
      ],
    },
    {
      title: "Tipos de chamada",
      sections: [
        {
          title: "Unary e streaming",
          topics: [
            "chamadas-grpc",
            "server-streaming",
            "client-streaming",
            "streaming-bidirecional",
          ],
        },
        {
          title: "Prazo",
          topics: [
            "deadlines-no-grpc",
          ],
        },
      ],
    },
    {
      title: "Erros e retries",
      sections: [
        {
          topics: [
            "status-codes-do-grpc",
            "erros-no-grpc",
            "retries-no-grpc",
          ],
        },
      ],
    },
    {
      title: "Interceptors, validação e observabilidade",
      sections: [
        {
          topics: [
            "interceptors-no-grpc",
            "observabilidade-no-grpc",
            "validacao-no-grpc",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          topics: [
            "autenticacao-no-grpc",
            "autorizacao-no-grpc",
            "hardening-no-grpc",
          ],
        },
      ],
    },
    {
      title: "Produção",
      sections: [
        {
          title: "Disponibilidade",
          topics: [
            "health-checks-no-grpc",
            "balanceamento-no-grpc",
            "desligar-um-servidor-grpc",
          ],
        },
        {
          title: "Desempenho e diagnóstico",
          topics: [
            "tamanho-de-mensagens-no-grpc",
            "fluxo-e-buffer-no-grpc",
            "depurar-grpc",
          ],
        },
      ],
    },
    {
      title: "Arquitetura",
      sections: [
        {
          topics: [
            "gateway-grpc",
            "grpc-e-eventos",
            "versionar-servicos-grpc",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-grpc",
          ],
        },
      ],
    },
  ],
  graphql: [
    {
      title: "Fundamentos do GraphQL",
      sections: [
        {
          title: "Por que ele existe",
          topics: [
            "o-que-e-graphql",
            "por-que-graphql",
            "graphql-ou-rest",
            "o-que-o-graphql-nao-resolve",
          ],
        },
        {
          title: "Por dentro",
          topics: [
            "componentes-do-graphql",
          ],
        },
      ],
    },
    {
      title: "Schema",
      sections: [
        {
          title: "Contrato e tipos",
          topics: [
            "schema-do-graphql",
            "tipos-do-graphql",
            "scalars-personalizados",
          ],
        },
        {
          title: "Modelagem",
          topics: [
            "modelagem-de-schema",
            "boas-praticas-de-schema",
          ],
        },
      ],
    },
    {
      title: "Consultas",
      sections: [
        {
          topics: [
            "queries-no-graphql",
            "argumentos-e-variaveis",
            "fragments-no-graphql",
            "aliases-e-diretivas",
          ],
        },
      ],
    },
    {
      title: "Servidor e resolvers",
      sections: [
        {
          topics: [
            "servidor-graphql-no-node",
            "resolvers-do-graphql",
            "context-no-graphql",
            "anti-patterns-em-resolvers",
          ],
        },
      ],
    },
    {
      title: "Mutations",
      sections: [
        {
          topics: [
            "mutations-no-graphql",
            "inputs-e-validacao-no-graphql",
            "retorno-de-mutations",
            "idempotencia-em-mutations",
          ],
        },
      ],
    },
    {
      title: "Erros",
      sections: [
        {
          topics: [
            "erros-no-graphql",
            "null-e-non-null-no-graphql",
            "estrategia-de-erros-no-graphql",
          ],
        },
      ],
    },
    {
      title: "Paginação",
      sections: [
        {
          topics: [
            "paginacao-offset-no-graphql",
            "paginacao-por-cursor",
            "connections-do-relay",
          ],
        },
      ],
    },
    {
      title: "Desempenho",
      sections: [
        {
          title: "Buscar menos",
          topics: [
            "problema-n-mais-1",
            "dataloader",
          ],
        },
        {
          title: "Guardar e limitar",
          topics: [
            "cache-no-graphql",
            "persisted-queries",
            "limites-no-graphql",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          topics: [
            "autenticacao-no-graphql",
            "autorizacao-no-graphql",
            "hardening-do-graphql",
          ],
        },
      ],
    },
    {
      title: "Subscriptions e tempo real",
      sections: [
        {
          topics: [
            "subscriptions-no-graphql",
            "transporte-de-subscriptions",
            "subscriptions-em-escala",
          ],
        },
      ],
    },
    {
      title: "GraphQL com NestJS",
      sections: [
        {
          topics: [
            "code-first-ou-schema-first",
            "graphql-com-nestjs",
            "dataloader-no-nestjs",
            "guards-e-pipes-no-graphql",
            "estrutura-de-projeto-graphql",
          ],
        },
      ],
    },
    {
      title: "No front-end",
      sections: [
        {
          topics: [
            { reference: "apollo-client", title: "Apollo Client" },
            "tipos-gerados-do-schema",
          ],
        },
      ],
    },
    {
      title: "Arquitetura",
      sections: [
        {
          topics: [
            "monolito-ou-gateway-graphql",
            "graphql-como-bff",
            "federation",
          ],
        },
      ],
    },
    {
      title: "Testes e produção",
      sections: [
        {
          topics: [
            "testes-de-graphql",
            "evolucao-do-schema",
            "observabilidade-do-graphql",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-graphql",
          ],
        },
      ],
    },
  ],

  // Banco de Dados
  sql: [
    {
      title: "Introdução",
      sections: [
        { topics: ["o-que-e-sql", "tabelas-linhas-e-colunas", "sgbds-e-dialetos", "ambiente-para-praticar-sql"] },
      ],
    },
    {
      title: "Sintaxe básica",
      sections: [
        { title: "Como se escreve", topics: ["palavras-chave-do-sql"] },
        { title: "Tipos e vazio", topics: ["tipos-de-dados-no-sql", "null-no-sql"] },
        { title: "Operadores", topics: ["operadores-do-sql"] },
        { title: "Consultar", topics: ["select-e-filtros", "order-by-e-limit", "distinct-e-aliases", "ordem-de-execucao-do-select"] },
      ],
    },
    {
      title: "DDL & DML",
      sections: [
        { title: "Estrutura", topics: ["familias-do-sql", "create-table", "alter-e-drop-table"] },
        { title: "Dados", topics: ["insert", "update-e-delete", "upsert-e-merge"] },
      ],
    },
    {
      title: "Restrições de Dados",
      sections: [
        { title: "Restrições", topics: ["chave-primaria", "chave-estrangeira", "not-null-unique-e-check"] },
        { title: "Ligar tabelas", topics: ["relacionamentos-entre-tabelas", "normalizacao"] },
      ],
    },
    {
      title: "Consultas Agregadas",
      sections: [
        { topics: ["funcoes-de-agregacao", "agregacao-com-group-by", "having", "rollup-e-cube"] },
      ],
    },
    {
      title: "Consultas de JOINs",
      sections: [
        { topics: ["join", "left-right-e-full-join", "cross-join-e-self-join", "join-com-varias-tabelas"] },
      ],
    },
    {
      title: "Expressões Regulares",
      sections: [
        { topics: ["like-e-curingas", "regex-no-sql", "regex-na-pratica-no-sql"] },
      ],
    },
    {
      title: "Sub Queries",
      sections: [
        { topics: ["subqueries", "exists-e-subqueries-correlacionadas", "union-intersect-e-except", "cte", "cte-recursiva"] },
      ],
    },
    {
      title: "Funções avançadas",
      sections: [
        { title: "Funções prontas", topics: ["case-coalesce-e-nullif", "funcoes-de-texto-no-sql", "conversao-e-numeros", "funcoes-de-data-no-sql"] },
        { title: "Window functions", topics: ["window-functions", "ranking-no-sql", "lag-lead-e-acumulados"] },
      ],
    },
    {
      title: "Índices",
      sections: [
        { topics: ["indices", "indice-composto", "quando-nao-criar-indice", "explain-no-sql"] },
      ],
    },
    {
      title: "Views",
      sections: [
        { topics: ["views", "views-materializadas"] },
      ],
    },
    {
      title: "Transações",
      sections: [
        { topics: ["transacoes", "acid", "isolamento-de-transacoes"] },
      ],
    },
    {
      title: "Integridade e segurança de dados",
      sections: [
        { topics: ["sql-injection", "grant-e-revoke", "auditoria-e-exclusao-logica", "dados-sensiveis-no-banco"] },
      ],
    },
    {
      title: "Stored Procedures e Funções",
      sections: [
        { topics: ["funcoes-no-banco", "stored-procedures", "triggers", "logica-no-banco-ou-na-aplicacao"] },
      ],
    },
    {
      title: "Conceitos avançados",
      sections: [
        { topics: ["paginacao-no-sql", "pivot-no-sql", "sequencias-e-lacunas-no-sql", "json-no-sql", "sql-que-escala"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-funcoes-sql", "cheat-sheet-de-sql"] },
      ],
    },
  ],
  postgresql: [
    {
      title: "Fundamentos",
      sections: [
        { title: "O banco por dentro", topics: ["o-que-e-postgresql", "arquitetura-do-postgresql", "instalar-o-postgresql", "database-schema-e-tabela", "roles-no-postgresql"] },
        { title: "Tipos de dados", topics: ["tipos-numericos-e-de-texto-no-postgresql", "datas-e-fusos-no-postgresql", "uuid-arrays-e-enums"] },
      ],
    },
    {
      title: "SQL Essencial",
      sections: [
        { topics: ["sql-essencial-no-postgresql", "returning", "copy-no-postgresql"] },
      ],
    },
    {
      title: "Relacionamentos e JOINs",
      sections: [
        { topics: ["tabelas-e-restricoes", "restricoes-avancadas-no-postgresql", "lateral-join"] },
      ],
    },
    {
      title: "Modelagem de Dados",
      sections: [
        { topics: ["chaves-naturais-ou-artificiais", "uuid-ou-identity", "desnormalizacao", "nomes-e-convencoes-no-banco"] },
      ],
    },
    {
      title: "Queries Intermediárias",
      sections: [
        { topics: ["cte-no-postgresql", "distinct-on-e-top-n", "generate-series"] },
      ],
    },
    {
      title: "Transactions",
      sections: [
        { topics: ["savepoints", "niveis-de-isolamento-no-postgresql", "serializable-no-postgresql"] },
      ],
    },
    {
      title: "Concorrência e MVCC",
      sections: [
        { topics: ["mvcc", "locks-no-postgresql", "select-for-update", "deadlocks-no-postgresql", "lock-otimista-e-pessimista"] },
      ],
    },
    {
      title: "Índices",
      sections: [
        { topics: ["b-tree", "tipos-de-indice-no-postgresql", "indices-parciais-e-de-expressao", "covering-index", "seletividade-e-scans", "criar-indice-em-producao"] },
      ],
    },
    {
      title: "Query Planner e Performance",
      sections: [
        { topics: ["plano-de-execucao", "algoritmos-de-join-no-postgresql", "estatisticas-do-planner", "pg-stat-statements", "receita-para-query-lenta"] },
      ],
    },
    {
      title: "Vacuum e armazenamento",
      sections: [
        { topics: ["paginas-e-tuplas", "vacuum", "autovacuum", "bloat-e-repack"] },
      ],
    },
    {
      title: "JSON e JSONB",
      sections: [
        { topics: ["jsonb", "consultas-em-jsonb", "indices-em-jsonb", "jsonb-ou-coluna"] },
      ],
    },
    {
      title: "Views e lógica no banco",
      sections: [
        { topics: ["materialized-views-no-postgresql", "plpgsql", "triggers-no-postgresql", "generated-columns"] },
      ],
    },
    {
      title: "Partitioning",
      sections: [
        { topics: ["particionamento-de-tabelas", "tipos-de-particao", "manutencao-de-particoes"] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { topics: ["permissoes-no-postgresql", "row-level-security", "pg-hba-e-tls", "multi-tenant-no-postgresql"] },
      ],
    },
    {
      title: "Backup e Recovery",
      sections: [
        { topics: ["pg-dump-e-pg-restore", "pitr", "rpo-e-rto-no-banco"] },
      ],
    },
    {
      title: "WAL",
      sections: [
        { topics: ["wal", "checkpoints"] },
      ],
    },
    {
      title: "Replicação",
      sections: [
        { topics: ["replicacao-fisica", "replicacao-sincrona", "replication-slots", "replicacao-logica"] },
      ],
    },
    {
      title: "High Availability",
      sections: [
        { topics: ["failover-e-switchover", "patroni", "roteamento-de-conexoes"] },
      ],
    },
    {
      title: "Connection Pooling",
      sections: [
        { topics: ["pool-de-conexoes-no-postgresql", "pgbouncer", "tamanho-do-pool"] },
      ],
    },
    {
      title: "Configuração e Tuning",
      sections: [
        { topics: ["memoria-do-postgresql", "configuracao-do-postgresql", "disco-e-planner"] },
      ],
    },
    {
      title: "Monitoramento",
      sections: [
        { topics: ["visoes-de-estatisticas", "locks-e-conexoes-presas", "painel-do-postgresql"] },
      ],
    },
    {
      title: "PostgreSQL em Cloud",
      sections: [
        { topics: ["rds-e-aurora-postgresql", "operar-rds-postgresql", "seguranca-no-rds"] },
      ],
    },
    {
      title: "Extensões importantes",
      sections: [
        { topics: ["extensoes-do-postgresql", "busca-textual-e-pg-trgm", "pgvector", "postgis-e-timescaledb"] },
      ],
    },
    {
      title: "Arquitetura avançada",
      sections: [
        { topics: ["leitura-e-escrita-separadas", "sharding-no-postgresql", "outbox-e-inbox-no-postgresql", "cdc-no-postgresql", "event-sourcing-e-cqrs-no-postgresql", "migracoes-sem-parada", "saga-e-banco-por-servico"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-do-psql", "cheat-sheet-de-diagnostico-postgresql"] },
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
      title: "Primeiros passos",
      sections: [
        { topics: ["o-que-e-github-actions", "workflow-do-github-actions", "primeiro-workflow-do-github-actions"] },
      ],
    },
    {
      title: "Quando o workflow roda",
      sections: [
        { topics: ["gatilhos-do-github-actions", "execucao-manual-e-agendada"] },
      ],
    },
    {
      title: "Jobs, steps e runners",
      sections: [
        { topics: ["runners-do-github-actions", "jobs-e-dependencias", "steps-e-actions"] },
      ],
    },
    {
      title: "Dados, variáveis e condições",
      sections: [
        { topics: ["contextos-e-expressoes", "variaveis-no-github-actions", "outputs-entre-jobs", "condicoes-e-falhas"] },
      ],
    },
    {
      title: "Integração contínua na prática",
      sections: [
        { title: "O portão de qualidade", topics: ["ci-de-projeto-node", "matrix-no-github-actions", "servicos-no-github-actions"] },
        { title: "Guardar e reaproveitar", topics: ["cache-no-github-actions", "artefatos-no-github-actions"] },
        { title: "Proteger a main", topics: ["checks-obrigatorios"] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { title: "Credenciais", topics: ["segredos-no-github-actions", "environments-e-aprovacao", "permissoes-do-github-token", "oidc-no-github-actions"] },
        { title: "Código de outras pessoas", topics: ["actions-de-terceiros", "injecao-de-script", "pull-request-target"] },
      ],
    },
    {
      title: "Reaproveitar",
      sections: [
        { topics: ["workflows-reutilizaveis", "actions-compostas", "criar-action-em-javascript"] },
      ],
    },
    {
      title: "Entrega contínua",
      sections: [
        { topics: ["concorrencia-no-github-actions", "deploy-com-github-actions", "releases-com-github-actions", "monorepo-no-github-actions"] },
      ],
    },
    {
      title: "Operação no dia a dia",
      sections: [
        { topics: ["self-hosted-runners", "custo-e-desempenho-no-github-actions", "depurar-workflows"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-github-actions"] },
      ],
    },
  ],
  argocd: [
    {
      title: "Começando do zero",
      sections: [
        { title: "A ideia", topics: ["o-que-e-argo-cd", "gitops", "arquitetura-do-argo-cd"] },
        { title: "Mãos à obra", topics: ["instalar-o-argo-cd", "primeiro-acesso-ao-argo-cd", "git-de-laboratorio-do-argo-cd", "primeira-aplicacao-no-argo-cd"] },
      ],
    },
    {
      title: "A Application",
      sections: [
        { title: "A ficha da aplicação", topics: ["application-do-argo-cd", "status-de-sync", "health-no-argo-cd"] },
        { title: "Vida e fim", topics: ["como-o-argo-cd-percebe-mudancas", "apagar-uma-application"] },
      ],
    },
    {
      title: "Sincronização",
      sections: [
        { title: "Automática, com freios", topics: ["sincronizacao-no-argo-cd", "self-heal", "prune-no-argo-cd", "opcoes-de-sync"] },
        { title: "Diferenças", topics: ["diff-e-ignore-differences"] },
        { title: "Ordem e hora certa", topics: ["hooks-do-argo-cd", "sync-waves", "janelas-de-sync"] },
      ],
    },
    {
      title: "De onde vem o YAML",
      sections: [
        { title: "Uma origem", topics: ["origens-do-argo-cd", "kustomize-no-argo-cd", "helm-no-argo-cd"] },
        { title: "Além de uma pasta", topics: ["varias-origens-no-argo-cd", "manifestos-renderizados-no-argo-cd"] },
      ],
    },
    {
      title: "Acesso e segurança",
      sections: [
        { title: "O que cada time pode", topics: ["appproject", "repositorios-privados-no-argo-cd"] },
        { title: "Quem entra e o que faz", topics: ["usuarios-e-sso-no-argo-cd", "rbac-no-argo-cd", "seguranca-do-argo-cd"] },
      ],
    },
    {
      title: "Muitas aplicações, muitos clusters",
      sections: [
        { title: "Aplicações que criam aplicações", topics: ["app-of-apps", "applicationset", "geradores-do-applicationset"] },
        { title: "Vários clusters", topics: ["varios-clusters-no-argo-cd"] },
      ],
    },
    {
      title: "Ambientes e promoção",
      sections: [
        { title: "Organizar", topics: ["estrutura-de-repositorios-gitops"] },
        { title: "Promover", topics: ["promocao-entre-ambientes", "argo-cd-image-updater", "ambientes-de-preview-no-argo-cd"] },
      ],
    },
    {
      title: "Segredos",
      sections: [
        { title: "Escolher", topics: ["segredos-no-gitops"] },
        { title: "Na prática", topics: ["sealed-secrets", "external-secrets-no-argo-cd"] },
      ],
    },
    {
      title: "Entrega progressiva",
      sections: [
        { title: "Voltar atrás", topics: ["rollback-no-argo-cd"] },
        { title: "Argo Rollouts", topics: ["argo-rollouts", "blue-green-com-argo-rollouts", "canary-com-argo-rollouts", "analise-no-argo-rollouts"] },
      ],
    },
    {
      title: "Operação",
      sections: [
        { title: "Observar", topics: ["notificacoes-do-argo-cd", "metricas-do-argo-cd"] },
        { title: "Manter", topics: ["desempenho-e-alta-disponibilidade-do-argo-cd", "backup-e-atualizacao-do-argo-cd", "problemas-comuns-do-argo-cd"] },
        { title: "Decidir", topics: ["escolher-entre-argo-cd-e-flux"] },
      ],
    },
    {
      title: "Fechamento",
      sections: [
        { title: "Projeto", topics: ["projeto-final-de-argo-cd"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-do-argo-cd"] },
      ],
    },
  ],

  // Infraestrutura & DevOps
  docker: [
    {
      title: "Fundamentos da containerização",
      sections: [
        {
          title: "Introdução à containerização",
          topics: [
            "conteineres",
            "containers-ou-maquinas-virtuais",
          ],
        },
        {
          title: "Fundamentos de Linux",
          topics: [
            { reference: "containers-no-linux", title: "Containers para o kernel" },
            { reference: "namespaces-do-linux", title: "Namespaces: o que ele enxerga" },
            { reference: "cgroups", title: "cgroups: quanto ele pode usar" },
          ],
        },
        {
          title: "Arquitetura do Docker",
          topics: [
            "arquitetura-do-docker",
          ],
        },
      ],
    },
    {
      title: "Instalação, ambiente e Docker CLI",
      sections: [
        {
          title: "Configuração do ambiente",
          topics: [
            "instalar-o-docker",
            "daemon-json",
            "docker-contexts",
          ],
        },
        {
          title: "Gerenciamento de containers",
          topics: [
            "primeiro-container",
            "gerenciar-containers",
            "inspecionar-containers",
          ],
        },
        {
          title: "Imagens e recursos",
          topics: [
            "gerenciar-imagens",
            "limpar-espaco-no-docker",
          ],
        },
      ],
    },
    {
      title: "Imagens e Dockerfile",
      sections: [
        {
          title: "Arquitetura de imagens",
          topics: [
            "camadas-de-imagem",
            "tags-e-digests",
            "build-context-e-dockerignore",
          ],
        },
        {
          title: "Instruções e execução",
          topics: [
            "instrucoes-do-dockerfile",
            "cmd-ou-entrypoint",
            "pid-1-e-sinais",
            "codigos-de-saida",
          ],
        },
        {
          title: "Boas práticas",
          topics: [
            "imagem-base",
            "multi-stage-build",
            "boas-praticas-de-dockerfile",
          ],
        },
      ],
    },
    {
      title: "BuildKit e engenharia de build",
      sections: [
        {
          title: "BuildKit e cache",
          topics: [
            "buildkit-e-buildx",
            "cache-de-build",
          ],
        },
        {
          title: "Builds avançados",
          topics: [
            "segredos-no-build",
            "imagens-multi-plataforma",
            "sbom-e-provenance",
            "docker-bake",
          ],
        },
        {
          title: "Containerização por stack",
          topics: [
            "dockerfile-para-nodejs",
            "dockerfile-para-nextjs",
            "dockerfile-para-sites-estaticos",
            "dockerfile-para-python",
            "dockerfile-para-go-java-e-cpp",
            "docker-em-monorepo",
            "migrations-em-containers",
          ],
        },
      ],
    },
    {
      title: "Ciclo de vida, configuração e recursos",
      sections: [
        {
          title: "Configuração em runtime",
          topics: [
            "configuracao-em-runtime",
          ],
        },
        {
          title: "Lifecycle e disponibilidade",
          topics: [
            "ciclo-de-vida-do-container",
            "politicas-de-restart",
            "healthcheck-no-docker",
          ],
        },
        {
          title: "Limites de recursos",
          topics: [
            "limites-de-memoria",
            "limites-de-cpu",
          ],
        },
      ],
    },
    {
      title: "Docker Networking",
      sections: [
        {
          title: "Fundamentos de redes",
          topics: [
            "rede-do-docker",
            "publicar-portas",
            "localhost-no-container",
            "dns-entre-containers",
          ],
        },
        {
          title: "Drivers e isolamento",
          topics: [
            "drivers-de-rede",
            "isolar-redes-no-docker",
          ],
        },
        {
          title: "Operação e tráfego",
          topics: [
            "diagnosticar-a-rede-do-docker",
            "proxy-reverso-com-docker",
          ],
        },
      ],
    },
    {
      title: "Storage e persistência",
      sections: [
        {
          title: "Filesystem",
          topics: [
            "copy-on-write",
          ],
        },
        {
          title: "Tipos de montagem",
          topics: [
            "volumes-no-docker",
            "bind-mounts",
            "permissoes-em-volumes",
          ],
        },
        {
          title: "Dados que duram",
          topics: [
            "backup-de-volumes",
            "banco-de-dados-em-container",
            { reference: "redis-com-docker", title: "Redis com Docker" },
            "atualizar-o-banco-em-container",
          ],
        },
      ],
    },
    {
      title: "Docker Compose",
      sections: [
        {
          title: "Fundamentos do Compose",
          topics: [
            "docker-compose",
            "comandos-do-compose",
            "variaveis-no-compose",
            "depends-on-e-healthcheck",
          ],
        },
        {
          title: "Configuração avançada",
          topics: [
            "perfis-e-multiplos-arquivos",
            "escalar-com-o-compose",
          ],
        },
        {
          title: "Desenvolvimento e produção",
          topics: [
            "compose-watch",
            "compose-para-desenvolvimento",
            "compose-em-producao",
          ],
        },
      ],
    },
    {
      title: "Registries e distribuição de imagens",
      sections: [
        {
          title: "Registries",
          topics: [
            "registries",
            "escolher-um-registry",
            "amazon-ecr",
          ],
        },
        {
          title: "Versionamento e promoção",
          topics: [
            "versionar-imagens",
            "promover-imagens",
          ],
        },
      ],
    },
    {
      title: "Segurança e DevSecOps",
      sections: [
        {
          title: "Isolamento e hardening",
          topics: [
            "seguranca-de-containers",
            "container-sem-root",
            "hardening-de-containers",
            "docker-rootless",
          ],
        },
        {
          title: "Secrets e acesso ao daemon",
          topics: [
            "secrets-no-docker",
            "docker-sock",
          ],
        },
        {
          title: "Segurança de imagens",
          topics: [
            "escanear-imagens",
            "assinar-imagens",
          ],
        },
        {
          title: "Políticas e auditoria",
          topics: [
            "auditoria-e-resposta",
          ],
        },
      ],
    },
    {
      title: "Performance e otimização de containers",
      sections: [
        {
          title: "Otimização",
          topics: [
            "imagens-menores",
            "performance-de-containers",
          ],
        },
        {
          title: "Benchmarking e capacidade",
          topics: [
            "benchmark-e-capacidade",
          ],
        },
      ],
    },
    {
      title: "Observabilidade e troubleshooting",
      sections: [
        {
          title: "Logs e métricas",
          topics: [
            "logs-no-docker",
            "metricas-de-containers",
          ],
        },
        {
          title: "Diagnóstico de falhas",
          topics: [
            "diagnosticar-containers",
            "container-que-nao-sobe",
          ],
        },
        {
          title: "Operação e manutenção",
          topics: [
            "runbook-de-containers",
          ],
        },
      ],
    },
    {
      title: "CI/CD e automação",
      sections: [
        {
          title: "Pipeline de imagens",
          topics: [
            "pipeline-de-imagens",
            "build-no-github-actions",
          ],
        },
        {
          title: "Testes com containers",
          topics: [
            "testcontainers",
          ],
        },
        {
          title: "Deploy e automação",
          topics: [
            "deploy-com-docker",
          ],
        },
      ],
    },
    {
      title: "Orquestração e ecossistema Docker",
      sections: [
        {
          title: "Docker Swarm",
          topics: [
            "docker-swarm",
            "servicos-no-swarm",
          ],
        },
        {
          title: "Alternativas e interoperabilidade",
          topics: [
            "podman-e-outras-ferramentas",
            "qual-orquestrador",
          ],
        },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        {
          title: "Laboratórios",
          topics: [
            "laboratorios-de-docker",
          ],
        },
        {
          title: "Projetos",
          topics: [
            "projeto-full-stack-com-docker",
            "projetos-avancados-de-docker",
            "projeto-final-de-docker",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-comandos-docker",
          ],
        },
      ],
    },
  ],
  kubernetes: [
    {
      title: "Fundamentos de orquestração",
      sections: [
        {
          title: "Introdução ao Kubernetes",
          topics: [
            "o-que-e-kubernetes",
            "estado-desejado",
            "kubernetes-ou-compose-ou-ecs",
          ],
        },
        {
          title: "Ecossistema cloud native",
          topics: [
            "ecossistema-cloud-native",
          ],
        },
        {
          title: "Ambiente de desenvolvimento",
          topics: [
            "cluster-local-com-kind",
            "kubeconfig-e-contextos",
            "primeiro-deploy-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Arquitetura interna do Kubernetes",
      sections: [
        {
          title: "As peças do cluster",
          topics: [
            "control-plane",
            "worker-nodes",
            "etcd",
          ],
        },
        {
          title: "Do pedido ao container",
          topics: [
            "o-caminho-de-um-pod",
          ],
        },
      ],
    },
    {
      title: "Kubernetes API, manifests e kubectl",
      sections: [
        {
          title: "API e objetos",
          topics: [
            "objetos-do-kubernetes",
            "labels-e-selectors",
            "donos-e-finalizers",
          ],
        },
        {
          title: "Manifests declarativos",
          topics: [
            "manifests-yaml",
            "kubectl-apply",
          ],
        },
        {
          title: "kubectl",
          topics: [
            "comandos-do-kubectl",
            "kubectl-para-investigar",
            "saidas-do-kubectl",
          ],
        },
      ],
    },
    {
      title: "Pods e workloads",
      sections: [
        {
          title: "Pods",
          topics: [
            "pods",
            "ciclo-de-vida-do-pod",
            "encerramento-do-pod",
          ],
        },
        {
          title: "Mais de um container",
          topics: [
            "init-containers",
            "sidecars",
          ],
        },
        {
          title: "Deployments e ReplicaSets",
          topics: [
            "pods-e-deployments",
            "rolling-update",
            "rollback-no-kubernetes",
          ],
        },
        {
          title: "StatefulSets e DaemonSets",
          topics: [
            "statefulsets",
            "daemonsets",
          ],
        },
        {
          title: "Jobs e CronJobs",
          topics: [
            "jobs-no-kubernetes",
            "cronjobs-no-kubernetes",
            "qual-workload-usar",
          ],
        },
      ],
    },
    {
      title: "Namespaces, configuração e secrets",
      sections: [
        {
          title: "Namespaces",
          topics: [
            "namespaces-do-kubernetes",
            "quotas-e-limites-por-namespace",
          ],
        },
        {
          title: "ConfigMaps",
          topics: [
            "configmaps",
            "atualizar-configuracao",
          ],
        },
        {
          title: "Secrets",
          topics: [
            "secrets-no-kubernetes",
          ],
        },
        {
          title: "Configuração de aplicações",
          topics: [
            "configuracao-de-aplicacoes-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Networking e Services",
      sections: [
        {
          title: "Fundamentos de rede",
          topics: [
            "rede-do-kubernetes",
          ],
        },
        {
          title: "Services",
          topics: [
            "services-no-kubernetes",
            "tipos-de-service",
            "endpointslices",
          ],
        },
        {
          title: "DNS",
          topics: [
            "dns-no-kubernetes",
          ],
        },
        {
          title: "Plugins de rede",
          topics: [
            "cni-e-plugins-de-rede",
            "kube-proxy-e-ebpf",
          ],
        },
        {
          title: "NetworkPolicies",
          topics: [
            "networkpolicy",
          ],
        },
      ],
    },
    {
      title: "Ingress, Gateway API e tráfego externo",
      sections: [
        {
          title: "Ingress",
          topics: [
            "ingress-no-kubernetes",
          ],
        },
        {
          title: "Gateway API",
          topics: [
            "gateway-api",
            "migrar-do-ingress-nginx",
          ],
        },
        {
          title: "Balanceadores e HTTPS",
          topics: [
            "load-balancer-no-kubernetes",
            "cert-manager",
          ],
        },
        {
          title: "Diagnóstico de tráfego",
          topics: [
            "diagnosticar-trafego-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Storage e workloads stateful",
      sections: [
        {
          title: "Volumes",
          topics: [
            "volumes-no-kubernetes",
          ],
        },
        {
          title: "Discos persistentes",
          topics: [
            "persistentvolume-e-pvc",
            "storageclass",
          ],
        },
        {
          title: "CSI e snapshots",
          topics: [
            "csi-e-snapshots",
          ],
        },
        {
          title: "Bancos de dados",
          topics: [
            "banco-de-dados-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Scheduling e gerenciamento de recursos",
      sections: [
        {
          title: "Requests, limits e QoS",
          topics: [
            "requests-e-limits",
            "classes-de-qos",
          ],
        },
        {
          title: "Onde o pod vai rodar",
          topics: [
            "scheduler",
            "afinidade-no-kubernetes",
            "taints-e-tolerations",
            "topology-spread",
            "prioridade-e-preempcao",
          ],
        },
        {
          title: "Manutenção sem queda",
          topics: [
            "manutencao-de-nodes",
            "poddisruptionbudget",
          ],
        },
        {
          title: "Probes",
          topics: [
            "probes",
            "configurar-probes",
          ],
        },
      ],
    },
    {
      title: "Scaling e capacity planning",
      sections: [
        {
          title: "Escalar pods",
          topics: [
            "hpa",
            "configurar-o-hpa",
            "vpa",
          ],
        },
        {
          title: "Escalar por eventos",
          topics: [
            "keda",
          ],
        },
        {
          title: "Escalar máquinas",
          topics: [
            "autoscaling-de-nodes",
          ],
        },
        {
          title: "Planejamento de capacidade",
          topics: [
            "planejamento-de-capacidade",
          ],
        },
      ],
    },
    {
      title: "Segurança, identidade e controle de acesso",
      sections: [
        {
          title: "Autenticação e RBAC",
          topics: [
            "autenticacao-no-kubernetes",
            "rbac-no-kubernetes",
          ],
        },
        {
          title: "Admissão e políticas",
          topics: [
            "admission-control",
            "pod-security-standards",
            "politicas-como-codigo",
          ],
        },
        {
          title: "Segurança dos pods",
          topics: [
            "securitycontext",
          ],
        },
        {
          title: "Secrets e imagens",
          topics: [
            "secrets-externos",
            "criptografia-de-secrets",
            "imagens-confiaveis-no-kubernetes",
          ],
        },
        {
          title: "Segurança do cluster",
          topics: [
            "seguranca-do-cluster",
            "auditoria-e-incidentes-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Helm, Kustomize e configuração declarativa",
      sections: [
        {
          title: "Helm",
          topics: [
            "helm",
            "primeiro-chart",
            "templates-do-helm",
            "dependencias-e-hooks-do-helm",
          ],
        },
        {
          title: "Kustomize",
          topics: [
            "kustomize",
          ],
        },
        {
          title: "Ambientes",
          topics: [
            "ambientes-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "CI/CD, GitOps e estratégias de deploy",
      sections: [
        {
          title: "Pipelines",
          topics: [
            "pipeline-para-kubernetes",
            "validar-manifests",
          ],
        },
        {
          title: "GitOps",
          topics: [
            { reference: "gitops", title: "GitOps" },
            "argo-cd-e-flux",
            { reference: "sincronizacao-no-argo-cd", title: "Sincronização no Argo CD" },
          ],
        },
        {
          title: "Estratégias de deploy",
          topics: [
            { reference: "estrategias-de-deploy", title: "Estratégias de deploy" },
            "canary-no-kubernetes",
            "migrations-no-kubernetes",
          ],
        },
        {
          title: "Releases",
          topics: [
            "deploy-sem-queda-no-kubernetes",
            "operacao-de-releases",
          ],
        },
      ],
    },
    {
      title: "Observabilidade e SRE",
      sections: [
        {
          title: "Métricas",
          topics: [
            "metricas-no-kubernetes",
            "prometheus-operator",
            { reference: "metricas-do-prometheus", title: "Métricas do Prometheus" },
          ],
        },
        {
          title: "Logs e eventos",
          topics: [
            "logs-no-kubernetes",
            "eventos-do-kubernetes",
          ],
        },
        {
          title: "Tracing",
          topics: [
            "tracing-no-kubernetes",
            { reference: "opentelemetry-e-jaeger", title: "OpenTelemetry e Jaeger" },
          ],
        },
        {
          title: "SRE e alertas",
          topics: [
            { reference: "sli-slo-sla", title: "SLI, SLO e SLA" },
            "alertas-e-runbooks",
            { reference: "alertas-no-prometheus", title: "Alertas no Prometheus" },
          ],
        },
      ],
    },
    {
      title: "Troubleshooting e performance",
      sections: [
        {
          title: "Pods com problema",
          topics: [
            "pod-que-nao-sobe",
            "pod-pending",
            "imagepullbackoff",
            "crashloopbackoff",
            "oomkilled-e-evicted",
          ],
        },
        {
          title: "Cluster com problema",
          topics: [
            "falhas-do-cluster",
          ],
        },
        {
          title: "Ferramentas de debug",
          topics: [
            "kubectl-debug",
            "ferramentas-do-node",
          ],
        },
        {
          title: "Performance",
          topics: [
            "performance-no-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Administração, upgrades e disaster recovery",
      sections: [
        {
          title: "Instalação",
          topics: [
            "kubeadm",
          ],
        },
        {
          title: "Upgrades",
          topics: [
            "upgrades-do-kubernetes",
          ],
        },
        {
          title: "Backup e recuperação",
          topics: [
            "backup-do-cluster",
          ],
        },
        {
          title: "Governança",
          topics: [
            "governanca-de-clusters",
          ],
        },
      ],
    },
    {
      title: "Extensibilidade e programação de Kubernetes",
      sections: [
        {
          title: "Tipos novos e operators",
          topics: [
            "crds",
            "operators",
          ],
        },
        {
          title: "API por código",
          topics: [
            "api-do-kubernetes-por-codigo",
          ],
        },
        {
          title: "Extensões do cluster",
          topics: [
            "extensoes-do-cluster",
          ],
        },
      ],
    },
    {
      title: "Service Mesh e networking avançado",
      sections: [
        {
          title: "Fundamentos",
          topics: [
            "service-mesh",
          ],
        },
        {
          title: "Istio e Linkerd",
          topics: [
            "istio-e-linkerd",
          ],
        },
        {
          title: "Resiliência",
          topics: [
            "resiliencia-com-service-mesh",
          ],
        },
      ],
    },
    {
      title: "Amazon EKS e Kubernetes em cloud",
      sections: [
        {
          title: "Amazon EKS",
          topics: [
            "amazon-eks",
            "identidade-no-eks",
            "rede-no-eks",
            "storage-e-integracoes-no-eks",
          ],
        },
        {
          title: "Provisionar e escalar",
          topics: [
            "provisionar-o-eks",
            "karpenter",
          ],
        },
        {
          title: "Outros Kubernetes",
          topics: [
            "outros-kubernetes",
          ],
        },
      ],
    },
    {
      title: "FinOps, arquitetura de produção e platform engineering",
      sections: [
        {
          title: "FinOps",
          topics: [
            "custos-do-kubernetes",
            { reference: "finops", title: "FinOps" },
          ],
        },
        {
          title: "Arquitetura de produção",
          topics: [
            "arquitetura-de-clusters",
          ],
        },
        {
          title: "Platform engineering",
          topics: [
            "plataforma-no-kubernetes",
            { reference: "platform-engineering", title: "Platform Engineering" },
          ],
        },
        {
          title: "Workloads especializados",
          topics: [
            "workloads-especializados",
          ],
        },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        {
          title: "Laboratórios",
          topics: [
            "laboratorios-de-kubernetes",
          ],
        },
        {
          title: "Projetos",
          topics: [
            "projeto-full-stack-no-kubernetes",
            "projetos-avancados-de-kubernetes",
            "projeto-final-de-kubernetes",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-kubernetes",
            "glossario-do-kubernetes",
          ],
        },
      ],
    },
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
    {
      title: "Fundamentos de automação e Ansible",
      sections: [
        { title: "Configuration management", topics: ["o-que-e-ansible", "idempotencia-no-ansible", "ansible-ou-terraform"] },
        { title: "Arquitetura Ansible", topics: ["arquitetura-do-ansible"] },
        { title: "Ambiente e instalação", topics: ["instalar-o-ansible", "laboratorio-do-ansible", "ansible-cfg"] },
      ],
    },
    {
      title: "Inventories e conectividade",
      sections: [
        { title: "Inventories", topics: ["inventario-do-ansible", "variaveis-no-inventario", "patterns-do-ansible"] },
        { title: "Inventário dinâmico", topics: ["inventario-dinamico"] },
        { title: "Conexões", topics: ["conexao-ssh-no-ansible", "become-no-ansible"] },
      ],
    },
    {
      title: "YAML, variáveis e templates",
      sections: [
        { title: "YAML", topics: ["yaml-para-ansible"] },
        { title: "Variáveis e facts", topics: ["variaveis-no-ansible", "facts-do-ansible", "precedencia-de-variaveis-no-ansible"] },
        { title: "Jinja2", topics: ["jinja2-no-ansible", "templates-do-ansible", "filtros-de-dados-no-ansible"] },
      ],
    },
    {
      title: "Comandos e módulos",
      sections: [
        { title: "Ad hoc commands", topics: ["comandos-ad-hoc", "command-ou-shell-no-ansible"] },
        { title: "Gerenciamento de sistemas", topics: ["pacotes-servicos-e-usuarios", "arquivos-no-ansible", "lineinfile-e-blockinfile"] },
        { title: "Redes e APIs", topics: ["apis-com-ansible", "downloads-com-ansible", "assert-debug-e-wait-for"] },
      ],
    },
    {
      title: "Playbooks e controle de execução",
      sections: [
        { title: "Estrutura de playbooks", topics: ["playbooks-do-ansible", "ordem-do-playbook"] },
        { title: "Controle de fluxo", topics: ["when-no-ansible", "loops-no-ansible", "erros-no-ansible"] },
        { title: "Handlers e execução", topics: ["handlers-no-ansible", "tags-e-recortes-no-ansible", "check-mode-no-ansible"] },
        { title: "Orquestração avançada", topics: ["delegate-to-e-run-once", "paralelismo-no-ansible", "rolling-update-com-ansible"] },
      ],
    },
    {
      title: "Roles, collections e organização",
      sections: [
        { title: "Roles", topics: ["roles-no-ansible", "parametros-e-dependencias-de-roles"] },
        { title: "Collections", topics: ["collections-do-ansible", "criar-uma-collection"] },
        { title: "Arquitetura de repositórios", topics: ["organizar-um-repositorio-ansible"] },
      ],
    },
    {
      title: "Secrets e segurança",
      sections: [
        { title: "Ansible Vault", topics: ["ansible-vault", "vault-ids-e-rotacao"] },
        { title: "Segurança operacional", topics: ["segredos-fora-dos-logs", "menor-privilegio-no-ansible"] },
        { title: "Hardening de servidores", topics: ["hardening-com-ansible", "conformidade-com-ansible"] },
      ],
    },
    {
      title: "Automação de infraestrutura e aplicações",
      sections: [
        { title: "Linux e serviços", topics: ["manutencao-linux-com-ansible", "nginx-e-tls-com-ansible"] },
        { title: "Docker e aplicações", topics: ["docker-com-ansible", "deploy-com-docker-e-ansible"] },
        { title: "Kubernetes e cloud", topics: ["kubernetes-com-ansible", "nuvem-com-ansible"] },
        { title: "Windows e networking", topics: ["windows-com-ansible", "redes-com-ansible"] },
      ],
    },
    {
      title: "Performance, testes e troubleshooting",
      sections: [
        { title: "Otimização", topics: ["ansible-mais-rapido"] },
        { title: "Testes e qualidade", topics: ["ansible-lint", "molecule"] },
        { title: "Troubleshooting", topics: ["depurar-playbooks", "erros-comuns-do-ansible"] },
      ],
    },
    {
      title: "CI/CD e automação corporativa",
      sections: [
        { title: "Pipeline Ansible", topics: ["pipeline-do-ansible", "deploy-e-rollback-com-ansible"] },
        { title: "AWX e Automation Platform", topics: ["awx"] },
        { title: "Extensibilidade", topics: ["criar-modulos-do-ansible", "criar-plugins-do-ansible", "execution-environments"] },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        { title: "Laboratórios", topics: ["laboratorios-de-ansible", "laboratorios-avancados-de-ansible"] },
        { title: "Projeto final", topics: ["projeto-final-de-ansible", "operacao-do-projeto-final-de-ansible"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-comandos-ansible", "cheat-sheet-de-modulos-ansible"] },
      ],
    },
  ],
  aws: [
    {
      title: "Introdução à AWS",
      sections: [
        { title: "Computação em nuvem", topics: [] },
        { title: "Infraestrutura global: regiões, AZs e edge locations", topics: [] },
        { title: "Modelo de responsabilidade compartilhada", topics: [] },
        { title: "AWS Well-Architected Framework", topics: [] },
      ],
    },
    {
      title: "Primeiros passos na sua nova Cloud",
      sections: [
        {
          title: "Base da conta AWS",
          topics: [
            { planned: "Usuário root e MFA" },
            { planned: "Alertas de custo com AWS Budgets" },
          ],
        },
        { title: "Solicitações de aumento de limites (Service Quotas / Support)", topics: [] },
      ],
    },
    {
      title: "Automação de Políticas e Padrões",
      sections: [
        {
          title: "Arquitetura da Governança",
          topics: [
            { planned: "AWS Organizations" },
            { planned: "AWS Control Tower" },
          ],
        },
        { title: "Políticas de Controle: SCPs", topics: [] },
        { title: "Controle Granular com IAM", topics: ["iam-na-aws"] },
        { title: "Identidade Temporária e Acesso Cruzado", topics: [] },
        { title: "AWS Config e Auditoria Automatizada", topics: [] },
        { title: "Estratégias Avançadas e Boas Práticas", topics: [] },
        { title: "Representação visual", topics: [] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { title: "Amazon Cognito", topics: [] },
        { title: "AWS IAM Identity Center (antigo AWS SSO)", topics: [] },
        { title: "AWS KMS (criptografia)", topics: [] },
        {
          title: "Segredos e configurações",
          topics: [
            { planned: "AWS Secrets Manager" },
            { planned: "Parameter Store" },
          ],
        },
        { title: "Proteção de aplicações web", topics: [{ planned: "AWS WAF" }, { planned: "AWS Shield" }] },
        {
          title: "Detecção de ameaças e vulnerabilidades",
          topics: [
            { planned: "Amazon GuardDuty" },
            { planned: "Amazon Inspector" },
            { planned: "Amazon Macie" },
            { planned: "AWS Security Hub CSPM" },
          ],
        },
      ],
    },
    {
      title: "Networking e DNS",
      sections: [
        { title: "O que é?", topics: [] },
        { title: "Fundamentos de VPC", topics: [{ planned: "Passo a passo: VPC com 3 AZs" }] },
        { title: "Conectividade com Internet", topics: [] },
        {
          title: "Segurança de Rede",
          topics: [
            { planned: "Security groups e network ACLs" },
            { planned: "AWS Network Firewall" },
          ],
        },
        { title: "VPC Endpoints & Private Connectivity", topics: [] },
        { title: "VPC-to-VPC Connectivity", topics: [{ planned: "VPC peering" }, { planned: "AWS Transit Gateway" }] },
        {
          title: "Hybrid Connectivity",
          topics: [
            { planned: "AWS Site-to-Site VPN" },
            { planned: "AWS Direct Connect" },
          ],
        },
        {
          title: "DNS e Certificados",
          topics: [
            { planned: "Amazon Route 53" },
            { planned: "AWS Certificate Manager" },
          ],
        },
        {
          title: "Elastic Load Balancing",
          topics: [
            { planned: "Application Load Balancer (ALB)" },
            { planned: "Network Load Balancer (NLB)" },
          ],
        },
        {
          title: "Global Networking",
          topics: [
            { planned: "Amazon CloudFront" },
            { planned: "AWS Global Accelerator" },
          ],
        },
      ],
    },
    {
      title: "Amazon Migration Services",
      sections: [
        { title: "Estratégias de Migração", topics: [] },
        { title: "AWS Database Migration Service", topics: [] },
        { title: "AWS Transform MGN (antigo Application Migration Service)", topics: [] },
        { title: "AWS DataSync", topics: [] },
        { title: "AWS Storage Gateway", topics: [] },
        { title: "AWS Transfer Family", topics: [] },
        { title: "Transferência física: AWS Data Transfer Terminal", topics: [] },
      ],
    },
    {
      title: "Compute, Containers e Serverless",
      sections: [
        { title: "Amazon Lightsail", topics: [] },
        { title: "Amazon EC2", topics: [] },
        { title: "AWS Elastic Beanstalk", topics: [] },
        { title: "AWS Amplify", topics: [] },
        { title: "Amazon ECR", topics: [] },
        { title: "Amazon ECS", topics: [{ planned: "Containers sem servidor: AWS Fargate" }] },
        { title: "Amazon EKS", topics: [] },
        { title: "AWS Lambda", topics: ["aws-lambda"] },
        { title: "Amazon API Gateway", topics: [] },
        { title: "AWS Batch", topics: [] },
      ],
    },
    {
      title: "Amazon Storage Services",
      sections: [
        { title: "Amazon EBS", topics: [] },
        { title: "Amazon EFS", topics: [] },
        { title: "Amazon FSx", topics: [] },
        { title: "Amazon S3", topics: ["amazon-s3", { planned: "Classes de armazenamento e ciclo de vida" }] },
      ],
    },
    {
      title: "Bancos de Dados",
      sections: [
        { title: "Amazon RDS", topics: [] },
        { title: "Amazon Aurora", topics: [] },
        { title: "Amazon DynamoDB", topics: [] },
        { title: "Amazon ElastiCache", topics: [] },
        { title: "Amazon Neptune", topics: [] },
        { title: "Amazon DocumentDB", topics: [] },
      ],
    },
    {
      title: "Analytics",
      sections: [
        { title: "Amazon EMR", topics: [] },
        {
          title: "Dados em streaming",
          topics: [
            { planned: "Amazon Kinesis Data Streams" },
            { planned: "Amazon Data Firehose" },
            { planned: "Amazon MSK" },
          ],
        },
        { title: "Amazon Redshift", topics: [] },
        { title: "AWS Lake Formation", topics: [] },
        { title: "AWS Glue", topics: [] },
        { title: "Amazon Athena", topics: [] },
        { title: "Amazon OpenSearch Service", topics: [] },
      ],
    },
    {
      title: "Customer Engagement",
      sections: [
        { title: "Amazon SES", topics: [] },
        { title: "AWS End User Messaging (no lugar do Amazon Pinpoint)", topics: [] },
        { title: "Amazon Chime SDK", topics: [] },
      ],
    },
    {
      title: "Application Integration",
      sections: [
        { title: "Amazon SNS", topics: [] },
        { title: "Amazon SQS", topics: [] },
        { title: "Amazon EventBridge", topics: [] },
        { title: "AWS Step Functions", topics: [] },
        { title: "Amazon MQ", topics: [] },
      ],
    },
    {
      title: "Inteligência Artificial e Machine Learning",
      sections: [
        { title: "Amazon Bedrock", topics: [] },
        { title: "Amazon SageMaker AI", topics: [] },
        { title: "Amazon Personalize", topics: [] },
      ],
    },
    {
      title: "Monitoramento e Logs",
      sections: [
        { title: "Amazon CloudWatch", topics: [] },
        { title: "AWS X-Ray com OpenTelemetry", topics: [] },
        { title: "AWS CloudTrail", topics: [] },
        { title: "AWS Health e AWS Trusted Advisor", topics: [] },
      ],
    },
    {
      title: "Automações e Scripting",
      sections: [
        { title: "AWS CLI", topics: [{ planned: "AWS CloudShell" }] },
        { title: "AWS SDK", topics: [] },
        {
          title: "Infraestrutura como Código",
          topics: [
            { planned: "Preparação do ambiente" },
            { planned: "AWS CloudFormation" },
            { planned: "AWS CDK" },
          ],
        },
        { title: "AWS Systems Manager (SSM)", topics: [] },
        {
          title: "Entrega contínua",
          topics: [
            { planned: "AWS CodeBuild" },
            { planned: "AWS CodeDeploy" },
            { planned: "AWS CodePipeline" },
          ],
        },
      ],
    },
    {
      title: "Alta Disponibilidade, Tolerância a Falhas e DR",
      sections: [
        { title: "ASG (Auto Scaling Group)", topics: [] },
        { title: "Multi-AZ, Multi-Region", topics: [] },
        { title: "RTO / RPO", topics: [] },
        { title: "Backup & Restore, Pilot Light, Warm Standby, Multi-Site", topics: [] },
        {
          title: "Backup e recuperação",
          topics: [
            { planned: "AWS Backup" },
            { planned: "AWS Elastic Disaster Recovery" },
          ],
        },
        { title: "Testes de falha: AWS Fault Injection Service", topics: [] },
      ],
    },
    {
      title: "Custos e FinOps",
      sections: [
        { title: "Análise de custos: AWS Cost Explorer", topics: [] },
        {
          title: "Modelos de compra",
          topics: [
            { planned: "Savings Plans e instâncias reservadas" },
            { planned: "Instâncias Spot" },
          ],
        },
        { title: "Dimensionamento: AWS Compute Optimizer", topics: [] },
        { title: "Etiquetas e divisão de custos", topics: [] },
      ],
    },
    {
      title: "Arquiteturas e projetos",
      sections: [
        { title: "Aplicação web em três camadas", topics: [] },
        { title: "API serverless", topics: [] },
        { title: "Pipeline de dados orientado a eventos", topics: [] },
      ],
    },
  ],
  gcp: [
    {
      title: "Fundamentos do Google Cloud e arquitetura",
      sections: [
        { title: "Cloud computing", topics: ["o-que-e-google-cloud", "responsabilidade-compartilhada-no-gcp", "regioes-e-zonas-do-gcp", "cotas-do-gcp"] },
        { title: "Ferramentas e acesso", topics: ["primeiros-passos-no-gcp", "gcloud-cli", "application-default-credentials", "terraform-no-gcp"] },
        { title: "Architecture Framework", topics: ["architecture-framework-do-gcp"] },
      ],
    },
    {
      title: "Identidade, projetos e governança",
      sections: [
        { title: "Resource hierarchy", topics: ["hierarquia-do-gcp", "projetos-no-gcp", "labels-e-tags-no-gcp"] },
        { title: "IAM", topics: ["iam-do-gcp", "papeis-do-iam-no-gcp", "deny-e-conditions-no-gcp", "investigar-permissoes-no-gcp"] },
        { title: "Identidade de workloads", topics: ["service-accounts", "impersonation-no-gcp", "workload-identity-federation-no-gcp", "organization-policy"] },
      ],
    },
    {
      title: "Networking e conectividade",
      sections: [
        { title: "VPC", topics: ["vpc-do-gcp", "sub-redes-no-gcp", "firewall-do-gcp", "vpc-flow-logs-no-gcp"] },
        { title: "Acesso à internet e privado", topics: ["cloud-nat", "private-google-access", "private-service-connect"] },
        { title: "Redes híbridas e compartilhadas", topics: ["shared-vpc", "vpc-peering-no-gcp", "cloud-vpn-e-interconnect", "network-connectivity-center"] },
        { title: "DNS e load balancing", topics: ["cloud-dns", "load-balancing-no-gcp", "application-load-balancer-do-gcp", "network-load-balancer-do-gcp", "negs-e-health-checks"] },
      ],
    },
    {
      title: "Compute Engine",
      sections: [
        { title: "Máquinas virtuais", topics: ["compute-engine", "familias-de-maquina-no-gcp", "imagens-e-startup-script-no-gcp", "ssh-e-os-login", "spot-vms-no-gcp"] },
        { title: "Storage e operação de VMs", topics: ["discos-no-compute-engine", "snapshots-no-gcp", "operacao-de-vms-no-gcp"] },
        { title: "Escalabilidade", topics: ["managed-instance-groups", "autoscaling-de-migs", "atualizacoes-de-migs"] },
      ],
    },
    {
      title: "Containers e Kubernetes",
      sections: [
        { title: "Artifact Registry", topics: ["artifact-registry", "seguranca-no-artifact-registry"] },
        { title: "Google Kubernetes Engine", topics: ["gke", "gke-autopilot-ou-standard", "rede-no-gke", "identidade-no-gke", "gateway-api-no-gke"] },
        { title: "Operação GKE", topics: ["escala-no-gke", "atualizacoes-do-gke", "operacao-do-gke"] },
      ],
    },
    {
      title: "Serverless e APIs",
      sections: [
        { title: "Cloud Run", topics: ["cloud-run", "revisoes-no-cloud-run", "escala-no-cloud-run", "rede-no-cloud-run", "cloud-run-jobs"] },
        { title: "Funções e APIs", topics: ["cloud-run-functions", "api-gateway-do-gcp", "apigee"] },
        { title: "Orquestração", topics: ["workflows-do-gcp", "cloud-scheduler", "batch-no-gcp"] },
      ],
    },
    {
      title: "Storage e distribuição",
      sections: [
        { title: "Cloud Storage", topics: ["cloud-storage", "classes-e-lifecycle-no-cloud-storage", "protecao-no-cloud-storage", "signed-urls-no-cloud-storage"] },
        { title: "File e block storage", topics: ["filestore", "storage-transfer-e-backup-dr"] },
        { title: "CDN e edge", topics: ["cloud-cdn", "certificate-manager"] },
      ],
    },
    {
      title: "Bancos de dados e caching",
      sections: [
        { title: "Cloud SQL e AlloyDB", topics: ["cloud-sql", "resiliencia-do-cloud-sql", "conexoes-no-cloud-sql", "alloydb"] },
        { title: "Bancos distribuídos", topics: ["spanner", "chaves-no-spanner", "firestore", "bigtable"] },
        { title: "Memorystore", topics: ["memorystore"] },
      ],
    },
    {
      title: "Mensageria e integração",
      sections: [
        { title: "Pub/Sub", topics: ["pub-sub", "entrega-no-pub-sub", "ordem-e-repeticao-no-pub-sub"] },
        { title: "Eventarc e Cloud Tasks", topics: ["eventarc", "cloud-tasks"] },
        { title: "Arquitetura orientada a eventos", topics: ["qual-mensageria-no-gcp", "padroes-de-eventos-no-gcp"] },
      ],
    },
    {
      title: "Segurança e DevSecOps",
      sections: [
        { title: "Criptografia e secrets", topics: ["cloud-kms", "secret-manager-do-gcp"] },
        { title: "Perímetro e proteção", topics: ["cloud-armor", "identity-aware-proxy", "vpc-service-controls"] },
        { title: "Detecção e compliance", topics: ["security-command-center", "cloud-audit-logs", "sensitive-data-protection", "binary-authorization", "resposta-a-incidentes-no-gcp"] },
      ],
    },
    {
      title: "Observabilidade e SRE",
      sections: [
        { title: "Cloud Monitoring", topics: ["cloud-monitoring", "alertas-no-gcp", "slo-no-gcp"] },
        { title: "Logging e tracing", topics: ["cloud-logging", "log-router", "cloud-trace"] },
        { title: "Troubleshooting", topics: ["diagnostico-no-gcp", "rede-que-nao-fala-no-gcp"] },
      ],
    },
    {
      title: "IaC, CI/CD e platform engineering",
      sections: [
        { title: "Infraestrutura como código", topics: ["terraform-state-no-gcp", "modulos-terraform-no-gcp", "infrastructure-manager"] },
        { title: "CI/CD", topics: ["cloud-build", "cloud-deploy", "github-actions-no-gcp"] },
        { title: "Platform engineering", topics: ["landing-zone-no-gcp", "platform-engineering-no-gcp"] },
      ],
    },
    {
      title: "Data engineering, analytics e AI",
      sections: [
        { title: "BigQuery", topics: ["bigquery", "particao-e-cluster-no-bigquery", "custo-do-bigquery", "seguranca-no-bigquery"] },
        { title: "Data pipelines", topics: ["dataflow", "dataproc", "cloud-composer", "datastream-e-dataform", "governanca-de-dados-no-gcp"] },
        { title: "AI e ML", topics: ["vertex-ai", "gemini-na-vertex-ai", "rag-no-gcp", "mlops-na-vertex-ai", "seguranca-de-ia-no-gcp"] },
      ],
    },
    {
      title: "Resiliência e FinOps",
      sections: [
        { title: "Disponibilidade e recuperação", topics: ["alta-disponibilidade-no-gcp", "recuperacao-de-desastre-no-gcp", "teste-de-falhas-no-gcp"] },
        { title: "FinOps", topics: ["custos-no-gcp", "descontos-no-gcp", "otimizacao-de-custos-no-gcp"] },
      ],
    },
    {
      title: "Arquiteturas e projetos",
      sections: [
        { title: "Arquiteturas de referência", topics: ["tres-camadas-no-gcp", "microsservicos-e-serverless-no-gcp", "saas-multi-tenant-no-gcp", "dados-em-tempo-real-no-gcp", "nuvem-hibrida-no-gcp", "servidores-de-jogos-no-gke"] },
        { title: "Laboratórios", topics: ["lab-shared-vpc-no-gcp", "lab-mig-no-gcp", "lab-cloud-run-no-gcp", "lab-gke-no-gcp"] },
        { title: "Projeto final", topics: ["projeto-final-gcp"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-gcloud", "cheat-sheet-terraform-gcp", "gcp-para-quem-vem-da-aws"] },
      ],
    },
  ],
  azure: [
    {
      title: "Fundamentos do Microsoft Azure e arquitetura",
      sections: [
        { title: "Cloud computing", topics: ["o-que-e-azure", "responsabilidade-compartilhada-no-azure", "regioes-e-zonas-do-azure", "cotas-do-azure"] },
        { title: "Ferramentas e acesso", topics: ["primeiros-passos-no-azure", "azure-cli-e-powershell", "terraform-no-azure", "azure-service-health"] },
        { title: "Frameworks de arquitetura", topics: ["azure-well-architected", "cloud-adoption-framework"] },
      ],
    },
    {
      title: "Identidade, organização e governança",
      sections: [
        { title: "Hierarquia de recursos", topics: ["hierarquia-do-azure", "resource-groups", "azure-resource-manager", "tags-e-locks-no-azure"] },
        { title: "Microsoft Entra ID e RBAC", topics: ["microsoft-entra-id", "service-principals", "managed-identities", "azure-rbac"] },
        { title: "Segurança de identidade e governança", topics: ["conditional-access-e-mfa", "privileged-identity-management", "workload-identity-federation", "azure-policy"] },
      ],
    },
    {
      title: "Networking e conectividade",
      sections: [
        { title: "Virtual Network", topics: ["azure-vnet", "rotas-no-azure", "nat-gateway-no-azure"] },
        { title: "Segurança de redes", topics: ["network-security-groups", "azure-firewall", "ddos-protection-no-azure", "vnet-flow-logs"] },
        { title: "Redes privadas e híbridas", topics: ["vnet-peering", "private-endpoint", "hub-and-spoke-no-azure", "vpn-gateway-e-expressroute", "azure-virtual-wan"] },
        { title: "Balanceamento e DNS", topics: ["azure-dns", "azure-load-balancer", "application-gateway", "azure-front-door", "traffic-manager", "qual-balanceador-no-azure"] },
      ],
    },
    {
      title: "Virtual Machines e compute",
      sections: [
        { title: "Virtual Machines", topics: ["azure-virtual-machines", "tamanhos-de-vm-no-azure", "imagens-e-cloud-init-no-azure", "disponibilidade-de-vms-no-azure", "spot-vms-no-azure"] },
        { title: "Storage e operação de VMs", topics: ["discos-de-vm-no-azure", "azure-bastion", "operacao-de-vms-no-azure"] },
        { title: "Escalabilidade", topics: ["vm-scale-sets", "autoscale-no-azure", "reserva-de-capacidade-no-azure"] },
      ],
    },
    {
      title: "Containers e Kubernetes",
      sections: [
        { title: "Azure Container Registry", topics: ["azure-container-registry", "seguranca-de-imagens-no-acr"] },
        { title: "Azure Kubernetes Service", topics: ["aks", "redes-no-aks", "identidade-no-aks", "armazenamento-no-aks", "ingress-e-gateway-api-no-aks"] },
        { title: "Operação AKS", topics: ["escala-no-aks", "atualizacoes-do-aks", "operacao-do-aks"] },
        { title: "Outros serviços de containers", topics: ["azure-container-apps", "revisoes-e-escala-no-container-apps", "azure-container-instances", "aks-ou-container-apps"] },
      ],
    },
    {
      title: "Serverless, aplicações e APIs",
      sections: [
        { title: "Azure Functions", topics: ["azure-functions", "planos-do-azure-functions", "durable-functions"] },
        { title: "App Service", topics: ["azure-app-service", "deployment-slots", "app-service-em-producao", "azure-static-web-apps"] },
        { title: "APIs e orquestração", topics: ["azure-api-management", "politicas-do-api-management", "azure-logic-apps"] },
      ],
    },
    {
      title: "Storage e distribuição de conteúdo",
      sections: [
        { title: "Azure Storage", topics: ["azure-storage-account", "azure-blob-storage", "camadas-e-ciclo-de-vida-do-blob", "protecao-de-dados-no-blob", "acesso-ao-blob-com-sas"] },
        { title: "File e block storage", topics: ["azure-files", "azure-managed-disks"] },
        { title: "Redundância e edge", topics: ["redundancia-do-azure-storage", "cache-no-azure-front-door", "migrar-do-azure-cdn"] },
      ],
    },
    {
      title: "Bancos de dados e caching",
      sections: [
        { title: "Bancos relacionais", topics: ["azure-sql-database", "opcoes-do-azure-sql", "azure-database-for-postgresql", "resiliencia-do-postgresql-no-azure", "azure-database-for-mysql"] },
        { title: "Bancos distribuídos", topics: ["azure-cosmos-db", "partition-key-no-cosmos-db", "consistencia-no-cosmos-db", "change-feed-do-cosmos-db"] },
        { title: "Caching e data access", topics: ["azure-managed-redis", "cache-aside-no-azure"] },
      ],
    },
    {
      title: "Mensageria e arquitetura orientada a eventos",
      sections: [
        { title: "Azure Service Bus", topics: ["azure-service-bus", "locks-e-dlq-no-service-bus", "sessoes-e-duplicatas-no-service-bus"] },
        { title: "Event Grid e Event Hubs", topics: ["azure-event-grid", "azure-event-hubs"] },
        { title: "Arquitetura de integração", topics: ["qual-mensageria-no-azure", "padroes-de-integracao-no-azure"] },
      ],
    },
    {
      title: "Segurança e DevSecOps",
      sections: [
        { title: "Criptografia e secrets", topics: ["azure-key-vault", "chaves-e-managed-hsm"] },
        { title: "Segurança de aplicações e perímetro", topics: ["waf-no-azure", "microsoft-entra-external-id", "zero-trust-no-azure"] },
        { title: "Detecção e compliance", topics: ["defender-for-cloud", "microsoft-sentinel", "compliance-no-azure", "resposta-a-incidentes-no-azure"] },
      ],
    },
    {
      title: "Observabilidade e SRE",
      sections: [
        { title: "Azure Monitor", topics: ["azure-monitor", "coleta-no-azure-monitor", "alertas-no-azure"] },
        { title: "Logging e tracing", topics: ["kql", "application-insights", "custo-de-logs-no-azure"] },
        { title: "Troubleshooting e confiabilidade", topics: ["network-watcher", "diagnostico-no-azure", "slo-no-azure"] },
      ],
    },
    {
      title: "IaC, CI/CD e platform engineering",
      sections: [
        { title: "Infraestrutura como código", topics: ["bicep", "deployment-stacks-e-what-if", "terraform-state-no-azure", "modulos-e-providers-terraform-no-azure"] },
        { title: "CI/CD", topics: ["azure-devops", "azure-pipelines", "github-actions-no-azure"] },
        { title: "Platform engineering", topics: ["azure-landing-zones", "platform-engineering-no-azure"] },
      ],
    },
    {
      title: "Data engineering, analytics e AI",
      sections: [
        { title: "Data platforms", topics: ["azure-data-lake-storage", "azure-data-factory", "azure-databricks", "microsoft-fabric"] },
        { title: "Analytics e AI", topics: ["azure-synapse-e-power-bi", "azure-machine-learning", "microsoft-foundry", "azure-ai-search", "seguranca-de-ia-no-azure"] },
      ],
    },
    {
      title: "Resiliência, recuperação e FinOps",
      sections: [
        { title: "Alta disponibilidade e DR", topics: ["alta-disponibilidade-no-azure", "azure-backup", "azure-site-recovery", "azure-chaos-studio"] },
        { title: "FinOps", topics: ["custos-no-azure", "reservas-e-savings-plan", "otimizacao-de-custos-no-azure"] },
      ],
    },
    {
      title: "Arquiteturas e projetos",
      sections: [
        { title: "Arquiteturas de referência", topics: ["tres-camadas-no-azure", "microsservicos-e-serverless-no-azure", "saas-multi-tenant-no-azure", "dados-em-tempo-real-no-azure", "nuvem-hibrida-no-azure", "servidores-de-jogos-no-azure"] },
        { title: "Laboratórios", topics: ["lab-hub-and-spoke-no-azure", "lab-vm-scale-set-no-azure", "lab-container-apps-no-azure", "lab-aks-no-azure"] },
        { title: "Projeto final", topics: ["projeto-final-azure"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-azure-cli", "cheat-sheet-terraform-azure", "azure-para-quem-vem-da-aws"] },
      ],
    },
  ],
  digitalocean: [
    {
      title: "A nuvem e a DigitalOcean",
      sections: [
        { title: "Conceitos", topics: ["o-que-e-computacao-em-nuvem", "o-que-e-digitalocean"] },
        { title: "Onde fica e quem cuida", topics: ["regioes-da-digitalocean", "responsabilidade-na-digitalocean"] },
        { title: "Dinheiro e escolha", topics: ["precos-da-digitalocean", "digitalocean-ou-outra-nuvem"] },
      ],
    },
    {
      title: "Conta, times e ferramentas",
      sections: [
        { title: "Conta e organização", topics: ["primeiros-passos-na-digitalocean", "times-e-papeis-na-digitalocean", "projetos-e-tags-na-digitalocean", "limites-da-digitalocean"] },
        { title: "Ferramentas de acesso", topics: ["tokens-da-digitalocean", "doctl", "api-da-digitalocean", "terraform-na-digitalocean"] },
      ],
    },
    {
      title: "Droplets: seus servidores",
      sections: [
        { title: "O que escolher", topics: ["droplets", "tamanhos-de-droplets", "imagens-de-droplets"] },
        { title: "Criar e entrar", topics: ["chaves-ssh-na-digitalocean", "criar-um-droplet", "cloud-init-na-digitalocean", "primeiro-acesso-ao-droplet"] },
        { title: "Cuidar e crescer", topics: ["snapshots-na-digitalocean", "backups-de-droplets", "redimensionar-droplets", "recuperar-um-droplet", "autoscale-pools"] },
      ],
    },
    {
      title: "Rede",
      sections: [
        { title: "Rede privada e portões", topics: ["vpc-na-digitalocean", "cloud-firewalls", "ips-na-digitalocean"] },
        { title: "Nome, tráfego e cadeado", topics: ["dns-na-digitalocean", "balanceadores-da-digitalocean", "certificados-na-digitalocean"] },
        { title: "Redes avançadas", topics: ["droplets-privados-e-nat-gateway", "vpc-peering-na-digitalocean"] },
      ],
    },
    {
      title: "Armazenamento",
      sections: [
        { title: "Discos e pastas", topics: ["qual-armazenamento-na-digitalocean", "volumes-da-digitalocean", "network-file-storage"] },
        { title: "Spaces", topics: ["spaces", "acesso-ao-spaces", "cdn-do-spaces", "ciclo-de-vida-no-spaces"] },
      ],
    },
    {
      title: "App Platform",
      sections: [
        { title: "Conhecer", topics: ["app-platform", "componentes-do-app-platform", "app-spec"] },
        { title: "Publicar", topics: ["deploy-no-app-platform", "build-no-app-platform", "variaveis-no-app-platform"] },
        { title: "Operar", topics: ["dominios-e-rede-no-app-platform", "escala-no-app-platform", "jobs-e-workers-no-app-platform", "logs-e-saude-no-app-platform"] },
      ],
    },
    {
      title: "Funções, contêineres e Kubernetes",
      sections: [
        { title: "Functions e MicroVMs", topics: ["digitalocean-functions", "projeto-de-functions", "microvms-da-digitalocean"] },
        { title: "Imagens", topics: ["container-registry-da-digitalocean"] },
        { title: "Kubernetes gerenciado", topics: ["doks", "criar-um-cluster-doks", "node-pools-no-doks", "trafego-no-doks", "armazenamento-no-doks", "atualizacoes-do-doks"] },
      ],
    },
    {
      title: "Bancos de dados gerenciados",
      sections: [
        { title: "Escolher", topics: ["bancos-gerenciados-da-digitalocean", "postgresql-na-digitalocean", "mysql-na-digitalocean"] },
        { title: "Usar e proteger", topics: ["conectar-ao-banco-na-digitalocean", "pool-de-conexoes-na-digitalocean", "standby-e-replicas-na-digitalocean", "backup-de-banco-na-digitalocean"] },
        { title: "Outros motores", topics: ["valkey-na-digitalocean", "mongodb-na-digitalocean", "kafka-na-digitalocean", "opensearch-na-digitalocean"] },
      ],
    },
    {
      title: "Inteligência artificial",
      sections: [
        { title: "Usar modelos", topics: ["ia-na-digitalocean", "inferencia-serverless-na-digitalocean", "inferencia-dedicada-na-digitalocean", "gpu-droplets"] },
        { title: "Dados e agentes", topics: ["knowledge-bases-na-digitalocean", "managed-agents-na-digitalocean"] },
      ],
    },
    {
      title: "Monitoramento e alertas",
      sections: [
        { title: "Ver", topics: ["digitalocean-insights", "agente-de-metricas-do-droplet", "logs-na-digitalocean"] },
        { title: "Ser avisado", topics: ["alertas-na-digitalocean", "uptime-na-digitalocean"] },
      ],
    },
    {
      title: "Segurança",
      sections: [
        { title: "Conta e segredos", topics: ["conta-segura-na-digitalocean", "secrets-manager-da-digitalocean"] },
        { title: "Ataques e auditoria", topics: ["ddos-na-digitalocean", "cspm-da-digitalocean", "auditoria-e-incidentes-na-digitalocean"] },
      ],
    },
    {
      title: "Automação e entrega",
      sections: [
        { title: "Atalhos prontos", topics: ["marketplace-da-digitalocean"] },
        { title: "CI/CD", topics: ["github-actions-na-digitalocean", "deploy-no-droplet-com-github-actions"] },
        { title: "Infraestrutura como código", topics: ["terraform-em-time-na-digitalocean", "ansible-na-digitalocean"] },
      ],
    },
    {
      title: "Produção de verdade",
      sections: [
        { title: "Desenhar", topics: ["qual-servico-da-digitalocean", "tres-camadas-na-digitalocean", "alta-disponibilidade-na-digitalocean", "recuperacao-de-desastre-na-digitalocean"] },
        { title: "Operar", topics: ["reduzir-custos-na-digitalocean", "migrar-para-a-digitalocean", "erros-comuns-na-digitalocean"] },
      ],
    },
    {
      title: "Laboratórios, projeto e cheat sheet",
      sections: [
        { title: "Laboratórios", topics: ["lab-site-estatico-na-digitalocean", "lab-droplet-com-docker-e-nginx", "lab-api-com-banco-na-digitalocean", "lab-tres-camadas-na-digitalocean", "lab-doks"] },
        { title: "Projeto final", topics: ["projeto-final-digitalocean"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-doctl", "cheat-sheet-terraform-digitalocean", "servicos-da-digitalocean-em-uma-frase", "digitalocean-para-quem-vem-da-aws"] },
      ],
    },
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
      title: "O Mapa da Observabilidade Moderna",
      sections: [
        { title: "O que é OpenTelemetry?", topics: ["o-que-e-opentelemetry"] },
        { title: "Histórico: de OpenTracing + OpenCensus → OpenTelemetry, e as vantagens de um padrão aberto", topics: ["historia-do-opentelemetry"] },
        { title: "Componentes principais: SDK, Collector, Exporters", topics: ["componentes-do-opentelemetry"] },
        { title: "Quando e por que usar OpenTelemetry?", topics: ["quando-usar-opentelemetry"] },
      ],
    },
    {
      title: "Decifrando a Stack: Arquitetura do OpenTelemetry",
      sections: [
        { title: "Application Instrumentation (API/SDK)", topics: ["api-e-sdk-do-opentelemetry"] },
        { title: "Exporters: Prometheus, Jaeger, OTLP, Grafana Tempo, Zipkin, etc.", topics: ["protocolo-otlp"] },
        { title: "Pipelines: receivers, processors, exporters", topics: ["pipelines-do-collector"] },
        { title: "Push vs Pull: como os dados fluem", topics: ["push-ou-pull-na-telemetria"] },
      ],
    },
    {
      title: "Rastreando da Raiz: Instrumentação de Aplicações",
      sections: [
        { title: "Auto-instrumentação vs manual", topics: ["instrumentacao-com-opentelemetry"] },
        { title: "Linguagens suportadas e integração com frameworks (Express, NestJS, Spring Boot, etc.)", topics: ["opentelemetry-em-cada-linguagem"] },
        { title: "Exemplos de spans, context e baggage", topics: ["spans-manuais", "contexto-e-baggage"] },
        { title: "Instrumentação de métricas e logs", topics: ["metricas-com-opentelemetry", "logs-com-opentelemetry"] },
      ],
    },
    {
      title: "O Coração da Telemetria: OpenTelemetry Collector",
      sections: [
        { title: "O que é o Collector e por que usá-lo?", topics: ["opentelemetry-collector"] },
        { title: "Instalação via binário, Docker ou Helm", topics: ["instalar-o-collector"] },
        { title: "Configurando receivers (OTLP, Prometheus, Jaeger, etc.)", topics: ["receivers-do-collector"] },
        { title: "Processors úteis: batch, memory_limiter, resource", topics: ["processors-do-collector"] },
        { title: "Exportando para Grafana Tempo, Prometheus, Jaeger, etc.", topics: ["enviar-do-collector-aos-backends"] },
        { title: "Rodando Collector em modo agent vs modo gateway", topics: ["agent-ou-gateway"] },
      ],
    },
    {
      title: "O Domínio dos Dados: Traces, Métricas e Logs",
      sections: [
        { title: "Diferença entre trace, span, log e métrica", topics: ["trace-span-log-e-metrica"] },
        { title: "Estrutura de um trace distribuído", topics: ["rastreamento-distribuido"] },
        { title: "Exemplos de métricas OTel e enriquecimento com atributos (attributes/tags)", topics: ["convencoes-semanticas"] },
        { title: "Uso de context propagation entre microsserviços", topics: ["propagacao-entre-microsservicos"] },
      ],
    },
    {
      title: "Visualizando o Invisível: Integração com Backends",
      sections: [
        { title: "Exportando traces para Jaeger", topics: ["jaeger-com-opentelemetry"] },
        { title: "Exportando métricas para Prometheus e visualizando no Grafana", topics: ["prometheus-e-grafana-com-opentelemetry"] },
        { title: "Tempo vs Jaeger: qual usar?", topics: ["tempo-ou-jaeger"] },
        { title: "Enviando logs para Loki", topics: ["loki-com-opentelemetry"] },
        { title: "Exporters OTLP vs específicos (Prometheus, Zipkin)", topics: ["otlp-ou-exporter-especifico"] },
      ],
    },
    {
      title: "CI/CD Observável: OTel no Pipeline",
      sections: [
        { title: "Coletando métricas e traces de builds e testes", topics: ["traces-no-pipeline"] },
        { title: "Observabilidade em pipelines CI/CD com GitHub Actions ou GitLab CI", topics: ["opentelemetry-no-github-actions"] },
        { title: "Publicação de telemetria em ambientes de staging e prod", topics: ["telemetria-em-homologacao-e-producao"] },
        { title: "Validando dados com otel-cli e health checks", topics: ["validar-a-instrumentacao"] },
      ],
    },
    {
      title: "OpenTelemetry no Kubernetes (K8s All-In)",
      sections: [
        { title: "Rodando o Collector via Helm (otel-operator)", topics: ["operator-do-opentelemetry"] },
        { title: "Métricas de pods, containers e nodes, e integração com kube-prometheus-stack", topics: ["metricas-do-cluster-com-opentelemetry"] },
        { title: "Sidecar vs DaemonSet vs Agent Mode", topics: ["sidecar-ou-daemonset"] },
        { title: "Instrumentação automática em workloads", topics: ["instrumentacao-automatica-no-kubernetes"] },
      ],
    },
    {
      title: "Boas Práticas de Instrumentação",
      sections: [
        { title: "Evitando spans em excesso (overhead) e como escolher o que rastrear", topics: ["o-que-rastrear"] },
        { title: "Nomeação de spans e métricas com semântica", topics: ["nomes-e-cardinalidade"] },
        { title: "Coleta de logs estruturados (JSON, correlation IDs)", topics: ["correlacao-de-sinais"] },
        { title: "Práticas para produção: sampling, rate limiting", topics: ["amostragem-no-opentelemetry"] },
      ],
    },
    {
      title: "Debugando a Telemetria",
      sections: [
        { title: "Logs do Collector e se métricas/spans estão chegando", topics: ["depurar-o-collector"] },
        { title: "TraceID e propagação quebrada", topics: ["trace-quebrado"] },
        { title: "Ferramentas úteis: otel-cli, curl, tcollector", topics: ["testar-telemetria-na-mao"] },
        { title: "Troubleshooting de exportação (timeout, erro 404/500)", topics: ["erros-de-exportacao"] },
      ],
    },
    {
      title: "Observabilidade com Segurança",
      sections: [
        { title: "TLS, OTLP sobre gRPC ou HTTPS e autenticação nos backends", topics: ["telemetria-com-tls-e-autenticacao"] },
        { title: "Filtragem de dados sensíveis", topics: ["dados-sensiveis-na-telemetria"] },
        { title: "Segurança no Collector", topics: ["collector-seguro"] },
      ],
    },
    {
      title: "Preparando para Escalar",
      sections: [
        { title: "Collector horizontal + escalabilidade com Kubernetes", topics: ["escalar-o-collector"] },
        { title: "Multi-tenant com labels e atributos, e partitioning por serviço ou namespace", topics: ["telemetria-multi-tenant"] },
        { title: "Ingest OTLP, Remote Write e armazenamento de longa duração com ClickHouse, S3, etc.", topics: ["armazenamento-de-longa-duracao"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-opentelemetry"] },
      ],
    },
  ],
  "prometheus-grafana": [
    { title: "A Jornada Começa: Introdução à Observabilidade", sections: [] },
    {
      title: "Despertando o Guardião das Métricas: Fundamentos do Prometheus",
      sections: [
        { topics: ["metricas-do-prometheus"] },
      ],
    },
    { title: "Montando a Torre de Vigilância: Instalação e Configuração", sections: [] },
    { title: "Extraindo Métricas do Submundo: Exporters e Instrumentação", sections: [] },
    {
      title: "A Arte de Consultar: PromQL do Básico ao Avançado",
      sections: [
        { topics: ["promql"] },
      ],
    },
    {
      title: "O Alarme Tocou: Alertas com Prometheus e Alertmanager",
      sections: [
        { topics: ["alertas-no-prometheus"] },
      ],
    },
    { title: "O Mago dos Dashboards: Entrando no Mundo do Grafana", sections: [] },
    {
      title: "Painéis que Encantam: Visualizações no Grafana",
      sections: [
        { topics: ["paineis-no-grafana"] },
      ],
    },
    { title: "Grafana Power-Up: Funcionalidades Avançadas", sections: [] },
    { title: "Conectando o Universo: Integrações e Observabilidade Fullstack", sections: [] },
    { title: "Boas Práticas e Armadilhas Comuns", sections: [] },
    { title: "Mente do Observador: Performance, Debug e Troubleshooting", sections: [] },
    { title: "Segurança no Observatório", sections: [] },
    { title: "Pronto para a Escala: Deploy Prod Ready", sections: [] },
  ],
  sonarqube: [
    { title: "Sementes da Qualidade: Fundamentos do SonarQube", sections: [] },
    { title: "Preparando o Terreno: Instalação e Configuração", sections: [] },
    { title: "Guardiões da Qualidade: Autenticação e Segurança", sections: [] },
    {
      title: "O Laboratório da Qualidade: Análise de Código",
      sections: [
        { topics: ["analise-com-sonarqube"] },
      ],
    },
    {
      title: "Sinal Verde: Qualidade no CI/CD",
      sections: [
        { topics: ["quality-gate"] },
      ],
    },
    { title: "Código sob a Lupa: Regras, Plugins e Extensões", sections: [] },
    { title: "Métricas que Contam Histórias", sections: [] },
    { title: "Detetive de Problemas: Troubleshooting e Logs", sections: [] },
    { title: "Sonar para Todos: Multi-Projetos e Escalabilidade", sections: [] },
    { title: "Sempre em Evolução: Manutenção e Atualizações", sections: [] },
    { title: "Kit DevOps Pro: Dicas, Hacks e Casos de Uso", sections: [] },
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
      title: "Arquiteturas",
      sections: [
        {
          title: "Arquitetura MVC",
          topics: [
            { article: "introducao-a-arquitetura-mvc", unnumbered: true },
            "estrutura-base-do-mvc",
            "conceitos-do-mvc",
          ],
        },
        {
          title: "Arquitetura em Camadas",
          topics: [
            "arquitetura-em-camadas",
          ],
        },
        {
          title: "Arquitetura Hexagonal",
          topics: [
            { article: "introducao-a-arquitetura-hexagonal", unnumbered: true },
            "estrutura-base-da-hexagonal",
            "conceitos-da-hexagonal",
          ],
        },
        {
          title: "Domain-Driven Design (DDD)",
          topics: [
            { article: "introducao-ao-ddd", unnumbered: true },
            "estrutura-base-do-ddd",
            "conceitos-do-ddd",
          ],
        },
        {
          title: "Arquitetura de Microsserviços",
          topics: [
            { article: "monolito-e-microsservicos", unnumbered: true },
            "estrutura-base-dos-microsservicos",
            "conceitos-dos-microsservicos",
            "api-gateway",
          ],
        },
        {
          title: "Arquitetura Orientada a Eventos (EDA)",
          topics: [
            { article: "arquitetura-orientada-a-eventos", unnumbered: true },
            "estrutura-base-da-eda",
            "conceitos-da-eda",
            "idempotencia",
          ],
        },
        {
          title: "Arquitetura Multi-Tenant",
          topics: [
            { article: "introducao-a-arquitetura-multi-tenant", unnumbered: true },
            "estrutura-base-da-multi-tenant",
            "conceitos-da-multi-tenant",
          ],
        },
      ],
    },
    {
      title: "Resiliência e Tolerância a Falhas",
      sections: [
        {
          topics: [
            { planned: "Introdução", unnumbered: true },
            "circuit-breaker",
            { planned: "Retry com backoff" },
            { planned: "Bulkhead Isolation" },
            { planned: "Graceful degradation" },
            { planned: "Feature Flags" },
            { planned: "Dead Letter Queues" },
            { planned: "Outbox Pattern" },
          ],
        },
      ],
    },
    {
      title: "Migração e modernização de sistemas",
      sections: [
        {
          topics: [
            { planned: "Introdução", unnumbered: true },
            { planned: "Strangler Fig Pattern" },
            { planned: "Anti-Corruption Layer" },
            { planned: "Shadow Traffic" },
            { planned: "Blue/Green" },
            { planned: "Canary Deployments" },
          ],
        },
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
      title: "Pré-Cálculo",
      sections: [
        { title: "Fundamentos da Matemágica: A Base do Pré-Cálculo", topics: ["logica-booleana"] },
        { title: "Transformações e Relações: Entendendo as Funções", topics: [] },
        { title: "Funções que Dominam o Mundo", topics: ["potencias-e-logaritmos"] },
        { title: "Trigonometria", topics: [] },
        { title: "Raciocínio Avançado", topics: [] },
        { title: "Ferramentas do Vidente Matemático", topics: [] },
      ],
    },
    {
      title: "Cálculo",
      sections: [
        { title: "Cálculo 1", topics: [] },
        { title: "Cálculo 2", topics: [] },
        { title: "Cálculo 3", topics: [] },
        { title: "Cálculo 4", topics: [] },
      ],
    },
    {
      title: "Geometria Analítica e Álgebra Linear",
      sections: [
        { title: "Fundamentos no plano cartesiano", topics: [] },
        { title: "Vetores na geometria", topics: [] },
        { title: "Estudo da reta", topics: [] },
        { title: "Circunferência", topics: [] },
        { title: "Cônicas", topics: [] },
        { title: "Geometria no espaço", topics: [] },
        { title: "Posições relativas", topics: [] },
        { title: "Produtos vetoriais", topics: [] },
        { title: "Mudança de referencial", topics: [] },
        { title: "Superfícies quádricas", topics: [] },
        { title: "Tópicos avançados de Geometria Analítica", topics: [] },
        { title: "Fundamentos da Álgebra Linear", topics: [] },
        { title: "Sistemas lineares", topics: [] },
        { title: "Matrizes", topics: [] },
        { title: "Determinantes", topics: [] },
        { title: "Espaços vetoriais", topics: [] },
        { title: "Dependência e independência linear", topics: [] },
        { title: "Transformações lineares", topics: [] },
        { title: "Produto interno e ortogonalidade", topics: [] },
        { title: "Ortogonalização", topics: [] },
        { title: "Autovalores e autovetores", topics: [] },
        { title: "Diagonalização", topics: [] },
        { title: "Tópicos avançados de Álgebra Linear", topics: [] },
      ],
    },
    {
      title: "Análise Combinatória, Probabilidade e Estatística",
      sections: [
        { title: "Análise Combinatória do básico ao avançado", topics: [] },
        { title: "Probabilidade do básico ao avançado", topics: ["probabilidade"] },
        { title: "Estatística do básico ao avançado", topics: [] },
      ],
    },
  ],
  "trafego-pago": [
    {
      title: "Fundamentos",
      sections: [
        { title: "Como funciona o tráfego pago", topics: ["o-que-e-trafego-pago", "campanhas-e-leilao", "funil-de-conversao"] },
        { title: "Métricas do anúncio", topics: ["metricas-de-anuncios", "cpm-ctr-e-cpc", "cvr-cpl-e-cpa", "como-as-metricas-se-ligam"] },
        { title: "Métricas do negócio", topics: ["cpa-e-cac", "margem-roas-e-roi", "ticket-medio-e-cpa-maximo", "ltv-e-payback"] },
        { title: "Decidir com os números", topics: ["exemplo-completo-de-campanha", "diagnostico-de-campanha", "metricas-de-vaidade", "continuar-ajustar-ou-cortar", "rotina-de-trafego-pago"] },
      ],
    },
    {
      title: "Tracking & Mensuração",
      sections: [
        { title: "De onde a pessoa veio", topics: ["rastreamento-de-conversoes", "utms", "click-ids", "redirecionamentos-e-varios-dominios"] },
        { title: "O que a pessoa fez", topics: ["eventos-de-conversao", "identificadores-proprios", "conversoes-primarias-e-secundarias", "google-tag-manager-e-ga4"] },
        { title: "Do navegador ao servidor", topics: ["pixel-ou-servidor", "conversions-api-da-meta", "conversoes-no-google-ads", "deduplicacao-de-conversoes"] },
        { title: "Laboratório server-side", topics: ["coletor-de-eventos", "outbox-de-conversoes", "reconciliacao-de-conversoes"] },
        { title: "Atribuição", topics: ["modelos-de-atribuicao", "por-que-os-numeros-nao-batem"] },
        { title: "Privacidade e consentimento", topics: ["lgpd-no-trafego-pago", "consent-mode"] },
      ],
    },
    {
      title: "Plataformas de tráfego",
      sections: [
        { title: "Visão geral por categoria", topics: ["categorias-de-trafego", "outras-categorias-de-trafego"] },
        { title: "Search / Intenção ativa", topics: ["search-ads", "google-ads", "palavras-chave-e-negativas", "indice-de-qualidade", "performance-max-e-shopping", "microsoft-advertising"] },
        { title: "Social Ads / Discovery", topics: ["social-ads", "meta-ads", "tiktok-ads", "kwai-ads", "x-ads", "outras-redes-com-anuncios"] },
        { title: "B2B / Profissional", topics: ["anuncios-b2b", "linkedin-ads"] },
        { title: "Native / Open Web", topics: ["native-ads", "taboola", "outbrain", "mgid"] },
        { title: "Programática / DSP", topics: ["midia-programatica", "criteo"] },
        { title: "Vídeo, streaming, live e CTV", topics: ["anuncios-em-video", "youtube-ads", "ctv-e-streaming", "twitch-ads"] },
      ],
    },
    {
      title: "Tráfego Black",
      sections: [
        { title: "O nicho e as regras", topics: ["nicho-black", "politicas-de-anuncios", "apostas-no-brasil", "compliance-publicitario"] },
        { title: "Práticas proibidas e o risco", topics: ["cloaking", "anti-detect", "contingencia-castle", "como-as-plataformas-detectam"] },
        { title: "Conta segura e recurso", topics: ["seguranca-das-contas-de-anuncio", "evitar-bloqueio-de-conta", "recorrer-de-bloqueio"] },
        { title: "Infraestrutura legítima", topics: ["ip-proxy-e-vpn", "reverse-proxy-na-pagina-de-anuncio", "mautic"] },
        { title: "Continuidade e proteção da marca", topics: ["plano-de-contingencia-de-trafego", "protecao-contra-clones"] },
      ],
    },
    {
      title: "Segmentação e Otimização",
      sections: [
        { title: "Tipos de segmentação", topics: ["tipos-de-segmentacao", "segmentacao-por-comportamento-e-jornada", "segmentacao-rfm", "segmentacao-responsavel"] },
        { title: "Públicos nas plataformas", topics: ["publicos-personalizados-e-semelhantes", "remarketing"] },
        { title: "Anúncio e página", topics: ["criativos-de-anuncio", "pagina-de-destino"] },
        { title: "Lance e orçamento", topics: ["estrategias-de-lance", "escalar-campanha"] },
        { title: "Experimentos", topics: ["teste-a-b-de-anuncios", "incrementalidade"] },
        { title: "Resultado real", topics: ["analise-de-coorte", "painel-de-trafego-pago", "trafego-invalido"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-trafego-pago", "cheat-sheet-de-tracking"] },
      ],
    },
  ],
  python: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "Instalação e ambiente",
          topics: [
            { planned: "O que é Python e onde ele é usado" },
            { planned: "Instalar no Windows, macOS e Linux" },
            { planned: "Versões do Python" },
            { planned: "Ambientes virtuais com venv" },
            { planned: "Instalar pacotes com pip" },
            { planned: "uv: projeto e pacotes em uma ferramenta só" },
          ],
        },
        {
          title: "Editor e ferramentas",
          topics: [
            { planned: "VS Code para Python" },
            { planned: "PyCharm" },
            { planned: "Jupyter Notebook" },
            { planned: "O terminal interativo (REPL)" },
          ],
        },
        {
          title: "Execução de programas",
          topics: [
            { planned: "Rodar um arquivo .py" },
            { planned: "Argumentos da linha de comando" },
            { planned: "Rodar um módulo com -m" },
            { planned: "O que acontece por dentro: bytecode e interpretador" },
          ],
        },
        {
          title: "Conceitos iniciais importantes",
          topics: [
            { planned: "Indentação faz parte da linguagem" },
            { planned: "Comentários" },
            { planned: "Tudo é objeto" },
            { planned: "Ler uma mensagem de erro" },
            { planned: "O Zen do Python" },
          ],
        },
      ],
    },
    {
      title: "Fundamentos da linguagem",
      sections: [
        {
          title: "Sintaxe básica",
          topics: [
            "sintaxe-do-python",
            { planned: "Blocos e dois-pontos" },
            { planned: "Linhas longas e quebra de linha" },
            { planned: "Palavras reservadas" },
          ],
        },
        {
          title: "Variáveis e atribuição",
          topics: [
            { planned: "Criar e trocar variáveis" },
            { planned: "Nomes: snake_case e boas escolhas" },
            { planned: "Atribuição múltipla e troca de valores" },
            { planned: "Constantes por convenção" },
            { planned: "Nomes apontam para objetos" },
            { planned: "O operador walrus (:=)" },
          ],
        },
        {
          title: "Tipos primitivos",
          topics: [
            { planned: "int e float" },
            { planned: "bool" },
            { planned: "str" },
            { planned: "None" },
            { planned: "complex e bytes" },
            { planned: "type e isinstance" },
          ],
        },
        {
          title: "Operadores",
          topics: [
            { planned: "Aritméticos, com divisão inteira e resto" },
            { planned: "Comparação e comparação encadeada" },
            { planned: "Lógicos: and, or e not" },
            { planned: "is e ==" },
            { planned: "in e not in" },
            { planned: "Operadores de bits" },
            { planned: "Precedência" },
          ],
        },
        {
          title: "Entrada e saída",
          topics: [
            { planned: "print: sep e end" },
            { planned: "input" },
            { planned: "f-strings" },
            { planned: "Formatar números, datas e colunas" },
          ],
        },
        {
          title: "Conversão de tipos",
          topics: [
            { planned: "int, float, str e bool" },
            { planned: "Quando a conversão falha" },
            { planned: "Arredondamento e o erro do ponto flutuante" },
            { planned: "Decimal para dinheiro" },
          ],
        },
        {
          title: "Strings no básico",
          topics: [
            { planned: "Aspas, escapes e strings brutas" },
            { planned: "Índices e fatias" },
            { planned: "Juntar e repetir" },
            { planned: "Métodos mais usados" },
          ],
        },
      ],
    },
    {
      title: "Controle de fluxo",
      sections: [
        {
          title: "Condicionais",
          topics: [
            { planned: "if, elif e else" },
            { planned: "Expressão condicional em uma linha" },
            { planned: "match e case" },
            { planned: "Condições aninhadas e retorno antecipado" },
          ],
        },
        {
          title: "Verdadeiro e falso em Python",
          topics: [
            { planned: "Valores que contam como falso" },
            { planned: "Curto-circuito com and e or" },
            { planned: "any e all" },
            { planned: "Testar None do jeito certo" },
          ],
        },
        {
          title: "Laços de repetição",
          topics: [
            { planned: "for" },
            { planned: "range" },
            { planned: "while" },
            { planned: "enumerate" },
            { planned: "zip" },
          ],
        },
        {
          title: "Controle de laços",
          topics: [
            { planned: "break" },
            { planned: "continue" },
            { planned: "else em laços" },
            { planned: "pass" },
            { planned: "Laços aninhados" },
          ],
        },
        {
          title: "Boas práticas de lógica",
          topics: [
            { planned: "Simplificar condições" },
            { planned: "Evitar repetição" },
            { planned: "Trocar ifs por dicionário" },
            { planned: "Teste de mesa" },
          ],
        },
      ],
    },
    {
      title: "Estruturas de dados",
      sections: [
        {
          title: "Listas",
          topics: [
            "listas-e-dicionarios",
            { planned: "Criar, acessar e fatiar" },
            { planned: "Adicionar, inserir e remover" },
            { planned: "Ordenar: sort e sorted" },
            { planned: "Copiar sem armadilha" },
            { planned: "Lista como pilha e como fila" },
          ],
        },
        {
          title: "Tuplas",
          topics: [
            { planned: "O que é uma tupla" },
            { planned: "Tupla ou lista" },
            { planned: "Devolver mais de um valor" },
            { planned: "namedtuple" },
          ],
        },
        {
          title: "Dicionários",
          topics: [
            { planned: "Criar, ler e alterar" },
            { planned: "get, setdefault e pop" },
            { planned: "Percorrer chaves, valores e itens" },
            { planned: "Juntar dicionários" },
            { planned: "O que pode ser chave" },
          ],
        },
        {
          title: "Conjuntos",
          topics: [
            { planned: "Criar e tirar repetidos" },
            { planned: "União, interseção e diferença" },
            { planned: "frozenset" },
            { planned: "Por que a busca é rápida" },
          ],
        },
        {
          title: "Strings em profundidade",
          topics: [
            { planned: "split e join" },
            { planned: "strip, replace e find" },
            { planned: "Unicode, encode e decode" },
            { planned: "Texto em várias linhas e textwrap" },
            { planned: "Template strings (t-strings)" },
          ],
        },
        {
          title: "Estruturas aninhadas",
          topics: [
            { planned: "Lista de dicionários" },
            { planned: "Dicionário de listas" },
            { planned: "Percorrer dados aninhados" },
            { planned: "Cópia rasa e deepcopy" },
          ],
        },
        {
          title: "Iteração: avançando um pouco",
          topics: [
            { planned: "Percorrer de trás para a frente" },
            { planned: "Percorrer em pares e em blocos" },
            { planned: "Alterar a lista durante o laço" },
            { planned: "Escolher a estrutura certa" },
          ],
        },
      ],
    },
    {
      title: "Funções e modularização",
      sections: [
        {
          title: "Funções",
          topics: [
            { planned: "Definir e chamar" },
            { planned: "return" },
            { planned: "Parâmetro e argumento" },
            { planned: "Funções são valores" },
          ],
        },
        {
          title: "Tipos de argumentos",
          topics: [
            { planned: "Posicionais e nomeados" },
            { planned: "Valores padrão e a armadilha da lista" },
            { planned: "*args" },
            { planned: "**kwargs" },
            { planned: "Só por posição (/) e só por nome (*)" },
          ],
        },
        {
          title: "Escopo",
          topics: [
            { planned: "Local e global" },
            { planned: "A regra LEGB" },
            { planned: "global e nonlocal" },
          ],
        },
        {
          title: "Funções como bloco de reutilização",
          topics: [
            { planned: "Uma função, uma tarefa" },
            { planned: "Funções puras" },
            { planned: "Dividir um programa em funções" },
            { planned: "Funções que recebem funções" },
          ],
        },
        {
          title: "Documentação básica",
          topics: [
            { planned: "Docstrings" },
            { planned: "help" },
            { planned: "Anotações de tipo: o primeiro contato" },
            { planned: "Um bom README" },
          ],
        },
        {
          title: "Módulos",
          topics: [
            { planned: "import e from" },
            { planned: "Criar o seu módulo" },
            { planned: "if __name__ == \"__main__\"" },
            { planned: "Onde o Python procura módulos" },
          ],
        },
        {
          title: "Pacotes",
          topics: [
            { planned: "O arquivo __init__.py" },
            { planned: "Importação absoluta e relativa" },
            { planned: "Importação circular" },
            { planned: "Estrutura de um projeto" },
          ],
        },
      ],
    },
    {
      title: "Arquivos e tratamento de erros",
      sections: [
        {
          title: "Arquivos",
          topics: [
            { planned: "Abrir e fechar arquivos" },
            { planned: "with: fechar sem esquecer" },
            { planned: "Modos de abertura" },
            { planned: "Caminhos relativos e absolutos" },
            { planned: "Codificação: use UTF-8" },
          ],
        },
        {
          title: "Leitura e escrita",
          topics: [
            { planned: "Ler tudo ou linha por linha" },
            { planned: "Escrever e acrescentar" },
            { planned: "Arquivos grandes" },
            { planned: "Arquivos binários" },
            { planned: "Arquivos temporários" },
          ],
        },
        {
          title: "Formatos comuns",
          topics: [
            { planned: "JSON" },
            { planned: "CSV" },
            { planned: "TOML e YAML" },
            { planned: "XML" },
            { planned: "ZIP" },
          ],
        },
        {
          title: "Tratamento de exceções",
          topics: [
            { planned: "try e except" },
            { planned: "else e finally" },
            { planned: "raise" },
            { planned: "Criar exceções próprias" },
            { planned: "raise from: guardar a causa" },
            { planned: "Grupos de exceções e except*" },
            { planned: "Gerenciadores de contexto próprios" },
          ],
        },
        {
          title: "Erros comuns",
          topics: [
            { planned: "SyntaxError e IndentationError" },
            { planned: "NameError e AttributeError" },
            { planned: "TypeError e ValueError" },
            { planned: "KeyError e IndexError" },
            { planned: "ModuleNotFoundError" },
            { planned: "Como ler um traceback" },
          ],
        },
        {
          title: "Validação de dados",
          topics: [
            { planned: "Validar a entrada do usuário" },
            { planned: "Pedir desculpa ou pedir licença (EAFP e LBYL)" },
            { planned: "assert: para que serve" },
            { planned: "Pydantic" },
          ],
        },
      ],
    },
    {
      title: "Orientação a objetos",
      sections: [
        {
          title: "Conceitos de OOP",
          topics: [
            { planned: "Classe e objeto" },
            { planned: "Atributos e métodos" },
            { planned: "Quando usar classes" },
            { planned: "Estado e comportamento" },
          ],
        },
        {
          title: "Construção de classes",
          topics: [
            { planned: "__init__ e self" },
            { planned: "Atributos de instância e de classe" },
            { planned: "Métodos de classe e métodos estáticos" },
            { planned: "Construtores alternativos" },
          ],
        },
        {
          title: "Encapsulamento",
          topics: [
            { planned: "Público, _protegido e __privado" },
            { planned: "property" },
            { planned: "Setter com validação" },
          ],
        },
        {
          title: "Herança",
          topics: [
            { planned: "Herdar e estender" },
            { planned: "super" },
            { planned: "Herança múltipla e MRO" },
            { planned: "Classes abstratas (ABC)" },
            { planned: "Mixins" },
          ],
        },
        {
          title: "Polimorfismo",
          topics: [
            { planned: "Sobrescrever métodos" },
            { planned: "Duck typing" },
            { planned: "Protocol" },
          ],
        },
        {
          title: "Métodos especiais",
          topics: [
            { planned: "__str__ e __repr__" },
            { planned: "__eq__ e __hash__" },
            { planned: "__len__, __getitem__ e __contains__" },
            { planned: "Operadores: __add__ e __lt__" },
            { planned: "__call__" },
            { planned: "__enter__ e __exit__" },
          ],
        },
        {
          title: "Composição vs herança",
          topics: [
            { planned: "\"É um\" e \"tem um\"" },
            { planned: "Trocar herança por composição" },
            { planned: "Injeção de dependência" },
          ],
        },
        {
          title: "Dataclasses",
          topics: [
            { planned: "A primeira dataclass" },
            { planned: "Valores padrão e field" },
            { planned: "frozen, slots e kw_only" },
            { planned: "Dataclass, namedtuple ou Pydantic" },
            { planned: "Enum" },
          ],
        },
      ],
    },
    {
      title: "Recursos da linguagem",
      sections: [
        {
          title: "Compreensões",
          topics: [
            { planned: "Compreensão de lista" },
            { planned: "Compreensão com condição" },
            { planned: "Dicionário e conjunto" },
            { planned: "Quando um for é melhor" },
          ],
        },
        {
          title: "Funções lambda",
          topics: [
            { planned: "O que é uma lambda" },
            { planned: "lambda com sorted, map e filter" },
            { planned: "Quando dar nome à função" },
          ],
        },
        {
          title: "Iteradores e iteráveis",
          topics: [
            { planned: "iter e next" },
            { planned: "Criar o seu iterador" },
            { planned: "Iterador se gasta" },
          ],
        },
        {
          title: "Geradores",
          topics: [
            "geradores-em-python",
            { planned: "yield e yield from" },
            { planned: "Expressões geradoras" },
            { planned: "Processar arquivos enormes" },
            { planned: "send e close" },
          ],
        },
        {
          title: "Desempacotamento",
          topics: [
            { planned: "Listas e tuplas" },
            { planned: "Asterisco no meio" },
            { planned: "Dicionários com **" },
            { planned: "Desempacotar em laços" },
          ],
        },
        {
          title: "Decorators",
          topics: [
            { planned: "O que é um decorator" },
            { planned: "Escrever o primeiro" },
            { planned: "functools.wraps" },
            { planned: "Decorator com argumentos" },
            { planned: "Decorators de classe" },
          ],
        },
        {
          title: "Closures",
          topics: [
            { planned: "Função dentro de função" },
            { planned: "Guardar estado" },
            { planned: "A armadilha do laço" },
          ],
        },
        {
          title: "Recursão",
          topics: [
            { planned: "Caso base e caso recursivo" },
            { planned: "O limite de recursão" },
            { planned: "Memoização com cache" },
            { planned: "Recursão ou laço" },
          ],
        },
        {
          title: "Ordenação e chave customizada",
          topics: [
            { planned: "O parâmetro key" },
            { planned: "Ordenar por vários critérios" },
            { planned: "itemgetter e attrgetter" },
            { planned: "min, max e heapq" },
          ],
        },
        {
          title: "Tipagem em Python",
          topics: [
            { planned: "Anotar variáveis e funções" },
            { planned: "Listas, dicionários e tuplas tipadas" },
            { planned: "Optional e união com |" },
            { planned: "mypy e Pyright" },
            { planned: "O que a tipagem não faz" },
          ],
        },
        {
          title: "Boas práticas de escrita",
          topics: [
            { planned: "PEP 8" },
            { planned: "Nomes que explicam" },
            { planned: "Código pythônico" },
            { planned: "Evitar números mágicos" },
          ],
        },
      ],
    },
    {
      title: "Biblioteca padrão",
      sections: [
        {
          title: "os e pathlib",
          topics: [
            { planned: "Path: caminhos sem dor" },
            { planned: "Listar, criar e apagar" },
            { planned: "glob: achar arquivos" },
            { planned: "Variáveis de ambiente" },
            { planned: "shutil: copiar e mover" },
          ],
        },
        {
          title: "sys",
          topics: [
            { planned: "sys.argv e sys.exit" },
            { planned: "stdin, stdout e stderr" },
            { planned: "sys.path" },
            { planned: "argparse: um programa de terminal" },
          ],
        },
        {
          title: "datetime",
          topics: [
            { planned: "date, time e datetime" },
            { planned: "timedelta: somar e subtrair" },
            { planned: "Formatar e ler datas" },
            { planned: "Fusos horários com zoneinfo" },
          ],
        },
        {
          title: "math e statistics",
          topics: [
            { planned: "Funções do math" },
            { planned: "Média, mediana e desvio padrão" },
            { planned: "fractions" },
          ],
        },
        {
          title: "random",
          topics: [
            { planned: "Números aleatórios" },
            { planned: "Sortear e embaralhar" },
            { planned: "seed: repetir o resultado" },
            { planned: "secrets: quando precisa ser seguro" },
          ],
        },
        {
          title: "collections",
          topics: [
            { planned: "Counter" },
            { planned: "defaultdict" },
            { planned: "deque" },
            { planned: "ChainMap e OrderedDict" },
          ],
        },
        {
          title: "itertools",
          topics: [
            { planned: "chain e islice" },
            { planned: "product, permutations e combinations" },
            { planned: "groupby" },
            { planned: "count, cycle e repeat" },
            { planned: "batched e pairwise" },
          ],
        },
        {
          title: "functools",
          topics: [
            { planned: "partial" },
            { planned: "reduce" },
            { planned: "lru_cache e cache" },
            { planned: "singledispatch" },
          ],
        },
        {
          title: "json, csv, re",
          topics: [
            { planned: "Ler e gravar JSON" },
            { planned: "Ler e gravar CSV" },
            { planned: "Expressões regulares: o primeiro padrão" },
            { planned: "Grupos e substituição" },
          ],
        },
        {
          title: "subprocess",
          topics: [
            { planned: "Rodar outro programa" },
            { planned: "Capturar a saída" },
            { planned: "Tempo limite e erros" },
            { planned: "Por que evitar shell=True" },
          ],
        },
      ],
    },
    {
      title: "Testes e qualidade",
      sections: [
        {
          title: "Testes automatizados",
          topics: [
            { planned: "Por que testar" },
            { planned: "Anatomia de um teste" },
            { planned: "Teste de unidade e de integração" },
            { planned: "TDD" },
          ],
        },
        {
          title: "Ferramentas de teste",
          topics: [
            { planned: "pytest" },
            { planned: "Fixtures" },
            { planned: "Parametrização" },
            { planned: "Mock e monkeypatch" },
            { planned: "Cobertura" },
            { planned: "unittest e doctest" },
            { planned: "Hypothesis: testes por propriedade" },
          ],
        },
        {
          title: "Qualidade de código",
          topics: [
            { planned: "Ruff: lint e formatação" },
            { planned: "Black e isort" },
            { planned: "mypy no dia a dia" },
            { planned: "pre-commit" },
          ],
        },
        {
          title: "Ferramentas úteis",
          topics: [
            { planned: "O depurador pdb e breakpoint" },
            { planned: "rich: saída bonita no terminal" },
            { planned: "Typer e Click" },
            { planned: "tox e nox" },
          ],
        },
        {
          title: "Design de código",
          topics: [
            { planned: "SOLID em Python" },
            { planned: "Acoplamento e coesão" },
            { planned: "Padrões de projeto do jeito Python" },
            { planned: "Camadas em uma aplicação" },
          ],
        },
        {
          title: "Logging",
          topics: [
            { planned: "Por que não usar print" },
            { planned: "Níveis de log" },
            { planned: "Configurar formato e destino" },
            { planned: "Registrar exceções" },
            { planned: "Logs estruturados" },
          ],
        },
        {
          title: "Configuração e ambiente",
          topics: [
            { planned: "Variáveis de ambiente e .env" },
            { planned: "pydantic-settings" },
            { planned: "Segredos fora do código" },
            { planned: "Configuração por ambiente" },
          ],
        },
      ],
    },
    {
      title: "Banco de dados e web",
      sections: [
        {
          title: "Integração com banco",
          topics: [
            { planned: "SQLite na biblioteca padrão" },
            { planned: "Conectar ao PostgreSQL" },
            { planned: "Parâmetros e SQL injection" },
            { planned: "Transações" },
            { planned: "Pool de conexões" },
          ],
        },
        {
          title: "Bibliotecas",
          topics: [
            { planned: "psycopg" },
            { planned: "PyMongo" },
            { planned: "redis-py" },
            { planned: "Requests e HTTPX" },
          ],
        },
        {
          title: "ORM",
          topics: [
            { planned: "O que é um ORM" },
            { planned: "SQLAlchemy: modelos e sessão" },
            { planned: "Consultas" },
            { planned: "Relacionamentos e o problema N+1" },
            { planned: "Migrações com Alembic" },
            { planned: "SQLModel e Django ORM" },
          ],
        },
        {
          title: "Modelagem de dados",
          topics: [
            { planned: "Tabelas e chaves" },
            { planned: "Um para muitos e muitos para muitos" },
            { planned: "Índices" },
            { planned: "Modelo do banco e modelo da API" },
          ],
        },
        {
          title: "Flask",
          topics: [
            { planned: "A primeira rota" },
            { planned: "Templates com Jinja" },
            { planned: "Formulários e validação" },
            { planned: "Blueprints" },
            { planned: "API REST com Flask" },
            { planned: "Autenticação" },
            { planned: "Flask, FastAPI ou Django" },
          ],
        },
      ],
    },
    {
      title: "Concorrência e assincronia",
      sections: [
        {
          title: "Processos vs threads",
          topics: [
            { planned: "Processo e thread" },
            { planned: "O GIL" },
            { planned: "Python sem GIL (free-threaded)" },
            { planned: "CPU ou espera: como escolher" },
          ],
        },
        {
          title: "threading",
          topics: [
            { planned: "Criar threads" },
            { planned: "Lock e condição de corrida" },
            { planned: "Queue" },
            { planned: "ThreadPoolExecutor" },
          ],
        },
        {
          title: "multiprocessing",
          topics: [
            { planned: "Criar processos" },
            { planned: "Pool e ProcessPoolExecutor" },
            { planned: "Trocar dados entre processos" },
            { planned: "Subinterpretadores" },
          ],
        },
        {
          title: "Programação assíncrona",
          topics: [
            { planned: "A ideia por trás do async" },
            { planned: "async def e await" },
            { planned: "Quando não ajuda" },
            { planned: "Código que trava o loop" },
          ],
        },
        {
          title: "asyncio",
          topics: [
            { planned: "O event loop" },
            { planned: "gather e TaskGroup" },
            { planned: "Tempo limite e cancelamento" },
            { planned: "Semáforos e filas" },
            { planned: "HTTP assíncrono" },
            { planned: "Async for e async with" },
          ],
        },
      ],
    },
    {
      title: "Python em produção",
      sections: [
        {
          title: "Refatoração",
          topics: [
            { planned: "Sinais de que é hora" },
            { planned: "Extrair funções e classes" },
            { planned: "Refatorar com testes" },
            { planned: "Trocar condicionais por polimorfismo" },
          ],
        },
        {
          title: "Performance",
          topics: [
            { planned: "Medir antes: timeit e cProfile" },
            { planned: "Estruturas que aceleram" },
            { planned: "Vetorizar com NumPy" },
            { planned: "Cython, Numba e Rust" },
            { planned: "O JIT do CPython" },
          ],
        },
        {
          title: "Segurança",
          topics: [
            { planned: "Validar toda entrada" },
            { planned: "pickle, eval e exec: os perigos" },
            { planned: "Dependências vulneráveis: pip-audit" },
            { planned: "Guardar senhas" },
          ],
        },
        {
          title: "Deploy e operação",
          topics: [
            { planned: "Dependências travadas" },
            { planned: "Python no Docker" },
            { planned: "Gunicorn e Uvicorn" },
            { planned: "Integração contínua" },
            { planned: "Tarefas em segundo plano com Celery" },
            { planned: "Monitoramento e health check" },
          ],
        },
      ],
    },
    {
      title: "Python avançado",
      sections: [
        {
          title: "Internals do Python",
          topics: [
            { planned: "Do código ao bytecode: dis" },
            { planned: "A máquina virtual do CPython" },
            { planned: "Objetos e PyObject" },
            { planned: "Internamento de números e textos" },
            { planned: "Outras implementações: PyPy e MicroPython" },
          ],
        },
        {
          title: "Gerenciamento de memória",
          topics: [
            { planned: "Contagem de referências" },
            { planned: "Coletor de ciclos" },
            { planned: "__slots__" },
            { planned: "Referências fracas" },
            { planned: "Achar vazamentos com tracemalloc" },
          ],
        },
        {
          title: "Data model do Python",
          topics: [
            { planned: "Protocolos e métodos especiais" },
            { planned: "Descritores" },
            { planned: "__getattr__ e __getattribute__" },
            { planned: "__new__ e __init__" },
          ],
        },
        {
          title: "Metaprogramação",
          topics: [
            { planned: "type cria classes" },
            { planned: "Metaclasses" },
            { planned: "__init_subclass__" },
            { planned: "inspect" },
            { planned: "Gerar código com ast" },
          ],
        },
        {
          title: "Tipagem avançada",
          topics: [
            { planned: "Generics e TypeVar" },
            { planned: "Sintaxe nova: type e [T]" },
            { planned: "TypedDict e Literal" },
            { planned: "ParamSpec e decorators tipados" },
            { planned: "overload" },
            { planned: "TypeGuard e TypeIs" },
            { planned: "Self e Never" },
          ],
        },
        {
          title: "Empacotamento profissional",
          topics: [
            { planned: "pyproject.toml" },
            { planned: "Wheel e sdist" },
            { planned: "Publicar no PyPI" },
            { planned: "Versionamento e changelog" },
            { planned: "Documentação com MkDocs e Sphinx" },
            { planned: "Extensões em C e Rust" },
          ],
        },
      ],
    },
  ],
  cpp: [
    {
      title: "Fundamentos da linguagem C++",
      sections: [
        { topics: ["compilacao-em-cpp"] },
      ],
    },
    {
      title: "Gerenciamento de memória",
      sections: [
        { topics: ["referencias-e-ponteiros", "raii-em-cpp"] },
      ],
    },
    { title: "Orientação a objetos e C++ moderno", sections: [] },
    { title: "Standard Library e estruturas de dados", sections: [] },
    { title: "Matemática aplicada ao desenvolvimento de jogos", sections: [] },
    { title: "Engenharia de performance e otimização", sections: [] },
    { title: "Concorrência e processamento paralelo", sections: [] },
    { title: "Arquitetura de software em C++", sections: [] },
    { title: "Fundamentos de Game Engine Architecture", sections: [] },
    { title: "Computação gráfica e renderização", sections: [] },
    { title: "Física, colisões e simulação", sections: [] },
    { title: "Gameplay Programming", sections: [] },
    { title: "Inteligência artificial para jogos", sections: [] },
    { title: "Animação e sistemas audiovisuais", sections: [] },
    { title: "Desenvolvimento multiplayer e networking", sections: [] },
    { title: "Mundos abertos e geração procedural", sections: [] },
    { title: "Serialização, persistência e Asset Pipeline", sections: [] },
    { title: "Scripting, extensibilidade e modding", sections: [] },
    { title: "Game Engine Editor e ferramentas", sections: [] },
    { title: "Desenvolvimento multiplataforma", sections: [] },
    { title: "Build Systems, tooling e DevOps", sections: [] },
    { title: "Testes, debugging e observabilidade", sections: [] },
    { title: "Unreal Engine com C++", sections: [] },
    { title: "Outras engines e frameworks", sections: [] },
    { title: "Arquitetura de uma Game Engine própria", sections: [] },
    { title: "Projetos práticos e consolidação", sections: [] },
  ],
  lua: [
    {
      title: "Introdução à Lua",
      sections: [
        { title: "Conhecendo a linguagem", topics: ["o-que-e-lua", "onde-se-usa-lua", "versoes-da-lua"] },
        { title: "Primeiros passos", topics: ["instalar-lua", "primeiro-programa-em-lua", "repl-em-lua", "linha-de-comando-em-lua"] },
      ],
    },
    {
      title: "Fundamentos da linguagem Lua",
      sections: [
        { title: "Sintaxe e variáveis", topics: ["sintaxe-da-lua", "variaveis-em-lua", "constantes-em-lua", "declaracao-global-em-lua"] },
        { title: "Tipos e operadores", topics: ["tipos-em-lua", "verdade-e-nil-em-lua", "numeros-em-lua", "operadores-em-lua"] },
        { title: "Controle de fluxo", topics: ["condicionais-em-lua", "while-e-repeat-em-lua", "for-em-lua", "goto-em-lua", "jogo-de-adivinhacao-em-lua"] },
      ],
    },
    {
      title: "Funções",
      sections: [
        { title: "Fundamentos", topics: ["funcoes-em-lua", "varias-devolucoes-em-lua", "varargs-em-lua"] },
        { title: "Funções como valores", topics: ["funcoes-como-valor-em-lua", "closures-em-lua", "recursao-em-lua"] },
      ],
    },
    {
      title: "Textos",
      sections: [
        { title: "Trabalhar com strings", topics: ["strings-em-lua", "biblioteca-string-em-lua", "string-format-em-lua", "utf8-em-lua"] },
        { title: "Padrões", topics: ["padroes-em-lua", "capturas-em-lua", "gsub-em-lua"] },
      ],
    },
    {
      title: "Tables e estruturas de dados",
      sections: [
        { title: "Fundamentos", topics: ["tabelas-em-lua", "listas-em-lua", "dicionarios-em-lua", "percorrer-tabelas-em-lua", "buracos-em-listas-em-lua", "referencias-e-copias-em-lua"] },
        { title: "Ferramentas", topics: ["biblioteca-table-em-lua", "ordenar-em-lua", "iteradores-em-lua"] },
        { title: "Estruturas", topics: ["matrizes-em-lua", "pilhas-e-filas-em-lua", "conjuntos-em-lua"] },
      ],
    },
    {
      title: "Metatables, metaprogramação e orientação a objetos",
      sections: [
        { title: "Metatables", topics: ["metatabelas-em-lua", "index-e-newindex-em-lua", "operadores-com-metatabelas-em-lua", "tostring-call-e-len-em-lua"] },
        { title: "Orientação a objetos", topics: ["classes-em-lua", "heranca-em-lua", "encapsulamento-em-lua", "mixins-em-lua"] },
        { title: "Metaprogramação", topics: ["tabelas-somente-leitura-em-lua", "ambientes-em-lua", "load-em-lua"] },
      ],
    },
    {
      title: "Módulos e pacotes",
      sections: [
        { title: "Módulos", topics: ["modulos-em-lua", "require-em-lua", "estrutura-de-projeto-em-lua"] },
        { title: "Pacotes", topics: ["luarocks-em-lua", "rockspec-em-lua"] },
      ],
    },
    {
      title: "Tratamento de erros",
      sections: [
        { title: "Erros", topics: ["error-em-lua", "pcall-em-lua", "xpcall-em-lua", "assert-em-lua"] },
        { title: "Boas práticas", topics: ["nil-e-mensagem-em-lua", "close-em-lua", "mensagens-de-erro-em-lua"] },
      ],
    },
    {
      title: "Corrotinas",
      sections: [
        { title: "Fundamentos", topics: ["corrotinas-em-lua", "yield-e-resume-em-lua", "erros-em-corrotinas-em-lua"] },
        { title: "Padrões", topics: ["geradores-em-lua", "produtor-e-consumidor-em-lua", "agendador-em-lua"] },
      ],
    },
    {
      title: "Biblioteca padrão",
      sections: [
        { title: "Arquivos e sistema", topics: ["entrada-e-saida-em-lua", "arquivos-em-lua", "sistema-com-os-em-lua", "datas-em-lua"] },
        { title: "Dados e introspecção", topics: ["math-em-lua", "aleatorio-em-lua", "debug-em-lua"] },
        { title: "Bibliotecas de fora", topics: ["json-em-lua", "lpeg-em-lua"] },
      ],
    },
    {
      title: "Desempenho e memória",
      sections: [
        { title: "Memória", topics: ["coletor-de-lixo-em-lua", "finalizadores-em-lua", "tabelas-fracas-em-lua"] },
        { title: "Velocidade", topics: ["medir-desempenho-em-lua", "otimizacoes-em-lua", "bytecode-em-lua", "luajit", "ffi-no-luajit"] },
      ],
    },
    {
      title: "API em C",
      sections: [
        { title: "Conversa entre C e Lua", topics: ["embutir-lua-em-c", "pilha-da-api-em-lua", "funcoes-em-c-para-lua"] },
        { title: "Além do básico", topics: ["userdata-em-lua", "sandbox-em-lua"] },
      ],
    },
    {
      title: "Onde a Lua trabalha",
      sections: [
        { title: "Jogos", topics: ["love-em-lua", "movimento-no-love-em-lua", "luau", "tipos-no-luau"] },
        { title: "Editores e servidores", topics: ["neovim-em-lua", "scripts-no-redis-em-lua", "openresty-em-lua"] },
      ],
    },
    {
      title: "Testes e qualidade",
      sections: [
        { title: "Testes", topics: ["testes-em-lua", "dubles-de-teste-em-lua"] },
        { title: "Qualidade do código", topics: ["luacheck-em-lua", "stylua-em-lua", "anotacoes-de-tipo-em-lua", "depurar-em-lua"] },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        { title: "Projetos 1 a 4", topics: ["projeto-lista-de-tarefas-em-lua", "projeto-analisador-de-log-em-lua", "projeto-jogo-em-lua", "projeto-configuracao-segura-em-lua"] },
        { title: "Projeto 5: mod com Lua e arquitetura limpa", topics: ["mod-em-lua-com-arquitetura-limpa", "dominio-do-mod-em-lua", "casos-de-uso-do-mod-em-lua", "adaptadores-do-mod-em-lua", "montagem-do-mod-em-lua", "testes-do-mod-em-lua", "levar-o-mod-para-o-jogo"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-de-lua", "cheat-sheet-da-biblioteca-em-lua", "cheat-sheet-de-padroes-em-lua"] },
      ],
    },
  ],
  go: [
    {
      title: "Introdução ao Go",
      sections: [
        { title: "Primeiros passos", topics: ["o-que-e-go", "instalar-o-go", "primeiro-programa-em-go", "go-run-build-e-fmt", "erros-do-compilador-go"] },
        { title: "Organização do código", topics: ["pacotes-no-go", "modulos-e-go-mod", "dependencias-no-go", "comentarios-e-documentacao-no-go"] },
      ],
    },
    {
      title: "Fundamentos da linguagem",
      sections: [
        { title: "Variáveis e tipos", topics: ["variaveis-no-go", "escopo-e-sombra-no-go", "tipos-basicos-do-go", "conversoes-e-strconv-no-go", "operadores-no-go", "constantes-e-iota", "fmt-no-go"] },
        { title: "Controle de fluxo", topics: ["if-e-switch-no-go", "for-e-range-no-go", "defer-no-go"] },
        { title: "Funções", topics: ["funcoes-no-go", "closures-no-go", "jogo-de-adivinhacao-em-go"] },
      ],
    },
    {
      title: "Estruturas de dados",
      sections: [
        { title: "Coleções", topics: ["arrays-e-slices-no-go", "len-cap-e-append", "slices-compartilhados", "maps-no-go", "strings-bytes-e-runes", "pacote-strings-no-go", "pacotes-slices-e-maps", "ordenacao-no-go", "heap-e-listas-no-go"] },
        { title: "Structs e ponteiros", topics: ["structs-no-go", "ponteiros-no-go", "new-e-make", "tags-de-struct"] },
      ],
    },
    {
      title: "Métodos, interfaces e composição",
      sections: [
        { title: "Métodos", topics: ["metodos-no-go", "metodos-como-valores-no-go", "embedding-no-go"] },
        { title: "Interfaces", topics: ["interfaces-no-go", "stringer-no-go", "type-assertion-e-type-switch", "tipos-fechados-no-go", "io-reader-e-io-writer", "interface-com-nil", "desenho-de-interfaces-no-go"] },
      ],
    },
    {
      title: "Tratamento de erros",
      sections: [
        { title: "Erros como valores", topics: ["o-tipo-error", "embrulhar-erros-no-go", "erros-proprios-no-go", "errors-is-as-e-astype", "menos-if-err-no-go"] },
        { title: "Falhas graves e goroutines", topics: ["panic-e-recover", "erros-em-goroutines-no-go"] },
        { title: "Erros para quem usa", topics: ["erros-em-apis-no-go"] },
      ],
    },
    {
      title: "Generics e iteradores",
      sections: [
        { title: "Generics", topics: ["funcoes-genericas-no-go", "restricoes-de-tipo-no-go", "inferencia-de-tipos-no-go", "tipos-e-metodos-genericos-no-go", "estruturas-genericas-no-go", "restricoes-avancadas-no-go"] },
        { title: "Iteradores", topics: ["iteradores-no-go", "filtrar-mapear-e-reduzir-no-go", "iter-pull-no-go"] },
      ],
    },
    {
      title: "Concorrência",
      sections: [
        { title: "Goroutines e channels", topics: ["goroutines", "channels-no-go", "channels-com-buffer-e-fechamento", "select-no-go"] },
        { title: "Sincronização", topics: ["waitgroup-no-go", "mutex-e-rwmutex", "atomic-once-e-pool", "sync-cond-no-go", "data-race-no-go", "deadlock-no-go"] },
        { title: "Padrões de concorrência", topics: ["context-no-go", "valores-no-context-go", "errgroup-no-go", "worker-pool-no-go", "semaforo-no-go", "rate-limiting-no-go", "fan-out-e-fan-in-no-go", "pipeline-no-go", "singleflight-no-go", "vazamento-de-goroutines"] },
      ],
    },
    {
      title: "Biblioteca padrão",
      sections: [
        { title: "Arquivos e dados", topics: ["io-e-bufio", "arquivos-no-go", "json-no-go", "json-v2-no-go", "csv-no-go", "time-no-go", "uuid-e-aleatorio-no-go"] },
        { title: "Texto", topics: ["regexp-no-go", "text-template-no-go"] },
        { title: "Aplicações", topics: ["flag-no-go", "slog-no-go", "embed-no-go"] },
        { title: "Sistema, rede e segurança", topics: ["os-exec-no-go", "sinais-no-go", "tcp-e-udp-no-go", "criptografia-no-go"] },
      ],
    },
    {
      title: "APIs e web",
      sections: [
        { title: "Servidor HTTP", topics: ["handlers-no-go", "rotas-no-go", "middlewares-no-go", "timeouts-e-encerramento-gracioso"] },
        { title: "Construção de APIs", topics: ["api-rest-em-go", "validacao-de-entrada-no-go", "paginacao-no-go", "upload-de-arquivos-no-go", "openapi-no-go", "cliente-http-no-go", "html-template-no-go", "frameworks-web-no-go", "grpc-em-go"] },
        { title: "Segurança e navegador", topics: ["seguranca-de-api-em-go", "cookies-e-sessoes-no-go", "jwt-no-go", "cors-no-go"] },
        { title: "Tempo real", topics: ["sse-no-go", "websocket-no-go"] },
      ],
    },
    {
      title: "Banco de dados",
      sections: [
        { title: "database/sql", topics: ["database-sql-no-go", "consultas-no-go", "tipos-proprios-no-banco-go", "transacoes-no-go", "insercao-em-lote-no-go"] },
        { title: "Ferramentas", topics: ["migracoes-no-go", "sql-sqlc-ou-orm-no-go", "pgx-no-go", "redis-no-go"] },
      ],
    },
    {
      title: "Testes e qualidade",
      sections: [
        { title: "Testes", topics: ["testes-em-go", "testes-em-tabela-no-go", "cobertura-e-ajudantes-de-teste", "dubles-de-teste-no-go", "mocks-gerados-no-go", "httptest-no-go", "synctest-no-go", "fuzzing-no-go", "golden-files-no-go"] },
        { title: "Testes com peças reais", topics: ["testes-com-banco-no-go", "testes-de-integracao-no-go"] },
        { title: "Qualidade do código", topics: ["go-vet-e-go-fix", "linters-e-govulncheck", "depurar-no-go"] },
      ],
    },
    {
      title: "Performance e runtime",
      sections: [
        { title: "Medição", topics: ["benchmarks-no-go", "pprof-no-go", "trace-no-go"] },
        { title: "Como o runtime funciona", topics: ["escape-analysis-no-go", "alinhamento-de-structs-no-go", "coletor-de-lixo-do-go", "scheduler-do-go", "otimizacoes-no-go", "inlining-no-go", "pgo-no-go"] },
      ],
    },
    {
      title: "Arquitetura de aplicações",
      sections: [
        { title: "Estrutura do projeto", topics: ["estrutura-de-projeto-go", "injecao-de-dependencia-no-go", "configuracao-no-go", "opcoes-funcionais-no-go"] },
        { title: "Desenho da aplicação", topics: ["arquitetura-hexagonal-em-go", "repositorios-em-go", "eventos-internos-em-go", "mensageria-com-nats-em-go"] },
        { title: "Módulos e dependências", topics: ["versionamento-de-modulos-go", "workspaces-no-go"] },
      ],
    },
    {
      title: "Build, deploy e operação",
      sections: [
        { title: "Build", topics: ["cross-compile-no-go", "build-tags-no-go", "docker-minimo-para-go"] },
        { title: "Entrega", topics: ["ci-para-projetos-go", "goreleaser-no-go", "assinatura-e-sbom-no-go"] },
        { title: "Operação", topics: ["health-checks-em-go", "prometheus-em-go", "opentelemetry-em-go"] },
      ],
    },
    {
      title: "Recursos avançados",
      sections: [
        { title: "Metaprogramação", topics: ["reflexao-no-go", "go-generate-e-go-tool", "ast-no-go"] },
        { title: "Além do Go", topics: ["cgo-e-unsafe", "assembly-no-go", "webassembly-com-go", "plugins-no-go"] },
        { title: "Memória avançada", topics: ["weak-e-unique-no-go"] },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        { title: "Projetos", topics: ["projeto-cli-em-go", "projeto-monitor-de-sites-em-go", "projeto-api-rest-em-go", "projeto-chat-em-go", "projeto-processador-de-tarefas-em-go", "projeto-grpc-observavel-em-go"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-de-go", "cheat-sheet-do-comando-go", "glossario-de-go"] },
      ],
    },
  ],
  rust: [
    {
      title: "Introdução ao Rust",
      sections: [
        { title: "Primeiros passos", topics: ["o-que-e-rust", "instalar-o-rust", "primeiro-programa-em-rust", "cargo-no-dia-a-dia", "erros-do-compilador-rust"] },
        { title: "Versões da linguagem", topics: ["edicoes-do-rust"] },
      ],
    },
    {
      title: "Fundamentos da linguagem",
      sections: [
        { title: "Variáveis e tipos", topics: ["variaveis-e-mutabilidade-em-rust", "tipos-basicos-em-rust", "string-e-str", "formatacao-com-println"] },
        { title: "Funções e fluxo", topics: ["funcoes-em-rust", "expressoes-em-rust", "if-e-lacos-em-rust"] },
      ],
    },
    {
      title: "Ownership e empréstimos",
      sections: [
        { title: "O dono do valor", topics: ["ownership", "move-em-rust", "copy-e-clone"] },
        { title: "Empréstimos", topics: ["emprestimos-em-rust", "emprestimo-mutavel", "borrow-checker", "slices-em-rust"] },
        { title: "Lifetimes", topics: ["lifetimes", "anotacoes-de-lifetime", "lifetimes-em-structs-e-static"] },
      ],
    },
    {
      title: "Structs, enums e padrões",
      sections: [
        { title: "Structs", topics: ["structs-em-rust", "metodos-em-rust", "derive-em-rust"] },
        { title: "Enums e padrões", topics: ["enums-em-rust", "option-em-rust", "match-em-rust", "if-let-e-let-else"] },
      ],
    },
    {
      title: "Coleções, closures e iteradores",
      sections: [
        { title: "Coleções", topics: ["vec-em-rust", "texto-e-utf-8-em-rust", "hashmap-em-rust", "outras-colecoes-em-rust"] },
        { title: "Closures e iteradores", topics: ["closures-em-rust", "iteradores-em-rust", "adaptadores-de-iteradores", "iterador-proprio-em-rust"] },
      ],
    },
    {
      title: "Tratamento de erros",
      sections: [
        { title: "Erros da linguagem", topics: ["result-em-rust", "operador-interrogacao-em-rust", "panic-em-rust", "erros-proprios-em-rust"] },
        { title: "Bibliotecas de erro", topics: ["thiserror", "anyhow"] },
      ],
    },
    {
      title: "Módulos, crates e Cargo",
      sections: [
        { title: "Dentro do projeto", topics: ["modulos-em-rust"] },
        { title: "Dependências", topics: ["crates-e-versoes-no-cargo", "features-do-cargo", "workspaces-do-cargo", "seguranca-das-dependencias-em-rust"] },
      ],
    },
    {
      title: "Generics e traits",
      sections: [
        { title: "Generics", topics: ["generics-em-rust", "traits-em-rust", "trait-bounds", "trait-objects"] },
        { title: "Traits importantes", topics: ["conversoes-em-rust", "display-em-rust", "tipos-associados-em-rust", "drop-em-rust"] },
      ],
    },
    {
      title: "Smart pointers",
      sections: [
        { title: "Um dono ou vários", topics: ["box-em-rust", "rc-e-weak"] },
        { title: "Mudar por dentro e adiar cópias", topics: ["refcell-em-rust", "cow-em-rust"] },
      ],
    },
    {
      title: "Concorrência com threads",
      sections: [
        { title: "Threads e canais", topics: ["threads-em-rust", "canais-em-rust"] },
        { title: "Dados compartilhados", topics: ["arc-e-mutex-em-rust", "rwlock-e-atomicos-em-rust", "send-e-sync"] },
      ],
    },
    {
      title: "Programação assíncrona",
      sections: [
        { title: "Base do async", topics: ["async-em-rust", "tokio", "tarefas-do-tokio", "canais-do-tokio"] },
        { title: "Controle", topics: ["select-do-tokio", "cancelamento-no-tokio", "streams-em-rust"] },
      ],
    },
    {
      title: "Ferramentas para aplicações",
      sections: [
        { title: "Dados e arquivos", topics: ["serde", "arquivos-em-rust"] },
        { title: "Linha de comando e logs", topics: ["clap", "tracing-em-rust"] },
      ],
    },
    {
      title: "APIs web e banco de dados",
      sections: [
        { title: "Servidor com axum", topics: ["axum", "extratores-do-axum", "erros-no-axum", "middlewares-do-axum", "encerramento-gracioso-em-rust"] },
        { title: "Banco e clientes", topics: ["sqlx", "migracoes-e-transacoes-com-sqlx", "cliente-http-em-rust", "testar-uma-api-axum"] },
      ],
    },
    {
      title: "Testes e qualidade",
      sections: [
        { title: "Testes", topics: ["testes-unitarios-em-rust", "testes-de-integracao-em-rust", "testes-de-documentacao-em-rust", "proptest", "benchmarks-em-rust"] },
        { title: "Qualidade do código", topics: ["clippy-e-rustfmt"] },
      ],
    },
    {
      title: "Desempenho e memória",
      sections: [
        { title: "Entender", topics: ["custo-zero-em-rust", "pilha-e-heap-em-rust", "layout-de-memoria-em-rust"] },
        { title: "Medir", topics: ["profiling-em-rust"] },
      ],
    },
    {
      title: "Recursos avançados",
      sections: [
        { title: "Metaprogramação", topics: ["macros-declarativas-em-rust", "macros-procedurais-em-rust", "const-generics"] },
        { title: "Além das garantias", topics: ["unsafe-em-rust", "ffi-em-rust", "no-std", "rust-no-webassembly"] },
      ],
    },
    {
      title: "Padrões de projeto em Rust",
      sections: [
        { topics: ["newtype-em-rust", "builder-em-rust", "typestate-em-rust"] },
      ],
    },
    {
      title: "Build, deploy e projetos práticos",
      sections: [
        { title: "Build e deploy", topics: ["build-de-release-em-rust", "compilacao-cruzada-em-rust", "docker-minimo-para-rust"] },
        { title: "Projetos", topics: ["projeto-cli-em-rust", "projeto-api-em-rust", "projeto-worker-em-rust"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-de-rust", "cheat-sheet-do-cargo"] },
      ],
    },
  ],
  "machine-learning": [
    {
      title: "Comece por aqui",
      sections: [
        { topics: ["como-estudar-machine-learning", "bibliotecas-de-machine-learning", "laboratorio-da-reta-em-numpy"] },
      ],
    },
    {
      title: "Fundamentos e Python aplicado",
      sections: [
        { title: "Qual problema merece um modelo?", topics: ["qual-decisao-o-modelo-apoia", "tipos-de-tarefa-em-ml", "quando-nao-usar-ml", "pratica-priorizar-tickets"] },
        { title: "Como uma máquina aprende", topics: ["vocabulario-de-machine-learning", "paradigmas-de-aprendizado", "generalizacao-e-overfitting", "pratica-do-dado-a-decisao"] },
        { title: "Python para quem já programa", topics: ["tipos-e-colecoes-em-python-para-ml", "fluxo-em-python-para-ml", "organizacao-de-codigo-python-para-ml", "pratica-leitor-de-eventos-jsonl"] },
        { title: "Ambiente de experimentação", topics: ["ambiente-isolado-para-ml", "reproducao-de-experimentos", "estrutura-de-projeto-de-ml", "pratica-notebook-e-cli-iguais"] },
        { title: "NumPy e computação vetorizada", topics: ["arrays-no-numpy", "operacoes-no-numpy", "desempenho-no-numpy", "pratica-cosseno-em-lote"] },
        { title: "Dados tabulares e visualização", topics: ["pandas-para-ml", "formatos-de-dados-para-ml", "graficos-para-ml", "pratica-relatorio-por-cliente"] },
      ],
    },
    {
      title: "Matemática para entender os modelos",
      sections: [
        { title: "Álgebra linear e geometria", topics: ["vetores-e-distancias", "transformacoes-lineares-para-ml", "svd-e-minimos-quadrados", "pratica-projecao-com-svd"] },
        { title: "Cálculo diferencial e autodiferenciação", topics: ["funcoes-e-derivadas-para-ml", "gradiente-e-regra-da-cadeia", "autodiferenciacao", "pratica-conferir-o-gradiente"] },
        { title: "Probabilidade", topics: ["probabilidade-condicional-e-bayes", "variaveis-aleatorias", "distribuicoes-de-probabilidade", "pratica-teste-com-classe-rara"] },
        { title: "Estatística descritiva e inferencial", topics: ["estatistica-descritiva-para-ml", "amostragem-e-bootstrap", "intervalos-e-testes-de-hipotese", "pratica-comparar-duas-coortes"] },
        { title: "Otimização de modelos", topics: ["funcao-objetivo-e-convexidade", "descida-do-gradiente", "taxa-de-aprendizado-e-convergencia", "pratica-tres-taxas-de-aprendizado"] },
        { title: "Informação, perdas e estimação", topics: ["maxima-verossimilhanca", "entropia-e-divergencia-kl", "funcoes-de-perda", "pratica-custo-da-confianca"] },
      ],
    },
    {
      title: "Dados, atributos e validade experimental",
      sections: [
        { title: "SQL analítico e eventos", topics: ["grao-da-observacao", "sql-analitico-para-ml", "tempo-do-evento-e-da-ingestao", "pratica-uma-linha-por-conta-e-corte"] },
        { title: "Construção do dataset e dos rótulos", topics: ["janela-de-observacao-e-horizonte", "rotulagem-de-dados", "amostragem-do-dataset", "pratica-rotulo-de-inatividade"] },
        { title: "Análise exploratória e qualidade", topics: ["analise-exploratoria", "valores-ausentes", "contratos-de-dados-com-pandera", "pratica-defeitos-na-fonte"] },
        { title: "Separação de dados e vazamento", topics: ["treino-validacao-e-teste", "vazamento-de-dados-em-ml", "validacao-temporal", "pratica-particao-aleatoria-ou-temporal"] },
        { title: "Pré-processamento reproduzível", topics: ["preparar-numeros-para-ml", "preparar-categorias-para-ml", "pipeline-do-scikit-learn", "pratica-pipeline-unica"] },
        { title: "Engenharia e seleção de atributos", topics: ["engenharia-de-atributos", "selecao-de-atributos", "consistencia-entre-treino-e-producao", "pratica-ablacao-de-atributos"] },
      ],
    },
    {
      title: "Modelos supervisionados",
      sections: [
        { title: "Primeiro modelo de ponta a ponta", topics: ["baseline-em-ml", "primeiro-treino-com-scikit-learn", "registrar-o-primeiro-resultado", "laboratorio-de-classificacao"] },
        { title: "Regressão linear e generalizada", topics: ["regressao-linear", "regularizacao-ridge-e-lasso", "alem-da-reta", "pratica-volume-de-chamados"] },
        { title: "Classificadores lineares e probabilísticos", topics: ["regressao-logistica", "naive-bayes", "analise-discriminante", "pratica-tickets-em-tres-temas"] },
        { title: "Vizinhos, margens e kernels", topics: ["knn", "svm", "custo-de-knn-e-svm", "pratica-duas-luas"] },
        { title: "Árvores, bagging e florestas", topics: ["arvores-de-decisao", "bagging", "random-forest", "pratica-arvore-que-decora"] },
        { title: "Boosting para dados tabulares", topics: ["gradient-boosting", "ferramentas-de-boosting", "controlar-o-boosting", "pratica-boosting-ou-logistica"] },
      ],
    },
    {
      title: "Avaliação, diagnóstico e escolha",
      sections: [
        { title: "Métricas de classificação e decisão", topics: ["matriz-de-confusao-precisao-e-recall", "curvas-roc-e-precisao-recall", "limiar-e-custo-do-erro", "pratica-vinte-casos-por-dia"] },
        { title: "Métricas de regressão e incerteza", topics: ["metricas-de-regressao", "analise-de-residuos", "intervalos-de-previsao", "pratica-intervalo-conformal"] },
        { title: "Classes raras e probabilidades calibradas", topics: ["classes-desbalanceadas", "calibracao-de-probabilidades", "mudanca-de-prevalencia", "pratica-pesos-e-calibracao"] },
        { title: "Validação cruzada e ajuste de hiperparâmetros", topics: ["validacao-cruzada", "busca-de-hiperparametros", "incerteza-na-comparacao-de-modelos", "pratica-vinte-tentativas"] },
        { title: "Interpretabilidade e análise dos erros", topics: ["explicacao-global-de-modelos", "explicacao-local-com-shap", "analise-de-erros-em-ml", "pratica-revisar-vinte-erros"] },
        { title: "Ensembles e seleção final", topics: ["combinar-modelos", "curvas-de-aprendizado-e-ablacao", "escolha-do-modelo-final", "pratica-ensemble-vale-a-pena"] },
      ],
    },
    {
      title: "Padrões, séries e recomendação",
      sections: [
        { title: "Clusterização e segmentação", topics: ["k-means-e-misturas-gaussianas", "clusterizacao-hierarquica-e-dbscan", "validar-clusters", "pratica-grupos-de-colecionadores"] },
        { title: "Redução de dimensionalidade", topics: ["pca", "t-sne-e-umap", "avaliar-reducao-de-dimensionalidade", "pratica-pca-e-o-mapa-que-muda"] },
        { title: "Detecção de anomalias e novidade", topics: ["anomalias-com-estatistica", "modelos-de-anomalia", "operar-deteccao-de-anomalias", "pratica-picos-em-uma-api"] },
        { title: "Séries temporais e previsão", topics: ["sinais-em-series-temporais", "modelos-de-previsao-temporal", "backtesting", "pratica-prever-24-horas"] },
        { title: "Recomendação e personalização", topics: ["dados-para-recomendacao", "gerar-candidatos-em-recomendacao", "qualidade-da-recomendacao", "pratica-recomendar-cartas"] },
        { title: "Learning to rank e outros tipos de saída", topics: ["learning-to-rank", "multirrotulo-e-saidas-multiplas", "analise-de-sobrevivencia", "pratica-retorno-em-sete-dias"] },
      ],
    },
    {
      title: "Deep learning com PyTorch",
      sections: [
        { title: "Da regressão ao perceptron multicamadas", topics: ["perceptron", "rede-neural-densa", "backpropagation", "pratica-xor-em-numpy"] },
        { title: "PyTorch e autograd", topics: ["tensores-no-pytorch", "autograd-no-pytorch", "modulos-do-pytorch", "pratica-numpy-igual-ao-pytorch"] },
        { title: "Loop de treinamento e checkpoints", topics: ["dataset-e-dataloader", "loop-de-treinamento", "checkpoints-no-pytorch", "pratica-interromper-e-retomar"] },
        { title: "Estabilidade, regularização e eficiência", topics: ["regularizacao-em-redes-neurais", "depurar-o-treino-de-redes", "treinar-mais-rapido-na-gpu", "pratica-tres-ablacoes"] },
        { title: "Visão computacional", topics: ["convolucao-e-imagens", "cnn-resnet-e-vision-transformer", "deteccao-e-segmentacao-de-imagens", "pratica-classificar-imagens-proprias"] },
        { title: "Sequências, áudio e sinais", topics: ["redes-recorrentes", "audio-e-espectrogramas", "transcricao-e-sinais", "pratica-gru-ou-media-movel"] },
      ],
    },
    {
      title: "Linguagem, Transformers e LLMs",
      sections: [
        { title: "NLP clássico e recuperação lexical", topics: ["texto-e-normalizacao-em-nlp", "bag-of-words-tf-idf-e-bm25", "aplicacoes-de-nlp-classico", "pratica-busca-com-erros-de-digitacao"] },
        { title: "Embeddings e aprendizado contrastivo", topics: ["embeddings", "aprendizado-contrastivo", "bi-encoder-e-cross-encoder", "pratica-busca-lexical-ou-densa"] },
        { title: "Tokenização e montagem de sequências", topics: ["tokenizacao-de-texto", "sequencias-mascaras-e-padding", "custo-em-tokens", "pratica-dois-tokenizadores"] },
        { title: "Transformer por dentro", topics: ["atencao-em-transformers", "bloco-transformer", "familias-de-transformers", "pratica-atencao-causal"] },
        { title: "Treinamento de um modelo de linguagem pequeno", topics: ["corpus-para-modelo-de-linguagem", "objetivos-de-modelos-de-linguagem", "treinar-um-decoder-pequeno", "pratica-bigramas-ou-transformer"] },
        { title: "Inferência, prompts e saídas confiáveis", topics: ["geracao-de-texto-em-llms", "prompts-para-llms", "saidas-estruturadas-de-llms", "pratica-extrair-campos-de-tickets"] },
      ],
    },
    {
      title: "RAG do zero",
      sections: [
        { title: "Arquitetura e limites do RAG", topics: ["o-que-e-rag", "indexacao-no-rag", "consulta-no-rag", "pratica-busca-sql-ou-rag"] },
        { title: "Ingestão documental e rastreabilidade", topics: ["conectores-de-documentos-para-rag", "limpeza-de-documentos-para-rag", "identidade-e-origem-dos-trechos", "pratica-tres-formatos-rastreaveis"] },
        { title: "Chunking e preservação do contexto", topics: ["chunking", "chunks-com-estrutura", "experimentos-de-chunking", "pratica-tamanho-do-chunk"] },
        { title: "Embeddings para busca em português", topics: ["escolher-modelo-de-embedding", "codificar-textos-em-lote", "trocar-o-modelo-de-embedding", "pratica-dois-modelos-de-embedding"] },
        { title: "PostgreSQL, pgvector e índices vetoriais", topics: ["busca-vetorial-exata", "hnsw-e-ivfflat", "operar-busca-vetorial-no-postgresql", "pratica-top-10-exato-ou-aproximado"] },
        { title: "Busca híbrida e reranking", topics: ["candidatos-da-busca-hibrida", "reciprocal-rank-fusion", "reranking", "pratica-quatro-buscas"] },
      ],
    },
    {
      title: "RAG avançado, avaliação e isolamento",
      sections: [
        { title: "Consulta, roteamento e conversa", topics: ["interpretar-a-pergunta-no-rag", "expandir-a-consulta-no-rag", "roteamento-de-consultas-no-rag", "pratica-conversa-com-pronomes"] },
        { title: "Montagem do contexto e citações", topics: ["orcamento-de-contexto", "citacoes-e-fundamentacao", "abstencao-no-rag", "pratica-duas-politicas-em-conflito"] },
        { title: "Conjunto de avaliação e métricas de busca", topics: ["conjunto-de-avaliacao-para-rag", "metricas-de-busca", "protocolo-de-avaliacao-de-busca", "pratica-hit-e-recall"] },
        { title: "Avaliação da resposta gerada", topics: ["rubrica-de-resposta-gerada", "medir-abstencao", "juiz-llm-e-ragas", "pratica-onde-o-rag-falhou"] },
        { title: "RAG multi-tenant e ciclo de vida", topics: ["autorizacao-no-rag", "isolamento-de-cache-e-historico-no-rag", "sincronizar-o-indice-do-rag", "pratica-dois-clientes-e-revogacao"] },
        { title: "RAG especializado e arquiteturas alternativas", topics: ["rag-hierarquico", "graphrag", "rag-multimodal", "pratica-cruzar-documentos"] },
      ],
    },
    {
      title: "Adaptação de modelos, ferramentas e agentes",
      sections: [
        { title: "Escolha entre prompt, RAG e treinamento", topics: ["diagnosticar-erros-de-llm", "prompt-rag-ou-treinamento", "viabilidade-do-fine-tuning", "pratica-trinta-erros-por-causa"] },
        { title: "Fine-tuning supervisionado", topics: ["dados-para-fine-tuning", "treinar-um-fine-tuning", "avaliar-um-fine-tuning", "pratica-fine-tuning-de-extracao"] },
        { title: "LoRA, QLoRA e compressão", topics: ["lora", "memoria-e-qlora", "entregar-um-modelo-adaptado", "pratica-dois-ranks-de-lora"] },
        { title: "Preferências e avaliação humana", topics: ["dados-de-preferencia", "rlhf-e-dpo", "riscos-do-treino-por-preferencia", "pratica-avaliacao-as-cegas"] },
        { title: "Ferramentas, contratos e MCP", topics: ["chamada-de-ferramentas-e-mcp", "execucao-segura-de-ferramentas", "resiliencia-de-ferramentas-de-ia", "pratica-ferramenta-so-de-leitura"] },
        { title: "Workflows com agentes e memória", topics: ["orquestracao-de-agentes-de-ia", "memoria-de-agentes-de-ia", "controle-de-agentes-de-ia", "pratica-fluxo-fixo-ou-agente"] },
      ],
    },
    {
      title: "MLOps, LLMOps e arquitetura de produção",
      sections: [
        { title: "Experimentos e registro de modelos", topics: ["rastrear-experimentos-com-mlflow", "registro-de-modelos", "governanca-de-modelos", "pratica-reproduzir-em-outro-ambiente"] },
        { title: "Pipelines de dados e treino contínuo", topics: ["pipelines-de-treino", "feature-store", "ci-cd-e-treino-continuo", "pratica-reprocessar-sem-duplicar"] },
        { title: "Servir modelos com Python e NestJS", topics: ["servir-modelos-com-fastapi", "topologia-nestjs-e-python", "operar-um-servico-de-modelo", "pratica-endpoint-de-previsao"] },
        { title: "Inferência eficiente e capacidade", topics: ["batching-e-kv-cache", "onnx-e-vllm", "medir-inferencia", "pratica-achar-o-limite-do-servico"] },
        { title: "Implantação, monitoramento e incidentes", topics: ["implantar-modelos", "drift-e-observabilidade-de-modelos", "qualidade-e-incidentes-em-ml", "pratica-simular-drift"] },
        { title: "Segurança, privacidade e responsabilidade", topics: ["privacidade-de-dados-em-ml", "seguranca-de-sistemas-com-llm", "equidade-em-modelos", "pratica-bloqueios-de-release"] },
      ],
    },
    {
      title: "Especializações e pesquisa aplicada",
      sections: [
        { title: "Experimentação e inferência causal", topics: ["experimentos-ab", "inferencia-causal", "metodos-causais", "pratica-confundidor-simulado"] },
        { title: "Modelagem probabilística e aprendizado online", topics: ["modelagem-bayesiana", "aprendizado-online", "incerteza-em-modelos", "pratica-taxa-de-falha-beta-binomial"] },
        { title: "Aprendizado por reforço", topics: ["formulacao-do-aprendizado-por-reforco", "algoritmos-de-aprendizado-por-reforco", "avaliar-aprendizado-por-reforco", "pratica-agente-no-gymnasium"] },
        { title: "Grafos e redes neurais geométricas", topics: ["grafos-para-ml", "redes-neurais-em-grafos", "predicao-em-grafos", "pratica-prever-links"] },
        { title: "Modelos generativos e multimodais", topics: ["modelos-generativos", "modelos-multimodais", "avaliar-modelos-generativos", "pratica-busca-entre-imagem-e-texto"] },
        { title: "Treino distribuído e reprodução de pesquisa", topics: ["memoria-no-treino-distribuido", "paralelismo-de-treino", "reproduzir-pesquisa-em-ml", "pratica-reproduzir-uma-tabela"] },
      ],
    },
    {
      title: "Projetos integradores",
      sections: [
        { topics: ["projeto-previsao-de-inatividade", "projeto-modelo-de-linguagem-de-laboratorio", "projeto-copiloto-de-documentacao", "projeto-operacao-na-aws-com-nestjs-e-python"] },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        { topics: ["cheat-sheet-de-machine-learning", "cheat-sheet-de-scikit-learn-e-pytorch", "cheat-sheet-de-llms-e-rag"] },
      ],
    },
  ],
  "cybersec-devsecops": [
    { title: "Sistemas Operacionais", sections: [] },
    { title: "Redes de computadores", sections: [] },
    { title: "HTTP e web básico", sections: [] },
    { title: "Virtualização e laboratório", sections: [] },
    { title: "Princípios de segurança da informação", sections: [] },
    { title: "Blue Team", sections: [] },
    { title: "Red Team", sections: [] },
    { title: "Principais ataques", sections: [] },
    { title: "Malwares", sections: [] },
    { title: "Ferramentas", sections: [] },
  ],
  "manual-da-idempotencia-do-rei": [
    { title: "Introdução", sections: [{ topics: ["introducao-ao-manual-do-rei"] }] },
    { title: "O Comandante e sua Tropa (Líder para Liderados)", sections: [{ topics: ["o-comandante-e-sua-tropa"] }] },
    { title: "O Jogo dos Tronos (Líder para Líderes)", sections: [{ topics: ["o-jogo-dos-tronos"] }] },
    { title: "As 5 Variáveis", sections: [{ topics: ["as-5-variaveis"] }] },
    {
      title: "Soft Skills",
      sections: [{ topics: ["triade-tecnologica", "servant-leadership", "pragmatismo-arquitetural", "lei-de-conway"] }],
    },
    {
      title: "Governança, Liderança e Gestão de Tecnologia",
      sections: [
        { topics: [{ article: "introducao-a-governanca-de-tecnologia", unnumbered: true }] },
        {
          title: "Technology Governance",
          subtitle: "Governança de tecnologia",
          topics: [
            "it-governance",
            "federated-governance",
            "finops",
            "risk-management",
            "grc",
            "cobit-2019",
            "itil",
            "iso-iec-38500",
            "technology-business-management",
          ],
        },
        {
          title: "Technology Leadership & Councils",
          subtitle: "Liderança e conselhos tecnológicos",
          topics: [
            "technology-leadership-council",
            "engineering-leadership-team",
            "architecture-review-board",
            "technical-working-groups",
            "engineering-guilds",
            "communities-of-practice",
            "technical-steering-committee",
            "product-council",
            "security-steering-committee",
            "data-governance-council",
            "cloud-center-of-excellence",
            "ai-governance-council",
          ],
        },
        {
          title: "Agile & Software Development Methodologies",
          subtitle: "Metodologias ágeis e desenvolvimento de software",
          topics: [
            "agile-manifesto",
            "scrum",
            "kanban",
            "scrumban",
            "lean-software-development",
            "extreme-programming",
            "shape-up",
            "plan-build-ship",
            "dual-track-agile",
            "modern-agile",
            "fast-agile",
          ],
        },
        {
          title: "Agile at Scale",
          subtitle: "Agilidade em escala",
          topics: [
            "scrum-of-scrums",
            "spotify-model",
            "flight-levels",
            "safe",
            "less",
            "nexus",
            "scrum-at-scale",
            "enterprise-kanban",
            "unfix-model",
          ],
        },
        {
          title: "Organizational Design & Team Structures",
          subtitle: "Arquitetura organizacional e estruturação de equipes",
          topics: [
            "team-topologies",
            "cross-functional-teams",
            "autonomous-teams",
            "product-teams",
            "platform-teams",
            "squads-tribes-chapters-guilds",
            { reference: "lei-de-conway", title: "Conway's Law" },
            "inverse-conway-maneuver",
            "two-pizza-teams",
            "product-operating-model",
            "single-threaded-leadership",
            "management-3-0",
            "network-of-teams",
            "sociocracy-3-0",
          ],
        },
        {
          title: "Decision-Making & Accountability",
          subtitle: "Tomada de decisão e responsabilidades",
          topics: [
            "raci",
            "daci",
            "directly-responsible-individual",
            "request-for-comments",
            "architecture-decision-records",
            "ownership-e-accountability",
            "disagree-and-commit",
            "one-way-two-way-doors",
            "rapid",
            "advice-process",
            "delegation-poker",
            "delegation-board",
            "decision-rights-framework",
            "consent-decision-making",
          ],
        },
        {
          title: "Strategy & Performance Management",
          subtitle: "Estratégia e gestão de desempenho",
          topics: [
            "okrs",
            "kpis",
            "north-star-metric",
            "strategic-roadmaps",
            "quarterly-business-review",
            "monthly-business-review",
            "weekly-business-review",
            "evidence-based-management",
            "wardley-mapping",
            "lean-portfolio-management",
            "balanced-scorecard",
            "theory-of-constraints",
            "hoshin-kanri",
          ],
        },
        {
          title: "Product Management & Innovation",
          subtitle: "Gestão de produtos e inovação",
          topics: [
            "lean-startup",
            "product-discovery",
            "product-delivery",
            "product-market-fit",
            "minimum-viable-product",
            "design-thinking",
            "jobs-to-be-done",
            "continuous-discovery",
            "product-led-growth",
            "a-b-testing",
            "rice",
            "moscow",
            "design-sprint",
            "double-diamond",
            "opportunity-solution-tree",
            "working-backwards",
            "pr-faq",
            "wsjf",
            "cost-of-delay",
            "kano-model",
          ],
        },
        {
          title: "Engineering Excellence & Operations",
          subtitle: "Excelência de engenharia e operações",
          topics: [
            "devops",
            "devsecops",
            "site-reliability-engineering",
            "platform-engineering",
            { reference: "integracao-e-entrega-continuas", title: "CI/CD" },
            { reference: "gitops", title: "GitOps" },
            "trunk-based-development",
            "feature-flags",
            "progressive-delivery",
            "tdd-bdd-atdd",
            "code-review",
            "incident-management",
            "blameless-postmortem",
            "dora-metrics",
            "sli-slo-sla",
            "error-budget",
            "space-framework",
            "developer-experience",
            "developer-productivity",
            "chaos-engineering",
            "resilience-engineering",
            "dataops",
            "mlops",
            "aiops",
          ],
        },
        {
          title: "Continuous Improvement & Process Management",
          subtitle: "Melhoria contínua e gestão de processos",
          topics: [
            "pdca",
            "kaizen",
            "retrospectives",
            "root-cause-analysis",
            "5-whys",
            "continuous-improvement",
            "value-stream-mapping",
            "ishikawa",
            "ooda-loop",
            "cynefin-framework",
            "bpm",
          ],
        },
        {
          title: "Real-World Technology Case Studies",
          subtitle: "Estudos de caso de empresas de tecnologia",
          topics: ["estudos-de-caso-de-tecnologia"],
        },
        {
          title: "From Startup to Enterprise",
          subtitle: "Aplicabilidade por estágio da empresa",
          topics: ["da-startup-a-grande-empresa"],
        },
      ],
    },
  ],
} as const satisfies Record<string, readonly ModuleOutline[]>;
