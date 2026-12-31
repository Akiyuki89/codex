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
 * - `{ title, submodules: [...] }` junta módulos do mesmo assunto em um só, com página própria.
 *   Cada submódulo é um módulo completo: tem página, seções e resumo.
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

/** Módulo dividido em submódulos. Ele não tem tópicos soltos. */
export interface ModuleGroupOutline<Slug extends string = string> {
  title: string;
  submodules: readonly ModuleOutline<Slug>[];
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
      title: "WSL: problemas e soluções",
      sections: [
        {
          title: "Descobrir e abrir",
          topics: [
            "por-onde-comecar-quando-o-wsl-falha",
            "wsl-que-nao-instala-ou-nao-abre",
            "exec-format-error-no-wsl",
          ],
        },
        {
          title: "Rede",
          topics: [
            "internet-dns-e-vpn-no-wsl",
            "localhost-e-portas-no-wsl",
          ],
        },
        {
          title: "Disco, memória e arquivos",
          topics: [
            "disco-cheio-no-wsl",
            "memoria-e-quedas-do-wsl",
            "arquivos-entre-windows-e-linux-no-wsl",
          ],
        },
        {
          title: "Ferramentas e consulta",
          topics: [
            "docker-vs-code-e-systemd-no-wsl",
            "erros-do-wsl-e-solucoes",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "zelador-com-linux",
            "zelador-com-linux-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "zelador-com-linux-servico",
            "zelador-com-linux-copias",
            "zelador-com-linux-ronda",
            "zelador-com-linux-ssh",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "zelador-com-linux-desempenho",
            "zelador-com-linux-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "clinica-no-git",
            "clinica-no-git-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "clinica-no-git-na-mesa",
            "clinica-no-git-portao",
            "clinica-no-git-fila",
            "clinica-no-git-investigacao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "clinica-no-git-desempenho",
            "clinica-no-git-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "portal-de-noticias-em-html",
            "portal-de-noticias-em-html-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "portal-de-noticias-em-html-estrutura",
            "portal-de-noticias-em-html-noticia",
            "portal-de-noticias-em-html-imagens",
            "portal-de-noticias-em-html-comentarios",
            "portal-de-noticias-em-html-sem-javascript",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "portal-de-noticias-em-html-desempenho-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "muitos-temas-em-css",
            "muitos-temas-em-css-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "muitos-temas-em-css-cores",
            "muitos-temas-em-css-espaco",
            "muitos-temas-em-css-componentes",
            "muitos-temas-em-css-movimento",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "muitos-temas-em-css-desempenho",
            "muitos-temas-em-css-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "planilha-em-javascript",
            "planilha-em-javascript-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "planilha-em-javascript-formulas",
            "planilha-em-javascript-dependencias",
            "planilha-em-javascript-tela",
            "planilha-em-javascript-worker",
            "planilha-em-javascript-desfazer-e-abas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "planilha-em-javascript-desempenho-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "motor-de-frete-em-typescript",
            "motor-de-frete-em-typescript-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "motor-de-frete-em-typescript-regras",
            "motor-de-frete-em-typescript-calculo",
            "motor-de-frete-em-typescript-fronteira",
            "motor-de-frete-em-typescript-contrato",
            "motor-de-frete-em-typescript-envios",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "motor-de-frete-em-typescript-desempenho-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O prédio e as peças",
          topics: [
            "elevadores-do-predio",
            "elevadores-do-predio-agenda",
            "elevadores-do-predio-filas-e-paradas",
          ],
        },
        {
          title: "O dia inteiro",
          topics: [
            "elevadores-do-predio-pessoas",
            "elevadores-do-predio-simulacao",
            "elevadores-do-predio-estrategias",
          ],
        },
        {
          title: "A prova",
          topics: [
            "elevadores-do-predio-falhas-e-testes",
            "elevadores-do-predio-desempenho",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "quadro-de-obras-em-react",
            "quadro-de-obras-em-react-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "quadro-de-obras-em-react-loja",
            "quadro-de-obras-em-react-sem-internet",
            "quadro-de-obras-em-react-conflitos",
            "quadro-de-obras-em-react-lista",
            "quadro-de-obras-em-react-arrastar",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "quadro-de-obras-em-react-desempenho-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "guia-de-restaurantes-com-nextjs",
            "guia-de-restaurantes-com-nextjs-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "guia-de-restaurantes-com-nextjs-dados",
            "guia-de-restaurantes-com-nextjs-pagina",
            "guia-de-restaurantes-com-nextjs-busca",
            "guia-de-restaurantes-com-nextjs-avaliacoes",
            "guia-de-restaurantes-com-nextjs-painel",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "guia-de-restaurantes-com-nextjs-desempenho-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "salao-de-festas-com-vuejs",
            "salao-de-festas-com-vuejs-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "salao-de-festas-com-vuejs-reatividade",
            "salao-de-festas-com-vuejs-camera",
            "salao-de-festas-com-vuejs-arrumacao",
            "salao-de-festas-com-vuejs-historico",
            "salao-de-festas-com-vuejs-abas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "salao-de-festas-com-vuejs-desempenho-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "escola-de-musica-com-nuxtjs",
            "escola-de-musica-com-nuxtjs-arquitetura",
            "escola-de-musica-com-nuxtjs-dados",
          ],
        },
        {
          title: "A construção",
          topics: [
            "escola-de-musica-com-nuxtjs-catalogo",
            "escola-de-musica-com-nuxtjs-limite",
            "escola-de-musica-com-nuxtjs-video",
            "escola-de-musica-com-nuxtjs-progresso",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "escola-de-musica-com-nuxtjs-desempenho-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "central-de-emergencias-com-angular",
            "central-de-emergencias-com-angular-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "central-de-emergencias-com-angular-prioridades",
            "central-de-emergencias-com-angular-signals",
            "central-de-emergencias-com-angular-reconexao",
            "central-de-emergencias-com-angular-lista",
            "central-de-emergencias-com-angular-acesso",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "central-de-emergencias-com-angular-desempenho-e-entrega",
          ],
        },
      ],
    },
  ],
  "react-native": [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "O básico",
          topics: [
            "o-que-e-o-react-native",
            "react-native-e-react-na-web",
            "como-o-javascript-vira-aplicativo-no-react-native",
            "react-native-flutter-ou-nativo",
            "quando-nao-usar-react-native",
          ],
        },
        {
          title: "O ambiente",
          topics: [
            "expo-ou-react-native-puro",
            "expo-e-o-primeiro-projeto",
            "emulador-simulador-e-celular-de-verdade-no-react-native",
            "expo-go-e-development-build",
            "estrutura-de-pastas-do-projeto-no-react-native",
            "fast-refresh-e-o-menu-de-desenvolvimento-no-react-native",
            "typescript-no-react-native",
            "metro-o-empacotador-no-react-native",
            "ler-as-mensagens-de-erro-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Componentes da tela",
      sections: [
        {
          title: "As peças básicas",
          topics: [
            "view-e-text-no-react-native",
            "image-e-imagebackground-no-react-native",
            "pressable-e-o-toque-no-react-native",
            "textinput-no-react-native",
            "keyboardavoidingview-e-o-teclado-no-react-native",
            "switch-e-seletores-no-react-native",
            "scrollview-no-react-native",
            "activityindicator-e-telas-de-espera-no-react-native",
            "modal-no-react-native",
            "statusbar-no-react-native",
            "area-segura-e-as-bordas-da-tela-no-react-native",
          ],
        },
        {
          title: "Criar os seus",
          topics: [
            "componentes-proprios-e-props-no-react-native",
            "componentes-compostos-no-react-native",
            "uma-biblioteca-de-componentes-da-equipe-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Estilos e layout",
      sections: [
        {
          title: "Estilizar",
          topics: [
            "stylesheet-no-react-native",
            "flexbox-no-celular-no-react-native",
            "unidades-e-densidade-de-pixels-no-react-native",
            "telas-de-tamanhos-diferentes-no-react-native",
            "tema-claro-e-escuro-no-react-native",
            "fontes-e-icones-no-react-native",
            "sombras-bordas-e-gradientes-no-react-native",
            "orientacao-da-tela-e-tablets-no-react-native",
          ],
        },
        {
          title: "Ferramentas",
          topics: [
            "nativewind-no-react-native",
            "tokens-de-design-no-react-native",
            "unistyles-e-estilos-por-tema-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Listas",
      sections: [
        {
          title: "Mostrar muitos itens",
          topics: [
            "flatlist-no-react-native",
            "chaves-e-identidade-dos-itens-no-react-native",
            "sectionlist-no-react-native",
            "listas-em-grade-no-react-native",
            "puxar-para-atualizar-e-rolagem-infinita-no-react-native",
            "arrastar-reordenar-e-deslizar-itens-no-react-native",
            "flashlist-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Navegação",
      sections: [
        {
          title: "Entre telas",
          topics: [
            "expo-router",
            "pilha-abas-e-gaveta-no-react-native",
            "layouts-e-grupos-de-rotas-no-react-native",
            "parametros-entre-telas-no-react-native",
            "react-navigation-no-react-native",
            "modais-como-rotas-no-react-native",
            "o-botao-voltar-do-android-no-react-native",
            "rotas-com-tipos-no-react-native",
          ],
        },
        {
          title: "Entrar por fora",
          topics: [
            "deep-links-e-links-universais-no-react-native",
            "rotas-protegidas-por-login-no-react-native",
            "guardar-e-restaurar-a-navegacao-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Estado e dados",
      sections: [
        {
          title: "Estado",
          topics: [
            "estado-local-e-context-no-react-native",
            "hooks-proprios-no-react-native",
            "usereducer-para-telas-complexas-no-react-native",
            "estado-do-servidor-e-estado-da-tela-no-react-native",
            "zustand-no-react-native",
            "redux-toolkit-no-react-native",
          ],
        },
        {
          title: "Buscar dados",
          topics: [
            "fetch-no-celular-no-react-native",
            "cliente-de-api-com-tipos-no-react-native",
            "erros-novas-tentativas-e-tempo-limite-no-react-native",
            "tanstack-query-no-react-native",
            "formularios-e-validacao-no-react-native",
            "atualizacao-otimista-no-react-native",
            "graphql-no-celular-no-react-native",
            "websocket-e-tempo-real-no-celular-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Guardar no aparelho",
      sections: [
        {
          title: "Armazenamento",
          topics: [
            "asyncstorage-e-mmkv-no-react-native",
            "dados-sensiveis-com-securestore-no-react-native",
            "sqlite-no-expo",
            "drizzle-com-sqlite-no-react-native",
            "migracoes-do-banco-no-aparelho-no-react-native",
            "cache-de-imagens-no-react-native",
          ],
        },
        {
          title: "Sem internet",
          topics: [
            "saber-se-ha-conexao-no-react-native",
            "aplicativo-offline-primeiro-no-react-native",
            "fila-de-acoes-pendentes-no-react-native",
            "sincronizacao-e-conflitos-no-react-native",
            "watermelondb-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Recursos do aparelho",
      sections: [
        {
          title: "Permissões e sensores",
          topics: [
            "permissoes-no-react-native",
            "camera-e-galeria-no-react-native",
            "localizacao-e-mapas-no-react-native",
            "biometria-no-react-native",
            "arquivos-e-compartilhamento-no-react-native",
            "audio-e-video-no-react-native",
            "sensores-de-movimento-no-react-native",
            "bluetooth-no-react-native",
            "qr-code-e-codigo-de-barras-no-react-native",
            "contatos-e-calendario-no-react-native",
          ],
        },
        {
          title: "Avisos e segundo plano",
          topics: [
            "notificacoes-locais-e-push-no-react-native",
            "tarefas-em-segundo-plano-no-react-native",
            "localizacao-em-segundo-plano-no-react-native",
            "widgets-e-live-activities-no-react-native",
            "compras-no-aplicativo-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Gestos e animações",
      sections: [
        {
          title: "Movimento",
          topics: [
            "layoutanimation-no-react-native",
            "animated-no-react-native",
            "reanimated-e-worklets-no-react-native",
            "animacoes-de-entrada-e-saida-no-react-native",
            "animacao-ligada-a-rolagem-no-react-native",
            "transicoes-entre-telas-no-react-native",
          ],
        },
        {
          title: "Toque e desenho",
          topics: [
            "gesture-handler-no-react-native",
            "gestos-combinados-no-react-native",
            "resposta-tatil-no-react-native",
            "lottie-e-rive-no-react-native",
            "skia-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Por dentro do React Native",
      sections: [
        {
          title: "A nova arquitetura",
          topics: [
            "da-ponte-antiga-a-nova-arquitetura-no-react-native",
            "as-threads-do-aplicativo-no-react-native",
            "hermes-no-react-native",
            "jsi-no-react-native",
            "fabric-no-react-native",
            "turbomodules-e-codegen-no-react-native",
            "o-caminho-de-um-toque-no-react-native",
            "react-compiler-no-react-native",
          ],
        },
        {
          title: "Código nativo",
          topics: [
            "codigo-por-plataforma-no-react-native",
            "usar-uma-biblioteca-nativa-pronta-no-react-native",
            "config-plugins-e-prebuild-no-react-native",
            "modulos-nativos-com-expo-modules",
            "nitro-modules-no-react-native",
            "componentes-nativos-proprios-no-react-native",
            "colocar-react-native-em-um-aplicativo-que-ja-existe",
          ],
        },
      ],
    },
    {
      title: "Arquitetura limpa",
      sections: [
        {
          title: "As ideias",
          topics: [
            "por-que-separar-em-camadas-no-react-native",
            "dominio-aplicacao-dados-e-tela-no-react-native",
            "a-regra-da-dependencia-no-react-native",
            "entidades-e-casos-de-uso-no-react-native",
          ],
        },
        {
          title: "No React Native",
          topics: [
            "pastas-por-funcionalidade-no-react-native",
            "portas-e-adaptadores-no-celular-no-react-native",
            "repositorios-rede-banco-e-cache-no-react-native",
            "injecao-de-dependencia-sem-biblioteca-no-react-native",
            "telas-sem-regra-de-negocio-no-react-native",
            "erros-como-valores-no-react-native",
            "regras-de-importacao-com-eslint-no-react-native",
          ],
        },
        {
          title: "Projetos grandes",
          topics: [
            "monorepo-com-expo",
            "compartilhar-codigo-com-a-web-no-react-native",
            "feature-flags-no-react-native",
            "registro-de-decisoes-no-react-native",
            "migrar-um-projeto-baguncado-aos-poucos-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Performance",
      sections: [
        {
          title: "Medir",
          topics: [
            "os-16-milissegundos-de-cada-quadro-no-react-native",
            "medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native",
            "medir-com-o-react-native-devtools",
            "perfil-nativo-com-android-studio-e-instruments-no-react-native",
          ],
        },
        {
          title: "Tela fluida",
          topics: [
            "renderizacoes-desnecessarias-no-react-native",
            "memo-usememo-e-usecallback-no-react-native",
            "listas-que-nao-travam-no-react-native",
            "trabalho-pesado-fora-da-thread-do-javascript-no-react-native",
            "imagens-no-tamanho-certo-no-react-native",
            "animacoes-que-nao-perdem-quadros-no-react-native",
            "adiar-o-que-nao-e-urgente-no-react-native",
          ],
        },
        {
          title: "Abertura e consumo",
          topics: [
            "tempo-de-abertura-no-react-native",
            "bytecode-do-hermes-e-carregamento-tardio-no-react-native",
            "analisar-o-pacote-javascript-no-react-native",
            "tamanho-do-aplicativo-no-react-native",
            "vazamento-de-memoria-no-react-native",
            "rede-menos-pedidos-e-menos-dados-no-react-native",
            "bateria-e-aquecimento-no-react-native",
          ],
        },
        {
          title: "Manter rápido",
          topics: [
            "orcamento-de-performance-no-celular-no-react-native",
            "testes-de-regressao-de-performance-no-react-native",
            "performance-nos-aparelhos-dos-usuarios-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Segurança e acessibilidade",
      sections: [
        {
          title: "Proteger",
          topics: [
            "login-com-oauth-e-pkce-no-react-native",
            "guardar-e-renovar-tokens-no-react-native",
            "chaves-que-nao-podem-ir-no-aplicativo-no-react-native",
            "certificate-pinning-no-react-native",
            "protecao-contra-captura-de-tela-no-react-native",
            "integridade-do-aparelho-e-do-aplicativo-no-react-native",
            "dependencias-seguras-no-react-native",
            "privacidade-e-lgpd-no-aplicativo-no-react-native",
          ],
        },
        {
          title: "Incluir",
          topics: [
            "acessibilidade-no-react-native",
            "tamanho-de-fonte-e-contraste-no-react-native",
            "traducao-e-formatos-regionais-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Testes",
      sections: [
        {
          title: "Do pequeno ao completo",
          topics: [
            "o-que-testar-em-um-aplicativo-no-react-native",
            "testes-do-dominio-sem-celular-no-react-native",
            "jest-e-react-native-testing-library",
            "testes-de-ponta-a-ponta-com-maestro-no-react-native",
            "simular-rede-e-modulos-nativos-no-react-native",
            "testes-visuais-no-react-native",
            "detox-no-react-native",
            "testes-em-varios-aparelhos-no-react-native",
          ],
        },
      ],
    },
    {
      title: "Publicação",
      sections: [
        {
          title: "Preparar",
          topics: [
            "icone-splash-e-identidade-no-react-native",
            "ambientes-desenvolvimento-homologacao-e-producao-no-react-native",
            "versoes-e-numeros-de-build-no-react-native",
            "assinatura-do-aplicativo-no-react-native",
            "builds-com-eas-build",
          ],
        },
        {
          title: "Chegar às lojas",
          topics: [
            "teste-interno-e-testflight-no-react-native",
            "google-play-e-app-store-no-react-native",
            "liberacao-gradual-e-volta-atras-no-react-native",
            "ci-cd-para-react-native",
          ],
        },
        {
          title: "Depois de publicar",
          topics: [
            "atualizacoes-pelo-ar-com-eas-update",
            "relatorio-de-falhas-em-producao-no-react-native",
            "monitorar-depois-de-publicar-no-react-native",
            "atualizar-a-versao-do-react-native",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-react-native",
            "cheat-sheet-do-expo-e-da-eas",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "feirinha-sem-internet-com-react-native",
            "feirinha-sem-internet-com-react-native-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "feirinha-sem-internet-com-react-native-dominio",
            "feirinha-sem-internet-com-react-native-fila",
            "feirinha-sem-internet-com-react-native-conflitos",
            "feirinha-sem-internet-com-react-native-lista",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "feirinha-sem-internet-com-react-native-desempenho",
            "feirinha-sem-internet-com-react-native-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  kotlin: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "O básico",
          topics: [
            "o-que-e-o-kotlin",
            "kotlin-e-java",
            "como-o-kotlin-vira-programa-jvm-android-e-nativo",
            "onde-o-kotlin-e-usado",
          ],
        },
        {
          title: "O ambiente",
          topics: [
            "kotlin-playground-e-scripts",
            "instalar-o-kotlin-e-o-intellij-idea",
            "o-primeiro-programa-em-kotlin",
            "gradle-em-poucas-palavras-em-kotlin",
            "convencoes-de-codigo-em-kotlin",
            "ler-as-mensagens-do-compilador-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Fundamentos da linguagem",
      sections: [
        {
          title: "Valores",
          topics: [
            "val-e-var-em-kotlin",
            "inferencia-de-tipos-em-kotlin",
            "tipos-basicos-e-conversoes-em-kotlin",
            "textos-e-modelos-de-string-em-kotlin",
            "arrays-em-kotlin",
            "numeros-grandes-e-dinheiro-em-kotlin",
          ],
        },
        {
          title: "Decidir e repetir",
          topics: [
            "if-e-when-como-expressoes-em-kotlin",
            "repeticoes-e-intervalos-em-kotlin",
            "smart-cast-em-kotlin",
            "condicoes-de-guarda-no-when-em-kotlin",
            "rotulos-break-e-continue-em-kotlin",
          ],
        },
        {
          title: "Funções",
          topics: [
            "funcoes-e-parametros-com-nome-em-kotlin",
            "valores-padrao-e-vararg-em-kotlin",
            "escopo-e-funcoes-locais-em-kotlin",
            "pacotes-imports-e-visibilidade-em-kotlin",
            "funcoes-de-extensao-em-kotlin",
            "funcoes-infix-e-operadores-em-kotlin",
            "recursao-e-tailrec-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Segurança contra null",
      sections: [
        {
          title: "O erro de um bilhão de dólares",
          topics: [
            "tipos-que-aceitam-null-em-kotlin",
            "chamada-segura-e-operador-elvis-em-kotlin",
            "o-operador-de-exclamacao-dupla-em-kotlin",
            "let-run-with-apply-e-also-em-kotlin",
            "lateinit-e-lazy-em-kotlin",
            "require-check-e-error-em-kotlin",
            "tipos-que-vem-do-java-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Classes e objetos",
      sections: [
        {
          title: "Criar tipos",
          topics: [
            "classes-e-construtores-em-kotlin",
            "blocos-init-e-ordem-de-inicializacao-em-kotlin",
            "propriedades-get-e-set-em-kotlin",
            "data-class-em-kotlin",
            "igualdade-hashcode-e-copia-em-kotlin",
            "desestruturacao-em-kotlin",
            "enum-class-em-kotlin",
            "sealed-class-e-sealed-interface-em-kotlin",
            "object-e-companion-object-em-kotlin",
            "value-class-em-kotlin",
            "classes-aninhadas-e-internas-em-kotlin",
            "typealias-em-kotlin",
          ],
        },
        {
          title: "Reaproveitar",
          topics: [
            "heranca-e-interfaces-em-kotlin",
            "classes-abstratas-em-kotlin",
            "composicao-no-lugar-de-heranca-em-kotlin",
            "delegacao-com-by-em-kotlin",
            "generics-in-e-out-em-kotlin",
            "propriedades-delegadas-em-kotlin",
            "anotacoes-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Coleções e lambdas",
      sections: [
        {
          title: "Coleções",
          topics: [
            "list-set-e-map-em-kotlin",
            "colecoes-mutaveis-e-somente-leitura-em-kotlin",
            "arraydeque-filas-e-pilhas-em-kotlin",
            "colecoes-persistentes-em-kotlin",
          ],
        },
        {
          title: "Transformar",
          topics: [
            "lambdas-e-funcoes-de-ordem-superior-em-kotlin",
            "map-filter-e-fold-em-kotlin",
            "agrupar-ordenar-e-juntar-em-kotlin",
            "referencias-de-funcao-em-kotlin",
            "sequences-em-kotlin",
            "inline-e-reified-em-kotlin",
            "lambdas-com-receptor-em-kotlin",
            "criar-uma-dsl-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Erros e recursos",
      sections: [
        {
          title: "Quando algo falha",
          topics: [
            "excecoes-em-kotlin",
            "excecoes-proprias-em-kotlin",
            "runcatching-e-result-em-kotlin",
            "use-e-o-fechamento-de-recursos-em-kotlin",
            "erros-com-sealed-class-em-kotlin",
            "validacao-de-dados-em-kotlin",
            "registro-de-logs-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Coroutines",
      sections: [
        {
          title: "O básico",
          topics: [
            "o-que-sao-coroutines-em-kotlin",
            "coroutine-ou-thread-em-kotlin",
            "funcoes-suspend-em-kotlin",
            "coroutinescope-e-contexto-em-kotlin",
            "launch-async-e-await-em-kotlin",
            "dispatchers-em-kotlin",
            "runblocking-e-quando-usar-em-kotlin",
          ],
        },
        {
          title: "Com segurança",
          topics: [
            "concorrencia-estruturada-em-kotlin",
            "cancelamento-e-tempo-limite-em-kotlin",
            "erros-em-coroutines-em-kotlin",
            "channels-em-kotlin",
            "supervisorscope-em-kotlin",
            "mutex-e-estado-compartilhado-em-kotlin",
            "limitar-trabalhos-simultaneos-em-kotlin",
            "select-em-kotlin",
          ],
        },
        {
          title: "Fluxos",
          topics: [
            "flow-em-kotlin",
            "operadores-de-flow-em-kotlin",
            "flow-frio-e-quente-em-kotlin",
            "stateflow-e-sharedflow-em-kotlin",
            "contrapressao-buffer-e-conflate-em-kotlin",
            "callbackflow-em-kotlin",
            "combine-zip-e-flatmaplatest-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Android: a base",
      sections: [
        {
          title: "O aplicativo",
          topics: [
            "android-studio-e-o-primeiro-aplicativo",
            "versoes-do-android-e-do-sdk",
            "estrutura-do-projeto-android",
            "logcat-e-depuracao-em-kotlin",
            "activity-e-ciclo-de-vida-em-kotlin",
            "manifesto-e-permissoes-em-kotlin",
            "recursos-telas-e-idiomas-em-kotlin",
            "intents-em-kotlin",
            "mudanca-de-configuracao-e-morte-do-processo-em-kotlin",
            "gradle-no-android-e-catalogo-de-versoes",
            "fragments-e-telas-em-xml-em-kotlin",
            "viewbinding-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Jetpack Compose",
      sections: [
        {
          title: "Montar a tela",
          topics: [
            "funcoes-composable-em-kotlin",
            "previews-em-kotlin",
            "textos-imagens-e-botoes-em-kotlin",
            "column-row-e-box-em-kotlin",
            "modifier-em-kotlin",
            "material-3-em-kotlin",
            "lazycolumn-e-lazyrow-em-kotlin",
            "scaffold-barras-e-menus-em-kotlin",
            "campos-de-texto-e-formularios-em-kotlin",
            "temas-cores-e-tipografia-em-kotlin",
            "layout-proprio-em-kotlin",
          ],
        },
        {
          title: "Estado",
          topics: [
            "remember-e-mutablestateof-em-kotlin",
            "remembersaveable-em-kotlin",
            "elevacao-de-estado-em-kotlin",
            "recomposicao-em-kotlin",
            "efeitos-colaterais-no-compose",
            "tipos-estaveis-em-kotlin",
            "compositionlocal-em-kotlin",
            "derivedstateof-e-snapshotflow-em-kotlin",
          ],
        },
        {
          title: "Movimento e navegação",
          topics: [
            "navegacao-no-compose",
            "navegacao-com-tipos-em-kotlin",
            "animacoes-no-compose",
            "telas-grandes-e-dobraveis-em-kotlin",
            "gestos-no-compose",
            "desenho-com-canvas-em-kotlin",
            "compose-e-telas-antigas-juntos",
            "glance-e-widgets-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Arquitetura limpa no Android",
      sections: [
        {
          title: "As ideias",
          topics: [
            "por-que-separar-em-camadas-em-kotlin",
            "a-regra-da-dependencia-em-kotlin",
            "entidades-e-casos-de-uso-em-kotlin",
            "solid-em-kotlin",
          ],
        },
        {
          title: "Organizar",
          topics: [
            "camadas-de-dados-dominio-e-tela-em-kotlin",
            "viewmodel-em-kotlin",
            "mvvm-e-fluxo-de-dados-em-um-sentido-em-kotlin",
            "estado-e-eventos-da-tela-em-kotlin",
            "mvi-em-kotlin",
            "injecao-de-dependencia-com-hilt",
            "koin-em-kotlin",
            "repositorios-e-fontes-de-dados-em-kotlin",
            "mapear-dados-entre-camadas-em-kotlin",
            "erros-de-ponta-a-ponta-em-kotlin",
          ],
        },
        {
          title: "Projetos grandes",
          topics: [
            "projeto-em-varios-modulos-em-kotlin",
            "modulos-por-funcionalidade-em-kotlin",
            "convention-plugins-do-gradle-em-kotlin",
            "regras-de-arquitetura-testadas-em-kotlin",
            "feature-flags-em-kotlin",
            "migrar-um-projeto-antigo-aos-poucos-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Dados no Android",
      sections: [
        {
          title: "Rede",
          topics: [
            "retrofit-e-okhttp-em-kotlin",
            "ktor-client",
            "kotlinx-serialization-em-kotlin",
            "interceptadores-e-autenticacao-em-kotlin",
            "novas-tentativas-e-tempo-limite-em-kotlin",
            "cache-http-em-kotlin",
            "websocket-no-android",
            "graphql-com-apollo-kotlin",
            "imagens-com-coil-em-kotlin",
          ],
        },
        {
          title: "No aparelho",
          topics: [
            "room",
            "relacoes-e-consultas-no-room",
            "migracoes-do-room",
            "datastore-em-kotlin",
            "paging-em-kotlin",
            "aplicativo-offline-primeiro-em-kotlin",
            "workmanager-em-kotlin",
            "arquivos-e-armazenamento-compartilhado-em-kotlin",
            "sincronizacao-e-conflitos-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Recursos do Android",
      sections: [
        {
          title: "O aparelho",
          topics: [
            "camera-com-camerax-em-kotlin",
            "localizacao-e-mapas-em-kotlin",
            "notificacoes-em-kotlin",
            "notificacoes-push-com-firebase-em-kotlin",
            "servicos-em-primeiro-plano-em-kotlin",
            "biometria-e-credential-manager-em-kotlin",
            "alarmes-e-tarefas-exatas-em-kotlin",
            "audio-e-video-com-media3-em-kotlin",
            "sensores-em-kotlin",
            "bluetooth-em-kotlin",
            "deep-links-e-app-links-em-kotlin",
            "compartilhar-com-outros-aplicativos-em-kotlin",
            "compras-no-google-play-em-kotlin",
            "wear-os-tv-e-carro-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Kotlin além do Android",
      sections: [
        {
          title: "No servidor",
          topics: [
            "ktor",
            "spring-boot-com-kotlin",
            "banco-de-dados-com-exposed-em-kotlin",
            "kotlin-e-java-no-mesmo-projeto",
          ],
        },
        {
          title: "Em várias plataformas",
          topics: [
            "kotlin-multiplatform",
            "compose-multiplatform",
            "expect-e-actual-em-kotlin",
            "estrutura-de-um-projeto-multiplataforma-em-kotlin",
            "usar-codigo-kotlin-no-iphone",
            "kotlin-native",
            "kotlin-para-a-web",
            "o-que-compartilhar-e-o-que-nao-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Performance",
      sections: [
        {
          title: "Medir",
          topics: [
            "os-16-milissegundos-de-cada-quadro-em-kotlin",
            "medir-em-aparelho-fraco-e-em-modo-release-em-kotlin",
            "android-studio-profiler",
            "macrobenchmark-e-microbenchmark-em-kotlin",
            "perfetto-em-kotlin",
          ],
        },
        {
          title: "Corrigir",
          topics: [
            "recomposicoes-desnecessarias-em-kotlin",
            "tempo-de-abertura-em-kotlin",
            "baseline-profiles-em-kotlin",
            "listas-fluidas-no-compose",
            "imagens-e-memoria-em-kotlin",
            "vazamentos-com-leakcanary-em-kotlin",
            "anr-quando-o-aplicativo-trava-em-kotlin",
            "alocacoes-e-coletor-de-lixo-em-kotlin",
            "coroutines-e-dispatchers-na-medida-em-kotlin",
            "consultas-lentas-no-room",
            "rede-bateria-e-segundo-plano-em-kotlin",
            "r8-e-reducao-do-aplicativo-em-kotlin",
          ],
        },
        {
          title: "Manter rápido",
          topics: [
            "android-vitals",
            "orcamento-de-performance-no-android",
            "tempo-de-build-do-gradle-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Segurança e acessibilidade",
      sections: [
        {
          title: "Proteger",
          topics: [
            "android-keystore",
            "armazenamento-seguro-em-kotlin",
            "https-e-certificate-pinning-em-kotlin",
            "chaves-que-nao-podem-ir-no-aplicativo-em-kotlin",
            "play-integrity-em-kotlin",
            "permissoes-e-privacidade-em-kotlin",
            "componentes-exportados-sem-querer-em-kotlin",
          ],
        },
        {
          title: "Incluir",
          topics: [
            "talkback-e-semantica-no-compose",
            "tamanho-de-fonte-e-contraste-em-kotlin",
            "traducao-e-formatos-regionais-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Testes e publicação",
      sections: [
        {
          title: "Testar",
          topics: [
            "o-que-testar-em-cada-camada-em-kotlin",
            "fakes-ou-mocks-em-kotlin",
            "testes-de-unidade-com-junit-e-mockk-em-kotlin",
            "testes-de-coroutines-e-flow-em-kotlin",
            "testes-de-tela-no-compose",
            "turbine-para-testar-flow-em-kotlin",
            "testes-do-room",
            "testes-com-robolectric-em-kotlin",
            "testes-de-imagem-da-tela-em-kotlin",
            "testes-em-varios-aparelhos-em-kotlin",
          ],
        },
        {
          title: "Publicar",
          topics: [
            "lint-detekt-e-formatacao-em-kotlin",
            "build-types-e-flavors-em-kotlin",
            "assinatura-e-android-app-bundle",
            "google-play-console-em-kotlin",
            "teste-interno-fechado-e-aberto-em-kotlin",
            "liberacao-gradual-e-volta-atras-em-kotlin",
            "ci-cd-para-android",
            "atualizacao-dentro-do-aplicativo-em-kotlin",
            "relatorio-de-falhas-em-producao-em-kotlin",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-kotlin",
            "cheat-sheet-de-jetpack-compose",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "pegadas-com-kotlin",
            "pegadas-com-kotlin-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "pegadas-com-kotlin-regras",
            "pegadas-com-kotlin-diario",
            "pegadas-com-kotlin-sincronizacao",
            "pegadas-com-kotlin-seguranca",
            "pegadas-com-kotlin-tela",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "pegadas-com-kotlin-desempenho-e-entrega",
          ],
        },
      ],
    },
  ],
  swift: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "O básico",
          topics: [
            "o-que-e-o-swift",
            "onde-o-swift-e-usado",
            "swift-e-objective-c",
            "como-o-swift-vira-programa",
          ],
        },
        {
          title: "O ambiente",
          topics: [
            "xcode-e-o-que-e-preciso-ter",
            "swift-playgrounds",
            "o-primeiro-programa-em-swift",
            "estrutura-de-um-projeto-no-xcode",
            "simulador-e-iphone-de-verdade-em-swift",
            "swift-fora-do-mac",
            "ler-as-mensagens-do-compilador-em-swift",
          ],
        },
      ],
    },
    {
      title: "Fundamentos da linguagem",
      sections: [
        {
          title: "Valores",
          topics: [
            "let-e-var-em-swift",
            "inferencia-de-tipos-em-swift",
            "tipos-basicos-e-conversoes-em-swift",
            "strings-e-caracteres-em-swift",
            "tuplas-em-swift",
            "numeros-dinheiro-e-decimal-em-swift",
            "datas-e-fusos-horarios-em-swift",
            "expressoes-regulares-em-swift",
          ],
        },
        {
          title: "Decidir e repetir",
          topics: [
            "if-guard-e-switch-em-swift",
            "repeticoes-e-intervalos-em-swift",
            "casamento-de-padroes-em-swift",
            "rotulos-break-e-continue-em-swift",
            "if-e-switch-como-expressoes-em-swift",
          ],
        },
        {
          title: "Funções",
          topics: [
            "funcoes-e-rotulos-de-argumento-em-swift",
            "valores-padrao-e-parametros-variaveis-em-swift",
            "parametros-inout-em-swift",
            "closures-em-swift",
            "closures-que-escapam-em-swift",
            "modulos-e-controle-de-acesso-em-swift",
            "defer-em-swift",
          ],
        },
      ],
    },
    {
      title: "Optionals",
      sections: [
        {
          title: "Quando pode não haver valor",
          topics: [
            "o-que-e-um-optional-em-swift",
            "if-let-e-guard-let-em-swift",
            "encadeamento-opcional-e-valor-padrao-em-swift",
            "o-perigo-da-exclamacao-em-swift",
            "map-e-flatmap-em-optionals-em-swift",
            "optionals-em-propriedades-em-swift",
            "conversoes-que-podem-falhar-em-swift",
          ],
        },
      ],
    },
    {
      title: "Coleções",
      sections: [
        {
          title: "Guardar e transformar",
          topics: [
            "array-set-e-dictionary-em-swift",
            "map-filter-e-reduce-em-swift",
            "ordenar-agrupar-e-juntar-em-swift",
            "hashable-equatable-e-comparable-em-swift",
            "colecoes-preguicosas-em-swift",
            "fatias-de-colecoes-em-swift",
            "filas-e-pilhas-em-swift",
            "criar-a-sua-propria-sequencia-em-swift",
          ],
        },
      ],
    },
    {
      title: "Tipos próprios",
      sections: [
        {
          title: "Modelar",
          topics: [
            "structs-em-swift",
            "construtores-e-inicializacao-em-swift",
            "metodos-que-modificam-em-swift",
            "classes-em-swift",
            "struct-ou-classe-em-swift",
            "enums-com-valores-associados-em-swift",
            "propriedades-e-observadores-em-swift",
            "extensions-em-swift",
            "propriedades-estaticas-em-swift",
            "subscripts-em-swift",
            "tipos-aninhados-em-swift",
            "key-paths-em-swift",
          ],
        },
        {
          title: "Combinar",
          topics: [
            "heranca-e-final-em-swift",
            "composicao-no-lugar-de-heranca-em-swift",
            "protocolos-em-swift",
            "programacao-orientada-a-protocolos-em-swift",
            "generics-em-swift",
            "tipos-associados-em-swift",
            "some-e-any-em-swift",
            "property-wrappers-em-swift",
            "macros-em-swift",
            "extensoes-com-condicoes-em-swift",
            "result-builders-em-swift",
            "operadores-proprios-em-swift",
          ],
        },
      ],
    },
    {
      title: "Erros e memória",
      sections: [
        {
          title: "Falhas",
          topics: [
            "throws-try-e-catch-em-swift",
            "erros-proprios-e-erros-com-tipo-em-swift",
            "result-em-swift",
            "precondition-assert-e-fatalerror-em-swift",
            "registro-de-logs-com-oslog-em-swift",
          ],
        },
        {
          title: "Memória",
          topics: [
            "tipos-de-valor-e-de-referencia-na-memoria-em-swift",
            "contagem-automatica-de-referencias-arc-em-swift",
            "weak-unowned-e-ciclos-de-referencia-em-swift",
            "copia-so-quando-muda-em-swift",
            "closures-que-prendem-objetos-em-swift",
            "tipos-que-nao-podem-ser-copiados-em-swift",
            "inlinearray-e-span-em-swift",
          ],
        },
      ],
    },
    {
      title: "Concorrência",
      sections: [
        {
          title: "async e await",
          topics: [
            "funcoes-assincronas-em-swift",
            "task-thread-e-fila-em-swift",
            "task-e-cancelamento-em-swift",
            "async-let-e-taskgroup-em-swift",
            "asyncsequence-em-swift",
            "continuations-em-swift",
            "asyncstream-em-swift",
            "prioridades-em-swift",
            "grand-central-dispatch-em-swift",
          ],
        },
        {
          title: "Dados sem corrida",
          topics: [
            "actors-em-swift",
            "reentrancia-em-actors-em-swift",
            "mainactor-em-swift",
            "sendable-e-a-verificacao-do-swift-6",
            "atores-globais-proprios-em-swift",
            "mutex-e-atomics-em-swift",
            "migrar-para-o-modo-swift-6",
            "combine-em-swift",
          ],
        },
      ],
    },
    {
      title: "SwiftUI: a tela",
      sections: [
        {
          title: "Montar",
          topics: [
            "o-que-e-o-swiftui",
            "text-image-e-button-em-swift",
            "previews-em-swift",
            "vstack-hstack-e-zstack-em-swift",
            "modificadores-em-swift",
            "list-e-form-em-swift",
            "grades-e-scrollview-em-swift",
            "campos-de-texto-e-teclado-em-swift",
            "escolhas-datas-e-botoes-de-ligar-em-swift",
            "barras-de-ferramentas-e-menus-em-swift",
            "imagens-remotas-em-swift",
            "sf-symbols-em-swift",
            "modificadores-proprios-em-swift",
            "layout-proprio-em-swift",
            "liquid-glass-e-o-visual-do-sistema-em-swift",
          ],
        },
        {
          title: "Estado",
          topics: [
            "state-e-binding-em-swift",
            "observable-e-environment-em-swift",
            "ciclo-de-vida-de-uma-view-em-swift",
            "bindable-e-formularios-em-swift",
            "preferencias-que-sobem-na-arvore-em-swift",
            "identidade-das-views-em-swift",
            "task-onappear-e-onchange-em-swift",
          ],
        },
      ],
    },
    {
      title: "SwiftUI: navegação e movimento",
      sections: [
        {
          title: "Entre telas",
          topics: [
            "navigationstack-em-swift",
            "navegacao-com-tipos-em-swift",
            "sheets-e-alertas-em-swift",
            "tabview-em-swift",
            "links-universais-em-swift",
            "navigationsplitview-no-ipad-em-swift",
            "busca-na-lista-em-swift",
            "guardar-e-restaurar-a-navegacao-em-swift",
            "varias-janelas-em-swift",
          ],
        },
        {
          title: "Movimento",
          topics: [
            "animacoes-e-transicoes-em-swift",
            "gestos-em-swift",
            "canvas-e-desenhos-proprios-em-swift",
            "animacoes-em-fases-e-por-quadros-chave-em-swift",
            "matchedgeometryeffect-em-swift",
            "efeitos-de-rolagem-em-swift",
            "shaders-com-metal-em-swift",
            "resposta-tatil-em-swift",
            "graficos-com-swift-charts",
          ],
        },
      ],
    },
    {
      title: "UIKit",
      sections: [
        {
          title: "O que ainda aparece",
          topics: [
            "uiview-e-o-ciclo-de-desenho-em-swift",
            "uiviewcontroller-e-ciclo-de-vida-em-swift",
            "auto-layout-em-swift",
            "uinavigationcontroller-em-swift",
            "delegates-e-data-sources-em-swift",
            "uicollectionview-em-swift",
            "uikit-e-swiftui-juntos",
            "fontes-de-dados-com-snapshot-em-swift",
            "gestos-no-uikit",
            "migrar-do-uikit-para-o-swiftui",
          ],
        },
      ],
    },
    {
      title: "Dados e rede",
      sections: [
        {
          title: "Rede",
          topics: [
            "urlsession-em-swift",
            "codable-em-swift",
            "cliente-de-api-com-tipos-em-swift",
            "erros-novas-tentativas-e-tempo-limite-em-swift",
            "login-e-renovacao-de-token-em-swift",
            "envio-e-download-em-segundo-plano-em-swift",
            "websocket-no-swift",
            "cache-http-e-de-imagens-em-swift",
          ],
        },
        {
          title: "No aparelho",
          topics: [
            "userdefaults-em-swift",
            "arquivos-e-filemanager-em-swift",
            "keychain-em-swift",
            "swiftdata",
            "relacoes-e-consultas-no-swiftdata",
            "migracoes-do-swiftdata",
            "core-data-em-swift",
            "aplicativo-offline-primeiro-em-swift",
            "cloudkit-e-sincronizacao-em-swift",
            "sqlite-com-grdb-em-swift",
            "sincronizacao-e-conflitos-em-swift",
          ],
        },
      ],
    },
    {
      title: "Recursos da Apple",
      sections: [
        {
          title: "O aparelho",
          topics: [
            "permissoes-e-privacidade-em-swift",
            "camera-e-fotos-em-swift",
            "localizacao-e-mapkit-em-swift",
            "notificacoes-em-swift",
            "notificacoes-push-em-swift",
            "tarefas-em-segundo-plano-em-swift",
            "face-id-e-touch-id-em-swift",
            "entrar-com-a-apple-em-swift",
            "sensores-com-core-motion-em-swift",
            "audio-e-video-com-avfoundation-em-swift",
            "bluetooth-em-swift",
            "saude-com-healthkit-em-swift",
            "nfc-e-qr-code-em-swift",
          ],
        },
        {
          title: "Além do aplicativo",
          topics: [
            "widgets-e-live-activities-em-swift",
            "app-intents-e-siri-em-swift",
            "compras-no-aplicativo-com-storekit-em-swift",
            "apple-watch-em-swift",
            "extensoes-do-aplicativo-em-swift",
            "core-ml-e-vision-em-swift",
            "modelos-da-apple-no-aparelho-em-swift",
            "apple-pay-em-swift",
            "ipad-mac-e-visionos-em-swift",
            "app-clips-em-swift",
          ],
        },
      ],
    },
    {
      title: "Arquitetura limpa",
      sections: [
        {
          title: "As ideias",
          topics: [
            "por-que-separar-em-camadas-em-swift",
            "dominio-aplicacao-dados-e-tela-em-swift",
            "a-regra-da-dependencia-em-swift",
            "entidades-e-casos-de-uso-em-swift",
            "solid-em-swift",
          ],
        },
        {
          title: "Organizar",
          topics: [
            "mvvm-com-swiftui",
            "estado-e-eventos-da-tela-em-swift",
            "injecao-de-dependencia-em-swift",
            "protocolos-como-portas-em-swift",
            "repositorios-rede-banco-e-cache-em-swift",
            "mapear-dados-entre-camadas-em-swift",
            "navegacao-fora-das-views-em-swift",
            "erros-de-ponta-a-ponta-em-swift",
            "the-composable-architecture-em-swift",
          ],
        },
        {
          title: "Projetos grandes",
          topics: [
            "swift-package-manager",
            "pacotes-por-funcionalidade-em-swift",
            "regras-de-dependencia-entre-pacotes-em-swift",
            "feature-flags-em-swift",
            "targets-schemes-e-configuracoes-em-swift",
            "migrar-um-projeto-antigo-aos-poucos-em-swift",
          ],
        },
      ],
    },
    {
      title: "Performance",
      sections: [
        {
          title: "Medir",
          topics: [
            "os-8-milissegundos-de-cada-quadro-em-swift",
            "medir-em-aparelho-antigo-e-em-modo-release-em-swift",
            "instruments-em-swift",
            "time-profiler-e-allocations-em-swift",
            "instrumento-do-swiftui",
            "os-signpost-e-trechos-proprios-em-swift",
          ],
        },
        {
          title: "Corrigir",
          topics: [
            "views-redesenhadas-a-toa-em-swift",
            "listas-longas-e-lazyvstack-em-swift",
            "imagens-no-tamanho-certo-em-swift",
            "trabalho-pesado-fora-da-thread-principal-em-swift",
            "tempo-de-abertura-em-swift",
            "vazamentos-de-memoria-em-swift",
            "struct-classe-e-custo-de-copia-em-swift",
            "despacho-estatico-e-dinamico-em-swift",
            "consultas-lentas-no-swiftdata",
            "bateria-e-rede-em-swift",
            "tamanho-do-aplicativo-em-swift",
          ],
        },
        {
          title: "Manter rápido",
          topics: [
            "testes-de-performance-com-xctest-em-swift",
            "metrickit-e-xcode-organizer",
            "orcamento-de-performance-no-iphone-em-swift",
            "tempo-de-compilacao-em-swift",
          ],
        },
      ],
    },
    {
      title: "Segurança e acessibilidade",
      sections: [
        {
          title: "Proteger",
          topics: [
            "app-transport-security-em-swift",
            "dados-sensiveis-no-aparelho-em-swift",
            "cryptokit-em-swift",
            "certificate-pinning-em-swift",
            "chaves-que-nao-podem-ir-no-aplicativo-em-swift",
            "app-attest-em-swift",
            "manifesto-de-privacidade-em-swift",
            "autorizacao-de-rastreamento-em-swift",
          ],
        },
        {
          title: "Incluir",
          topics: [
            "acessibilidade-e-voiceover-em-swift",
            "dynamic-type-e-contraste-em-swift",
            "reduzir-movimento-em-swift",
            "traducao-com-string-catalogs-em-swift",
            "auditoria-de-acessibilidade-em-swift",
          ],
        },
      ],
    },
    {
      title: "Testes e publicação",
      sections: [
        {
          title: "Testar",
          topics: [
            "o-que-testar-em-cada-camada-em-swift",
            "swift-testing",
            "testes-de-tela-com-xctest-em-swift",
            "testes-parametrizados-em-swift",
            "dubles-com-protocolos-em-swift",
            "testar-codigo-assincrono-em-swift",
            "testes-de-imagem-da-tela-em-swift",
            "planos-de-teste-e-cobertura-em-swift",
          ],
        },
        {
          title: "Publicar",
          topics: [
            "swiftlint-e-formatacao-em-swift",
            "icone-tela-de-abertura-e-identidade-em-swift",
            "versoes-e-numeros-de-build-em-swift",
            "ambientes-e-arquivos-de-configuracao-em-swift",
            "certificados-e-perfis-em-swift",
            "testflight-em-swift",
            "app-store-connect-e-a-revisao-em-swift",
            "motivos-comuns-de-recusa-em-swift",
            "liberacao-em-fases-em-swift",
            "ci-cd-com-xcode-cloud",
            "relatorio-de-falhas-em-producao-em-swift",
            "fastlane-em-swift",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-swift",
            "cheat-sheet-de-swiftui",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "horta-da-vila-com-swift",
            "horta-da-vila-com-swift-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "horta-da-vila-com-swift-regras",
            "horta-da-vila-com-swift-caderno",
            "horta-da-vila-com-swift-cofre",
            "horta-da-vila-com-swift-correio",
            "horta-da-vila-com-swift-tela",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "horta-da-vila-com-swift-desempenho-e-entrega",
          ],
        },
      ],
    },
  ],
  "flutter-dart": [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "O básico",
          topics: [
            "o-que-sao-o-flutter-e-o-dart",
            "flutter-react-native-ou-nativo",
            "como-o-flutter-desenha-a-tela",
            "quando-nao-usar-flutter",
            "como-o-dart-e-compilado",
          ],
        },
        {
          title: "O ambiente",
          topics: [
            "dartpad-no-flutter",
            "instalar-o-flutter",
            "o-primeiro-aplicativo-no-flutter",
            "emulador-simulador-e-celular-de-verdade-no-flutter",
            "hot-reload-e-hot-restart-no-flutter",
            "estrutura-de-pastas-do-projeto-no-flutter",
            "pubspec-yaml-e-os-pacotes-no-flutter",
            "ler-as-mensagens-de-erro-no-flutter",
            "convencoes-e-analise-de-codigo-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Dart: fundamentos",
      sections: [
        {
          title: "Valores",
          topics: [
            "variaveis-final-e-const-em-dart",
            "tipos-basicos-em-dart",
            "textos-e-interpolacao-em-dart",
            "null-safety-em-dart",
            "late-e-inicializacao-tardia-em-dart",
            "dynamic-object-e-var-em-dart",
            "numeros-dinheiro-e-datas-em-dart",
            "expressoes-regulares-em-dart",
          ],
        },
        {
          title: "Decidir e repetir",
          topics: [
            "condicoes-e-switch-como-expressao-em-dart",
            "repeticoes-em-dart",
            "operadores-que-tratam-null-em-dart",
            "assert-em-dart",
          ],
        },
        {
          title: "Funções",
          topics: [
            "funcoes-e-parametros-nomeados-em-dart",
            "escopo-em-dart",
            "funcoes-anonimas-e-closures-em-dart",
            "funcoes-que-recebem-funcoes-em-dart",
            "typedef-em-dart",
            "bibliotecas-imports-e-visibilidade-em-dart",
            "geradores-com-sync-e-async-em-dart",
          ],
        },
      ],
    },
    {
      title: "Dart: coleções e tipos",
      sections: [
        {
          title: "Coleções",
          topics: [
            "list-set-e-map-em-dart",
            "spread-if-e-for-dentro-de-colecoes-em-dart",
            "iterable-e-transformacoes-em-dart",
            "ordenar-agrupar-e-juntar-em-dart",
            "filas-e-pilhas-em-dart",
            "colecoes-que-nao-mudam-em-dart",
            "operacoes-preguicosas-em-dart",
          ],
        },
        {
          title: "Tipos próprios",
          topics: [
            "classes-e-construtores-em-dart",
            "construtores-nomeados-const-e-factory-em-dart",
            "getters-setters-e-cascata-em-dart",
            "igualdade-e-hashcode-em-dart",
            "heranca-interfaces-e-mixins-em-dart",
            "enums-em-dart",
            "records-em-dart",
            "padroes-e-desestruturacao-em-dart",
            "classes-sealed-em-dart",
            "extensions-e-extension-types-em-dart",
            "generics-em-dart",
            "classes-base-final-e-interface-em-dart",
            "sobrecarga-de-operadores-em-dart",
            "composicao-no-lugar-de-heranca-em-dart",
          ],
        },
      ],
    },
    {
      title: "Dart: tempo e erros",
      sections: [
        {
          title: "Esperar",
          topics: [
            "future-async-e-await-em-dart",
            "o-event-loop-do-dart",
            "varios-futures-ao-mesmo-tempo-em-dart",
            "streams-em-dart",
            "streamcontroller-e-transformacoes-em-dart",
            "async-com-geradores-em-dart",
            "isolates-em-dart",
            "isolate-run-e-trabalho-longo-em-dart",
            "cancelar-e-limitar-o-tempo-em-dart",
            "zones-em-dart",
          ],
        },
        {
          title: "Falhar",
          topics: [
            "excecoes-em-dart",
            "erros-proprios-em-dart",
            "error-e-exception-em-dart",
            "erros-como-valores-em-dart",
            "registro-de-logs-em-dart",
          ],
        },
      ],
    },
    {
      title: "Widgets",
      sections: [
        {
          title: "A ideia central",
          topics: [
            "tudo-e-widget-no-flutter",
            "statelesswidget-e-statefulwidget-no-flutter",
            "composicao-de-widgets-no-flutter",
            "ciclo-de-vida-do-state-no-flutter",
            "buildcontext-no-flutter",
            "keys-no-flutter",
            "as-tres-arvores-do-flutter",
            "const-e-widgets-que-nao-mudam-no-flutter",
            "quando-o-flutter-reconstroi",
            "globalkey-no-flutter",
          ],
        },
        {
          title: "As peças básicas",
          topics: [
            "text-image-e-icon-no-flutter",
            "container-padding-e-sizedbox-no-flutter",
            "botoes-e-toques-no-flutter",
            "scaffold-e-appbar-no-flutter",
            "dialogos-folhas-e-avisos-no-flutter",
            "icones-e-imagens-da-rede-no-flutter",
            "gestos-com-gesturedetector-no-flutter",
            "builder-futurebuilder-e-streambuilder-no-flutter",
          ],
        },
        {
          title: "Criar os seus",
          topics: [
            "widgets-proprios-e-parametros-no-flutter",
            "uma-biblioteca-de-componentes-no-flutter",
            "widget-previewer-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Layout e tema",
      sections: [
        {
          title: "Organizar a tela",
          topics: [
            "row-column-e-expanded-no-flutter",
            "flex-espaco-e-estouro-da-tela-no-flutter",
            "wrap-e-fluxo-no-flutter",
            "stack-e-positioned-no-flutter",
            "como-as-restricoes-funcionam-no-flutter",
            "safearea-e-telas-diferentes-no-flutter",
            "layout-responsivo-e-adaptativo-no-flutter",
            "layoutbuilder-e-mediaquery-no-flutter",
            "layouts-proprios-no-flutter",
            "dobraveis-tablets-e-orientacao-no-flutter",
          ],
        },
        {
          title: "Aparência",
          topics: [
            "material-3-e-themedata-no-flutter",
            "cupertino-no-flutter",
            "fontes-imagens-e-recursos-no-flutter",
            "tema-claro-e-escuro-no-flutter",
            "cores-dinamicas-no-flutter",
            "extensoes-de-tema-e-tokens-de-design-no-flutter",
            "animacoes-de-tema-no-flutter",
            "svg-e-icones-proprios-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Listas e formulários",
      sections: [
        {
          title: "Muitos itens",
          topics: [
            "listview-e-gridview-no-flutter",
            "separadores-secoes-e-cabecalhos-no-flutter",
            "puxar-para-atualizar-no-flutter",
            "slivers-no-flutter",
            "rolagem-infinita-no-flutter",
            "arrastar-reordenar-e-deslizar-itens-no-flutter",
            "manter-a-posicao-da-rolagem-no-flutter",
            "tabelas-e-grades-com-duas-direcoes-no-flutter",
          ],
        },
        {
          title: "Entrada de dados",
          topics: [
            "textfield-e-controladores-no-flutter",
            "formularios-e-validacao-no-flutter",
            "foco-e-teclado-no-flutter",
            "mascaras-e-formatos-no-flutter",
            "escolhas-datas-e-arquivos-no-flutter",
            "validacao-no-servidor-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Navegação",
      sections: [
        {
          title: "Entre telas",
          topics: [
            "navigator-no-flutter",
            "passar-dados-e-receber-de-volta-no-flutter",
            "botao-voltar-e-gesto-de-voltar-no-flutter",
            "go-router-no-flutter",
            "abas-e-rotas-aninhadas-no-flutter",
            "deep-links-no-flutter",
            "rotas-protegidas-por-login-no-flutter",
            "transicoes-proprias-no-flutter",
            "rotas-com-tipos-no-flutter",
            "guardar-e-restaurar-a-navegacao-no-flutter",
            "modais-e-folhas-como-rotas-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Estado",
      sections: [
        {
          title: "Escolher",
          topics: [
            "estado-da-tela-e-estado-do-aplicativo-no-flutter",
            "setstate-e-valuenotifier-no-flutter",
            "changenotifier-e-listenablebuilder-no-flutter",
            "inheritedwidget-no-flutter",
            "imutabilidade-e-copywith-no-flutter",
            "estados-de-espera-erro-e-sucesso-no-flutter",
            "comparar-as-opcoes-no-flutter",
          ],
        },
        {
          title: "Bibliotecas",
          topics: [
            "provider-no-flutter",
            "riverpod",
            "bloc-e-cubit-no-flutter",
            "signals-no-flutter",
            "freezed-no-flutter",
            "hooks-no-flutter",
            "testar-o-estado-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Dados e rede",
      sections: [
        {
          title: "Rede",
          topics: [
            "http-e-dio-no-flutter",
            "json-e-geracao-de-codigo-no-flutter",
            "cliente-de-api-com-tipos-no-flutter",
            "erros-novas-tentativas-e-tempo-limite-no-flutter",
            "interceptadores-no-flutter",
            "login-e-renovacao-de-token-no-flutter",
            "websocket-no-flutter",
            "graphql-no-flutter",
            "grpc-no-flutter",
            "cache-de-rede-e-de-imagens-no-flutter",
            "envio-e-download-de-arquivos-no-flutter",
          ],
        },
        {
          title: "No aparelho",
          topics: [
            "shared-preferences-no-flutter",
            "dados-sensiveis-no-flutter",
            "banco-local-com-drift",
            "relacoes-e-migracoes-no-drift",
            "aplicativo-offline-primeiro-no-flutter",
            "arquivos-e-pastas-no-flutter",
            "fila-de-acoes-pendentes-no-flutter",
            "sincronizacao-e-conflitos-no-flutter",
          ],
        },
        {
          title: "Serviços",
          topics: [
            "firebase-no-flutter",
            "supabase-no-flutter",
            "notificacoes-push-com-firebase-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Animações e desenho",
      sections: [
        {
          title: "Movimento",
          topics: [
            "animacoes-implicitas-no-flutter",
            "curvas-e-tempos-no-flutter",
            "animationcontroller-no-flutter",
            "hero-no-flutter",
            "animatedbuilder-e-tween-no-flutter",
            "animacoes-em-sequencia-no-flutter",
            "animacao-ligada-a-rolagem-no-flutter",
            "fisica-e-molas-no-flutter",
            "lottie-e-rive-no-flutter",
            "resposta-tatil-no-flutter",
          ],
        },
        {
          title: "Desenhar",
          topics: [
            "custompainter-no-flutter",
            "graficos-no-flutter",
            "renderobject-proprio-no-flutter",
            "recortes-filtros-e-desfoque-no-flutter",
            "shaders-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Recursos do aparelho",
      sections: [
        {
          title: "Usar o celular",
          topics: [
            "permissoes-no-flutter",
            "camera-e-galeria-no-flutter",
            "localizacao-e-mapas-no-flutter",
            "notificacoes-no-flutter",
            "tarefas-em-segundo-plano-no-flutter",
            "audio-e-video-no-flutter",
            "sensores-no-flutter",
            "bluetooth-no-flutter",
            "qr-code-e-codigo-de-barras-no-flutter",
            "biometria-no-flutter",
            "compras-no-aplicativo-no-flutter",
            "compartilhar-com-outros-aplicativos-no-flutter",
            "widgets-da-tela-inicial-no-flutter",
          ],
        },
        {
          title: "Código nativo",
          topics: [
            "platform-channels-e-pigeon-no-flutter",
            "ffi-com-dart",
            "criar-um-plugin-no-flutter",
            "telas-nativas-dentro-do-flutter",
            "colocar-flutter-em-um-aplicativo-que-ja-existe",
            "escolher-bons-pacotes-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Arquitetura limpa",
      sections: [
        {
          title: "As ideias",
          topics: [
            "por-que-separar-em-camadas-no-flutter",
            "dominio-aplicacao-dados-e-tela-no-flutter",
            "a-regra-da-dependencia-no-flutter",
            "entidades-e-casos-de-uso-no-flutter",
            "solid-em-dart",
          ],
        },
        {
          title: "Organizar",
          topics: [
            "pastas-por-funcionalidade-no-flutter",
            "arquitetura-em-camadas-no-flutter",
            "injecao-de-dependencia-no-flutter",
            "mvvm-no-flutter",
            "repositorios-rede-banco-e-cache-no-flutter",
            "mapear-dados-entre-camadas-no-flutter",
            "telas-sem-regra-de-negocio-no-flutter",
            "erros-de-ponta-a-ponta-no-flutter",
          ],
        },
        {
          title: "Projetos grandes",
          topics: [
            "projeto-em-varios-pacotes-no-flutter",
            "workspaces-do-dart-e-melos",
            "regras-de-dependencia-entre-pacotes-no-flutter",
            "geracao-de-codigo-com-build-runner-no-flutter",
            "feature-flags-no-flutter",
            "migrar-um-projeto-baguncado-aos-poucos-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Performance",
      sections: [
        {
          title: "Medir",
          topics: [
            "os-16-milissegundos-de-cada-quadro-no-flutter",
            "modo-profile-e-aparelho-fraco-no-flutter",
            "o-impeller-motor-de-desenho-no-flutter",
            "flutter-devtools",
            "linha-do-tempo-e-quadros-perdidos-no-flutter",
            "memoria-e-vazamentos-no-flutter",
          ],
        },
        {
          title: "Corrigir",
          topics: [
            "reconstrucoes-desnecessarias-no-flutter",
            "const-divisao-de-widgets-e-repaintboundary-no-flutter",
            "listas-longas-sem-travar-no-flutter",
            "imagens-no-tamanho-certo-no-flutter",
            "trabalho-pesado-em-isolates-no-flutter",
            "opacidade-recortes-e-camadas-caras-no-flutter",
            "tempo-de-abertura-no-flutter",
            "codigo-carregado-depois-no-flutter",
            "tamanho-do-aplicativo-no-flutter",
            "rede-bateria-e-segundo-plano-no-flutter",
          ],
        },
        {
          title: "Manter rápido",
          topics: [
            "testes-de-performance-no-flutter",
            "orcamento-de-performance-no-flutter",
            "performance-nos-aparelhos-dos-usuarios-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Segurança e acessibilidade",
      sections: [
        {
          title: "Proteger",
          topics: [
            "chaves-que-nao-podem-ir-no-aplicativo-no-flutter",
            "https-e-certificate-pinning-no-flutter",
            "ofuscacao-do-codigo-no-flutter",
            "integridade-do-aparelho-e-do-aplicativo-no-flutter",
            "privacidade-e-lgpd-no-aplicativo-no-flutter",
            "dependencias-seguras-no-flutter",
          ],
        },
        {
          title: "Incluir",
          topics: [
            "semantics-e-leitores-de-tela-no-flutter",
            "tamanho-de-fonte-e-contraste-no-flutter",
            "traducao-com-arquivos-arb-no-flutter",
            "datas-moedas-e-direcao-do-texto-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Outras plataformas",
      sections: [
        {
          title: "Além do celular",
          topics: [
            "flutter-na-web",
            "flutter-no-computador",
            "dart-no-servidor",
            "webassembly-e-o-flutter-na-web",
            "enderecos-e-seo-na-web-no-flutter",
            "janelas-menus-e-atalhos-no-computador-no-flutter",
            "teclado-mouse-e-telas-grandes-no-flutter",
            "codigo-por-plataforma-no-flutter",
            "ferramentas-de-terminal-com-dart",
            "jogos-com-flame-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Testes e publicação",
      sections: [
        {
          title: "Testar",
          topics: [
            "o-que-testar-em-cada-camada-no-flutter",
            "testes-de-unidade-e-de-widget-no-flutter",
            "testes-de-integracao-no-flutter",
            "golden-tests-no-flutter",
            "fakes-ou-mocks-no-flutter",
            "testar-navegacao-e-tempo-no-flutter",
            "testes-em-varios-aparelhos-no-flutter",
            "cobertura-e-testes-no-ci-no-flutter",
          ],
        },
        {
          title: "Publicar",
          topics: [
            "icone-splash-e-identidade-no-flutter",
            "versoes-e-numeros-de-build-no-flutter",
            "flavors-e-ambientes-no-flutter",
            "assinatura-para-android-e-ios-no-flutter",
            "google-play-e-app-store-no-flutter",
            "teste-interno-e-testflight-no-flutter",
            "liberacao-gradual-e-volta-atras-no-flutter",
            "ci-cd-para-flutter",
            "atualizar-a-versao-do-flutter",
            "relatorio-de-falhas-em-producao-no-flutter",
            "publicar-na-web-e-no-computador-no-flutter",
          ],
        },
      ],
    },
    {
      title: "Cheat sheet",
      sections: [
        {
          topics: [
            "cheat-sheet-de-dart",
            "cheat-sheet-de-flutter",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "garimpo-com-flutter",
            "garimpo-com-flutter-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "garimpo-com-flutter-regras",
            "garimpo-com-flutter-busca",
            "garimpo-com-flutter-disputa",
            "garimpo-com-flutter-seguranca",
            "garimpo-com-flutter-tela",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "garimpo-com-flutter-web",
            "garimpo-com-flutter-desempenho-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "Do sensor à gaveta",
          topics: [
            "api-do-tempo",
            "api-do-tempo-estacoes",
            "api-do-tempo-frescor",
          ],
        },
        {
          title: "A conversa em HTTP",
          topics: [
            "api-do-tempo-formatos",
            "api-do-tempo-selos-e-compressao",
            "api-do-tempo-servidor",
          ],
        },
        {
          title: "A prova",
          topics: [
            "api-do-tempo-falhas-e-testes",
            "api-do-tempo-desempenho-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "bilheteria-em-nodejs",
            "bilheteria-em-nodejs-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "bilheteria-em-nodejs-gravacao",
            "bilheteria-em-nodejs-pagamento",
            "bilheteria-em-nodejs-mapa-ao-vivo",
            "bilheteria-em-nodejs-ingressos",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "bilheteria-em-nodejs-desempenho",
            "bilheteria-em-nodejs-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "cobrancas-com-express",
            "cobrancas-com-express-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "cobrancas-com-express-idempotencia",
            "cobrancas-com-express-caixa-de-saida",
            "cobrancas-com-express-webhooks",
            "cobrancas-com-express-livro-razao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "cobrancas-com-express-desempenho",
            "cobrancas-com-express-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "onibus-com-fastify",
            "onibus-com-fastify-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "onibus-com-fastify-porta-de-entrada",
            "onibus-com-fastify-contrapressao",
            "onibus-com-fastify-gravacao",
            "onibus-com-fastify-ao-vivo",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "onibus-com-fastify-desempenho",
            "onibus-com-fastify-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "entregas-com-nestjs",
            "entregas-com-nestjs-fronteiras",
          ],
        },
        {
          title: "A construção",
          topics: [
            "entregas-com-nestjs-saga",
            "entregas-com-nestjs-correio",
            "entregas-com-nestjs-cqrs",
            "entregas-com-nestjs-modulos",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "entregas-com-nestjs-desempenho",
            "entregas-com-nestjs-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "clinicas-com-adonis",
            "clinicas-com-adonis-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "clinicas-com-adonis-isolamento",
            "clinicas-com-adonis-agenda",
            "clinicas-com-adonis-lembretes",
            "clinicas-com-adonis-relatorio",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "clinicas-com-adonis-desempenho",
            "clinicas-com-adonis-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  java: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "Conhecer o Java",
          topics: [
            "o-que-e-o-java",
            "como-o-java-funciona",
            "jdk-jre-e-jvm",
            "versoes-e-lts-do-java",
            "distribuicoes-do-jdk",
          ],
        },
        {
          title: "Preparar o computador",
          topics: [
            "instalar-o-jdk",
            "varias-versoes-do-java-com-sdkman",
            "escolher-o-editor-para-java",
          ],
        },
        {
          title: "O primeiro programa",
          topics: [
            "ola-mundo-em-java",
            "compilar-e-executar-java-pelo-terminal",
            "jshell",
            "comentarios-e-javadoc",
            "ler-uma-mensagem-de-erro-em-java",
          ],
        },
      ],
    },
    {
      title: "A base da linguagem",
      sections: [
        {
          title: "Guardar valores",
          topics: [
            "variaveis-e-constantes-em-java",
            "tipos-primitivos-em-java",
            "var-em-java",
            "tipos-por-valor-e-por-referencia-em-java",
            "null-em-java",
          ],
        },
        {
          title: "Contas e comparações",
          topics: [
            "operadores-aritmeticos-em-java",
            "comparacao-e-logica-em-java",
            "incremento-atribuicao-e-precedencia-em-java",
            "conversao-entre-tipos-em-java",
            "estouro-de-inteiros-em-java",
            "bigdecimal-em-java",
          ],
        },
        {
          title: "Texto",
          topics: [
            "string-em-java",
            "string-nao-muda-em-java",
            "comparar-textos-em-java",
            "stringbuilder-em-java",
            "blocos-de-texto-em-java",
            "formatar-valores-em-java",
          ],
        },
        {
          title: "Conversar com a pessoa",
          topics: [
            "ler-dados-do-teclado-em-java",
            "argumentos-do-programa-em-java",
            "pratica-conta-do-restaurante-em-java",
          ],
        },
      ],
    },
    {
      title: "Decidir e repetir",
      sections: [
        {
          title: "Decisões",
          topics: [
            "if-else-em-java",
            "operador-ternario-em-java",
            "switch-classico-em-java",
            "switch-como-expressao-em-java",
          ],
        },
        {
          title: "Repetições",
          topics: [
            "while-e-do-while-em-java",
            "for-em-java",
            "for-each-em-java",
            "break-continue-e-rotulos-em-java",
          ],
        },
        {
          title: "Arrays",
          topics: [
            "arrays-em-java",
            "arrays-de-varias-dimensoes-em-java",
            "a-classe-arrays-em-java",
            "pratica-jogo-da-velha-em-java",
          ],
        },
      ],
    },
    {
      title: "Métodos",
      sections: [
        {
          title: "Escrever métodos",
          topics: [
            "declarar-e-chamar-metodos-em-java",
            "parametros-e-retorno-em-java",
            "sobrecarga-em-java",
            "varargs-em-java",
            "escopo-das-variaveis-em-java",
          ],
        },
        {
          title: "Pensar com métodos",
          topics: [
            "java-sempre-passa-por-valor",
            "recursao-em-java",
            "dividir-um-problema-em-metodos-em-java",
            "pratica-validar-cpf-em-java",
          ],
        },
      ],
    },
    {
      title: "Orientação a objetos",
      sections: [
        {
          title: "Classes e objetos",
          topics: [
            "classes-e-objetos-em-java",
            "atributos-e-metodos-em-java",
            "construtores-em-java",
            "this-em-java",
            "static-em-java",
            "pacotes-e-importacoes-em-java",
          ],
        },
        {
          title: "Os pilares",
          topics: [
            "encapsulamento-em-java",
            "heranca-em-java",
            "polimorfismo-em-java",
            "abstracao-em-java",
          ],
        },
        {
          title: "Contratos",
          topics: [
            "classes-abstratas-em-java",
            "interfaces-em-java",
            "metodos-default-em-interfaces-java",
            "interface-ou-classe-abstrata-em-java",
          ],
        },
        {
          title: "Fazer bem feito",
          topics: [
            "composicao-em-vez-de-heranca-em-java",
            "equals-e-hashcode-em-java",
            "tostring-em-java",
            "classes-imutaveis-em-java",
            "classes-internas-em-java",
            "final-em-java",
            "pratica-caixa-da-lanchonete-em-java",
          ],
        },
      ],
    },
    {
      title: "Tipos modernos",
      sections: [
        {
          title: "Modelar com precisão",
          topics: [
            "enums-em-java",
            "enums-com-comportamento-em-java",
            "records-em-java",
            "validar-dados-dentro-do-record",
            "classes-seladas-em-java",
          ],
        },
        {
          title: "Pattern matching",
          topics: [
            "instanceof-com-variavel-em-java",
            "switch-com-padroes-em-java",
            "desmontar-records-em-java",
            "padroes-sem-nome-em-java",
            "modelar-resultados-em-java",
            "pratica-formas-de-pagamento-em-java",
          ],
        },
        {
          title: "Metadados",
          topics: [
            "anotacoes-em-java",
            "criar-uma-anotacao-em-java",
            "reflexao-em-java",
          ],
        },
      ],
    },
    {
      title: "Genéricos e coleções",
      sections: [
        {
          title: "Genéricos",
          topics: [
            "por-que-existem-os-genericos-em-java",
            "classes-e-metodos-genericos-em-java",
            "limites-extends-e-super-em-java",
            "curingas-e-pecs-em-java",
            "apagamento-de-tipos-em-java",
          ],
        },
        {
          title: "Coleções",
          topics: [
            "mapa-das-colecoes-em-java",
            "list-em-java",
            "set-em-java",
            "map-em-java",
            "queue-deque-e-priorityqueue-em-java",
            "sequencedcollection-em-java",
            "colecoes-que-nao-mudam-em-java",
          ],
        },
        {
          title: "Usar bem",
          topics: [
            "como-o-hashmap-funciona-por-dentro",
            "ordenar-com-comparable-e-comparator-em-java",
            "iterar-e-remover-sem-erro-em-java",
            "qual-colecao-escolher-em-java",
            "pratica-indice-de-palavras-em-java",
          ],
        },
      ],
    },
    {
      title: "Programação funcional",
      sections: [
        {
          title: "Funções como valores",
          topics: [
            "expressoes-lambda-em-java",
            "interfaces-funcionais-em-java",
            "function-predicate-consumer-e-supplier",
            "referencias-a-metodos-em-java",
            "compor-funcoes-em-java",
          ],
        },
        {
          title: "Streams",
          topics: [
            "o-que-e-um-stream-em-java",
            "filtrar-e-transformar-com-streams",
            "achatar-com-flatmap-em-java",
            "reduzir-e-somar-com-streams",
            "coletar-e-agrupar-com-streams",
            "streams-de-numeros-em-java",
            "gatherers-em-java",
            "streams-paralelos-em-java",
          ],
        },
        {
          title: "Ausência de valor",
          topics: [
            "optional-em-java",
            "optional-sem-exageros-em-java",
            "pratica-relatorio-de-vendas-em-java",
          ],
        },
      ],
    },
    {
      title: "Erros e exceções",
      sections: [
        {
          title: "Tratar",
          topics: [
            "o-que-e-uma-excecao-em-java",
            "try-catch-em-java",
            "try-with-resources-em-java",
            "checadas-e-nao-checadas-em-java",
            "lancar-e-repassar-excecoes-em-java",
          ],
        },
        {
          title: "Desenhar",
          topics: [
            "criar-excecoes-em-java",
            "erro-tambem-e-resposta-em-java",
            "mensagens-de-erro-que-ajudam-em-java",
            "onde-tratar-cada-erro-em-java",
            "erros-comuns-com-excecoes-em-java",
          ],
        },
      ],
    },
    {
      title: "Datas, arquivos e dados",
      sections: [
        {
          title: "Tempo",
          topics: [
            "api-java-time",
            "fusos-horarios-em-java",
            "duracao-e-periodo-em-java",
            "formatar-e-interpretar-datas-em-java",
          ],
        },
        {
          title: "Arquivos",
          topics: [
            "path-e-files-em-java",
            "ler-e-escrever-textos-em-java",
            "arquivos-grandes-em-java",
            "fluxos-de-bytes-e-caracteres-em-java",
            "codificacao-de-caracteres-em-java",
          ],
        },
        {
          title: "Formatos",
          topics: [
            "json-com-jackson",
            "csv-e-xml-em-java",
            "expressoes-regulares-em-java",
            "evitar-serializacao-nativa-em-java",
          ],
        },
        {
          title: "Configuração e idioma",
          topics: [
            "propriedades-e-variaveis-de-ambiente-em-java",
            "mensagens-em-varios-idiomas-em-java",
            "pratica-importar-extrato-em-java",
          ],
        },
      ],
    },
    {
      title: "Projeto e ferramentas",
      sections: [
        {
          title: "Construir",
          topics: [
            "ferramentas-de-build-em-java",
            "maven-o-pom-xml",
            "maven-ciclo-de-vida-e-plugins",
            "gradle-com-kotlin-dsl",
            "maven-ou-gradle",
            "projetos-com-varios-modulos-em-java",
          ],
        },
        {
          title: "Dependências",
          topics: [
            "escopos-de-dependencia-em-java",
            "conflitos-de-versao-em-java",
            "bom-do-maven",
            "atualizar-dependencias-em-java",
          ],
        },
        {
          title: "Organizar",
          topics: [
            "estrutura-de-pastas-em-java",
            "modulos-do-java",
            "jar-executavel-em-java",
          ],
        },
        {
          title: "Qualidade",
          topics: [
            "formatacao-automatica-em-java",
            "checkstyle-spotbugs-e-error-prone",
            "lombok",
            "jspecify",
          ],
        },
      ],
    },
    {
      title: "Testes",
      sections: [
        {
          title: "Testes de unidade",
          topics: [
            "por-que-testar-em-java",
            "primeiro-teste-com-junit",
            "preparar-agir-e-conferir-em-java",
            "assertj",
            "testes-com-parametros-em-java",
            "testar-excecoes-e-tempo-em-java",
          ],
        },
        {
          title: "Dublês",
          topics: [
            "mockito",
            "tipos-de-dubles-em-java",
            "quando-nao-usar-mocks-em-java",
          ],
        },
        {
          title: "Integração",
          topics: [
            "testcontainers-em-java",
            "wiremock",
            "testes-de-contrato-em-java",
          ],
        },
        {
          title: "Confiar nos testes",
          topics: [
            "cobertura-com-jacoco",
            "testes-de-mutacao-com-pit",
            "testes-baseados-em-propriedades-em-java",
            "tdd-em-java",
            "archunit",
            "pratica-carrinho-com-testes-em-java",
          ],
        },
      ],
    },
    {
      title: "Concorrência",
      sections: [
        {
          title: "A base",
          topics: [
            "threads-em-java",
            "criar-threads-em-java",
            "condicao-de-corrida-em-java",
            "synchronized-em-java",
            "volatile-em-java",
            "impasse-em-java",
          ],
        },
        {
          title: "Ferramentas",
          topics: [
            "executorservice",
            "locks-e-semaforos-em-java",
            "variaveis-atomicas-em-java",
            "colecoes-concorrentes-em-java",
            "completablefuture",
            "fork-join-em-java",
          ],
        },
        {
          title: "Threads virtuais",
          topics: [
            "threads-virtuais",
            "migrar-para-threads-virtuais",
            "concorrencia-estruturada-em-java",
            "scoped-values",
          ],
        },
        {
          title: "Fazer bem feito",
          topics: [
            "objetos-seguros-entre-threads-em-java",
            "interromper-threads-em-java",
            "testar-codigo-concorrente-em-java",
            "pratica-consultar-lojas-em-java",
          ],
        },
      ],
    },
    {
      title: "Por dentro da JVM",
      sections: [
        {
          title: "Execução",
          topics: [
            "carregamento-de-classes-em-java",
            "bytecode-com-javap",
            "interpretador-e-jit-do-java",
            "aot-em-java",
          ],
        },
        {
          title: "Memória",
          topics: [
            "pilha-heap-e-metaspace",
            "coletor-de-lixo-em-java",
            "g1-zgc-shenandoah-e-serial",
            "referencias-fracas-em-java",
            "vazamento-de-memoria-em-java",
          ],
        },
        {
          title: "Observar",
          topics: [
            "parametros-da-jvm",
            "java-flight-recorder",
            "dump-de-threads-em-java",
            "dump-de-heap-em-java",
            "api-ffm-do-java",
          ],
        },
      ],
    },
    {
      title: "Banco de dados",
      sections: [
        {
          title: "JDBC",
          topics: [
            "jdbc-em-java",
            "preparedstatement",
            "transacoes-em-java",
            "hikaricp",
          ],
        },
        {
          title: "JPA e Hibernate",
          topics: [
            "o-que-e-um-orm-em-java",
            "mapear-uma-entidade-com-jpa",
            "relacionamentos-com-jpa",
            "estados-da-entidade-no-jpa",
            "n-mais-1-no-hibernate",
            "jpql-e-criteria",
            "travas-otimista-e-pessimista-no-jpa",
            "cache-do-hibernate",
          ],
        },
        {
          title: "Outros jeitos",
          topics: [
            "jooq",
            "mybatis",
            "mongodb-com-java",
            "redis-com-java-na-pratica",
          ],
        },
        {
          title: "Evoluir o banco",
          topics: [
            "flyway",
            "liquibase",
            "mudar-o-banco-sem-parar-em-java",
            "pratica-agenda-de-consultas-em-java",
          ],
        },
      ],
    },
    {
      title: "Java na web",
      sections: [
        {
          title: "Fundamentos",
          topics: [
            "httpclient-do-java",
            "servidor-http-sem-framework-em-java",
            "servlets",
            "do-java-ee-ao-jakarta-ee",
          ],
        },
        {
          title: "Escolher o framework",
          topics: [
            "spring-quarkus-ou-micronaut",
            "bloqueante-reativo-ou-threads-virtuais",
          ],
        },
      ],
    },
    {
      title: "Spring Boot: fundamentos",
      sections: [
        {
          title: "O coração do Spring",
          topics: [
            "o-que-e-spring-boot",
            "spring-initializr",
            "inversao-de-controle-no-spring",
            "beans-no-spring",
            "escopo-dos-beans-no-spring",
            "autoconfiguracao-do-spring-boot",
          ],
        },
        {
          title: "Configurar",
          topics: [
            "configuracao-e-perfis-no-spring",
            "configuracao-com-tipos-no-spring",
            "segredos-fora-do-projeto-no-spring",
          ],
        },
        {
          title: "Produtividade",
          topics: [
            "devtools-e-docker-compose-no-spring",
            "aspectos-no-spring",
            "eventos-no-spring",
          ],
        },
      ],
    },
    {
      title: "Spring Boot: APIs",
      sections: [
        {
          title: "APIs REST",
          topics: [
            "controladores-rest-no-spring",
            "rotas-e-parametros-no-spring",
            "dtos-e-mapstruct",
            "validacao-no-spring",
            "erros-padronizados-no-spring",
            "paginacao-no-spring",
            "versionar-api-no-spring",
            "openapi-no-spring",
            "upload-e-download-no-spring",
          ],
        },
        {
          title: "Outros estilos",
          topics: [
            "graphql-no-spring",
            "grpc-em-java",
            "websocket-e-sse-no-spring",
            "webflux",
            "thymeleaf",
          ],
        },
        {
          title: "Consumir",
          topics: [
            "restclient-do-spring",
            "resiliencia-no-spring",
            "idempotencia-no-spring",
            "pratica-api-de-biblioteca-em-java",
          ],
        },
      ],
    },
    {
      title: "Spring Boot: dados e integração",
      sections: [
        {
          title: "Dados",
          topics: [
            "spring-data-jpa",
            "consultas-no-spring-data",
            "projecoes-e-especificacoes-no-spring",
            "transactional-no-spring",
            "auditoria-no-spring-data",
            "varias-fontes-de-dados-no-spring",
          ],
        },
        {
          title: "Desempenho e tarefas",
          topics: [
            "cache-no-spring",
            "tarefas-agendadas-no-spring",
            "metodos-assincronos-no-spring",
            "spring-batch",
          ],
        },
        {
          title: "Mensagens",
          topics: [
            "rabbitmq-com-spring",
            "kafka-com-spring",
            "outbox-no-spring",
            "filas-de-erro-no-spring",
          ],
        },
        {
          title: "Testar",
          topics: [
            "testes-por-fatias-no-spring",
            "testes-de-ponta-a-ponta-no-spring",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          title: "Spring Security",
          topics: [
            "cadeia-de-filtros-do-spring-security",
            "login-com-sessao-no-spring",
            "jwt-no-spring",
            "oauth2-e-oidc-no-spring",
            "passkeys-no-spring",
            "autorizacao-no-spring",
            "cors-e-csrf-no-spring",
          ],
        },
        {
          title: "Código seguro",
          topics: [
            "senhas-no-spring",
            "injecao-em-java",
            "desserializacao-insegura-em-java",
            "arquivos-enviados-com-seguranca-em-java",
            "log4shell",
            "criptografia-com-jca",
            "dependencias-vulneraveis-em-java",
          ],
        },
      ],
    },
    {
      title: "Princípios e padrões",
      sections: [
        {
          title: "Código limpo",
          topics: [
            "codigo-limpo-em-java",
            "coesao-e-acoplamento-em-java",
            "dry-kiss-e-yagni-em-java",
            "refatorar-com-seguranca-em-java",
            "maus-cheiros-em-java",
          ],
        },
        {
          title: "SOLID em Java",
          topics: [
            "responsabilidade-unica-em-java",
            "aberto-e-fechado-em-java",
            "substituicao-de-liskov-em-java",
            "segregacao-de-interfaces-em-java",
            "inversao-de-dependencia-em-java",
          ],
        },
        {
          title: "Padrões em Java",
          topics: [
            "factory-e-builder-em-java",
            "singleton-em-java",
            "strategy-com-lambdas-em-java",
            "decorator-e-proxy-em-java",
            "adapter-e-facade-em-java",
            "observer-em-java",
            "template-method-e-chain-em-java",
            "repository-e-unit-of-work-em-java",
            "specification-em-java",
          ],
        },
      ],
    },
    {
      title: "Arquitetura limpa em Java",
      sections: [
        {
          title: "As ideias",
          topics: [
            "separar-regras-de-detalhes-em-java",
            "regra-da-dependencia-em-java",
            "do-mvc-a-arquitetura-limpa-em-java",
            "limpa-hexagonal-e-cebola-em-java",
            "quando-a-arquitetura-limpa-nao-compensa-em-java",
          ],
        },
        {
          title: "As peças",
          topics: [
            "entidades-sem-framework-em-java",
            "objetos-de-valor-em-java",
            "casos-de-uso-em-java",
            "portas-de-entrada-e-de-saida-em-java",
            "adaptadores-de-entrada-em-java",
            "adaptadores-de-saida-em-java",
            "mapear-entre-camadas-em-java",
            "erros-entre-camadas-em-java",
            "transacoes-no-caso-de-uso-em-java",
            "validacao-na-entrada-e-no-dominio-em-java",
          ],
        },
        {
          title: "Montar com Spring",
          topics: [
            "pacotes-por-camada-ou-funcionalidade-em-java",
            "arquitetura-em-modulos-do-gradle-em-java",
            "beans-fora-do-dominio-no-spring",
            "entidade-de-dominio-ou-jpa",
            "proteger-camadas-com-archunit",
          ],
        },
        {
          title: "Testar e evoluir",
          topics: [
            "testar-casos-de-uso-sem-spring",
            "testar-adaptadores-em-java",
            "trocar-o-banco-sem-tocar-nas-regras",
            "migrar-para-arquitetura-limpa-em-java",
            "exageros-da-arquitetura-limpa-em-java",
            "pratica-pedidos-com-arquitetura-limpa-em-java",
          ],
        },
      ],
    },
    {
      title: "Domínio e sistemas maiores",
      sections: [
        {
          title: "DDD em Java",
          topics: [
            "linguagem-ubiqua-em-java",
            "contextos-delimitados-em-java",
            "agregados-e-invariantes-em-java",
            "eventos-de-dominio-em-java",
            "servicos-de-dominio-em-java",
            "camada-anticorrupcao-em-java",
          ],
        },
        {
          title: "Formas de organizar",
          topics: [
            "spring-modulith",
            "quando-ir-para-microsservicos-em-java",
            "cqrs-em-java",
            "event-sourcing-em-java",
            "saga-em-java",
          ],
        },
        {
          title: "Microsserviços na prática",
          topics: [
            "api-gateway-com-spring",
            "descoberta-e-configuracao-no-spring-cloud",
            "resilience4j",
            "comunicacao-sincrona-ou-por-eventos-em-java",
            "contratos-entre-servicos-em-java",
          ],
        },
      ],
    },
    {
      title: "Observar e acelerar",
      sections: [
        {
          title: "Observabilidade",
          topics: [
            "logs-com-slf4j-e-logback",
            "logs-estruturados-em-java",
            "metricas-com-micrometer",
            "rastreamento-com-opentelemetry-em-java",
            "actuator-saude-da-aplicacao",
          ],
        },
        {
          title: "Desempenho",
          topics: [
            "medir-antes-de-otimizar-em-java",
            "medir-com-jmh",
            "perfis-de-cpu-e-memoria-em-java",
            "ajustar-pool-threads-e-conexoes-em-java",
            "teste-de-carga-em-java",
            "erros-de-desempenho-comuns-em-java",
          ],
        },
      ],
    },
    {
      title: "Entregar",
      sections: [
        {
          title: "Empacotar",
          topics: [
            "imagem-docker-enxuta-para-java",
            "memoria-e-cpu-em-conteineres-java",
            "imagem-nativa-com-graalvm",
            "cds-e-cache-aot-no-spring",
          ],
        },
        {
          title: "Publicar",
          topics: [
            "pipeline-de-java-com-github-actions",
            "java-no-kubernetes",
            "desligamento-gracioso-em-java",
            "publicar-java-sem-parar-o-sistema",
            "java-em-funcoes-serverless",
            "publicar-uma-biblioteca-java",
          ],
        },
        {
          title: "Manter",
          topics: [
            "atualizar-o-java-de-versao",
            "atualizar-o-spring-boot",
            "openrewrite",
            "sistema-java-antigo",
          ],
        },
      ],
    },
    {
      title: "Outros caminhos",
      sections: [
        {
          title: "Frameworks",
          topics: [
            "quarkus",
            "micronaut",
            "jakarta-ee-na-pratica",
            "vertx-e-programacao-reativa",
          ],
        },
        {
          title: "Além da API",
          topics: [
            "ferramentas-de-terminal-com-picocli",
            "aplicativos-de-mesa-com-javafx",
            "ia-com-spring-ai-e-langchain4j",
            "kotlin-e-java-no-back-end",
            "futuro-do-java",
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          title: "Colar na parede",
          topics: [
            "cheat-sheet-de-java",
            "cheat-sheet-de-colecoes-e-streams-em-java",
            "cheat-sheet-de-maven-e-gradle",
            "cheat-sheet-do-spring-boot",
            "cheat-sheet-de-anotacoes-do-jpa",
            "cheat-sheet-de-diagnostico-da-jvm",
            "perguntas-de-entrevista-de-java",
            "glossario-de-java",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "Loja com arquitetura limpa",
          topics: [
            "loja-em-java",
            "loja-em-java-dominio",
            "loja-em-java-casos-de-uso",
            "loja-em-java-banco",
            "loja-em-java-api-e-seguranca",
            "loja-em-java-pagamento-por-fila",
            "loja-em-java-testes",
            "loja-em-java-observabilidade-e-carga",
            "loja-em-java-pipeline-e-publicacao",
            "loja-em-java-desempenho",
          ],
        },
      ],
    },
  ],
  php: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "Conhecer o PHP",
          topics: [
            "o-que-e-o-php",
            "php-de-hoje-e-fama-de-ontem",
            "como-o-php-responde-a-uma-pagina",
            "versoes-do-php",
          ],
        },
        {
          title: "Preparar o computador",
          topics: [
            "instalar-o-php",
            "php-com-docker",
            "escolher-o-editor-para-php",
            "servidor-embutido-do-php",
          ],
        },
        {
          title: "O primeiro programa",
          topics: [
            "ola-mundo-em-php",
            "php-misturado-ao-html",
            "modo-interativo-do-php",
            "comentarios-e-phpdoc",
            "ler-um-erro-do-php",
            "php-ini",
          ],
        },
      ],
    },
    {
      title: "A base da linguagem",
      sections: [
        {
          title: "Guardar valores",
          topics: [
            "variaveis-em-php",
            "constantes-em-php",
            "tipos-do-php",
            "null-isset-e-empty",
            "conversao-de-tipos-em-php",
            "declare-strict-types",
          ],
        },
        {
          title: "Contas e comparações",
          topics: [
            "operadores-aritmeticos-em-php",
            "igualdade-no-php",
            "operadores-logicos-em-php",
            "operador-nave-espacial",
            "coalescencia-nula-em-php",
            "bcmath",
          ],
        },
        {
          title: "Texto",
          topics: [
            "aspas-no-php",
            "funcoes-de-texto-em-php",
            "heredoc-e-nowdoc",
            "mbstring",
            "formatar-numeros-e-textos-em-php",
          ],
        },
      ],
    },
    {
      title: "Decidir e repetir",
      sections: [
        {
          title: "Decisões",
          topics: [
            "if-elseif-else-em-php",
            "operador-ternario-em-php",
            "switch-em-php",
            "match-em-php",
          ],
        },
        {
          title: "Repetições",
          topics: [
            "while-e-do-while-em-php",
            "for-em-php",
            "foreach-em-php",
            "break-e-continue-em-php",
            "tabuada-em-html-com-php",
          ],
        },
      ],
    },
    {
      title: "Arrays",
      sections: [
        {
          title: "Usar arrays",
          topics: [
            "listas-em-php",
            "arrays-associativos-em-php",
            "arrays-dentro-de-arrays-em-php",
            "desestruturar-em-php",
            "espalhar-com-tres-pontos-em-php",
          ],
        },
        {
          title: "Transformar",
          topics: [
            "map-filter-e-reduce-em-php",
            "ordenar-arrays-em-php",
            "procurar-em-arrays-no-php",
            "juntar-cortar-e-dividir-arrays-em-php",
            "array-por-valor-ou-referencia",
            "boletim-da-turma-em-php",
          ],
        },
      ],
    },
    {
      title: "Funções",
      sections: [
        {
          title: "Escrever funções",
          topics: [
            "declarar-e-chamar-funcoes-em-php",
            "tipos-em-parametros-e-retorno-em-php",
            "valores-padrao-e-argumentos-nomeados-em-php",
            "quantidade-variavel-de-argumentos-em-php",
            "tipos-uniao-e-anulaveis-em-php",
            "passar-por-referencia-em-php",
          ],
        },
        {
          title: "Funções como valores",
          topics: [
            "closures-em-php",
            "funcoes-de-seta-em-php",
            "callables-de-primeira-classe",
            "aplicacao-parcial-em-php",
            "operador-pipe-em-php",
            "recursao-em-php",
            "funcoes-puras-em-php",
            "calcular-o-frete-em-php",
          ],
        },
      ],
    },
    {
      title: "PHP na web",
      sections: [
        {
          title: "Receber",
          topics: [
            "ciclo-de-uma-requisicao-em-php",
            "get-e-post-em-php",
            "formularios-em-php",
            "validar-e-filtrar-em-php",
            "enviar-arquivos-em-php",
          ],
        },
        {
          title: "Responder",
          topics: [
            "codigos-e-cabecalhos-em-php",
            "redirecionar-sem-reenviar-o-formulario",
            "escapar-a-saida-contra-xss",
            "responder-json-em-php",
          ],
        },
        {
          title: "Lembrar",
          topics: [
            "cookies-em-php",
            "sessoes-em-php",
            "mensagens-que-aparecem-uma-vez",
          ],
        },
        {
          title: "Organizar",
          topics: [
            "um-unico-ponto-de-entrada",
            "roteador-simples-em-php",
            "separar-a-pagina-da-logica",
            "livro-de-visitas-em-php",
          ],
        },
      ],
    },
    {
      title: "Orientação a objetos",
      sections: [
        {
          title: "Classes e objetos",
          topics: [
            "classes-e-objetos-em-php",
            "propriedades-e-metodos-em-php",
            "construtor-em-php",
            "visibilidade-em-php",
            "visibilidade-assimetrica-em-php",
            "readonly-em-php",
            "property-hooks-em-php",
            "static-e-constantes-de-classe-em-php",
          ],
        },
        {
          title: "Reaproveitar",
          topics: [
            "heranca-em-php",
            "classes-abstratas-em-php",
            "interfaces-em-php",
            "traits-em-php",
            "composicao-em-vez-de-heranca-em-php",
          ],
        },
        {
          title: "Tipos ricos",
          topics: [
            "enums-em-php",
            "objetos-de-valor-em-php",
            "clonar-com-mudancas-em-php",
            "metodos-magicos-em-php",
            "atributos-em-php",
            "reflexao-em-php",
            "classes-anonimas-em-php",
            "carrinho-de-compras-em-php",
          ],
        },
      ],
    },
    {
      title: "Erros e exceções",
      sections: [
        {
          title: "Tratar",
          topics: [
            "erros-e-excecoes-no-php",
            "try-catch-e-finally-em-php",
            "lancar-e-repassar-em-php",
            "excecoes-proprias-em-php",
          ],
        },
        {
          title: "Em produção",
          topics: [
            "tratador-global-de-erros-em-php",
            "mostrar-em-casa-registrar-na-rua-em-php",
            "excecao-ou-resultado-em-php",
            "depurar-com-xdebug",
          ],
        },
      ],
    },
    {
      title: "Composer e organização",
      sections: [
        {
          title: "Composer",
          topics: [
            "o-que-e-o-composer",
            "composer-json-e-composer-lock",
            "versoes-e-restricoes-no-composer",
            "scripts-e-plugins-do-composer",
          ],
        },
        {
          title: "Organizar",
          topics: [
            "namespaces-em-php",
            "carregamento-automatico-com-psr-4",
            "as-psrs-que-importam",
            "estrutura-de-pastas-de-um-projeto-php",
          ],
        },
        {
          title: "Qualidade",
          topics: [
            "php-cs-fixer-e-pint",
            "phpstan-e-psalm",
            "genericos-com-phpdoc",
            "rector-modernizar-em-lote",
            "publicar-um-pacote-php",
            "auditoria-de-dependencias-em-php",
          ],
        },
      ],
    },
    {
      title: "Datas, arquivos e dados",
      sections: [
        {
          title: "Tempo",
          topics: [
            "datetimeimmutable",
            "fusos-horarios-em-php",
            "intervalos-e-duracoes-em-php",
            "carbon",
          ],
        },
        {
          title: "Arquivos",
          topics: [
            "ler-e-escrever-arquivos-em-php",
            "arquivos-grandes-com-generators",
            "streams-em-php",
            "iteradores-em-php",
          ],
        },
        {
          title: "Formatos",
          topics: [
            "json-em-php",
            "csv-xml-e-planilhas-em-php",
            "expressoes-regulares-em-php",
            "gerar-pdf-e-imagens-em-php",
            "variaveis-de-ambiente-em-php",
            "importar-um-extrato-bancario-em-php",
          ],
        },
      ],
    },
    {
      title: "Banco de dados",
      sections: [
        {
          title: "PDO",
          topics: [
            "conectar-com-pdo",
            "consultas-preparadas-contra-injecao-de-sql",
            "buscar-resultados-com-pdo",
            "transacoes-em-php",
            "repositorio-com-pdo",
          ],
        },
        {
          title: "ORM",
          topics: [
            "o-que-e-um-orm-em-php",
            "doctrine-entidades-e-mapeamento",
            "doctrine-unit-of-work",
            "active-record-ou-data-mapper",
            "problema-n-mais-1-em-php",
            "migracoes-em-php",
          ],
        },
        {
          title: "Outros bancos",
          topics: [
            "redis-com-php",
            "mongodb-com-php",
            "agenda-de-contatos-em-php",
          ],
        },
      ],
    },
    {
      title: "Testes",
      sections: [
        {
          title: "Testes de unidade",
          topics: [
            "por-que-testar-em-php",
            "primeiro-teste-com-phpunit",
            "pest",
            "provedores-de-dados-em-php",
            "testar-excecoes-e-tempo-em-php",
          ],
        },
        {
          title: "Dublês e integração",
          topics: [
            "mocks-e-stubs-em-php",
            "quando-nao-usar-mocks-em-php",
            "testes-com-banco-de-verdade-em-php",
            "testes-de-http-em-php",
            "testes-no-navegador-em-php",
          ],
        },
        {
          title: "Confiar nos testes",
          topics: [
            "cobertura-de-testes-em-php",
            "testes-de-mutacao-com-infection",
            "tdd-em-php",
            "testar-a-arquitetura-em-php",
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          title: "Código seguro",
          topics: [
            "senhas-com-password-hash",
            "injecao-de-sql-em-php",
            "xss-e-csp-em-php",
            "csrf-em-php",
            "proteger-sessao-e-cookies-em-php",
            "inclusao-de-arquivos-e-caminhos-em-php",
            "desserializacao-insegura-em-php",
            "upload-sem-surpresas-em-php",
          ],
        },
        {
          title: "Identidade",
          topics: [
            "login-do-zero-em-php",
            "jwt-em-php",
            "oauth-2-e-openid-connect-em-php",
            "passkeys-em-php",
            "criptografia-com-libsodium-em-php",
          ],
        },
        {
          title: "Servidor",
          topics: [
            "endurecer-o-php-ini",
            "permissoes-de-arquivos-em-php",
            "esconder-o-que-nao-precisa-aparecer-em-php",
          ],
        },
      ],
    },
    {
      title: "Laravel: fundamentos",
      sections: [
        {
          title: "Começar",
          topics: [
            "o-que-e-o-laravel",
            "criar-um-projeto-laravel",
            "estrutura-de-pastas-do-laravel",
            "ciclo-da-requisicao-no-laravel",
            "artisan",
          ],
        },
        {
          title: "Web",
          topics: [
            "rotas-no-laravel",
            "controladores-no-laravel",
            "middleware-no-laravel",
            "blade",
            "componentes-do-blade",
            "form-requests-no-laravel",
            "autenticacao-pronta-no-laravel",
          ],
        },
        {
          title: "O motor",
          topics: [
            "container-de-servicos",
            "provedores-de-servico-no-laravel",
            "facades-no-laravel",
            "configuracao-e-ambiente-no-laravel",
          ],
        },
      ],
    },
    {
      title: "Laravel: dados",
      sections: [
        {
          title: "Eloquent",
          topics: [
            "migracoes-seeders-e-factories-no-laravel",
            "eloquent-e-active-record",
            "relacionamentos-no-eloquent",
            "carregamento-antecipado-no-eloquent",
            "escopos-casts-e-acessores-no-eloquent",
            "colecoes-do-laravel",
            "consultas-avancadas-no-laravel",
            "transacoes-no-laravel",
            "observadores-e-eventos-de-modelo",
            "exclusao-logica-no-laravel",
            "paginacao-no-laravel",
            "busca-com-scout",
          ],
        },
      ],
    },
    {
      title: "Laravel: além do básico",
      sections: [
        {
          title: "APIs",
          topics: [
            "api-com-recursos-no-laravel",
            "sanctum-e-passport",
            "limite-de-requisicoes-no-laravel",
            "versionar-e-documentar-api-em-php",
            "idempotencia-em-api-php",
          ],
        },
        {
          title: "Tarefas",
          topics: [
            "filas-no-laravel",
            "horizon",
            "tarefas-agendadas-no-laravel",
            "eventos-e-ouvintes-no-laravel",
            "notificacoes-e-emails-no-laravel",
            "cache-no-laravel",
            "armazenamento-de-arquivos-no-laravel",
          ],
        },
        {
          title: "Interfaces",
          topics: [
            "livewire",
            "inertia-com-react-ou-vue",
            "tempo-real-com-reverb",
            "paineis-com-filament",
          ],
        },
        {
          title: "Cuidar",
          topics: [
            "autorizacao-com-gates-e-policies-no-laravel",
            "testar-no-laravel",
            "telescope-pulse-e-depuracao",
            "laravel-octane",
            "sistema-de-chamados-em-laravel",
          ],
        },
      ],
    },
    {
      title: "Symfony",
      sections: [
        {
          title: "Fundamentos",
          topics: [
            "o-que-e-o-symfony",
            "criar-um-projeto-symfony",
            "rotas-e-controllers-no-symfony",
            "injecao-de-dependencia-no-symfony",
            "twig",
            "formularios-e-validacao-no-symfony",
          ],
        },
        {
          title: "Avançar",
          topics: [
            "doctrine-no-symfony",
            "seguranca-no-symfony",
            "messenger-no-symfony",
            "console-no-symfony",
            "eventos-no-symfony",
            "api-platform",
            "componentes-do-symfony-avulsos",
            "laravel-ou-symfony",
          ],
        },
      ],
    },
    {
      title: "Princípios e padrões",
      sections: [
        {
          title: "Código limpo",
          topics: [
            "nomes-funcoes-e-classes-pequenas-em-php",
            "coesao-e-acoplamento-em-php",
            "dry-kiss-e-yagni-em-php",
            "refatorar-com-seguranca-em-php",
            "maus-cheiros-em-php",
          ],
        },
        {
          title: "SOLID em PHP",
          topics: [
            "responsabilidade-unica-em-php",
            "aberto-e-fechado-em-php",
            "substituicao-de-liskov-em-php",
            "segregacao-de-interfaces-em-php",
            "inversao-de-dependencia-em-php",
          ],
        },
        {
          title: "Padrões em PHP",
          topics: [
            "factory-e-builder-em-php",
            "singleton-em-php",
            "strategy-em-php",
            "decorator-em-php",
            "adapter-e-facade-em-php",
            "observer-em-php",
            "repository-em-php",
            "pipeline-e-middleware-em-php",
            "specification-em-php",
            "action-e-service-em-php",
          ],
        },
      ],
    },
    {
      title: "Arquitetura limpa em PHP",
      sections: [
        {
          title: "As ideias",
          topics: [
            "separar-regras-de-detalhes-em-php",
            "regra-da-dependencia-em-php",
            "do-mvc-a-arquitetura-limpa-em-php",
            "limpa-hexagonal-e-cebola-em-php",
            "quando-a-arquitetura-limpa-nao-compensa-em-php",
          ],
        },
        {
          title: "As peças",
          topics: [
            "dominio-puro-em-php",
            "objetos-de-valor-no-dominio-em-php",
            "casos-de-uso-em-php",
            "dtos-de-entrada-e-saida-em-php",
            "portas-em-php",
            "adaptadores-de-entrada-em-php",
            "adaptadores-de-saida-em-php",
            "mapear-entre-camadas-em-php",
            "erros-entre-camadas-em-php",
            "transacoes-no-caso-de-uso-em-php",
            "validar-na-entrada-em-php",
          ],
        },
        {
          title: "Montar no projeto",
          topics: [
            "organizar-por-camada-ou-por-assunto-em-php",
            "arquitetura-limpa-com-php-puro",
            "arquitetura-limpa-no-laravel",
            "arquitetura-limpa-no-symfony",
            "eloquent-atras-de-um-repositorio",
            "proteger-camadas-com-deptrac",
          ],
        },
        {
          title: "Testar e evoluir",
          topics: [
            "testar-casos-de-uso-em-php",
            "testar-adaptadores-em-php",
            "trocar-o-banco-em-php",
            "migrar-para-arquitetura-limpa-em-php",
            "exageros-da-arquitetura-limpa-em-php",
            "pratica-pedidos-com-arquitetura-limpa-em-php",
          ],
        },
      ],
    },
    {
      title: "Domínio e sistemas maiores",
      sections: [
        {
          title: "DDD em PHP",
          topics: [
            "linguagem-ubiqua-em-php",
            "contextos-delimitados-em-php",
            "agregados-e-invariantes-em-php",
            "eventos-de-dominio-em-php",
            "servicos-de-dominio-em-php",
            "camada-anticorrupcao-em-php",
          ],
        },
        {
          title: "Formas de organizar",
          topics: [
            "monolito-modular-em-php",
            "cqrs-em-php",
            "event-sourcing-em-php",
            "saga-em-php",
            "quando-ir-para-microsservicos-em-php",
          ],
        },
        {
          title: "Integrar",
          topics: [
            "consumir-apis-em-php",
            "tempo-limite-e-disjuntor-em-php",
            "rabbitmq-com-php",
            "kafka-com-php",
            "outbox-em-php",
            "receber-webhooks-em-php",
            "graphql-com-php",
            "grpc-com-php",
          ],
        },
      ],
    },
    {
      title: "Por dentro do PHP",
      sections: [
        {
          title: "Execução",
          topics: [
            "do-codigo-ao-opcode-em-php",
            "opcache-em-php",
            "jit-do-php",
            "copy-on-write-e-referencias-em-php",
            "ponteiros-fracos-em-php",
            "objetos-preguicosos-em-php",
          ],
        },
        {
          title: "Servir",
          topics: [
            "php-fpm-por-dentro",
            "nginx-com-php-fpm",
            "frankenphp",
            "php-de-longa-duracao",
          ],
        },
        {
          title: "Concorrência",
          topics: [
            "generators-e-corrotinas-em-php",
            "fibers-em-php",
            "swoole-e-openswoole",
            "reactphp-e-amphp",
            "processos-em-paralelo-em-php",
            "escrever-uma-extensao-do-php",
          ],
        },
      ],
    },
    {
      title: "Observar e acelerar",
      sections: [
        {
          title: "Observabilidade",
          topics: [
            "logs-com-monolog",
            "logs-estruturados-em-php",
            "metricas-em-php",
            "opentelemetry-e-registros-em-php",
          ],
        },
        {
          title: "Desempenho",
          topics: [
            "medir-antes-de-otimizar-em-php",
            "perfis-com-xdebug-e-spx",
            "ajustar-o-php-fpm",
            "ajustar-o-opcache",
            "cache-em-php",
            "teste-de-carga-em-php",
            "erros-de-desempenho-em-php",
          ],
        },
      ],
    },
    {
      title: "Entregar",
      sections: [
        {
          title: "Empacotar",
          topics: [
            "imagem-docker-enxuta-para-php",
            "conteiner-com-nginx-e-php-fpm",
            "filas-em-conteiner-php",
          ],
        },
        {
          title: "Publicar",
          topics: [
            "pipeline-github-actions-php",
            "publicar-sem-parar-em-php",
            "migracoes-em-producao-php",
            "php-no-kubernetes",
            "hospedagem-para-php",
            "php-serverless",
          ],
        },
        {
          title: "Manter",
          topics: [
            "atualizar-o-php-de-versao",
            "atualizar-laravel-e-symfony",
            "sistema-php-antigo",
            "padrao-figueira-em-php",
          ],
        },
      ],
    },
    {
      title: "Outros caminhos",
      sections: [
        {
          title: "Ecossistema",
          topics: [
            "wordpress-para-quem-programa",
            "plugin-de-wordpress",
            "lojas-em-php",
            "slim-e-microframeworks",
            "codeigniter-yii-e-cakephp",
          ],
        },
        {
          title: "Além da web",
          topics: [
            "ferramentas-de-terminal-com-php",
            "robos-de-coleta-em-php",
            "ia-com-php",
            "nativephp",
            "futuro-do-php",
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          title: "Colar na parede",
          topics: [
            "cheat-sheet-da-linguagem-php",
            "cheat-sheet-de-arrays-e-textos-em-php",
            "cheat-sheet-do-composer",
            "cheat-sheet-do-laravel-e-do-artisan",
            "cheat-sheet-do-eloquent",
            "cheat-sheet-do-php-ini",
            "perguntas-de-entrevista-de-php",
            "glossario-de-php",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "Clínica com arquitetura limpa",
          topics: [
            "clinica-em-php",
            "clinica-em-php-dominio",
            "clinica-em-php-casos-de-uso",
            "clinica-em-php-banco",
            "clinica-em-php-api-e-seguranca",
            "clinica-em-php-lembretes-por-fila",
            "clinica-em-php-testes",
            "clinica-em-php-observabilidade-e-carga",
            "clinica-em-php-pipeline-e-publicacao",
            "clinica-em-php-desempenho",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "tres-marcas-em-sass",
            "tres-marcas-em-sass-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "tres-marcas-em-sass-contrato",
            "tres-marcas-em-sass-cores",
            "tres-marcas-em-sass-componentes",
            "tres-marcas-em-sass-valor-ou-variavel",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "tres-marcas-em-sass-desempenho",
            "tres-marcas-em-sass-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "tocador-em-styled-components",
            "tocador-em-styled-components-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "tocador-em-styled-components-tema-e-pecas",
            "tocador-em-styled-components-telas",
            "tocador-em-styled-components-movimento",
            "tocador-em-styled-components-servidor",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "tocador-em-styled-components-desempenho",
            "tocador-em-styled-components-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "painel-de-financas-com-tailwind",
            "painel-de-financas-com-tailwind-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "painel-de-financas-com-tailwind-tokens",
            "painel-de-financas-com-tailwind-componentes",
            "painel-de-financas-com-tailwind-graficos",
            "painel-de-financas-com-tailwind-tabela",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "painel-de-financas-com-tailwind-desempenho",
            "painel-de-financas-com-tailwind-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  threejs: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "Conhecer o Three.js",
          topics: [
            { planned: "O que é o Three.js e o que dá para criar" },
            { planned: "Como o 3D vira pixels na tela" },
            { planned: "CPU e GPU: quem faz o quê" },
            { planned: "WebGL e WebGPU" },
            { planned: "Three.js, Babylon.js, PlayCanvas e Spline" },
            { planned: "Quando o 3D ajuda e quando atrapalha" },
          ],
        },
        {
          title: "Preparar o projeto",
          topics: [
            { planned: "Three.js com Vite" },
            { planned: "Three.js direto no HTML com import map" },
            { planned: "Three.js com TypeScript" },
            { planned: "Os addons" },
            { planned: "Versões: por que o número muda todo mês" },
          ],
        },
        {
          title: "A primeira cena",
          topics: [
            "cena-camera-e-renderizador",
            { planned: "Colocar o canvas na página" },
            { planned: "Adaptar ao tamanho da tela" },
            { planned: "Pixel ratio: nitidez sem travar" },
            "animacao-no-threejs",
            { planned: "OrbitControls: girar em volta do objeto" },
            { planned: "Eixos, grade e outros ajudantes" },
            { planned: "Tela preta: o roteiro de investigação" },
          ],
        },
      ],
    },
    {
      title: "A matemática que você precisa",
      sections: [
        {
          title: "Posição",
          topics: [
            { planned: "O espaço 3D: X, Y e Z" },
            { planned: "Unidades: quanto vale 1" },
            { planned: "Vector3: pontos e direções" },
            { planned: "Somar, medir e normalizar vetores" },
            { planned: "Produto escalar e produto vetorial, na prática" },
          ],
        },
        {
          title: "Rotação e movimento",
          topics: [
            { planned: "Graus e radianos" },
            { planned: "Ângulos de Euler" },
            { planned: "Quaternions, sem medo" },
            { planned: "lookAt: olhar para um ponto" },
            { planned: "Interpolação: lerp e slerp" },
            { planned: "Suavizar sem depender dos quadros por segundo" },
          ],
        },
        {
          title: "Transformações",
          topics: [
            { planned: "Matrizes: o que elas guardam" },
            { planned: "Espaço local e espaço do mundo" },
            { planned: "Do mundo para a tela: project e unproject" },
            { planned: "MathUtils: limitar, mapear e sortear" },
          ],
        },
      ],
    },
    {
      title: "Objetos e hierarquia",
      sections: [
        {
          title: "Object3D",
          topics: [
            { planned: "Posição, rotação e escala" },
            { planned: "Mesh, Line, Points e Sprite" },
            { planned: "Group: mover várias peças juntas" },
            { planned: "Pais e filhos: o sistema solar" },
            { planned: "O ponto de giro (pivô)" },
            { planned: "Percorrer e procurar na cena" },
            { planned: "Clonar objetos" },
            { planned: "Visibilidade e camadas" },
            { planned: "Ordem de desenho" },
          ],
        },
        {
          title: "Organizar a cena",
          topics: [
            { planned: "Nomear, guardar dados e remover" },
            { planned: "Classes para os seus objetos" },
            { planned: "Quando atualizar matrizes na mão" },
          ],
        },
      ],
    },
    {
      title: "Geometrias",
      sections: [
        {
          title: "Formas prontas",
          topics: [
            { planned: "Caixa, esfera, cilindro e plano" },
            { planned: "Todas as geometrias prontas" },
            { planned: "Segmentos: quanto detalhe usar" },
            { planned: "Texto 3D" },
            { planned: "Contornos e arestas" },
          ],
        },
        {
          title: "Criar formas",
          topics: [
            { planned: "BufferGeometry: os pontos por dentro" },
            { planned: "Faces, índices e triângulos" },
            { planned: "Normais: para onde a face aponta" },
            { planned: "UV: vestir a forma com uma imagem" },
            { planned: "Shape e ExtrudeGeometry: do desenho ao volume" },
            { planned: "Curvas e TubeGeometry" },
            { planned: "LatheGeometry: girar um perfil" },
            { planned: "Deformar vértices" },
            { planned: "Terreno com ruído" },
            { planned: "Somar e subtrair formas (CSG)" },
            { planned: "Juntar geometrias" },
            { planned: "Morph targets: uma forma vira outra" },
          ],
        },
      ],
    },
    {
      title: "Materiais",
      sections: [
        {
          title: "Escolher",
          topics: [
            { planned: "Qual material usar" },
            { planned: "MeshBasicMaterial" },
            { planned: "Lambert e Phong" },
            { planned: "MeshStandardMaterial: metal e aspereza" },
            { planned: "MeshPhysicalMaterial: vidro, verniz e tecido" },
            { planned: "Toon, Normal e Matcap" },
            { planned: "Linhas, pontos e sprites" },
          ],
        },
        {
          title: "Propriedades",
          topics: [
            { planned: "Cor e espaço de cor" },
            { planned: "Transparência e os seus problemas" },
            { planned: "Lados da face: frente, verso e ambos" },
            { planned: "Profundidade e z-fighting" },
            { planned: "Mistura de cores (blending)" },
            { planned: "Recorte com planos" },
            { planned: "Stencil: máscaras e portais" },
          ],
        },
      ],
    },
    {
      title: "Texturas",
      sections: [
        {
          title: "Imagem na superfície",
          topics: [
            { planned: "Carregar uma textura" },
            { planned: "Repetir, girar e deslocar" },
            { planned: "Filtros e mipmaps" },
            { planned: "Mapa de cor, normal, aspereza e metal" },
            { planned: "Oclusão, relevo e deslocamento" },
            { planned: "Transparência por imagem" },
            { planned: "Onde achar texturas livres" },
          ],
        },
        {
          title: "Texturas especiais",
          topics: [
            { planned: "Canvas como textura" },
            { planned: "Vídeo como textura" },
            { planned: "Texturas de dados" },
            { planned: "Atlas de texturas" },
            { planned: "KTX2: texturas que cabem na placa" },
            { planned: "Tamanho, memória e potência de dois" },
          ],
        },
      ],
    },
    {
      title: "Luz e sombra",
      sections: [
        {
          title: "Luzes",
          topics: [
            { planned: "Ambiente e hemisfério" },
            { planned: "Direcional: o sol" },
            { planned: "Pontual: a lâmpada" },
            { planned: "Spot: a lanterna" },
            { planned: "Área retangular: a janela" },
            { planned: "Unidades reais de luz" },
          ],
        },
        {
          title: "Ambiente",
          topics: [
            { planned: "Mapa de ambiente e HDRI" },
            { planned: "Fundo da cena e skybox" },
            { planned: "Tone mapping e exposição" },
            { planned: "Reflexos no chão e no espelho" },
            { planned: "Neblina" },
          ],
        },
        {
          title: "Sombras",
          topics: [
            { planned: "Como a sombra é calculada" },
            { planned: "Ligar sombras" },
            { planned: "Ajustar a câmera da sombra" },
            { planned: "Tipos de sombra e suavidade" },
            { planned: "Listras e sombras soltas: acertar o bias" },
            { planned: "Sombra falsa: barata e bonita" },
            { planned: "Luz assada (lightmap)" },
          ],
        },
      ],
    },
    {
      title: "Câmeras e controles",
      sections: [
        {
          title: "Câmeras",
          topics: [
            { planned: "Perspectiva e ortográfica" },
            { planned: "Campo de visão, near e far" },
            { planned: "Várias câmeras e vários pedaços de tela" },
            { planned: "Câmera que segue o personagem" },
            { planned: "Câmera em trilho" },
            { planned: "Enquadrar um objeto sozinho" },
          ],
        },
        {
          title: "Controles",
          topics: [
            { planned: "OrbitControls a fundo" },
            { planned: "Map, Trackball e Fly" },
            { planned: "PointerLock: primeira pessoa" },
            { planned: "TransformControls: mover com o mouse" },
            { planned: "DragControls: arrastar objetos" },
            { planned: "Câmera guiada pela rolagem" },
          ],
        },
      ],
    },
    {
      title: "Interação",
      sections: [
        {
          title: "Tocar no 3D",
          topics: [
            { planned: "Raycaster: em que objeto cliquei?" },
            { planned: "Passar o mouse e clicar" },
            { planned: "Toque, caneta e mouse com Pointer Events" },
            { planned: "Escolher objetos em cenas enormes" },
            { planned: "Teclado e gamepad" },
          ],
        },
        {
          title: "3D e HTML juntos",
          topics: [
            { planned: "Etiquetas em HTML com CSS2DRenderer" },
            { planned: "HTML dentro da cena com CSS3DRenderer" },
            { planned: "Cena como fundo da página" },
            { planned: "Vários canvas e várias cenas" },
            { planned: "Painel de ajustes com lil-gui" },
            { planned: "Som 3D" },
          ],
        },
        {
          title: "Para todas as pessoas",
          topics: [
            { planned: "Descrever a cena para leitor de tela" },
            { planned: "Navegar pelo teclado" },
            { planned: "Respeitar quem prefere menos movimento" },
            { planned: "Plano B quando não há 3D" },
          ],
        },
      ],
    },
    {
      title: "Modelos 3D",
      sections: [
        {
          title: "Carregar",
          topics: [
            { planned: "Formatos: glTF, GLB, OBJ, FBX e USDZ" },
            { planned: "Carregar um modelo glTF" },
            { planned: "Tela de carregamento e LoadingManager" },
            { planned: "Centralizar e ajustar a escala" },
            { planned: "Achar e trocar peças do modelo" },
            { planned: "Onde achar modelos e o que diz a licença" },
          ],
        },
        {
          title: "Preparar",
          topics: [
            { planned: "Do Blender para o Three.js" },
            { planned: "Exportar glTF sem surpresas" },
            { planned: "Draco e Meshopt: modelos menores" },
            { planned: "glTF Transform: a oficina de modelos" },
            { planned: "Simplificar malhas" },
            { planned: "Exportar a cena do Three.js" },
            { planned: "Nuvens de pontos" },
            { planned: "Gaussian splatting: fotos que viram cena" },
          ],
        },
      ],
    },
    {
      title: "Animação",
      sections: [
        {
          title: "Movimento por código",
          topics: [
            { planned: "O tempo: Timer e delta" },
            { planned: "Animar com GSAP" },
            { planned: "Curvas de aceleração" },
            { planned: "Seguir um caminho" },
            { planned: "Animar com a rolagem da página" },
          ],
        },
        {
          title: "Animação de modelos",
          topics: [
            { planned: "AnimationMixer, clipes e ações" },
            { planned: "Tocar, pausar e repetir" },
            { planned: "Trocar de animação com suavidade" },
            { planned: "Misturar animações" },
            { planned: "Esqueleto e ossos" },
            { planned: "Expressões do rosto com morph targets" },
            { planned: "Cinemática inversa: a mão alcança a maçaneta" },
            { planned: "Reaproveitar animações entre personagens" },
          ],
        },
      ],
    },
    {
      title: "Partículas e efeitos",
      sections: [
        {
          title: "Partículas",
          topics: [
            { planned: "Points: mil pontos de uma vez" },
            { planned: "Chuva, neve e poeira" },
            { planned: "Fogo e fumaça" },
            { planned: "Galáxia de partículas" },
            { planned: "Partículas calculadas na GPU" },
          ],
        },
        {
          title: "Natureza",
          topics: [
            { planned: "Água e ondas" },
            { planned: "Céu e sol" },
            { planned: "Grama e árvores" },
            { planned: "Nuvens" },
            { planned: "Rastro, raio e brilho" },
          ],
        },
      ],
    },
    {
      title: "Física e jogos",
      sections: [
        {
          title: "Física",
          topics: [
            { planned: "Por que usar um motor de física" },
            { planned: "Rapier com Three.js" },
            { planned: "cannon-es e outras opções" },
            { planned: "Corpos, formas e massa" },
            { planned: "Sincronizar física e desenho" },
            { planned: "Colisões e sensores" },
            { planned: "Juntas: portas, correntes e rodas" },
            { planned: "Personagem que anda e pula" },
            { planned: "Carro" },
          ],
        },
        {
          title: "Jogos",
          topics: [
            { planned: "O ciclo de um jogo" },
            { planned: "Colisão sem motor: Octree e BVH" },
            { planned: "Personagem em terceira pessoa" },
            { planned: "Inimigos que perseguem" },
            { planned: "Achar o caminho (navmesh)" },
            { planned: "Mundo de blocos" },
            { planned: "Placar, fases e estado" },
            { planned: "Multijogador com WebSocket" },
          ],
        },
      ],
    },
    {
      title: "Shaders com GLSL",
      sections: [
        {
          title: "Começar",
          topics: [
            { planned: "O que é um shader" },
            { planned: "Vertex e fragment" },
            { planned: "ShaderMaterial e RawShaderMaterial" },
            { planned: "Uniforms, attributes e varyings" },
            { planned: "GLSL: tipos e funções" },
            { planned: "Depurar um shader" },
          ],
        },
        {
          title: "Criar",
          topics: [
            { planned: "Formas e padrões com matemática" },
            { planned: "Ruído: nuvens, mármore e fogo" },
            { planned: "Mexer nos vértices: bandeira e ondas" },
            { planned: "Luz e Fresnel" },
            { planned: "Mudar um material pronto com onBeforeCompile" },
            { planned: "Raymarching e distâncias (SDF)" },
          ],
        },
      ],
    },
    {
      title: "WebGPU e TSL",
      sections: [
        {
          title: "WebGPURenderer",
          topics: [
            { planned: "O que muda com o WebGPU" },
            { planned: "Trocar o renderizador" },
            { planned: "Quando o navegador não tem WebGPU" },
            { planned: "Do WebGLRenderer para o WebGPURenderer" },
          ],
        },
        {
          title: "TSL: shaders em JavaScript",
          topics: [
            { planned: "A ideia dos nós" },
            { planned: "O primeiro material com nós" },
            { planned: "Uniforms, attributes e varyings no TSL" },
            { planned: "Condições, laços e funções" },
            { planned: "Texturas e ruído no TSL" },
            { planned: "Mexer nos vértices com TSL" },
            { planned: "Depurar com o Inspector" },
            { planned: "Converter GLSL para TSL" },
          ],
        },
        {
          title: "Computação na GPU",
          topics: [
            { planned: "Compute shaders" },
            { planned: "Um milhão de partículas" },
            { planned: "Storage buffers" },
            { planned: "Simular tecido e multidões" },
          ],
        },
      ],
    },
    {
      title: "Pós-processamento",
      sections: [
        {
          title: "Com WebGL",
          topics: [
            { planned: "EffectComposer e passes" },
            { planned: "Bloom: o brilho" },
            { planned: "Suavizar serrilhado: FXAA, SMAA e MSAA" },
            { planned: "Oclusão ambiente" },
            { planned: "Profundidade de campo" },
            { planned: "Contorno em objetos" },
            { planned: "Criar o seu próprio efeito" },
          ],
        },
        {
          title: "Com WebGPU",
          topics: [
            { planned: "RenderPipeline e nós de efeito" },
            { planned: "Várias saídas de uma vez (MRT)" },
            { planned: "Reflexos e iluminação global na tela" },
            { planned: "Upscaling: desenhar menor e mostrar maior" },
          ],
        },
        {
          title: "Render targets",
          topics: [
            { planned: "Desenhar em uma textura" },
            { planned: "Espelhos, portais e câmeras de segurança" },
            { planned: "Tirar foto da cena" },
            { planned: "Gravar vídeo da cena" },
          ],
        },
      ],
    },
    {
      title: "Desempenho",
      sections: [
        {
          title: "Medir",
          topics: [
            { planned: "Quadros por segundo e tempo de quadro" },
            { planned: "renderer.info e Stats" },
            { planned: "Ferramentas: Spector.js e DevTools" },
            { planned: "Gargalo de CPU ou de GPU?" },
          ],
        },
        {
          title: "Desenhar menos",
          topics: [
            { planned: "Draw calls: o custo de cada pedido" },
            { planned: "InstancedMesh: mil cópias em um pedido" },
            { planned: "BatchedMesh: formas diferentes em um pedido" },
            { planned: "LOD: menos detalhe de longe" },
            { planned: "Frustum culling e objetos escondidos" },
            { planned: "Desenhar só quando algo muda" },
          ],
        },
        {
          title: "Pesar menos",
          topics: [
            { planned: "Liberar memória com dispose" },
            { planned: "Orçamento de triângulos e texturas" },
            { planned: "Desempenho no celular" },
            { planned: "Cena em Web Worker com OffscreenCanvas" },
            { planned: "Compilar shaders antes de mostrar" },
            { planned: "Resolução que se adapta" },
            { planned: "Contexto perdido: recuperar a tela" },
            { planned: "Checklist de desempenho" },
          ],
        },
      ],
    },
    {
      title: "React Three Fiber e outros frameworks",
      sections: [
        {
          title: "React Three Fiber",
          topics: [
            { planned: "O que é o React Three Fiber" },
            { planned: "Canvas e a primeira cena" },
            { planned: "useFrame e useThree" },
            { planned: "Eventos nos objetos" },
            { planned: "Carregar modelos com useGLTF" },
            { planned: "Drei: as peças prontas" },
            { planned: "Física com react-three-rapier" },
            { planned: "Efeitos com react-postprocessing" },
            { planned: "Estado com Zustand" },
            { planned: "Erros de desempenho no R3F" },
            { planned: "Next.js com Three.js" },
          ],
        },
        {
          title: "Outros caminhos",
          topics: [
            { planned: "Vue com TresJS" },
            { planned: "Svelte com Threlte" },
            { planned: "Angular com Three.js" },
            { planned: "React Native com Three.js" },
            { planned: "model-viewer: 3D sem programar a cena" },
          ],
        },
      ],
    },
    {
      title: "Realidade virtual e aumentada",
      sections: [
        {
          title: "WebXR",
          topics: [
            { planned: "VR, AR e WebXR" },
            { planned: "Onde funciona e como testar sem óculos" },
            { planned: "A primeira cena em VR" },
            { planned: "Controles e mãos" },
            { planned: "Andar sem enjoar" },
            { planned: "A primeira cena em AR" },
            { planned: "Colocar um móvel na sala" },
            { planned: "Ver no iPhone com Quick Look" },
            { planned: "Desempenho em óculos" },
          ],
        },
      ],
    },
    {
      title: "Mapas, dados e mundo real",
      sections: [
        {
          title: "Usos profissionais",
          topics: [
            { planned: "Gráficos em 3D" },
            { planned: "Globo com dados" },
            { planned: "Three.js com mapas" },
            { planned: "Cidades e terrenos com 3D Tiles" },
            { planned: "Plantas e prédios (BIM e IFC)" },
            { planned: "Configurador de produto" },
            { planned: "Gêmeo digital" },
            { planned: "Cenas criadas com ajuda de IA" },
          ],
        },
      ],
    },
    {
      title: "Projeto profissional",
      sections: [
        {
          title: "Arquitetura",
          topics: [
            { planned: "Organizar um projeto grande" },
            { planned: "Separar regra e cena" },
            { planned: "Gerenciar arquivos e carregamento" },
            { planned: "Um editor de cena simples" },
          ],
        },
        {
          title: "Qualidade e entrega",
          topics: [
            { planned: "Testar código 3D" },
            { planned: "Comparar imagens da cena" },
            { planned: "Publicar modelos e texturas com CDN" },
            { planned: "Cabeçalhos, CORS e CSP" },
            { planned: "Atualizar de versão sem quebrar" },
            { planned: "Erros comuns em produção" },
            { planned: "Portfólio 3D: do plano ao ar" },
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          topics: [
            { planned: "Glossário do 3D" },
            { planned: "Cheat sheet da cena" },
            { planned: "Cheat sheet de materiais e luzes" },
            { planned: "Cheat sheet de TSL e GLSL" },
            { planned: "Cheat sheet de desempenho" },
            { planned: "Erros mais comuns e como resolver" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "vitrine-3d-com-threejs",
            "vitrine-3d-com-threejs-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "vitrine-3d-com-threejs-carregamento",
            "vitrine-3d-com-threejs-luz",
            "vitrine-3d-com-threejs-gestos",
            "vitrine-3d-com-threejs-loja",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "vitrine-3d-com-threejs-desempenho",
            "vitrine-3d-com-threejs-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  redis: [
    {
      title: "O Começo de Tudo: Fundamentos do Redis",
      sections: [
        {
          title: "O que é Redis?",
          topics: [
            { planned: "Um banco que vive na memória" },
            { planned: "Redis e banco relacional: papéis diferentes" },
            { planned: "Casos de uso" },
            { planned: "Quando não usar Redis" },
          ],
        },
        {
          title: "Características-Chave",
          topics: [
            { planned: "Uma thread para os comandos" },
            { planned: "Operações atômicas" },
            { planned: "Persistência opcional" },
            { planned: "Por que é rápido" },
            { planned: "Licenças e versões" },
          ],
        },
        {
          title: "Instalando o Redis",
          topics: [
            { planned: "Instalar no Linux e no macOS" },
            { planned: "Redis no Windows com WSL ou Docker" },
            { planned: "Conectar com redis-cli" },
            { planned: "O arquivo redis.conf" },
            { planned: "Redis Insight: ver os dados na tela" },
          ],
        },
      ],
    },
    {
      title: "Chaves, Tipos e Comandos: O ABC do Redis",
      sections: [
        {
          title: "Tipos de Dados",
          topics: [
            "estruturas-do-redis",
            { planned: "Strings e contadores" },
            { planned: "Hashes" },
            { planned: "Listas" },
            { planned: "Sets" },
            { planned: "Sorted Sets" },
            { planned: "Streams" },
            { planned: "Bitmaps e HyperLogLog" },
            { planned: "Geoespacial" },
            { planned: "JSON" },
            { planned: "Busca e conjuntos de vetores" },
          ],
        },
        {
          title: "Comandos Básicos e Interação",
          topics: [
            { planned: "SET, GET, DEL e EXISTS" },
            { planned: "Nomear chaves" },
            { planned: "INCR e DECR" },
            { planned: "SCAN: percorrer sem travar" },
            { planned: "TYPE e OBJECT" },
            { planned: "Vários bancos numerados, e por que evitar" },
          ],
        },
        {
          title: "TTL e Expiração",
          topics: [
            "chaves-e-expiracao-no-redis",
            { planned: "EXPIRE, TTL e PERSIST" },
            { planned: "SET com EX, NX e XX" },
            { planned: "Expiração em campos de hash" },
            { planned: "Como o Redis apaga chaves vencidas" },
          ],
        },
      ],
    },
    {
      title: "Redis na Prática: Aplicações Comuns",
      sections: [
        {
          title: "Cache de Requisições",
          topics: [
            "cache-com-ttl-e-estrategias",
            { planned: "Cache-aside, write-through e write-behind" },
            { planned: "Invalidar o cache" },
            { planned: "Cache stampede: todos ao mesmo tempo" },
            { planned: "Guardar respostas que não existem" },
          ],
        },
        {
          title: "Sessões de Usuário",
          topics: [
            "sessoes-de-usuario-no-redis",
            { planned: "Sair de todos os aparelhos" },
            { planned: "Carrinho de compras temporário" },
          ],
        },
        {
          title: "Filas e Mensageria",
          topics: [
            "filas-com-listas-e-streams",
            { planned: "Pub/Sub" },
            { planned: "Grupos de consumidores" },
            { planned: "Trava distribuída" },
          ],
        },
        {
          title: "Sistemas de Ranking",
          topics: [
            "ranking-com-sorted-sets",
            { planned: "Ranking por semana e por mês" },
            { planned: "Posição de um jogador e vizinhos" },
          ],
        },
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
            { planned: "Quanto se pode perder em cada modo" },
            { planned: "Escolher a persistência certa" },
          ],
        },
        {
          title: "Backup e Restore",
          topics: [
            { planned: "Dump manual (SAVE, BGSAVE)" },
            { planned: "Restauração do dump.rdb e dos arquivos AOF" },
            { planned: "Agendar cópias e testar a restauração" },
            { planned: "Mover dados entre servidores" },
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
        {
          title: "Transações e Pipelining",
          topics: [
            { planned: "Pipelining" },
            { planned: "Transações com MULTI e EXEC" },
            { planned: "WATCH: trava otimista" },
          ],
        },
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
            { planned: "Como escolher" },
            { planned: "Perguntas comuns em entrevistas" },
            { planned: "Cheat sheet do Redis" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "leilao-com-redis",
            "leilao-com-redis-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "leilao-com-redis-lances",
            "leilao-com-redis-cronometro",
            "leilao-com-redis-vendas",
            "leilao-com-redis-vitrine",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "leilao-com-redis-desempenho",
            "leilao-com-redis-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "notas-fiscais-com-bullmq",
            "notas-fiscais-com-bullmq-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "notas-fiscais-com-bullmq-fluxo",
            "notas-fiscais-com-bullmq-vez",
            "notas-fiscais-com-bullmq-limite",
            "notas-fiscais-com-bullmq-quedas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "notas-fiscais-com-bullmq-desempenho",
            "notas-fiscais-com-bullmq-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "pizzarias-com-rabbitmq",
            "pizzarias-com-rabbitmq-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "pizzarias-com-rabbitmq-saga",
            "pizzarias-com-rabbitmq-recibos",
            "pizzarias-com-rabbitmq-esperas",
            "pizzarias-com-rabbitmq-cluster",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "pizzarias-com-rabbitmq-desempenho",
            "pizzarias-com-rabbitmq-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "quadro-branco-com-websocket",
            "quadro-branco-com-websocket-mensagens",
          ],
        },
        {
          title: "A construção",
          topics: [
            "quadro-branco-com-websocket-ordem",
            "quadro-branco-com-websocket-queda",
            "quadro-branco-com-websocket-tela",
            "quadro-branco-com-websocket-freios",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "quadro-branco-com-websocket-desempenho",
            "quadro-branco-com-websocket-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "frota-de-entregas-com-grpc",
            "frota-de-entregas-com-grpc-contrato",
            "frota-de-entregas-com-grpc-evolucao",
          ],
        },
        {
          title: "A construção",
          topics: [
            "frota-de-entregas-com-grpc-dominio",
            "frota-de-entregas-com-grpc-posicoes",
            "frota-de-entregas-com-grpc-prazos",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "frota-de-entregas-com-grpc-desempenho",
            "frota-de-entregas-com-grpc-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "catalogo-de-filmes-com-graphql",
            "catalogo-de-filmes-com-graphql-schema",
          ],
        },
        {
          title: "A construção",
          topics: [
            "catalogo-de-filmes-com-graphql-lotes",
            "catalogo-de-filmes-com-graphql-paginas",
            "catalogo-de-filmes-com-graphql-permissoes",
            "catalogo-de-filmes-com-graphql-limites",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "catalogo-de-filmes-com-graphql-desempenho",
            "catalogo-de-filmes-com-graphql-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "livro-caixa-em-sql",
            "livro-caixa-em-sql-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "livro-caixa-em-sql-partidas-dobradas",
            "livro-caixa-em-sql-transferencias",
            "livro-caixa-em-sql-extrato",
            "livro-caixa-em-sql-suspeitas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "livro-caixa-em-sql-desempenho",
            "livro-caixa-em-sql-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "agenda-com-postgresql",
            "agenda-com-postgresql-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "agenda-com-postgresql-horarios",
            "agenda-com-postgresql-isolamento",
            "agenda-com-postgresql-particoes",
            "agenda-com-postgresql-lembretes",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "agenda-com-postgresql-desempenho",
            "agenda-com-postgresql-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  mongodb: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "Conhecer o MongoDB",
          topics: [
            { planned: "O que é o MongoDB e onde ele é usado" },
            { planned: "Banco de documentos e banco de tabelas: a diferença" },
            { planned: "Quando usar e quando não usar" },
            "documentos-e-colecoes",
            { planned: "Como o MongoDB funciona por dentro, sem susto" },
            { planned: "Versões, edições e licença" },
          ],
        },
        {
          title: "Preparar o computador",
          topics: [
            { planned: "Subir o MongoDB com Docker" },
            { planned: "Instalar no Windows, macOS e Linux" },
            { planned: "Criar um banco grátis no Atlas" },
            { planned: "mongosh: conversar com o banco pelo terminal" },
            { planned: "Compass: ver os dados em janelas" },
            { planned: "MongoDB no VS Code" },
            { planned: "A string de conexão, parte por parte" },
          ],
        },
        {
          title: "O primeiro banco",
          topics: [
            { planned: "Criar banco e coleção" },
            { planned: "Guardar e buscar o primeiro documento" },
            { planned: "Importar e exportar: mongoimport e mongoexport" },
            { planned: "Carregar dados de exemplo para treinar" },
            { planned: "Como ler uma mensagem de erro" },
          ],
        },
      ],
    },
    {
      title: "Documentos e tipos",
      sections: [
        {
          title: "BSON",
          topics: [
            { planned: "JSON e BSON: o que muda" },
            { planned: "ObjectId: a etiqueta que nasce pronta" },
            { planned: "Escolher o próprio _id" },
            { planned: "Textos, números e booleanos" },
            { planned: "Decimal128: dinheiro sem erro" },
            { planned: "Datas e fuso horário" },
            { planned: "null, campo vazio e campo que não existe" },
            { planned: "Dados binários e UUID" },
          ],
        },
        {
          title: "A forma do documento",
          topics: [
            { planned: "Documentos dentro de documentos" },
            { planned: "Arrays" },
            { planned: "O limite de 16 MB" },
            { planned: "Nomes de campos e de coleções" },
            { planned: "Coleções limitadas (capped)" },
            { planned: "Coleções agrupadas pela chave (clustered)" },
          ],
        },
      ],
    },
    {
      title: "Gravar, alterar e apagar",
      sections: [
        {
          title: "Inserir",
          topics: [
            { planned: "insertOne e insertMany" },
            { planned: "Inserção em ordem e fora de ordem" },
            { planned: "Chave duplicada: entender o erro 11000" },
          ],
        },
        {
          title: "Alterar",
          topics: [
            { planned: "updateOne, updateMany e replaceOne" },
            { planned: "$set, $unset e $rename" },
            { planned: "$inc, $mul, $min e $max" },
            { planned: "$currentDate e datas automáticas" },
            { planned: "Upsert: altera ou cria" },
            { planned: "findOneAndUpdate: altera e devolve" },
            { planned: "Atualizar com pipeline de agregação" },
          ],
        },
        {
          title: "Alterar arrays",
          topics: [
            { planned: "$push, $addToSet e $each" },
            { planned: "$pull, $pop e $pullAll" },
            { planned: "O operador posicional $" },
            { planned: "$[] e arrayFilters: mudar só alguns itens" },
            { planned: "Manter só os últimos com $slice" },
          ],
        },
        {
          title: "Apagar e agrupar",
          topics: [
            { planned: "deleteOne e deleteMany" },
            { planned: "Apagar de verdade ou marcar como apagado" },
            { planned: "bulkWrite: muitas operações em uma viagem" },
            { planned: "Escrita atômica em um documento" },
          ],
        },
      ],
    },
    {
      title: "Buscar dados",
      sections: [
        {
          title: "A busca básica",
          topics: [
            { planned: "find e findOne" },
            { planned: "Comparar: $eq, $ne, $gt, $lt, $in e $nin" },
            { planned: "Combinar: $and, $or, $not e $nor" },
            { planned: "Campo existe? $exists e $type" },
            { planned: "Projeção: trazer só o necessário" },
            { planned: "Ordenar, limitar e pular" },
            { planned: "Contar: countDocuments e estimatedDocumentCount" },
            { planned: "distinct: valores sem repetição" },
          ],
        },
        {
          title: "Buscar dentro",
          topics: [
            { planned: "Campos de documentos aninhados" },
            { planned: "Buscar em arrays" },
            { planned: "$elemMatch: tudo no mesmo item" },
            { planned: "$all e $size" },
            { planned: "Texto com expressões regulares" },
            { planned: "$expr: comparar dois campos" },
            { planned: "Maiúsculas, acentos e collation" },
          ],
        },
        {
          title: "Percorrer resultados",
          topics: [
            { planned: "O cursor e os lotes" },
            { planned: "Paginação com skip e por que ela fica lenta" },
            { planned: "Paginação por cursor" },
            { planned: "Prazo para a consulta: maxTimeMS" },
            { planned: "Erros comuns nas buscas" },
          ],
        },
      ],
    },
    {
      title: "Modelagem de dados",
      sections: [
        {
          title: "Pensar em documentos",
          topics: [
            "modelagem-de-documentos",
            { planned: "Modelar a partir das telas e das consultas" },
            { planned: "Embutir ou referenciar" },
            { planned: "Um para um" },
            { planned: "Um para poucos, muitos e milhões" },
            { planned: "Muitos para muitos" },
            { planned: "Repetir dados de propósito" },
            { planned: "Sair do SQL: de tabelas para documentos" },
          ],
        },
        {
          title: "Padrões de modelagem",
          topics: [
            { planned: "Atributo (attribute)" },
            { planned: "Balde (bucket)" },
            { planned: "Valor calculado (computed)" },
            { planned: "Referência estendida (extended reference)" },
            { planned: "Subconjunto (subset)" },
            { planned: "Exceção (outlier)" },
            { planned: "Polimórfico e coleção única" },
            { planned: "Árvores e hierarquias" },
            { planned: "Versão do documento e versão do esquema" },
            { planned: "Arquivo morto" },
          ],
        },
        {
          title: "Manter a ordem",
          topics: [
            { planned: "Validação com JSON Schema" },
            { planned: "Regras em coleções que já têm dados" },
            { planned: "Migrar o formato sem parar o sistema" },
            { planned: "Arrays sem limite e documentos enormes" },
            { planned: "Coleções demais e outros erros de modelagem" },
            { planned: "Modelar uma loja, do zero ao fim" },
            { planned: "Modelar uma rede social" },
            { planned: "Modelar um sistema para muitos clientes (multi-tenant)" },
          ],
        },
      ],
    },
    {
      title: "Índices",
      sections: [
        {
          title: "Entender",
          topics: [
            { planned: "O que é um índice e quanto ele custa" },
            { planned: "Índice simples" },
            { planned: "Índice composto" },
            { planned: "A regra ESR: igualdade, ordenação e intervalo" },
            { planned: "Índice em arrays (multikey)" },
            { planned: "Índice único" },
            { planned: "Consulta coberta" },
          ],
        },
        {
          title: "Índices especiais",
          topics: [
            { planned: "Índice parcial e índice esparso" },
            { planned: "TTL: apagar sozinho depois de um tempo" },
            { planned: "Índice de texto" },
            { planned: "Índice com hash" },
            { planned: "Índice curinga (wildcard)" },
            { planned: "Índices geoespaciais" },
            { planned: "Índice com collation" },
          ],
        },
        {
          title: "Cuidar dos índices",
          topics: [
            { planned: "Ler o plano com explain" },
            { planned: "IXSCAN, COLLSCAN e outras etapas" },
            { planned: "Como o banco escolhe o plano" },
            { planned: "Criar índice com o sistema no ar" },
            { planned: "Esconder antes de apagar" },
            { planned: "Achar índices sem uso" },
            { planned: "Quantos índices são demais" },
          ],
        },
      ],
    },
    {
      title: "Agregação",
      sections: [
        {
          title: "O pipeline",
          topics: [
            "pipeline-de-agregacao",
            { planned: "$match e $project" },
            { planned: "$set, $unset e $replaceRoot" },
            { planned: "$sort, $limit e $skip" },
            { planned: "$group e os acumuladores" },
            { planned: "$count e $sortByCount" },
            { planned: "$unwind: abrir um array" },
          ],
        },
        {
          title: "Cruzar e separar",
          topics: [
            { planned: "$lookup: juntar coleções" },
            { planned: "$lookup com pipeline" },
            { planned: "$graphLookup: seguir relações" },
            { planned: "$unionWith: empilhar coleções" },
            { planned: "$facet: vários resultados de uma vez" },
            { planned: "$bucket e $bucketAuto: faixas" },
          ],
        },
        {
          title: "Expressões",
          topics: [
            { planned: "Condições: $cond, $switch e $ifNull" },
            { planned: "Textos: juntar, cortar e trocar" },
            { planned: "Datas: extrair, truncar e somar" },
            { planned: "Arrays: $map, $filter e $reduce" },
            { planned: "Conversão de tipos" },
            { planned: "Funções de janela: ranking e média móvel" },
            { planned: "$densify e $fill: completar buracos" },
          ],
        },
        {
          title: "Guardar e acelerar",
          topics: [
            { planned: "$merge e $out: gravar o resultado" },
            { planned: "Views" },
            { planned: "Views materializadas sob demanda" },
            { planned: "A ordem das etapas e o uso de índices" },
            { planned: "Limite de memória e uso de disco" },
            { planned: "$sample: sortear documentos" },
            { planned: "Relatório de vendas, passo a passo" },
          ],
        },
      ],
    },
    {
      title: "Transações e consistência",
      sections: [
        {
          title: "Garantias",
          topics: [
            { planned: "O que é atômico no MongoDB" },
            { planned: "Write concern: quantos confirmaram" },
            { planned: "Read concern: o que posso ler" },
            { planned: "Read preference: de quem eu leio" },
            { planned: "Sessões e leitura das próprias escritas" },
            { planned: "Retryable writes e retryable reads" },
          ],
        },
        {
          title: "Transações",
          topics: [
            { planned: "Quando uma transação é mesmo necessária" },
            { planned: "Transação com vários documentos" },
            { planned: "Conflito de escrita e nova tentativa" },
            { planned: "Limites e custo das transações" },
            { planned: "Idempotência com chave única" },
            { planned: "Controle de versão otimista" },
            { planned: "Outbox com MongoDB" },
          ],
        },
      ],
    },
    {
      title: "MongoDB no código",
      sections: [
        {
          title: "Node.js",
          topics: [
            { planned: "O driver oficial do Node.js" },
            { planned: "Conexão, pool e quando fechar" },
            { planned: "Tipos com TypeScript" },
            { planned: "Mongoose: esquema e modelo" },
            { planned: "Mongoose: validação, middleware e virtuals" },
            { planned: "populate e o custo escondido" },
            { planned: "Prisma com MongoDB" },
            { planned: "NestJS com MongoDB" },
            { planned: "Next.js e funções serverless com MongoDB" },
          ],
        },
        {
          title: "Outras linguagens",
          topics: [
            { planned: "MongoDB com Python" },
            { planned: "MongoDB com Java e Spring Data" },
            { planned: "MongoDB com PHP e Laravel" },
            { planned: "MongoDB com Go" },
            { planned: "MongoDB com C# e .NET" },
            { planned: "MongoDB com Rust" },
          ],
        },
        {
          title: "Código que dura",
          topics: [
            { planned: "Repositório: isolar o banco da regra" },
            { planned: "Erros, prazos e novas tentativas" },
            { planned: "Migrações de dados versionadas" },
            { planned: "Testar com Testcontainers" },
            { planned: "Dados falsos para desenvolvimento" },
          ],
        },
      ],
    },
    {
      title: "Recursos especiais",
      sections: [
        {
          title: "Tempo real e tempo",
          topics: [
            { planned: "Change streams: ouvir mudanças" },
            { planned: "Continuar de onde parou: resume token" },
            { planned: "Antes e depois da mudança" },
            { planned: "Coleções de séries temporais" },
            { planned: "Consultar e expirar séries temporais" },
          ],
        },
        {
          title: "Arquivos e mapas",
          topics: [
            { planned: "GridFS: arquivos grandes" },
            { planned: "Guardar arquivos no banco ou fora dele" },
            { planned: "Pontos, linhas e áreas com GeoJSON" },
            { planned: "Achar o mais perto: $near e $geoNear" },
            { planned: "Dentro de uma área: $geoWithin" },
          ],
        },
      ],
    },
    {
      title: "Busca e inteligência artificial",
      sections: [
        {
          title: "Busca por texto",
          topics: [
            { planned: "Índice de texto ou MongoDB Search?" },
            { planned: "Criar um índice de busca" },
            { planned: "$search: relevância e pontuação" },
            { planned: "Analisadores e português" },
            { planned: "Autocompletar e erro de digitação" },
            { planned: "Destaques, filtros e facetas" },
            { planned: "Busca no servidor próprio com mongot" },
          ],
        },
        {
          title: "Busca por significado",
          topics: [
            { planned: "Embeddings, sem mistério" },
            { planned: "Índice vetorial" },
            { planned: "$vectorSearch: achar parecidos" },
            { planned: "Filtrar antes da busca vetorial" },
            { planned: "Quantização: vetores menores" },
            { planned: "Busca híbrida: $rankFusion e $scoreFusion" },
            { planned: "RAG com MongoDB" },
            { planned: "Memória para agentes de IA" },
            { planned: "Servidor MCP do MongoDB" },
          ],
        },
      ],
    },
    {
      title: "Alta disponibilidade",
      sections: [
        {
          title: "Réplicas",
          topics: [
            "replica-set",
            { planned: "Montar um replica set no computador" },
            { planned: "O oplog" },
            { planned: "Eleição e troca de primário" },
            { planned: "Prioridade, votos e árbitro" },
            { planned: "Membros ocultos e com atraso" },
            { planned: "Ler dos secundários com cuidado" },
            { planned: "Atraso de replicação" },
            { planned: "Quando a rede se divide" },
            { planned: "Manutenção sem parar" },
          ],
        },
        {
          title: "Fragmentação",
          topics: [
            { planned: "Sharding: dividir os dados" },
            { planned: "As peças: mongos, config servers e shards" },
            { planned: "Escolher a shard key" },
            { planned: "Hash, intervalo e zonas" },
            { planned: "Chunks e balanceador" },
            { planned: "Consulta direcionada e consulta espalhada" },
            { planned: "Trocar a shard key com reshardCollection" },
            { planned: "Mover coleções e desfazer a fragmentação" },
            { planned: "Preciso mesmo de sharding?" },
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          title: "Quem entra",
          topics: [
            { planned: "Ligar a autenticação" },
            { planned: "Usuários e papéis" },
            { planned: "Papéis sob medida" },
            { planned: "SCRAM, X.509, LDAP e OIDC" },
            { planned: "Rede: bindIp, firewall e acesso privado" },
            { planned: "TLS nas conexões" },
          ],
        },
        {
          title: "Proteger os dados",
          topics: [
            { planned: "Injeção de NoSQL e como evitar" },
            { planned: "Criptografia em repouso" },
            { planned: "Criptografia de campo no cliente" },
            { planned: "Queryable Encryption: buscar sem abrir" },
            { planned: "Auditoria" },
            { planned: "LGPD: guardar, mostrar e apagar dados pessoais" },
            { planned: "Checklist de segurança" },
          ],
        },
      ],
    },
    {
      title: "Desempenho",
      sections: [
        {
          title: "Como o motor trabalha",
          topics: [
            { planned: "WiredTiger: cache, páginas e disco" },
            { planned: "Journal e checkpoints" },
            { planned: "Compressão" },
            { planned: "Working set: o que precisa caber na memória" },
            { planned: "Tickets, filas e concorrência" },
          ],
        },
        {
          title: "Achar o lento",
          topics: [
            { planned: "Profiler" },
            { planned: "$queryStats: as consultas mais pesadas" },
            { planned: "mongostat e mongotop" },
            { planned: "currentOp e killOp" },
            { planned: "Log de consultas lentas" },
            { planned: "Query settings: orientar o plano sem mudar o código" },
          ],
        },
        {
          title: "Melhorar",
          topics: [
            { planned: "Paginação que não fica lenta" },
            { planned: "Contagens rápidas" },
            { planned: "Escritas em grande volume" },
            { planned: "Tamanho do pool de conexões" },
            { planned: "Prazos e proteção contra sobrecarga" },
            { planned: "Cache na frente do MongoDB" },
            { planned: "Teste de carga com números de verdade" },
            { planned: "Checklist de desempenho" },
          ],
        },
      ],
    },
    {
      title: "Operação",
      sections: [
        {
          title: "Instalar em produção",
          topics: [
            { planned: "O arquivo mongod.conf" },
            { planned: "Ajustes do Linux para o MongoDB" },
            { planned: "Docker Compose com replica set" },
            { planned: "MongoDB no Kubernetes com operador" },
            { planned: "Quanto de memória, disco e CPU" },
          ],
        },
        {
          title: "Guardar e recuperar",
          topics: [
            { planned: "mongodump e mongorestore" },
            { planned: "Snapshot de disco" },
            { planned: "Voltar a um ponto no tempo" },
            { planned: "Ensaiar a restauração" },
          ],
        },
        {
          title: "Acompanhar",
          topics: [
            { planned: "Métricas que importam" },
            { planned: "MongoDB com Prometheus e Grafana" },
            { planned: "Alertas úteis" },
            { planned: "Logs em JSON" },
            { planned: "Atualizar de versão: FCV e rolling upgrade" },
            { planned: "Diagnóstico de um banco lento" },
            { planned: "Erros comuns em produção" },
          ],
        },
      ],
    },
    {
      title: "MongoDB Atlas",
      sections: [
        {
          title: "Começar no Atlas",
          topics: [
            { planned: "Organização, projeto e cluster" },
            { planned: "Free, Flex e dedicado: qual escolher" },
            { planned: "Quanto custa o Atlas" },
            { planned: "Acesso de rede e usuários" },
            { planned: "Atlas CLI" },
          ],
        },
        {
          title: "Usar bem",
          topics: [
            { planned: "Backup no Atlas" },
            { planned: "Escalar sozinho" },
            { planned: "Performance Advisor" },
            { planned: "Alertas no Atlas" },
            { planned: "Cluster em várias regiões" },
            { planned: "Arquivar dados velhos com Online Archive" },
            { planned: "Stream Processing" },
            { planned: "Atlas com Terraform" },
            { planned: "Migrar para o Atlas" },
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          topics: [
            { planned: "Glossário do MongoDB" },
            { planned: "SQL e MongoDB lado a lado" },
            { planned: "Cheat sheet de consultas" },
            { planned: "Cheat sheet de atualização" },
            { planned: "Cheat sheet de agregação" },
            { planned: "Cheat sheet de índices" },
            { planned: "Cheat sheet de administração" },
            { planned: "Erros mais comuns e como resolver" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "loja-com-mongodb",
            "loja-com-mongodb-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "loja-com-mongodb-fichas",
            "loja-com-mongodb-busca",
            "loja-com-mongodb-estoque",
            "loja-com-mongodb-ao-vivo",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "loja-com-mongodb-desempenho",
            "loja-com-mongodb-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "mare-em-ci-cd",
            "mare-em-ci-cd-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "mare-em-ci-cd-cache",
            "mare-em-ci-cd-ordem",
            "mare-em-ci-cd-pacote",
            "mare-em-ci-cd-publicacao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "mare-em-ci-cd-desempenho",
            "mare-em-ci-cd-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "hortas-no-github-actions",
            "hortas-no-github-actions-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "hortas-no-github-actions-matriz",
            "hortas-no-github-actions-reutilizavel",
            "hortas-no-github-actions-seguranca",
            "hortas-no-github-actions-publicacao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "hortas-no-github-actions-desempenho",
            "hortas-no-github-actions-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "floricultura-com-argo-cd",
            "floricultura-com-argo-cd-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "floricultura-com-argo-cd-ambientes",
            "floricultura-com-argo-cd-promocao",
            "floricultura-com-argo-cd-canario",
            "floricultura-com-argo-cd-acidentes",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "floricultura-com-argo-cd-desempenho",
            "floricultura-com-argo-cd-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "condominio-com-docker",
            "condominio-com-docker-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "condominio-com-docker-imagens",
            "condominio-com-docker-portaria",
            "condominio-com-docker-avisador",
            "condominio-com-docker-atualizacao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "condominio-com-docker-desempenho",
            "condominio-com-docker-testes-e-entrega",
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "promocao-com-kubernetes",
            "promocao-com-kubernetes-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "promocao-com-kubernetes-loja",
            "promocao-com-kubernetes-pico",
            "promocao-com-kubernetes-atualizacao",
            "promocao-com-kubernetes-quedas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "promocao-com-kubernetes-desempenho",
            "promocao-com-kubernetes-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  terraform: [
    {
      title: "Fundamentos de Infrastructure as Code",
      sections: [
        {
          topics: [
            "infraestrutura-como-codigo",
            { planned: "Declarativo e imperativo" },
            { planned: "O que é o Terraform e como ele funciona" },
            { planned: "Terraform e OpenTofu" },
            { planned: "Terraform, CloudFormation, Pulumi e Ansible: quando usar cada um" },
            { planned: "Instalar o Terraform" },
            { planned: "O primeiro recurso, do código à nuvem" },
            { planned: "Idempotência na infraestrutura" },
            { planned: "Desvio de configuração (drift)" },
          ],
        },
      ],
    },
    {
      title: "HCL e configuração",
      sections: [
        {
          topics: [
            { planned: "A sintaxe do HCL: blocos e argumentos" },
            { planned: "Variáveis de entrada" },
            { planned: "Tipos: string, number, bool, list, map e object" },
            { planned: "Arquivos .tfvars e ordem de precedência" },
            { planned: "Locals" },
            { planned: "Outputs" },
            { planned: "Expressões e condicionais" },
            { planned: "Funções embutidas" },
            { planned: "for e expressões splat" },
            { planned: "Validação de variáveis" },
            { planned: "Valores sensíveis e efêmeros" },
            { planned: "Organizar os arquivos .tf" },
          ],
        },
      ],
    },
    {
      title: "Providers, resources e data sources",
      sections: [
        {
          topics: [
            { planned: "O que é um provider" },
            { planned: "Versões e o arquivo de lock" },
            { planned: "Várias configurações do mesmo provider (alias)" },
            { planned: "Resources" },
            { planned: "Data sources" },
            { planned: "Dependências implícitas e depends_on" },
            { planned: "count e for_each" },
            { planned: "Blocos dynamic" },
            { planned: "lifecycle: create_before_destroy, prevent_destroy e ignore_changes" },
            { planned: "Provisioners, e por que evitar" },
            { planned: "Recursos efêmeros e argumentos write-only" },
          ],
        },
      ],
    },
    {
      title: "CLI e ciclo de execução",
      sections: [
        {
          topics: [
            { planned: "terraform init" },
            { planned: "terraform fmt e validate" },
            { planned: "terraform plan: ler o plano" },
            { planned: "terraform apply" },
            { planned: "terraform destroy" },
            { planned: "terraform show e output" },
            { planned: "terraform console" },
            { planned: "-target e -replace: usar com cuidado" },
            { planned: "O grafo de dependências" },
            { planned: "Autocompletar e atalhos" },
          ],
        },
      ],
    },
    {
      title: "State, backends e locking",
      sections: [
        {
          topics: [
            "estado-do-terraform",
            { planned: "O que o state guarda" },
            { planned: "Backend local e backend remoto" },
            { planned: "Backend no S3 com trava nativa" },
            { planned: "Backends no GCS e no Azure Storage" },
            { planned: "HCP Terraform" },
            { planned: "Trava do state (locking)" },
            { planned: "Comandos de state: list, show, mv e rm" },
            { planned: "Importar recursos existentes" },
            { planned: "Blocos moved e removed" },
            { planned: "Segredos dentro do state" },
            { planned: "Recuperar um state perdido" },
          ],
        },
      ],
    },
    {
      title: "Módulos reutilizáveis",
      sections: [
        {
          topics: [
            { planned: "O que é um módulo" },
            { planned: "Criar o primeiro módulo" },
            { planned: "Entradas e saídas de um módulo" },
            { planned: "Módulos do Terraform Registry" },
            { planned: "Versionar módulos" },
            { planned: "Composição de módulos" },
            { planned: "Módulos com for_each" },
            { planned: "Passar providers para um módulo" },
            { planned: "Documentar com terraform-docs" },
            { planned: "Quando não criar um módulo" },
          ],
        },
      ],
    },
    {
      title: "Ambientes e arquitetura IaC",
      sections: [
        {
          topics: [
            { planned: "Desenvolvimento, homologação e produção" },
            { planned: "Workspaces" },
            { planned: "Pastas por ambiente" },
            { planned: "Dividir o state em camadas" },
            { planned: "Compartilhar dados entre states" },
            { planned: "Terragrunt" },
            { planned: "Terraform Stacks" },
            { planned: "Monorepo ou vários repositórios" },
            { planned: "Nomes e etiquetas padronizados" },
          ],
        },
      ],
    },
    {
      title: "Segurança e governança",
      sections: [
        {
          topics: [
            { planned: "Credenciais sem chave fixa: OIDC" },
            { planned: "Menor privilégio para o Terraform" },
            { planned: "Onde guardar segredos" },
            { planned: "Proteger o state" },
            { planned: "Análise com Trivy e Checkov" },
            { planned: "Política como código: OPA e Sentinel" },
            { planned: "Revisão e aprovação de mudanças" },
            { planned: "Auditoria de quem mudou o quê" },
            { planned: "Etiquetas obrigatórias" },
          ],
        },
      ],
    },
    {
      title: "Testes, qualidade e troubleshooting",
      sections: [
        {
          topics: [
            { planned: "validate, fmt e TFLint" },
            { planned: "terraform test" },
            { planned: "Mocks de providers" },
            { planned: "Terratest" },
            { planned: "Preconditions, postconditions e blocos check" },
            { planned: "Ler mensagens de erro" },
            { planned: "Logs com TF_LOG" },
            { planned: "Erros comuns: ciclo, trava presa e recurso já existente" },
            { planned: "Detectar e corrigir drift" },
            { planned: "Atualizar versões com segurança" },
          ],
        },
      ],
    },
    {
      title: "CI/CD e automação",
      sections: [
        {
          topics: [
            { planned: "O fluxo com pull request" },
            { planned: "Terraform no GitHub Actions" },
            { planned: "Guardar e aplicar o mesmo plano" },
            { planned: "Comentar o plano no pull request" },
            { planned: "Atlantis" },
            { planned: "HCP Terraform e execuções remotas" },
            { planned: "Aprovação manual para produção" },
            { planned: "Detectar drift com agendamento" },
            { planned: "Ambientes temporários por pull request" },
          ],
        },
      ],
    },
    {
      title: "Terraform na AWS",
      sections: [
        {
          topics: [
            { planned: "Configurar o provider da AWS" },
            { planned: "VPC com sub-redes públicas e privadas" },
            { planned: "Security groups" },
            { planned: "EC2 com Auto Scaling" },
            { planned: "Load balancer e certificado" },
            { planned: "S3 seguro" },
            { planned: "RDS" },
            { planned: "IAM: papéis e políticas" },
            { planned: "ECS com Fargate" },
            { planned: "EKS" },
            { planned: "Lambda e API Gateway" },
            { planned: "CloudFront e Route 53" },
          ],
        },
      ],
    },
    {
      title: "Terraform na GCP e Azure",
      sections: [
        {
          topics: [
            { planned: "Configurar o provider do Google Cloud" },
            { planned: "Rede e Compute Engine" },
            { planned: "Cloud Run" },
            { planned: "Cloud SQL" },
            { planned: "GKE" },
            { planned: "Configurar o provider do Azure" },
            { planned: "Resource groups e rede virtual" },
            { planned: "App Service e Container Apps" },
            { planned: "AKS" },
            { planned: "Usar mais de uma nuvem no mesmo projeto" },
          ],
        },
      ],
    },
    {
      title: "Projetos e consolidação",
      sections: [
        {
          topics: [
            { planned: "Projeto: site estático com CDN" },
            { planned: "Projeto: aplicação web em três camadas" },
            { planned: "Projeto: contêineres com CI/CD" },
            { planned: "Projeto: cluster Kubernetes" },
            { planned: "Projeto: biblioteca de módulos da empresa" },
            { planned: "Migrar infraestrutura criada à mão" },
            { planned: "Preparação para a certificação Terraform Associate" },
            { planned: "Cheat sheet do Terraform" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "fundacao-com-terraform",
            "fundacao-com-terraform-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "fundacao-com-terraform-rede",
            "fundacao-com-terraform-dados",
            "fundacao-com-terraform-aplicacao",
            "fundacao-com-terraform-mudancas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "fundacao-com-terraform-desempenho",
            "fundacao-com-terraform-testes-e-entrega",
          ],
        },
      ],
    },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "bibliotecas-com-ansible",
            "bibliotecas-com-ansible-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "bibliotecas-com-ansible-papeis",
            "bibliotecas-com-ansible-segredos",
            "bibliotecas-com-ansible-ondas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "bibliotecas-com-ansible-desempenho",
            "bibliotecas-com-ansible-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  cloudflare: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "Conhecer a Cloudflare",
          topics: [
            { planned: "O que é a Cloudflare" },
            { planned: "Como ela fica entre o visitante e o seu site" },
            { planned: "A rede: cidades, anycast e borda" },
            { planned: "O que dá para fazer com ela" },
            { planned: "Cloudflare, CloudFront, Fastly e Akamai" },
            { planned: "Planos: Free, Pro, Business e Enterprise" },
            { planned: "Quanto custa: o que é grátis e o que é por uso" },
          ],
        },
        {
          title: "Colocar o primeiro site",
          topics: [
            { planned: "Criar a conta com segurança" },
            { planned: "Adicionar um domínio" },
            { planned: "Trocar os nameservers" },
            { planned: "Nuvem laranja e nuvem cinza" },
            { planned: "Conferir se está funcionando" },
            { planned: "Um passeio pelo painel" },
            { planned: "Colocar no ar sem derrubar o site" },
          ],
        },
      ],
    },
    {
      title: "DNS e domínios",
      sections: [
        {
          title: "DNS",
          topics: [
            { planned: "O que é DNS, com a Cloudflare no meio" },
            { planned: "A, AAAA e CNAME" },
            { planned: "MX, TXT, SRV e CAA" },
            { planned: "CNAME na raiz do domínio" },
            { planned: "TTL e propagação" },
            { planned: "Domínio curinga" },
            { planned: "Importar e exportar registros" },
            { planned: "DNSSEC" },
            { planned: "DNS parcial e secundário" },
            { planned: "Erros comuns de DNS" },
          ],
        },
        {
          title: "Domínios e resolução",
          topics: [
            { planned: "Registrar um domínio na Cloudflare" },
            { planned: "Transferir um domínio" },
            { planned: "1.1.1.1: o DNS para navegar" },
            { planned: "Endereço que muda: DNS dinâmico pela API" },
            { planned: "SPF, DKIM e DMARC" },
          ],
        },
      ],
    },
    {
      title: "SSL/TLS",
      sections: [
        {
          title: "O cadeado",
          topics: [
            { planned: "HTTPS em duas viagens" },
            { planned: "Os modos: Flexible, Full e Full (strict)" },
            { planned: "Por que evitar o Flexible" },
            { planned: "Certificados da borda" },
            { planned: "Certificado de origem" },
            { planned: "Sempre HTTPS e HSTS" },
            { planned: "Versão mínima do TLS" },
            { planned: "Loop de redirecionamento: a causa e o conserto" },
          ],
        },
        {
          title: "Avançado",
          topics: [
            { planned: "Só a Cloudflare chega na origem" },
            { planned: "mTLS com os seus clientes" },
            { planned: "Certificados avançados e próprios" },
            { planned: "Criptografia pós-quântica" },
            { planned: "Domínio dos seus clientes com SSL for SaaS" },
          ],
        },
      ],
    },
    {
      title: "Cache e CDN",
      sections: [
        {
          title: "Entender o cache",
          topics: [
            { planned: "O que é CDN" },
            { planned: "O que a Cloudflare guarda sozinha" },
            { planned: "cf-cache-status: HIT, MISS, BYPASS e outros" },
            { planned: "Cache-Control na prática" },
            { planned: "Tempo na borda e tempo no navegador" },
            { planned: "A chave do cache" },
          ],
        },
        {
          title: "Controlar",
          topics: [
            { planned: "Cache Rules" },
            { planned: "Guardar páginas HTML" },
            { planned: "Limpar o cache: tudo, por URL e por tag" },
            { planned: "Tiered Cache: poupar a origem" },
            { planned: "Cache Reserve" },
            { planned: "Servir a versão antiga enquanto atualiza" },
            { planned: "Não guardar página de quem fez login" },
            { planned: "Modo de desenvolvimento" },
            { planned: "Achar por que o cache não pega" },
          ],
        },
      ],
    },
    {
      title: "Regras",
      sections: [
        {
          title: "Mudar o tráfego sem mexer no servidor",
          topics: [
            { planned: "O motor de regras e a ordem delas" },
            { planned: "A linguagem das expressões" },
            { planned: "Redirecionamentos" },
            { planned: "Redirecionar em massa" },
            { planned: "Reescrever endereços" },
            { planned: "Mudar cabeçalhos" },
            { planned: "Origin Rules: porta e destino" },
            { planned: "Configuration Rules" },
            { planned: "Compressão" },
            { planned: "Páginas de erro próprias" },
            { planned: "Snippets: um pouco de código na regra" },
            { planned: "Das Page Rules para as regras novas" },
          ],
        },
      ],
    },
    {
      title: "Velocidade",
      sections: [
        {
          title: "Site rápido",
          topics: [
            { planned: "Medir com o Observatory" },
            { planned: "HTTP/2, HTTP/3 e 0-RTT" },
            { planned: "Early Hints" },
            { planned: "Speed Brain: carregar antes do clique" },
            { planned: "Otimizar fontes" },
            { planned: "Rocket Loader: quando ajuda e quando quebra" },
            { planned: "Argo Smart Routing" },
            { planned: "Smart Shield: aliviar a origem" },
            { planned: "WordPress com APO" },
            { planned: "Zaraz: scripts de terceiros sem peso" },
            { planned: "Web Analytics: medir visitantes reais" },
          ],
        },
      ],
    },
    {
      title: "Segurança do site",
      sections: [
        {
          title: "Firewall",
          topics: [
            { planned: "O que é um WAF" },
            { planned: "Regras gerenciadas" },
            { planned: "Regras próprias" },
            { planned: "Limite de pedidos" },
            { planned: "Listas de IP" },
            { planned: "Desafios: quando mostrar" },
            { planned: "Turnstile: o captcha sem quebra-cabeça" },
            { planned: "Turnstile no front e no back" },
            { planned: "Ver o que foi bloqueado" },
            { planned: "Falso positivo: liberar sem abrir demais" },
          ],
        },
        {
          title: "Ataques e robôs",
          topics: [
            { planned: "O que é DDoS e como a rede absorve" },
            { planned: "Ajustar a proteção contra DDoS" },
            { planned: "Modo sob ataque" },
            { planned: "Robôs bons e robôs ruins" },
            { planned: "Robôs de IA: permitir, cobrar ou bloquear" },
            { planned: "Vazamento de senhas no login" },
          ],
        },
        {
          title: "APIs e navegador",
          topics: [
            { planned: "API Shield" },
            { planned: "Validar pedidos pelo esquema" },
            { planned: "Proteger os scripts da página" },
            { planned: "Cabeçalhos de segurança" },
            { planned: "Security Center" },
            { planned: "Esconder o IP da origem" },
            { planned: "Checklist de segurança do site" },
          ],
        },
      ],
    },
    {
      title: "Disponibilidade",
      sections: [
        {
          title: "Ficar no ar",
          topics: [
            { planned: "Balanceamento de carga" },
            { planned: "Verificações de saúde" },
            { planned: "Mudar de servidor quando um cai" },
            { planned: "Escolher a origem mais perto" },
            { planned: "Sala de espera" },
            { planned: "Always Online" },
            { planned: "Erros 520 a 526: o que cada um diz" },
            { planned: "Erro 1000 e os outros erros da família" },
            { planned: "Spectrum: TCP e UDP" },
          ],
        },
      ],
    },
    {
      title: "Tunnel e rede privada",
      sections: [
        {
          title: "Cloudflare Tunnel",
          topics: [
            { planned: "O que é o Tunnel" },
            { planned: "Publicar o localhost em um minuto" },
            { planned: "Tunnel com nome e domínio" },
            { planned: "cloudflared como serviço" },
            { planned: "Tunnel com Docker Compose" },
            { planned: "Tunnel no Kubernetes" },
            { planned: "SSH e banco de dados pelo Tunnel" },
            { planned: "Várias cópias do Tunnel" },
            { planned: "Diagnosticar o Tunnel" },
          ],
        },
        {
          title: "Conectar redes",
          topics: [
            { planned: "Cloudflare Mesh" },
            { planned: "Rede privada com o Tunnel" },
            { planned: "Workers VPC" },
            { planned: "Cloudflare WAN e Magic Transit, em linhas gerais" },
          ],
        },
      ],
    },
    {
      title: "Cloudflare One: Zero Trust",
      sections: [
        {
          title: "Acesso",
          topics: [
            { planned: "O que é Zero Trust" },
            { planned: "Access: login na frente de qualquer sistema" },
            { planned: "Conectar Google, GitHub ou o login da empresa" },
            { planned: "Políticas de acesso" },
            { planned: "Acesso de máquinas: service tokens" },
            { planned: "Conferir o JWT do Access na aplicação" },
            { planned: "SSH sem porta aberta" },
            { planned: "Trocar a VPN" },
          ],
        },
        {
          title: "Navegação e aparelhos",
          topics: [
            { planned: "O cliente nos computadores" },
            { planned: "Gateway: filtro de DNS" },
            { planned: "Gateway: filtro de rede e de HTTP" },
            { planned: "Saúde do aparelho" },
            { planned: "Isolamento de navegador" },
            { planned: "Evitar vazamento de dados (DLP)" },
            { planned: "CASB: vigiar os aplicativos da empresa" },
            { planned: "Segurança de e-mail" },
            { planned: "Controlar ferramentas de IA e servidores MCP" },
          ],
        },
      ],
    },
    {
      title: "Workers: código na borda",
      sections: [
        {
          title: "Começar",
          topics: [
            { planned: "O que é um Worker" },
            { planned: "Isolates: por que ele liga tão rápido" },
            { planned: "O primeiro Worker" },
            { planned: "Wrangler: a ferramenta de terminal" },
            { planned: "O arquivo wrangler.jsonc" },
            { planned: "Rodar no computador" },
            { planned: "Publicar" },
            { planned: "Limites e preço" },
          ],
        },
        {
          title: "Escrever",
          topics: [
            { planned: "Request e Response" },
            { planned: "Rotas e caminhos" },
            { planned: "Hono: uma API completa" },
            { planned: "Ler formulários, JSON e arquivos" },
            { planned: "Cache dentro do Worker" },
            { planned: "Bindings: ligar o Worker aos serviços" },
            { planned: "Variáveis e segredos" },
            { planned: "Compatibilidade com Node.js" },
            { planned: "Workers em Python e em Rust" },
            { planned: "HTMLRewriter: mudar a página no caminho" },
          ],
        },
        {
          title: "Ir além",
          topics: [
            { planned: "Cron: tarefas com hora marcada" },
            { planned: "Um Worker chama outro" },
            { planned: "WebSocket em Workers" },
            { planned: "waitUntil: responder antes de terminar" },
            { planned: "Smart Placement: rodar perto do banco" },
            { planned: "Testar com Vitest" },
            { planned: "Domínios e rotas" },
            { planned: "Streaming de respostas" },
            { planned: "Erros comuns em Workers" },
          ],
        },
      ],
    },
    {
      title: "Sites e front-end",
      sections: [
        {
          title: "Publicar sites",
          topics: [
            { planned: "Workers ou Pages: qual usar hoje" },
            { planned: "Site estático em Workers" },
            { planned: "React, Vue e Angular com Vite" },
            { planned: "Next.js na Cloudflare" },
            { planned: "Astro, Nuxt, SvelteKit e React Router" },
            { planned: "Front e API no mesmo Worker" },
            { planned: "Deploy pelo Git" },
            { planned: "Preview para cada branch" },
            { planned: "Domínio próprio" },
            { planned: "Redirecionamentos e cabeçalhos por arquivo" },
            { planned: "Migrar do Pages para Workers" },
            { planned: "Migrar da Vercel ou da Netlify" },
          ],
        },
      ],
    },
    {
      title: "Dados e armazenamento",
      sections: [
        {
          title: "Escolher",
          topics: [
            { planned: "Qual armazenamento usar" },
          ],
        },
        {
          title: "KV",
          topics: [
            { planned: "KV: chave e valor no mundo todo" },
            { planned: "Expiração, metadados e listas" },
            { planned: "Consistência eventual: o que isso muda" },
          ],
        },
        {
          title: "D1",
          topics: [
            { planned: "D1: SQL na borda" },
            { planned: "Migrações no D1" },
            { planned: "Índices e consultas no D1" },
            { planned: "Réplicas de leitura" },
            { planned: "Voltar no tempo com o Time Travel" },
            { planned: "Drizzle e Prisma com D1" },
          ],
        },
        {
          title: "R2",
          topics: [
            { planned: "R2: arquivos sem taxa de saída" },
            { planned: "Enviar e baixar arquivos" },
            { planned: "Envio direto do navegador com URL assinada" },
            { planned: "Envio em partes" },
            { planned: "Arquivos públicos com domínio próprio" },
            { planned: "Ciclo de vida e classes" },
            { planned: "Eventos quando um arquivo chega" },
            { planned: "Migrar do S3 para o R2" },
          ],
        },
        {
          title: "Bancos de fora",
          topics: [
            { planned: "Hyperdrive: Postgres e MySQL sem lentidão" },
            { planned: "Postgres com Workers, passo a passo" },
          ],
        },
        {
          title: "Análise de dados",
          topics: [
            { planned: "Analytics Engine: contar tudo" },
            { planned: "Basin: dados em grande volume sobre o R2" },
          ],
        },
      ],
    },
    {
      title: "Estado, filas e fluxos",
      sections: [
        {
          title: "Durable Objects",
          topics: [
            { planned: "O que é um Durable Object" },
            { planned: "Guardar dados com SQLite" },
            { planned: "Sala de chat com WebSocket" },
            { planned: "Alarmes: acordar na hora certa" },
            { planned: "Contador e limite de pedidos" },
            { planned: "Quando não usar" },
          ],
        },
        {
          title: "Trabalho em segundo plano",
          topics: [
            { planned: "Queues: filas" },
            { planned: "Lotes, tentativas e fila de erros" },
            { planned: "Workflows: passos que sobrevivem a falhas" },
            { planned: "Esperar um evento ou uma pessoa" },
            { planned: "Fila, Workflow ou Durable Object?" },
          ],
        },
        {
          title: "Mais que JavaScript",
          topics: [
            { planned: "Containers na Cloudflare" },
            { planned: "Quando usar Container ou Worker" },
            { planned: "Sandboxes: rodar código desconhecido" },
            { planned: "Browser Run: navegador sob demanda" },
            { planned: "Email Service: enviar e receber e-mails" },
            { planned: "Flagship: ligar e desligar recursos" },
          ],
        },
      ],
    },
    {
      title: "Inteligência artificial",
      sections: [
        {
          title: "Modelos",
          topics: [
            { planned: "Workers AI: modelos prontos" },
            { planned: "Gerar texto com streaming" },
            { planned: "Imagem, áudio e tradução" },
            { planned: "Escolher o modelo e estimar o custo" },
            { planned: "AI Gateway: cache, limites e registros" },
            { planned: "Trocar de provedor sem mudar o código" },
          ],
        },
        {
          title: "Busca e agentes",
          topics: [
            { planned: "Embeddings e Vectorize" },
            { planned: "RAG com AI Search" },
            { planned: "Agents SDK: agentes com memória" },
            { planned: "Ferramentas e aprovação humana" },
            { planned: "Servidor MCP na Cloudflare" },
            { planned: "Proteger uma aplicação de IA" },
          ],
        },
      ],
    },
    {
      title: "Mídia e tempo real",
      sections: [
        {
          title: "Imagens, vídeo e voz",
          topics: [
            { planned: "Images: guardar e redimensionar" },
            { planned: "Transformar imagens pela URL" },
            { planned: "Stream: publicar vídeos" },
            { planned: "Transmissão ao vivo" },
            { planned: "Vídeo só para quem pode ver" },
            { planned: "Realtime: chamadas de voz e vídeo" },
          ],
        },
      ],
    },
    {
      title: "Observabilidade",
      sections: [
        {
          title: "Enxergar",
          topics: [
            { planned: "Analytics do site" },
            { planned: "Logs de Workers" },
            { planned: "wrangler tail: ver ao vivo" },
            { planned: "Traces em Workers" },
            { planned: "Cloudflare com OpenTelemetry e Grafana" },
            { planned: "Logpush: enviar logs para fora" },
            { planned: "Consultar com GraphQL" },
            { planned: "Avisos e alertas" },
            { planned: "Radar: a internet em números" },
            { planned: "Ray ID: achar um pedido" },
          ],
        },
      ],
    },
    {
      title: "Automação e equipe",
      sections: [
        {
          title: "Infraestrutura como código",
          topics: [
            { planned: "A API da Cloudflare" },
            { planned: "Tokens de API com o mínimo de permissão" },
            { planned: "Terraform com Cloudflare" },
            { planned: "Pulumi com Cloudflare" },
            { planned: "A CLI da Cloudflare" },
            { planned: "Trazer o que já existe para o código" },
          ],
        },
        {
          title: "Entrega",
          topics: [
            { planned: "Deploy com GitHub Actions" },
            { planned: "Ambientes: teste e produção" },
            { planned: "Versões e publicação gradual" },
            { planned: "Voltar atrás" },
            { planned: "Segredos com o Secrets Store" },
          ],
        },
        {
          title: "Contas e custos",
          topics: [
            { planned: "Membros, papéis e permissões" },
            { planned: "Registro de auditoria" },
            { planned: "Várias contas e vários domínios" },
            { planned: "Controlar gastos e alertas de cobrança" },
            { planned: "Plataforma para os seus clientes" },
            { planned: "LGPD e localização de dados" },
          ],
        },
      ],
    },
    {
      title: "Receitas prontas",
      sections: [
        {
          title: "Situações do dia a dia",
          topics: [
            { planned: "VPS protegido atrás da Cloudflare" },
            { planned: "API com cache e limite de pedidos" },
            { planned: "WordPress rápido e seguro" },
            { planned: "Loja em dia de promoção" },
            { planned: "Encurtador de links com Workers e KV" },
            { planned: "Envio de fotos com R2 e Images" },
            { planned: "Painel interno com Access e Tunnel" },
            { planned: "Site caiu: o roteiro de investigação" },
            { planned: "Sair da Cloudflare, se precisar" },
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          topics: [
            { planned: "Glossário da Cloudflare" },
            { planned: "Cheat sheet do Wrangler" },
            { planned: "Cheat sheet de DNS e SSL" },
            { planned: "Cheat sheet de cache" },
            { planned: "Cheat sheet de regras e segurança" },
            { planned: "Cheat sheet de armazenamento" },
            { planned: "Tabela de erros" },
            { planned: "Limites e preços em uma página" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            { planned: "Venda de ingressos na borda" },
            { planned: "Arquitetura e escolha das peças" },
          ],
        },
        {
          title: "A construção",
          topics: [
            { planned: "API em Workers com D1" },
            { planned: "Dois compradores e um lugar só: Durable Objects" },
            { planned: "Pagamento e e-mail com Queues e Workflows" },
            { planned: "Robôs, limites e sala de espera" },
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            { planned: "Desempenho medido em carga" },
            { planned: "Testes e entrega" },
          ],
        },
      ],
    },
  ],
  aws: [
    {
      title: "Introdução à AWS",
      sections: [
        {
          title: "Computação em nuvem",
          topics: [
            { planned: "O que é nuvem" },
            { planned: "IaaS, PaaS e SaaS" },
            { planned: "Pagar pelo uso" },
            { planned: "O que é a AWS" },
          ],
        },
        {
          title: "Infraestrutura global: regiões, AZs e edge locations",
          topics: [
            { planned: "Regiões" },
            { planned: "Zonas de disponibilidade" },
            { planned: "Edge locations e Local Zones" },
            { planned: "Como escolher a região" },
          ],
        },
        {
          title: "Modelo de responsabilidade compartilhada",
          topics: [
            { planned: "O que a AWS cuida e o que você cuida" },
            { planned: "Como a divisão muda por serviço" },
          ],
        },
        {
          title: "AWS Well-Architected Framework",
          topics: [
            { planned: "Os seis pilares" },
            { planned: "Fazer uma revisão da arquitetura" },
          ],
        },
      ],
    },
    {
      title: "Primeiros passos na sua nova Cloud",
      sections: [
        {
          title: "Base da conta AWS",
          topics: [
            { planned: "Criar a conta" },
            { planned: "Usuário root e MFA" },
            { planned: "Primeiro acesso de administrador" },
            { planned: "Alertas de custo com AWS Budgets" },
            { planned: "Nível gratuito: o que está incluído" },
            { planned: "Conhecer o console" },
          ],
        },
        {
          title: "Solicitações de aumento de limites (Service Quotas / Support)",
          topics: [
            { planned: "O que são as cotas" },
            { planned: "Pedir aumento de limite" },
            { planned: "Planos de suporte" },
          ],
        },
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
            { planned: "Várias contas: por que separar" },
            { planned: "Unidades organizacionais (OUs)" },
          ],
        },
        {
          title: "Políticas de Controle: SCPs",
          topics: [
            { planned: "O que é uma SCP" },
            { planned: "Escrever a primeira SCP" },
            { planned: "Resource Control Policies (RCPs)" },
            { planned: "SCP e IAM: quem vence" },
          ],
        },
        {
          title: "Controle Granular com IAM",
          topics: [
            "iam-na-aws",
            { planned: "Usuários, grupos e papéis" },
            { planned: "Anatomia de uma política em JSON" },
            { planned: "Políticas de identidade e de recurso" },
            { planned: "Condições" },
            { planned: "Permissions boundaries" },
            { planned: "Como a AWS decide: permitir ou negar" },
          ],
        },
        {
          title: "Identidade Temporária e Acesso Cruzado",
          topics: [
            { planned: "AWS STS" },
            { planned: "Assumir um papel em outra conta" },
            { planned: "OIDC: acesso sem chave para o GitHub Actions" },
            { planned: "Papéis para EC2, ECS e Lambda" },
          ],
        },
        {
          title: "AWS Config e Auditoria Automatizada",
          topics: [
            { planned: "O que o AWS Config registra" },
            { planned: "Regras gerenciadas e próprias" },
            { planned: "Correção automática" },
          ],
        },
        {
          title: "Estratégias Avançadas e Boas Práticas",
          topics: [
            { planned: "Menor privilégio na prática" },
            { planned: "IAM Access Analyzer" },
            { planned: "Controle por etiquetas (ABAC)" },
            { planned: "Conta de emergência (break glass)" },
          ],
        },
        {
          title: "Representação visual",
          topics: [
            { planned: "Mapa de contas e OUs" },
            { planned: "Caminho de uma permissão, passo a passo" },
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          title: "Amazon Cognito",
          topics: [
            { planned: "User pools: cadastro e login" },
            { planned: "Identity pools" },
            { planned: "Login social e MFA" },
            { planned: "Validar o token na API" },
          ],
        },
        {
          title: "AWS IAM Identity Center (antigo AWS SSO)",
          topics: [
            { planned: "Um login para todas as contas" },
            { planned: "Conjuntos de permissões" },
            { planned: "Usar com a AWS CLI" },
          ],
        },
        {
          title: "AWS KMS (criptografia)",
          topics: [
            { planned: "Chaves gerenciadas pela AWS e por você" },
            { planned: "Criptografia de envelope" },
            { planned: "Políticas e rotação de chaves" },
          ],
        },
        {
          title: "Segredos e configurações",
          topics: [
            { planned: "AWS Secrets Manager" },
            { planned: "Parameter Store" },
            { planned: "Qual dos dois usar" },
            { planned: "Rotação automática de senhas" },
          ],
        },
        {
          title: "Proteção de aplicações web",
          topics: [
            { planned: "AWS WAF" },
            { planned: "AWS Shield" },
            { planned: "Regras gerenciadas e limite de requisições" },
          ],
        },
        {
          title: "Detecção de ameaças e vulnerabilidades",
          topics: [
            { planned: "Amazon GuardDuty" },
            { planned: "Amazon Inspector" },
            { planned: "Amazon Macie" },
            { planned: "AWS Security Hub CSPM" },
            { planned: "Responder a um alerta" },
          ],
        },
      ],
    },
    {
      title: "Networking e DNS",
      sections: [
        {
          title: "O que é?",
          topics: [
            { planned: "O que é uma rede na nuvem" },
            { planned: "Endereços IP e CIDR" },
          ],
        },
        {
          title: "Fundamentos de VPC",
          topics: [
            { planned: "O que é uma VPC" },
            { planned: "Sub-redes públicas e privadas" },
            { planned: "Tabelas de rotas" },
            { planned: "Passo a passo: VPC com 3 AZs" },
            { planned: "Planejar os endereços" },
          ],
        },
        {
          title: "Conectividade com Internet",
          topics: [
            { planned: "Internet Gateway" },
            { planned: "NAT Gateway" },
            { planned: "Elastic IP" },
            { planned: "IPv6 e egress-only gateway" },
          ],
        },
        {
          title: "Segurança de Rede",
          topics: [
            { planned: "Security groups e network ACLs" },
            { planned: "AWS Network Firewall" },
            { planned: "VPC Flow Logs" },
          ],
        },
        {
          title: "VPC Endpoints & Private Connectivity",
          topics: [
            { planned: "Gateway endpoints" },
            { planned: "Interface endpoints" },
            { planned: "AWS PrivateLink" },
          ],
        },
        {
          title: "VPC-to-VPC Connectivity",
          topics: [
            { planned: "VPC peering" },
            { planned: "AWS Transit Gateway" },
            { planned: "Qual dos dois usar" },
          ],
        },
        {
          title: "Hybrid Connectivity",
          topics: [
            { planned: "AWS Site-to-Site VPN" },
            { planned: "AWS Direct Connect" },
            { planned: "AWS Client VPN" },
          ],
        },
        {
          title: "DNS e Certificados",
          topics: [
            { planned: "Amazon Route 53" },
            { planned: "Tipos de registro e alias" },
            { planned: "Políticas de roteamento" },
            { planned: "AWS Certificate Manager" },
          ],
        },
        {
          title: "Elastic Load Balancing",
          topics: [
            { planned: "Application Load Balancer (ALB)" },
            { planned: "Network Load Balancer (NLB)" },
            { planned: "Gateway Load Balancer" },
            { planned: "Target groups e health checks" },
          ],
        },
        {
          title: "Global Networking",
          topics: [
            { planned: "Amazon CloudFront" },
            { planned: "Cache e invalidação no CloudFront" },
            { planned: "AWS Global Accelerator" },
          ],
        },
      ],
    },
    {
      title: "Amazon Migration Services",
      sections: [
        {
          title: "Estratégias de Migração",
          topics: [
            { planned: "Os 7 Rs da migração" },
            { planned: "Avaliar o que migrar primeiro" },
            { planned: "Virada e plano de volta" },
          ],
        },
        {
          title: "AWS Database Migration Service",
          topics: [
            { planned: "Como o DMS funciona" },
            { planned: "Migrar com o banco no ar" },
            { planned: "Trocar de tipo de banco" },
          ],
        },
        {
          title: "AWS Transform MGN (antigo Application Migration Service)",
          topics: [
            { planned: "Replicar servidores" },
            { planned: "Testar e virar a chave" },
          ],
        },
        {
          title: "AWS DataSync",
          topics: [
            { planned: "Copiar arquivos em grande volume" },
            { planned: "Agendar sincronizações" },
          ],
        },
        {
          title: "AWS Storage Gateway",
          topics: [
            { planned: "Os tipos de gateway" },
            { planned: "Quando usar" },
          ],
        },
        {
          title: "AWS Transfer Family",
          topics: [
            { planned: "SFTP gerenciado" },
            { planned: "Entregar arquivos direto no S3" },
          ],
        },
        {
          title: "Transferência física: AWS Data Transfer Terminal",
          topics: [
            { planned: "Quando a internet não dá conta" },
            { planned: "Como funciona a visita" },
          ],
        },
      ],
    },
    {
      title: "Compute, Containers e Serverless",
      sections: [
        {
          title: "Amazon Lightsail",
          topics: [
            { planned: "Um servidor com preço fixo" },
            { planned: "Quando sair do Lightsail" },
          ],
        },
        {
          title: "Amazon EC2",
          topics: [
            { planned: "Criar a primeira instância" },
            { planned: "Famílias e tamanhos" },
            { planned: "AMIs" },
            { planned: "Conectar com Session Manager" },
            { planned: "User data: preparar ao ligar" },
            { planned: "Metadados da instância (IMDSv2)" },
            { planned: "Graviton" },
          ],
        },
        {
          title: "AWS Elastic Beanstalk",
          topics: [
            { planned: "Publicar uma aplicação" },
            { planned: "Ambientes e atualizações" },
          ],
        },
        {
          title: "AWS Amplify",
          topics: [
            { planned: "Hospedar um front-end" },
            { planned: "Back-end com Amplify" },
          ],
        },
        {
          title: "Amazon ECR",
          topics: [
            { planned: "Enviar e baixar imagens" },
            { planned: "Análise de vulnerabilidades e limpeza" },
          ],
        },
        {
          title: "Amazon ECS",
          topics: [
            { planned: "Cluster, task definition e service" },
            { planned: "Containers sem servidor: AWS Fargate" },
            { planned: "Rede e balanceamento no ECS" },
            { planned: "Escalar e atualizar um serviço" },
          ],
        },
        {
          title: "Amazon EKS",
          topics: [
            { planned: "Criar um cluster" },
            { planned: "Node groups, Fargate e Auto Mode" },
            { planned: "Permissões para pods" },
            { reference: "karpenter", title: "Karpenter" },
          ],
        },
        {
          title: "AWS Lambda",
          topics: [
            "aws-lambda",
            { planned: "Gatilhos" },
            { planned: "Memória, tempo limite e concorrência" },
            { planned: "Cold start" },
            { planned: "Layers e imagens de contêiner" },
            { planned: "Lambda dentro da VPC" },
            { planned: "Erros, novas tentativas e DLQ" },
          ],
        },
        {
          title: "Amazon API Gateway",
          topics: [
            { planned: "REST API, HTTP API e WebSocket API" },
            { planned: "Autorizadores" },
            { planned: "Limites, chaves e planos de uso" },
            { planned: "Domínio próprio e estágios" },
          ],
        },
        {
          title: "AWS Batch",
          topics: [
            { planned: "Filas e definições de job" },
            { planned: "Batch, Lambda ou ECS" },
          ],
        },
      ],
    },
    {
      title: "Amazon Storage Services",
      sections: [
        {
          title: "Amazon EBS",
          topics: [
            { planned: "Tipos de volume" },
            { planned: "Snapshots" },
            { planned: "Aumentar um volume sem parar" },
          ],
        },
        {
          title: "Amazon EFS",
          topics: [
            { planned: "Um disco para vários servidores" },
            { planned: "Classes e modos de desempenho" },
          ],
        },
        {
          title: "Amazon FSx",
          topics: [
            { planned: "FSx para Windows, Lustre, ONTAP e OpenZFS" },
            { planned: "EBS, EFS ou FSx" },
          ],
        },
        {
          title: "Amazon S3",
          topics: [
            "amazon-s3",
            { planned: "Classes de armazenamento e ciclo de vida" },
            { planned: "Versionamento e proteção contra exclusão" },
            { planned: "Políticas de bucket e bloqueio de acesso público" },
            { planned: "Links temporários (presigned URLs)" },
            { planned: "Site estático com S3 e CloudFront" },
            { planned: "Upload em partes" },
            { planned: "Replicação e eventos" },
          ],
        },
      ],
    },
    {
      title: "Bancos de Dados",
      sections: [
        {
          title: "Amazon RDS",
          topics: [
            { planned: "Criar um banco gerenciado" },
            { planned: "Multi-AZ e réplicas de leitura" },
            { planned: "Backups e restauração" },
            { planned: "RDS Proxy" },
            { planned: "Atualizar a versão com blue/green" },
          ],
        },
        {
          title: "Amazon Aurora",
          topics: [
            { planned: "Como o Aurora guarda os dados" },
            { planned: "Aurora Serverless" },
            { planned: "Aurora Global Database" },
            { planned: "Aurora DSQL" },
          ],
        },
        {
          title: "Amazon DynamoDB",
          topics: [
            { planned: "Tabelas, itens e chaves" },
            { planned: "Escolher a partition key" },
            { planned: "Índices GSI e LSI" },
            { planned: "Consultar com Query e evitar Scan" },
            { planned: "Capacidade sob demanda e provisionada" },
            { planned: "Streams e TTL" },
            { planned: "Modelagem em tabela única" },
            { planned: "Transações" },
          ],
        },
        {
          title: "Amazon ElastiCache",
          topics: [
            { planned: "Valkey, Redis OSS e Memcached" },
            { planned: "Padrões de cache" },
            { planned: "Amazon MemoryDB" },
          ],
        },
        {
          title: "Amazon Neptune",
          topics: [
            { planned: "O que é um banco de grafos" },
            { planned: "Quando usar grafos" },
          ],
        },
        {
          title: "Amazon DocumentDB",
          topics: [
            { planned: "Compatibilidade com MongoDB" },
            { planned: "DocumentDB ou DynamoDB" },
          ],
        },
      ],
    },
    {
      title: "Analytics",
      sections: [
        {
          title: "Amazon EMR",
          topics: [
            { planned: "Spark e Hadoop gerenciados" },
            { planned: "EMR Serverless" },
          ],
        },
        {
          title: "Dados em streaming",
          topics: [
            { planned: "Amazon Kinesis Data Streams" },
            { planned: "Amazon Data Firehose" },
            { planned: "Amazon MSK" },
            { planned: "Managed Service for Apache Flink" },
          ],
        },
        {
          title: "Amazon Redshift",
          topics: [
            { planned: "O que é um data warehouse" },
            { planned: "Carregar e consultar dados" },
            { planned: "Redshift Serverless" },
          ],
        },
        {
          title: "AWS Lake Formation",
          topics: [
            { planned: "O que é um data lake" },
            { planned: "Permissões por tabela e coluna" },
          ],
        },
        {
          title: "AWS Glue",
          topics: [
            { planned: "Catálogo de dados e crawlers" },
            { planned: "Jobs de ETL" },
            { planned: "Qualidade de dados" },
          ],
        },
        {
          title: "Amazon Athena",
          topics: [
            { planned: "SQL direto no S3" },
            { planned: "Partições, Parquet e custo" },
            { planned: "Tabelas Iceberg" },
          ],
        },
        {
          title: "Amazon OpenSearch Service",
          topics: [
            { planned: "Busca em texto" },
            { planned: "Logs e painéis" },
            { planned: "Busca vetorial" },
          ],
        },
      ],
    },
    {
      title: "Customer Engagement",
      sections: [
        {
          title: "Amazon SES",
          topics: [
            { planned: "Enviar o primeiro e-mail" },
            { planned: "SPF, DKIM e DMARC" },
            { planned: "Sair do sandbox" },
            { planned: "Tratar devoluções e reclamações" },
          ],
        },
        {
          title: "AWS End User Messaging (no lugar do Amazon Pinpoint)",
          topics: [
            { planned: "SMS" },
            { planned: "Push e WhatsApp" },
          ],
        },
        {
          title: "Amazon Chime SDK",
          topics: [
            { planned: "Vídeo e voz no seu aplicativo" },
            { planned: "Quando usar" },
          ],
        },
      ],
    },
    {
      title: "Application Integration",
      sections: [
        {
          title: "Amazon SNS",
          topics: [
            { planned: "Tópicos e assinaturas" },
            { planned: "Filtrar mensagens" },
            { planned: "SNS com SQS: um para muitos" },
          ],
        },
        {
          title: "Amazon SQS",
          topics: [
            { planned: "Filas Standard e FIFO" },
            { planned: "Visibility timeout" },
            { planned: "Dead-letter queue" },
            { planned: "Consumir com Lambda" },
          ],
        },
        {
          title: "Amazon EventBridge",
          topics: [
            { planned: "Event bus e regras" },
            { planned: "Pipes" },
            { planned: "Scheduler: tarefas com hora marcada" },
            { planned: "Schema registry" },
          ],
        },
        {
          title: "AWS Step Functions",
          topics: [
            { planned: "Desenhar um fluxo de estados" },
            { planned: "Standard e Express" },
            { planned: "Repetir e tratar erros" },
            { planned: "Padrão saga" },
          ],
        },
        {
          title: "Amazon MQ",
          topics: [
            { planned: "RabbitMQ e ActiveMQ gerenciados" },
            { planned: "MQ, SQS ou SNS" },
          ],
        },
      ],
    },
    {
      title: "Inteligência Artificial e Machine Learning",
      sections: [
        {
          title: "Amazon Bedrock",
          topics: [
            { planned: "Modelos por API" },
            { planned: "Knowledge Bases: RAG gerenciado" },
            { planned: "Guardrails" },
            { planned: "Agentes no Bedrock" },
            { planned: "Custos por token" },
          ],
        },
        {
          title: "Amazon SageMaker AI",
          topics: [
            { planned: "Treinar um modelo" },
            { planned: "Publicar um endpoint" },
            { planned: "Acompanhar em produção" },
          ],
        },
        {
          title: "Amazon Personalize",
          topics: [
            { planned: "Recomendações gerenciadas" },
            { planned: "Quando vale a pena" },
          ],
        },
      ],
    },
    {
      title: "Monitoramento e Logs",
      sections: [
        {
          title: "Amazon CloudWatch",
          topics: [
            { planned: "Métricas" },
            { planned: "Logs e Logs Insights" },
            { planned: "Alarmes" },
            { planned: "Dashboards" },
            { planned: "Application Signals" },
            { planned: "Quanto custa guardar logs" },
          ],
        },
        {
          title: "AWS X-Ray com OpenTelemetry",
          topics: [
            { planned: "O que é um trace" },
            { planned: "Instrumentar com OpenTelemetry" },
            { planned: "Achar o serviço lento" },
          ],
        },
        {
          title: "AWS CloudTrail",
          topics: [
            { planned: "Quem fez o quê na conta" },
            { planned: "Trilha da organização" },
            { planned: "Investigar uma mudança" },
          ],
        },
        {
          title: "AWS Health e AWS Trusted Advisor",
          topics: [
            { planned: "Avisos que afetam a sua conta" },
            { planned: "Recomendações do Trusted Advisor" },
          ],
        },
      ],
    },
    {
      title: "Automações e Scripting",
      sections: [
        {
          title: "AWS CLI",
          topics: [
            { planned: "Instalar e entrar com SSO" },
            { planned: "Perfis" },
            { planned: "AWS CloudShell" },
            { planned: "Filtrar respostas com --query" },
          ],
        },
        {
          title: "AWS SDK",
          topics: [
            { planned: "SDK para JavaScript" },
            { planned: "SDK para Python (Boto3)" },
            { planned: "Credenciais: a ordem de busca" },
            { planned: "Novas tentativas e paginação" },
          ],
        },
        {
          title: "Infraestrutura como Código",
          topics: [
            { planned: "Preparação do ambiente" },
            { planned: "AWS CloudFormation" },
            { planned: "AWS CDK" },
            { planned: "AWS SAM" },
            { planned: "Terraform ou CDK" },
          ],
        },
        {
          title: "AWS Systems Manager (SSM)",
          topics: [
            { planned: "Session Manager" },
            { planned: "Run Command" },
            { planned: "Patch Manager" },
            { planned: "Automation" },
          ],
        },
        {
          title: "Entrega contínua",
          topics: [
            { planned: "AWS CodeBuild" },
            { planned: "AWS CodeDeploy" },
            { planned: "AWS CodePipeline" },
            { planned: "GitHub Actions com a AWS" },
          ],
        },
      ],
    },
    {
      title: "Alta Disponibilidade, Tolerância a Falhas e DR",
      sections: [
        {
          title: "ASG (Auto Scaling Group)",
          topics: [
            { planned: "Launch template" },
            { planned: "Políticas de escala" },
            { planned: "Substituir instâncias com problema" },
            { planned: "Instance refresh" },
          ],
        },
        {
          title: "Multi-AZ, Multi-Region",
          topics: [
            { planned: "O que cada um protege" },
            { planned: "Dados em duas regiões" },
            { planned: "Ativo-ativo e ativo-passivo" },
          ],
        },
        {
          title: "RTO / RPO",
          topics: [
            { planned: "Quanto tempo parado e quanto dado perdido" },
            { planned: "Definir com o negócio" },
          ],
        },
        {
          title: "Backup & Restore, Pilot Light, Warm Standby, Multi-Site",
          topics: [
            { planned: "Backup & Restore" },
            { planned: "Pilot Light" },
            { planned: "Warm Standby" },
            { planned: "Multi-Site" },
            { planned: "Custo e tempo de cada estratégia" },
          ],
        },
        {
          title: "Backup e recuperação",
          topics: [
            { planned: "AWS Backup" },
            { planned: "AWS Elastic Disaster Recovery" },
            { planned: "Testar a restauração" },
          ],
        },
        {
          title: "Testes de falha: AWS Fault Injection Service",
          topics: [
            { planned: "O que é engenharia do caos" },
            { planned: "O primeiro experimento" },
          ],
        },
      ],
    },
    {
      title: "Custos e FinOps",
      sections: [
        {
          title: "Análise de custos: AWS Cost Explorer",
          topics: [
            { planned: "Ler a fatura" },
            { planned: "Achar o que mais gasta" },
            { planned: "Detecção de anomalias" },
          ],
        },
        {
          title: "Modelos de compra",
          topics: [
            { planned: "Savings Plans e instâncias reservadas" },
            { planned: "Instâncias Spot" },
            { planned: "Combinar os modelos" },
          ],
        },
        {
          title: "Dimensionamento: AWS Compute Optimizer",
          topics: [
            { planned: "Achar máquinas grandes demais" },
            { planned: "Desligar fora do horário" },
          ],
        },
        {
          title: "Etiquetas e divisão de custos",
          topics: [
            { planned: "Etiquetas de alocação" },
            { planned: "Custo por time e por cliente" },
            { planned: "Custos escondidos: NAT, tráfego e logs" },
          ],
        },
      ],
    },
    {
      title: "Arquiteturas e projetos",
      sections: [
        {
          title: "Aplicação web em três camadas",
          topics: [
            { planned: "Desenho e decisões" },
            { planned: "Construir a rede" },
            { planned: "Aplicação com ECS e ALB" },
            { planned: "Banco, segredos e backup" },
            { planned: "Domínio, HTTPS e monitoramento" },
          ],
        },
        {
          title: "API serverless",
          topics: [
            { planned: "Desenho e decisões" },
            { planned: "API Gateway, Lambda e DynamoDB" },
            { planned: "Login com Cognito" },
            { planned: "Publicar e observar" },
          ],
        },
        {
          title: "Pipeline de dados orientado a eventos",
          topics: [
            { planned: "Desenho e decisões" },
            { planned: "Receber e transformar" },
            { planned: "Consultar com Athena" },
            { planned: "Falhas e reprocessamento" },
            { planned: "Cheat sheet da AWS" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "galeria-de-fotos-na-aws",
            "galeria-de-fotos-na-aws-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "galeria-de-fotos-na-aws-envio",
            "galeria-de-fotos-na-aws-fila",
            "galeria-de-fotos-na-aws-reducao",
            "galeria-de-fotos-na-aws-vitrine",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "galeria-de-fotos-na-aws-desempenho",
            "galeria-de-fotos-na-aws-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "lanche-no-estadio-com-gcp",
            "lanche-no-estadio-com-gcp-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "lanche-no-estadio-com-gcp-pedido-e-aviso",
            "lanche-no-estadio-com-gcp-painel",
            "lanche-no-estadio-com-gcp-cobranca",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "lanche-no-estadio-com-gcp-medicao",
            "lanche-no-estadio-com-gcp-infraestrutura",
            "lanche-no-estadio-com-gcp-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "reservas-corporativas-no-azure",
            "reservas-corporativas-no-azure-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "reservas-corporativas-no-azure-disputa",
            "reservas-corporativas-no-azure-maestro",
            "reservas-corporativas-no-azure-cracha",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "reservas-corporativas-no-azure-medicao",
            "reservas-corporativas-no-azure-infraestrutura",
            "reservas-corporativas-no-azure-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "agenda-de-bairro-na-digitalocean",
            "agenda-de-bairro-na-digitalocean-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "agenda-de-bairro-na-digitalocean-marcar",
            "agenda-de-bairro-na-digitalocean-vagas",
            "agenda-de-bairro-na-digitalocean-vizinhos",
            "agenda-de-bairro-na-digitalocean-tarefas",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "agenda-de-bairro-na-digitalocean-custo",
            "agenda-de-bairro-na-digitalocean-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  "deploys-rapidos": [
    {
      title: "Antes do primeiro deploy",
      sections: [
        { title: "Entender", topics: ["o-que-e-um-deploy", "tipos-de-hospedagem", "como-escolher-onde-publicar"] },
        { title: "Preparar o projeto", topics: ["projeto-recados-para-os-deploys", "preparar-a-api-para-o-deploy", "preparar-o-front-para-o-deploy"] },
        { title: "O que vale para todas", topics: ["variaveis-e-segredos-no-deploy", "dominio-e-https-no-deploy"] },
      ],
    },
    {
      title: "Netlify",
      sections: [
        { title: "Conhecer", topics: ["o-que-e-netlify", "planos-e-creditos-da-netlify"] },
        { title: "Publicar o front", topics: ["primeiro-deploy-na-netlify", "deploy-do-front-na-netlify", "netlify-toml", "redirecionamentos-na-netlify", "nextjs-na-netlify"] },
        { title: "Publicar o back", topics: ["netlify-functions", "api-express-na-netlify", "banco-e-arquivos-na-netlify", "formularios-na-netlify"] },
        { title: "Dia a dia", topics: ["netlify-cli", "variaveis-de-ambiente-na-netlify", "previews-e-rollback-na-netlify", "dominio-na-netlify", "erros-comuns-na-netlify"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-da-netlify"] },
      ],
    },
    {
      title: "Vercel",
      sections: [
        { title: "Conhecer", topics: ["o-que-e-vercel", "planos-e-limites-da-vercel"] },
        { title: "Publicar o front", topics: ["deploy-do-front-na-vercel", "nextjs-na-vercel", "vercel-json"] },
        { title: "Publicar o back", topics: ["vercel-functions", "api-express-na-vercel", "api-nest-na-vercel", "front-e-back-juntos-na-vercel", "banco-e-arquivos-na-vercel", "tarefas-agendadas-na-vercel"] },
        { title: "Dia a dia", topics: ["vercel-cli", "variaveis-de-ambiente-na-vercel", "previews-e-rollback-na-vercel", "dominio-na-vercel", "erros-comuns-na-vercel"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-da-vercel"] },
      ],
    },
    {
      title: "Heroku",
      sections: [
        { title: "Conhecer", topics: ["o-que-e-heroku", "dynos-e-precos-do-heroku", "procfile"] },
        { title: "Publicar", topics: ["deploy-da-api-no-heroku", "deploy-do-front-no-heroku", "deploy-do-heroku-pelo-github", "docker-no-heroku"] },
        { title: "Dados e tarefas", topics: ["config-vars-do-heroku", "heroku-postgres", "redis-e-tarefas-agendadas-no-heroku", "release-phase"] },
        { title: "Dia a dia", topics: ["pipelines-e-review-apps", "logs-e-rollback-no-heroku", "dominio-no-heroku", "erros-comuns-no-heroku"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-do-heroku"] },
      ],
    },
    {
      title: "MAU",
      sections: [
        { title: "Conhecer", topics: ["o-que-e-o-mau", "planos-e-custo-do-mau"] },
        { title: "Publicar o back", topics: ["preparar-a-api-nest-para-o-mau", "deploy-com-o-mau", "o-que-o-mau-deploy-faz", "github-actions-com-o-mau"] },
        { title: "Publicar o front", topics: ["front-para-uma-api-no-mau"] },
        { title: "Dados e dia a dia", topics: ["variaveis-de-ambiente-no-mau", "bancos-e-filas-no-mau", "logs-terminal-e-escala-no-mau", "erros-comuns-no-mau"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-do-mau"] },
      ],
    },
    {
      title: "SquareCloud",
      sections: [
        { title: "Conhecer", topics: ["o-que-e-a-square-cloud", "planos-da-square-cloud", "arquivo-squarecloud-app"] },
        { title: "Publicar o back", topics: ["deploy-da-api-na-square-cloud", "api-nest-na-square-cloud"] },
        { title: "Publicar o front", topics: ["deploy-do-front-na-square-cloud", "nextjs-na-square-cloud"] },
        { title: "Dia a dia", topics: ["cli-da-square-cloud", "github-na-square-cloud", "variaveis-de-ambiente-na-square-cloud", "banco-na-square-cloud", "dominio-na-square-cloud", "atualizar-e-voltar-na-square-cloud", "erros-comuns-na-square-cloud"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-da-square-cloud"] },
      ],
    },
    {
      title: "Hostinger VPS",
      sections: [
        { title: "Conhecer e contratar", topics: ["o-que-e-um-vps-da-hostinger", "planos-do-vps-da-hostinger", "criar-o-vps-na-hostinger"] },
        { title: "Preparar o servidor", topics: ["primeiro-acesso-ao-vps", "firewall-no-vps-da-hostinger", "dominio-no-vps-da-hostinger"] },
        { title: "Publicar sem Docker", topics: ["node-e-pm2-no-vps", "nginx-no-vps", "https-com-certbot-no-vps"] },
        { title: "Publicar com Docker", topics: ["docker-no-vps", "front-api-e-banco-com-compose-no-vps", "docker-manager-da-hostinger"] },
        { title: "Dia a dia", topics: ["deploy-no-vps-com-github-actions", "backup-no-vps-da-hostinger", "erros-comuns-no-vps"] },
        { title: "Cheat sheet", topics: ["cheat-sheet-do-vps-da-hostinger"] },
      ],
    },
    {
      title: "Comparar e consultar",
      sections: [
        { title: "Comparar", topics: ["comparacao-das-plataformas-de-deploy", "trocar-de-plataforma-de-deploy"] },
        { title: "Cheat sheet", topics: ["checklist-do-deploy", "cheat-sheet-dos-deploys"] },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        { topics: ["mural-no-ar", "mural-no-ar-arquitetura", "mural-no-ar-api", "mural-no-ar-publicacao", "mural-no-ar-falhas", "mural-no-ar-desempenho", "mural-no-ar-testes-e-entrega"] },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "posto-com-observabilidade",
            "posto-com-observabilidade-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "posto-com-observabilidade-piramide",
            "posto-com-observabilidade-contrato",
            "posto-com-observabilidade-carga",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "posto-com-observabilidade-incidente",
            "posto-com-observabilidade-relatorio-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "floricultura-com-opentelemetry",
            "floricultura-com-opentelemetry-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "floricultura-com-opentelemetry-propagacao",
            "floricultura-com-opentelemetry-coletor",
            "floricultura-com-opentelemetry-investigacao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "floricultura-com-opentelemetry-desempenho",
            "floricultura-com-opentelemetry-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  "prometheus-grafana": [
    {
      title: "A Jornada Começa: Introdução à Observabilidade",
      sections: [
        {
          topics: [
            "o-que-e-observabilidade",
            "monitoramento-e-observabilidade",
            "metricas-logs-e-traces",
            "prometheus-e-grafana-quem-faz-o-que",
            "sli-slo-e-sla-na-pratica",
            "quatro-sinais-de-ouro",
            "metodos-red-e-use",
          ],
        },
      ],
    },
    {
      title: "Despertando o Guardião das Métricas: Fundamentos do Prometheus",
      sections: [
        {
          topics: [
            "arquitetura-do-prometheus",
            "modelo-pull",
            "metricas-do-prometheus",
            "counter",
            "gauge",
            "histogram-e-summary",
            "histogramas-nativos",
            "labels-e-series-temporais",
            "cardinalidade-no-prometheus",
            "formato-de-exposicao",
          ],
        },
      ],
    },
    {
      title: "Montando a Torre de Vigilância: Instalação e Configuração",
      sections: [
        {
          topics: [
            "prometheus-com-docker-compose",
            "prometheus-no-linux-com-systemd",
            "arquivo-prometheus-yml",
            "jobs-e-targets",
            "service-discovery-no-prometheus",
            "relabeling",
            "retencao-no-prometheus",
            "recarregar-o-prometheus",
            "prometheus-operator-na-pratica",
          ],
        },
      ],
    },
    {
      title: "Extraindo Métricas do Submundo: Exporters e Instrumentação",
      sections: [
        {
          topics: [
            "o-que-e-um-exporter",
            "node-exporter",
            "cadvisor",
            "kube-state-metrics",
            "blackbox-exporter",
            "exporters-de-postgresql-redis-e-nginx",
            "instrumentar-api-em-nodejs",
            "instrumentar-em-python-go-e-java",
            "criar-um-exporter",
            "pushgateway",
            "nomes-de-metricas",
          ],
        },
      ],
    },
    {
      title: "A Arte de Consultar: PromQL do Básico ao Avançado",
      sections: [
        {
          topics: [
            "promql",
            "vetor-instantaneo-e-de-intervalo",
            "filtrar-por-labels",
            "rate-irate-e-increase",
            "agregacoes-em-promql",
            "topk-e-quantile",
            "histogram-quantile",
            "operacoes-entre-metricas",
            "offset-em-promql",
            "predict-linear",
            "subqueries-em-promql",
            "recording-rules",
            "erros-comuns-em-promql",
          ],
        },
      ],
    },
    {
      title: "O Alarme Tocou: Alertas com Prometheus e Alertmanager",
      sections: [
        {
          topics: [
            "alertas-no-prometheus",
            "escrever-regra-de-alerta",
            "for-labels-e-annotations",
            "instalar-o-alertmanager",
            "rotas-e-receivers",
            "agrupar-silenciar-e-inibir",
            "alertas-no-slack-email-e-pagerduty",
            "alertar-pelo-sintoma",
            "alertas-por-error-budget",
            "testar-alertas-com-promtool",
            "fadiga-de-alertas",
          ],
        },
      ],
    },
    {
      title: "O Mago dos Dashboards: Entrando no Mundo do Grafana",
      sections: [
        {
          topics: [
            "o-que-e-o-grafana",
            "instalar-o-grafana",
            "interface-do-grafana",
            "prometheus-como-data-source",
            "primeiro-dashboard-no-grafana",
            "importar-dashboards",
            "pastas-times-e-permissoes-no-grafana",
            "explore-no-grafana",
          ],
        },
      ],
    },
    {
      title: "Painéis que Encantam: Visualizações no Grafana",
      sections: [
        {
          topics: [
            "paineis-no-grafana",
            "series-temporais-no-grafana",
            "stat-e-gauge",
            "tabelas-no-grafana",
            "heatmap-no-grafana",
            "barras-e-histograma-no-grafana",
            "unidades-limites-e-cores",
            "legendas-no-grafana",
            "transformacoes-no-grafana",
            "escolher-o-grafico-certo",
            "organizar-um-dashboard",
          ],
        },
      ],
    },
    {
      title: "Grafana Power-Up: Funcionalidades Avançadas",
      sections: [
        {
          topics: [
            "variaveis-em-dashboards",
            "paineis-e-linhas-repetidos",
            "anotacoes-no-grafana",
            "links-entre-dashboards",
            "alertas-do-grafana",
            "provisionamento-do-grafana",
            "dashboards-como-codigo-no-grafana",
            "grafana-com-terraform",
            "plugins-do-grafana",
            "paineis-de-biblioteca-no-grafana",
          ],
        },
      ],
    },
    {
      title: "Conectando o Universo: Integrações e Observabilidade Fullstack",
      sections: [
        {
          topics: [
            "grafana-loki",
            "logql",
            "grafana-tempo",
            "grafana-alloy",
            "opentelemetry-com-prometheus",
            "exemplars",
            "grafana-com-postgresql-e-cloudwatch",
            "observar-o-front-end-com-faro",
            "kubernetes-de-ponta-a-ponta",
            "grafana-cloud",
          ],
        },
      ],
    },
    {
      title: "Boas Práticas e Armadilhas Comuns",
      sections: [
        {
          topics: [
            "nomear-metricas-sem-dor",
            "evitar-cardinalidade-alta",
            "dashboards-demais",
            "alertas-que-ninguem-le",
            "padronizar-entre-times",
            "documentar-com-runbooks",
            "percentis-sem-engano",
            "metricas-de-negocio",
          ],
        },
      ],
    },
    {
      title: "Mente do Observador: Performance, Debug e Troubleshooting",
      sections: [
        {
          topics: [
            "target-fora-do-ar",
            "metricas-que-somem",
            "consultas-lentas-no-prometheus",
            "series-mais-pesadas",
            "memoria-do-prometheus",
            "observar-o-prometheus",
            "relogio-e-atraso-no-prometheus",
            "investigar-um-incidente",
            "post-mortem-sem-culpados",
          ],
        },
      ],
    },
    {
      title: "Segurança no Observatório",
      sections: [
        {
          topics: [
            "tls-e-autenticacao-no-prometheus",
            "nao-expor-o-metrics-na-internet",
            "login-unico-no-grafana",
            "papeis-no-grafana",
            "contas-de-servico-no-grafana",
            "segredos-nos-data-sources",
            "dados-pessoais-em-metricas-e-logs",
            "auditoria-no-grafana",
          ],
        },
      ],
    },
    {
      title: "Pronto para a Escala: Deploy Prod Ready",
      sections: [
        {
          topics: [
            "dimensionar-o-prometheus",
            "alta-disponibilidade-do-prometheus",
            "federacao-no-prometheus",
            "remote-write",
            "thanos",
            "grafana-mimir",
            "victoriametrics",
            "metricas-de-longo-prazo-no-s3",
            "grafana-em-alta-disponibilidade",
            "backup-de-dashboards",
            "observabilidade-completa-de-uma-api",
            "cheat-sheet-de-promql",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "plantao-com-prometheus",
            "plantao-com-prometheus-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "plantao-com-prometheus-promessa",
            "plantao-com-prometheus-alertas",
            "plantao-com-prometheus-painel",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "plantao-com-prometheus-desempenho",
            "plantao-com-prometheus-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  istio: [
    {
      title: "Primeiros passos",
      sections: [
        {
          title: "O problema",
          topics: [
            { planned: "Quando os serviços começam a conversar demais" },
            { planned: "O que é um service mesh" },
            { planned: "O que é o Istio" },
            { planned: "O que o Istio faz e o que ele não faz" },
            { planned: "Preciso mesmo de um service mesh?" },
            { planned: "Istio, Linkerd, Cilium e Consul" },
          ],
        },
        {
          title: "O que saber antes",
          topics: [
            { planned: "Kubernetes: o mínimo para começar" },
            { planned: "Proxy, camada 4 e camada 7" },
            { planned: "TLS e mTLS em cinco minutos" },
            { planned: "Gateway API: a nova porta do Kubernetes" },
          ],
        },
        {
          title: "O primeiro mesh",
          topics: [
            { planned: "Montar um cluster no computador" },
            { planned: "Baixar o istioctl" },
            { planned: "Instalar o Istio" },
            { planned: "Publicar o app de exemplo Bookinfo" },
            { planned: "Abrir o app para fora do cluster" },
            { planned: "Ver o tráfego no Kiali" },
            { planned: "Desinstalar sem deixar sobras" },
          ],
        },
      ],
    },
    {
      title: "Arquitetura",
      sections: [
        {
          title: "As peças",
          topics: [
            { planned: "Plano de controle e plano de dados" },
            { planned: "istiod: o cérebro" },
            { planned: "Envoy: o porteiro de cada serviço" },
            { planned: "Sidecar: um ajudante em cada pod" },
            { planned: "Ambient: o mesh sem sidecar" },
            { planned: "Sidecar ou ambient: como escolher" },
          ],
        },
        {
          title: "Por dentro",
          topics: [
            { planned: "xDS: como as regras chegam ao proxy" },
            { planned: "Como o tráfego é desviado para o proxy" },
            { planned: "Listeners, rotas, clusters e endpoints" },
            { planned: "O caminho de um pedido, passo a passo" },
            { planned: "Identidade: SPIFFE e certificados" },
            { planned: "Descoberta de serviços" },
          ],
        },
      ],
    },
    {
      title: "Instalação e configuração",
      sections: [
        {
          title: "Instalar",
          topics: [
            { planned: "istioctl, Helm ou Sail Operator" },
            { planned: "Perfis de instalação" },
            { planned: "Personalizar a instalação" },
            { planned: "O agente CNI do Istio" },
            { planned: "Plano de controle fora do cluster" },
            { planned: "Requisitos da aplicação" },
          ],
        },
        {
          title: "Por plataforma",
          topics: [
            { planned: "kind, k3d e Minikube" },
            { planned: "Istio no Amazon EKS" },
            { planned: "Istio no Google GKE" },
            { planned: "Istio no Azure AKS" },
            { planned: "Istio na DigitalOcean" },
            { planned: "Istio no OpenShift" },
          ],
        },
        {
          title: "Configurar o mesh",
          topics: [
            { planned: "MeshConfig: as regras gerais" },
            { planned: "ProxyConfig: ajustar um proxy" },
            { planned: "Injeção de sidecar por namespace e por pod" },
            { planned: "Nome da porta e escolha do protocolo" },
            { planned: "Limitar o que cada sidecar enxerga" },
            { planned: "Conferir com istioctl analyze" },
          ],
        },
      ],
    },
    {
      title: "Modo ambient",
      sections: [
        {
          title: "Entender",
          topics: [
            { planned: "ztunnel: a camada 4 em cada nó" },
            { planned: "Waypoint: a camada 7 quando precisa" },
            { planned: "HBONE: o túnel entre os serviços" },
            { planned: "O que cada camada consegue fazer" },
          ],
        },
        {
          title: "Usar",
          topics: [
            { planned: "Instalar o modo ambient" },
            { planned: "Colocar um namespace no mesh" },
            { planned: "Criar um waypoint" },
            { planned: "Regras de camada 4" },
            { planned: "Regras de camada 7" },
            { planned: "Trocar de waypoint aos poucos" },
            { planned: "Saída controlada no ambient" },
            { planned: "Ambient com NetworkPolicy" },
          ],
        },
        {
          title: "Cuidar",
          topics: [
            { planned: "Conferir se o mTLS está ligado" },
            { planned: "Diagnosticar o ztunnel" },
            { planned: "Diagnosticar o waypoint" },
            { planned: "Atualizar o ambient" },
            { planned: "Migrar de sidecar para ambient" },
          ],
        },
      ],
    },
    {
      title: "Gateways: entrada e saída",
      sections: [
        {
          title: "Entrada",
          topics: [
            { planned: "Gateway API: Gateway e HTTPRoute" },
            { planned: "As APIs clássicas: Gateway e VirtualService" },
            { planned: "Gateway API ou APIs clássicas?" },
            { planned: "Publicar um serviço com domínio" },
            { planned: "HTTPS no gateway" },
            { planned: "Certificados com cert-manager" },
            { planned: "mTLS com o cliente de fora" },
            { planned: "Rotas TCP, TLS e gRPC" },
            { planned: "Vários domínios e vários gateways" },
            { planned: "O IP verdadeiro do visitante" },
            { planned: "Migrar do Ingress para o Gateway" },
          ],
        },
        {
          title: "Saída",
          topics: [
            { planned: "O que acontece quando um serviço chama a internet" },
            { planned: "ServiceEntry: cadastrar serviços de fora" },
            { planned: "Bloquear destinos desconhecidos" },
            { planned: "Egress gateway: uma porta só de saída" },
            { planned: "TLS na saída" },
            { planned: "Acessar banco de dados fora do cluster" },
          ],
        },
      ],
    },
    {
      title: "Controle do tráfego",
      sections: [
        {
          title: "Rotas",
          topics: [
            { planned: "VirtualService: as regras do caminho" },
            { planned: "DestinationRule: as regras do destino" },
            { planned: "Subsets: versões do mesmo serviço" },
            { planned: "Rota por caminho, cabeçalho e método" },
            { planned: "Redirecionar e reescrever" },
            { planned: "Mexer nos cabeçalhos" },
            { planned: "CORS no mesh" },
          ],
        },
        {
          title: "Entregas graduais",
          topics: [
            { planned: "Dividir o tráfego por peso" },
            { planned: "Canário" },
            { planned: "Azul e verde" },
            { planned: "Teste A/B por cabeçalho" },
            { planned: "Espelhar o tráfego" },
            { planned: "Canário automático com Argo Rollouts" },
            { planned: "Canário automático com Flagger" },
          ],
        },
        {
          title: "Balanceamento",
          topics: [
            { planned: "Os algoritmos de balanceamento" },
            { planned: "Sessão presa ao mesmo destino" },
            { planned: "Preferir a mesma região" },
            { planned: "Balanceamento por zona" },
            { planned: "Aquecer cópias novas" },
            { planned: "Aplicações com estado (StatefulSet)" },
          ],
        },
      ],
    },
    {
      title: "Resiliência",
      sections: [
        {
          title: "Proteger as chamadas",
          topics: [
            { planned: "Prazo (timeout)" },
            { planned: "Novas tentativas" },
            { planned: "A tempestade de tentativas" },
            { planned: "Circuit breaker" },
            { planned: "Tirar cópias doentes: outlier detection" },
            { planned: "Limite de conexões e filas" },
            { planned: "Regra padrão para o mesh inteiro" },
          ],
        },
        {
          title: "Limitar e testar",
          topics: [
            { planned: "Limite de pedidos local" },
            { planned: "Limite de pedidos global" },
            { planned: "Injetar atraso" },
            { planned: "Injetar erro" },
            { planned: "Um dia de falhas ensaiadas" },
            { planned: "Quem cuida da resiliência: o app ou o mesh?" },
          ],
        },
      ],
    },
    {
      title: "Segurança",
      sections: [
        {
          title: "Entre serviços",
          topics: [
            { planned: "mTLS automático" },
            { planned: "PeerAuthentication: permissivo e estrito" },
            { planned: "Ligar o modo estrito sem derrubar nada" },
            { planned: "A autoridade certificadora do Istio" },
            { planned: "Usar a sua própria autoridade" },
            { planned: "Rotação de certificados" },
            { planned: "Trust domain" },
            { planned: "SPIRE com Istio" },
          ],
        },
        {
          title: "Quem pode o quê",
          topics: [
            { planned: "AuthorizationPolicy: a lista de permissões" },
            { planned: "Negar tudo e liberar o necessário" },
            { planned: "Permitir, negar, auditar e delegar" },
            { planned: "Regras por método, caminho e cabeçalho" },
            { planned: "Regras para TCP" },
            { planned: "Testar uma regra em modo de ensaio" },
          ],
        },
        {
          title: "Pessoas e tokens",
          topics: [
            { planned: "RequestAuthentication: conferir o JWT" },
            { planned: "Regras a partir do JWT" },
            { planned: "Login externo com OAuth2 Proxy" },
            { planned: "Autorização externa com OPA" },
          ],
        },
        {
          title: "Endurecer",
          topics: [
            { planned: "Pod Security e o CNI" },
            { planned: "Imagens distroless e assinadas" },
            { planned: "Proteger o plano de controle" },
            { planned: "Compatibilidade com FIPS" },
            { planned: "Zero Trust com Istio" },
            { planned: "Checklist de segurança" },
          ],
        },
      ],
    },
    {
      title: "Observabilidade",
      sections: [
        {
          title: "Métricas",
          topics: [
            { planned: "As métricas que nascem prontas" },
            { planned: "Os quatro sinais de ouro no mesh" },
            { planned: "Prometheus com Istio" },
            { planned: "Painéis do Grafana" },
            { planned: "Criar e remover rótulos" },
            { planned: "Métricas do Envoy" },
            { planned: "Métricas do istiod e do ztunnel" },
            { planned: "Cardinalidade: quando a métrica fica cara" },
            { planned: "SLO por serviço" },
          ],
        },
        {
          title: "Rastros",
          topics: [
            { planned: "Tracing distribuído no mesh" },
            { planned: "Repassar os cabeçalhos: a parte que é sua" },
            { planned: "OpenTelemetry com Istio" },
            { planned: "Jaeger, Zipkin e Tempo" },
            { planned: "Amostragem" },
          ],
        },
        {
          title: "Logs",
          topics: [
            { planned: "Logs de acesso do Envoy" },
            { planned: "Ligar só onde precisa" },
            { planned: "Escolher os campos do log" },
            { planned: "Enviar logs por OpenTelemetry" },
            { planned: "Response flags: o motivo do erro em duas letras" },
          ],
        },
        {
          title: "Ver o mesh",
          topics: [
            { planned: "Kiali: o mapa do tráfego" },
            { planned: "Kiali: conferir configurações" },
            { planned: "Telemetry API: tudo em um lugar" },
            { planned: "Alertas úteis para o mesh" },
          ],
        },
      ],
    },
    {
      title: "Vários clusters e fora do Kubernetes",
      sections: [
        {
          title: "Multicluster",
          topics: [
            { planned: "Por que ter vários clusters" },
            { planned: "Modelos: multi-primary e primary-remote" },
            { planned: "Mesma rede e redes diferentes" },
            { planned: "Confiança entre clusters" },
            { planned: "Instalar em dois clusters" },
            { planned: "Multicluster no modo ambient" },
            { planned: "Falha de região: mudar de cluster" },
            { planned: "Observar vários clusters" },
            { planned: "Diagnosticar multicluster" },
          ],
        },
        {
          title: "Além dos pods",
          topics: [
            { planned: "Máquinas virtuais no mesh" },
            { planned: "WorkloadEntry e WorkloadGroup" },
            { planned: "Vários meshes que conversam" },
            { planned: "IPv6 e dual stack" },
          ],
        },
      ],
    },
    {
      title: "Extensões e inteligência artificial",
      sections: [
        {
          title: "Estender",
          topics: [
            { planned: "Três jeitos de estender o Istio" },
            { planned: "Lua no proxy" },
            { planned: "WebAssembly no proxy" },
            { planned: "EnvoyFilter: o último recurso" },
          ],
        },
        {
          title: "Tráfego de IA",
          topics: [
            { planned: "Mesh para modelos de IA" },
            { planned: "Agentgateway" },
            { planned: "Inferência com a Gateway API" },
            { planned: "Controlar o acesso aos modelos" },
            { planned: "Observar agentes e ferramentas MCP" },
          ],
        },
      ],
    },
    {
      title: "Diagnóstico",
      sections: [
        {
          title: "Ferramentas",
          topics: [
            { planned: "istioctl na prática" },
            { planned: "proxy-status: quem está atrasado" },
            { planned: "proxy-config: o que o proxy sabe" },
            { planned: "istioctl describe e bug-report" },
            { planned: "Logs do proxy no nível certo" },
            { planned: "A interface de administração do Envoy" },
          ],
        },
        {
          title: "Problemas comuns",
          topics: [
            { planned: "Erro 503: as causas, uma a uma" },
            { planned: "Erro 404 no gateway" },
            { planned: "A regra foi criada e nada mudou" },
            { planned: "O sidecar não apareceu" },
            { planned: "Pod que não fica pronto" },
            { planned: "Jobs que nunca terminam" },
            { planned: "Falha de mTLS" },
            { planned: "RBAC: access denied" },
            { planned: "Falhas de DNS" },
            { planned: "Lentidão depois do mesh" },
          ],
        },
      ],
    },
    {
      title: "Desempenho e custo",
      sections: [
        {
          title: "Medir",
          topics: [
            { planned: "Quanto o mesh acrescenta de tempo" },
            { planned: "CPU e memória do sidecar" },
            { planned: "CPU e memória do ambient" },
            { planned: "Teste de carga com Fortio" },
          ],
        },
        {
          title: "Reduzir",
          topics: [
            { planned: "Recursos e réplicas do istiod" },
            { planned: "Recursos do proxy" },
            { planned: "Diminuir a configuração enviada" },
            { planned: "Conexões, HTTP/2 e keep-alive" },
            { planned: "Economizar tráfego entre zonas" },
            { planned: "Mesh em clusters grandes" },
          ],
        },
      ],
    },
    {
      title: "Operação em produção",
      sections: [
        {
          title: "Dia a dia",
          topics: [
            { planned: "Alta disponibilidade do istiod" },
            { planned: "Revisões e tags" },
            { planned: "Atualizar com canário" },
            { planned: "Atualizar no lugar" },
            { planned: "Ciclo de versões e suporte" },
            { planned: "Backup das configurações" },
          ],
        },
        {
          title: "Trabalhar em equipe",
          topics: [
            { planned: "GitOps com Argo CD" },
            { planned: "Istio com Terraform e Helm" },
            { planned: "Quem pode mexer em cada regra" },
            { planned: "Testar configurações no CI" },
            { planned: "Adotar aos poucos: um plano de seis passos" },
            { planned: "Sair do Istio, se precisar" },
            { planned: "Checklist de produção" },
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          topics: [
            { planned: "Glossário do Istio" },
            { planned: "Cheat sheet do istioctl" },
            { planned: "Cheat sheet de tráfego" },
            { planned: "Cheat sheet de segurança" },
            { planned: "Cheat sheet do modo ambient" },
            { planned: "Tabela das response flags" },
            { planned: "Erros mais comuns e como resolver" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            { planned: "Loja com vários serviços no mesh" },
            { planned: "Arquitetura e fronteiras" },
          ],
        },
        {
          title: "A construção",
          topics: [
            { planned: "Entrada, domínio e HTTPS" },
            { planned: "Canário com volta automática" },
            { planned: "Falhas: prazo, tentativa e circuit breaker" },
            { planned: "Zero Trust entre os serviços" },
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            { planned: "Desempenho: sidecar e ambient medidos" },
            { planned: "Testes e entrega" },
          ],
        },
      ],
    },
  ],
  sonarqube: [
    {
      title: "Sementes da Qualidade: Fundamentos do SonarQube",
      sections: [
        {
          topics: [
            { planned: "O que é análise estática" },
            { planned: "O que é o SonarQube" },
            { planned: "Edições: Community Build, Developer, Enterprise e Data Center" },
            { planned: "SonarQube Server, SonarQube Cloud e SonarQube for IDE" },
            { planned: "Bugs, vulnerabilidades e code smells" },
            { planned: "Security hotspots" },
            { planned: "Dívida técnica" },
            { planned: "Código novo: a ideia central" },
            { planned: "O que o SonarQube não faz" },
          ],
        },
      ],
    },
    {
      title: "Preparando o Terreno: Instalação e Configuração",
      sections: [
        {
          topics: [
            { planned: "Requisitos de máquina" },
            { planned: "Subir com Docker Compose" },
            { planned: "Conectar ao PostgreSQL" },
            { planned: "Ajustes do Linux para o Elasticsearch interno" },
            { planned: "Primeiro acesso e troca de senha" },
            { planned: "Criar o primeiro projeto" },
            { planned: "Instalar o SonarScanner" },
            { planned: "O arquivo sonar-project.properties" },
            { planned: "HTTPS com proxy reverso" },
          ],
        },
      ],
    },
    {
      title: "Guardiões da Qualidade: Autenticação e Segurança",
      sections: [
        {
          topics: [
            { planned: "Usuários e grupos" },
            { planned: "Permissões globais e por projeto" },
            { planned: "Modelos de permissão" },
            { planned: "Tokens de usuário, projeto e globais" },
            { planned: "Login com GitHub e GitLab" },
            { planned: "LDAP e SAML" },
            { planned: "Projetos privados" },
            { planned: "Proteger o servidor" },
          ],
        },
      ],
    },
    {
      title: "O Laboratório da Qualidade: Análise de Código",
      sections: [
        {
          topics: [
            "analise-com-sonarqube",
            { planned: "Analisar JavaScript e TypeScript" },
            { planned: "Analisar Java com Maven e Gradle" },
            { planned: "Analisar Python" },
            { planned: "Analisar C# e .NET" },
            { planned: "Incluir cobertura de testes" },
            { planned: "Importar relatórios de outras ferramentas" },
            { planned: "Excluir arquivos da análise" },
            { planned: "Ler um problema e corrigir" },
            { planned: "Marcar falso positivo ou aceitar" },
            { planned: "SonarQube for IDE: corrigir antes do commit" },
          ],
        },
      ],
    },
    {
      title: "Sinal Verde: Qualidade no CI/CD",
      sections: [
        {
          topics: [
            "quality-gate",
            { planned: "Condições do quality gate" },
            { planned: "Definir o que é código novo" },
            { planned: "GitHub Actions" },
            { planned: "GitLab CI" },
            { planned: "Jenkins" },
            { planned: "Azure Pipelines" },
            { planned: "Analisar branches e pull requests" },
            { planned: "Bloquear o merge quando reprovar" },
            { planned: "Webhooks" },
          ],
        },
      ],
    },
    {
      title: "Código sob a Lupa: Regras, Plugins e Extensões",
      sections: [
        {
          topics: [
            { planned: "Como uma regra funciona" },
            { planned: "Quality profiles" },
            { planned: "Ativar, desativar e ajustar regras" },
            { planned: "Herança entre perfis" },
            { planned: "Severidade e impacto" },
            { planned: "Regras próprias" },
            { planned: "Plugins da comunidade" },
            { planned: "Análise de segredos no código" },
            { planned: "Análise de infraestrutura como código" },
          ],
        },
      ],
    },
    {
      title: "Métricas que Contam Histórias",
      sections: [
        {
          topics: [
            { planned: "Notas de A a E" },
            { planned: "Confiabilidade, segurança e manutenibilidade" },
            { planned: "Cobertura de linhas e de condições" },
            { planned: "Duplicação" },
            { planned: "Complexidade ciclomática" },
            { planned: "Complexidade cognitiva" },
            { planned: "Índice de dívida técnica" },
            { planned: "Acompanhar a evolução" },
            { planned: "Métricas que viram armadilha" },
          ],
        },
      ],
    },
    {
      title: "Detetive de Problemas: Troubleshooting e Logs",
      sections: [
        {
          topics: [
            { planned: "Onde ficam os logs" },
            { planned: "O servidor não sobe" },
            { planned: "Falta de memória" },
            { planned: "O scanner não conecta" },
            { planned: "Cobertura aparece zerada" },
            { planned: "Análise presa na fila" },
            { planned: "Quality gate não atualiza no CI" },
            { planned: "Arquivos que não aparecem na análise" },
            { planned: "Modo debug do scanner" },
          ],
        },
      ],
    },
    {
      title: "Sonar para Todos: Multi-Projetos e Escalabilidade",
      sections: [
        {
          topics: [
            { planned: "Organizar vários projetos" },
            { planned: "Monorepo" },
            { planned: "Padrão de nomes e chaves" },
            { planned: "Portfólios e aplicações" },
            { planned: "Quality gate por tipo de projeto" },
            { planned: "Acelerar análises grandes" },
            { planned: "Adoção em código legado" },
            { planned: "Quando mudar de edição" },
          ],
        },
      ],
    },
    {
      title: "Sempre em Evolução: Manutenção e Atualizações",
      sections: [
        {
          topics: [
            { planned: "Backup do banco" },
            { planned: "Versões LTA e o ciclo de lançamentos" },
            { planned: "Planejar a atualização" },
            { planned: "Atualizar passo a passo" },
            { planned: "Voltar atrás se der errado" },
            { planned: "Limpeza de dados antigos" },
            { planned: "Monitorar o servidor" },
            { planned: "Atualizar plugins e regras" },
          ],
        },
      ],
    },
    {
      title: "Kit DevOps Pro: Dicas, Hacks e Casos de Uso",
      sections: [
        {
          topics: [
            { planned: "Usar a Web API" },
            { planned: "Criar projetos por script" },
            { planned: "Badges no README" },
            { planned: "Relatório para a liderança" },
            { planned: "Convencer o time sem brigar" },
            { planned: "SonarQube com ESLint: quem cuida do quê" },
            { planned: "Revisar código gerado por IA" },
            { planned: "Caso: API em NestJS do zero ao quality gate" },
            { planned: "Caso: reduzir a dívida de um projeto antigo" },
            { planned: "Cheat sheet do SonarQube" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "marcenaria-com-sonarqube",
            "marcenaria-com-sonarqube-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "marcenaria-com-sonarqube-portao",
            "marcenaria-com-sonarqube-regra-da-casa",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "marcenaria-com-sonarqube-o-que-ela-erra",
            "marcenaria-com-sonarqube-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "sebo-sem-parar",
            "sebo-sem-parar-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "sebo-sem-parar-portaria",
            "sebo-sem-parar-tradutor",
            "sebo-sem-parar-caixa-de-saida",
            "sebo-sem-parar-copia-dos-dados",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "sebo-sem-parar-medicao",
            "sebo-sem-parar-testes-e-despedida",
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
        {
          title: "Análise assintótica",
          topics: [
            "complexidade-big-o",
            { planned: "Melhor caso, pior caso e caso médio" },
            { planned: "Custo amortizado" },
            { planned: "Complexidade de espaço" },
            { planned: "Quando a constante importa" },
          ],
        },
        {
          title: "Estruturas de dados",
          topics: [
            { planned: "Arrays e localidade de memória" },
            { planned: "Tabelas de hash" },
            { planned: "Árvores e índices" },
            { planned: "Heaps e filas de prioridade" },
            { planned: "Filas circulares" },
            { planned: "Tries" },
            { planned: "Grafos" },
          ],
        },
        {
          title: "Algoritmos fundamentais",
          topics: [
            "busca-binaria",
            { planned: "Ordenação na prática" },
            { planned: "Busca em largura e em profundidade" },
            { planned: "Programação dinâmica" },
            { planned: "Algoritmos gulosos" },
          ],
        },
        {
          title: "Algoritmos para alto desempenho",
          topics: [
            { planned: "Processar em lotes" },
            { planned: "Processar em fluxo (streaming)" },
            { planned: "Bloom filter" },
            { planned: "HyperLogLog" },
            { planned: "Count-Min Sketch" },
            { planned: "LRU e LFU" },
            { planned: "Consistent hashing" },
            { planned: "Memoização e pré-cálculo" },
          ],
        },
      ],
    },
    {
      title: "Arquitetura de computadores e sistemas operacionais",
      sections: [
        {
          topics: [
            { planned: "CPU: núcleos, ciclos e pipeline" },
            { planned: "Caches L1, L2 e L3" },
            { planned: "Memória RAM e largura de banda" },
            { planned: "Números de latência que todo dev deveria conhecer" },
            { planned: "Predição de desvio" },
            { planned: "SIMD" },
            { planned: "Processos e threads" },
            { planned: "Troca de contexto" },
            { planned: "Memória virtual e page faults" },
            { reference: "chamadas-de-sistema", title: "Chamadas de sistema" },
            { planned: "I/O bloqueante, não bloqueante e epoll" },
            { planned: "Discos: HDD, SSD e NVMe" },
            { planned: "Page cache" },
            { planned: "Limites do sistema: file descriptors e cgroups" },
            { planned: "Ler top, vmstat, iostat e perf" },
          ],
        },
      ],
    },
    {
      title: "JavaScript e TypeScript de alta performance",
      sections: [
        {
          topics: [
            { planned: "Como a V8 executa o código" },
            { planned: "Hidden classes e inline caches" },
            { planned: "Otimização e desotimização" },
            { planned: "Garbage collector da V8" },
            { planned: "Evitar alocações em trechos quentes" },
            { planned: "Arrays densos e Typed Arrays" },
            { planned: "Map ou objeto" },
            { planned: "Laços, forEach e métodos de iterador" },
            { planned: "Strings e concatenação" },
            { planned: "JSON: o custo de parse e stringify" },
            { planned: "Event loop sem travar" },
            { planned: "Workers para trabalho pesado" },
            { planned: "WebAssembly: quando ajuda" },
            { planned: "Microbenchmarks sem se enganar" },
            { planned: "Tipos do TypeScript e tempo de compilação" },
          ],
        },
      ],
    },
    {
      title: "Redes, protocolos e performance web",
      sections: [
        {
          topics: [
            { planned: "Latência e largura de banda" },
            { planned: "O caminho de uma requisição: DNS, TCP, TLS e HTTP" },
            { planned: "HTTP/1.1, HTTP/2 e HTTP/3" },
            { planned: "Conexões persistentes e pool" },
            { planned: "Compressão: gzip, Brotli e Zstandard" },
            { planned: "Cache HTTP: Cache-Control e ETag" },
            { planned: "CDN e edge" },
            { planned: "Resource hints e Early Hints" },
            { planned: "Tamanho das respostas e paginação" },
            { planned: "REST, GraphQL e gRPC pelo olhar da performance" },
            { planned: "WebSocket e Server-Sent Events" },
            { planned: "Tempo limite, novas tentativas e jitter" },
          ],
        },
      ],
    },
    {
      title: "Browser internals e rendering pipeline",
      sections: [
        {
          topics: [
            { planned: "Do HTML aos pixels" },
            { planned: "DOM e CSSOM" },
            { planned: "Layout, paint e composite" },
            { planned: "Reflow e layout thrashing" },
            { planned: "Camadas e GPU" },
            { planned: "A thread principal" },
            { planned: "Tarefas longas" },
            { planned: "requestAnimationFrame e requestIdleCallback" },
            { planned: "content-visibility e contain" },
            { planned: "Core Web Vitals: LCP, INP e CLS" },
            { planned: "Painel Performance do DevTools" },
            { planned: "Memória no navegador" },
          ],
        },
      ],
    },
    {
      title: "Otimização de frontend e assets",
      sections: [
        {
          topics: [
            { planned: "Orçamento de performance do front-end" },
            { planned: "Dividir o código" },
            { planned: "Tree shaking" },
            { planned: "Analisar o bundle" },
            { planned: "Imagens: AVIF, WebP e tamanhos responsivos" },
            { planned: "Fontes sem salto de texto" },
            { planned: "Vídeo" },
            { planned: "CSS crítico" },
            { planned: "Scripts de terceiros" },
            { planned: "Lazy loading e prioridades" },
            { planned: "Service Worker e cache offline" },
            { planned: "Lighthouse e dados de usuários reais" },
            { planned: "Performance em celulares simples" },
          ],
        },
      ],
    },
    // A lista de origem passa do módulo VII para o IX.
    {
      title: "React: estado, dados e interfaces complexas",
      number: 9,
      sections: [
        {
          topics: [
            { planned: "Por que um componente renderiza de novo" },
            { planned: "React DevTools Profiler" },
            { reference: "react-compiler", title: "React Compiler" },
            { planned: "memo, useMemo e useCallback" },
            { planned: "Onde colocar o estado" },
            { planned: "Context sem renderizações à toa" },
            { planned: "Stores externas e seletores" },
            { planned: "Listas longas e virtualização" },
            { planned: "useTransition e useDeferredValue" },
            { planned: "Suspense e carregamento" },
            { planned: "Cache de dados com TanStack Query" },
            { planned: "Atualizações otimistas" },
            { planned: "Formulários grandes" },
            { planned: "Vazamentos em efeitos" },
          ],
        },
      ],
    },
    {
      title: "Next.js: arquitetura e estratégias de renderização",
      sections: [
        {
          topics: [
            { planned: "Server Components e o JavaScript que não vai" },
            { reference: "estrategias-de-renderizacao", title: "Renderização estática e dinâmica" },
            { planned: "Streaming com Suspense" },
            { planned: "Partial Prerendering e Cache Components" },
            { planned: "Onde pôr a fronteira do cliente" },
            { planned: "Buscar dados em paralelo" },
            { planned: "Evitar cascatas" },
            { planned: "Edge ou Node.js" },
            { planned: "Navegação e prefetch" },
            { planned: "Medir cada estratégia" },
          ],
        },
      ],
    },
    {
      title: "Next.js: caching, assets e produção",
      sections: [
        {
          topics: [
            { planned: "As camadas de cache do Next.js" },
            { planned: "use cache, cacheLife e cacheTag" },
            { planned: "Revalidar por tempo e por evento" },
            { reference: "next-image", title: "next/image" },
            { reference: "next-font", title: "next/font" },
            { reference: "next-script", title: "next/script" },
            { planned: "Analisar o bundle" },
            { reference: "turbopack", title: "Turbopack" },
            { planned: "Cache em várias instâncias" },
            { planned: "CDN na frente do Next.js" },
            { planned: "Observar em produção" },
            { planned: "Checklist de publicação" },
          ],
        },
      ],
    },
    {
      title: "Node.js internals e runtime",
      sections: [
        {
          topics: [
            { planned: "Event loop por dentro" },
            { planned: "libuv e o pool de threads" },
            { planned: "Medir o atraso do event loop" },
            { planned: "V8 no servidor: heap e GC" },
            { planned: "Buffers e memória externa" },
            { planned: "Streams e backpressure" },
            { reference: "worker-threads", title: "Worker threads" },
            { planned: "Cluster e vários processos" },
            { planned: "AsyncLocalStorage e o seu custo" },
            { planned: "Tempo de inicialização" },
            { planned: "Diagnóstico: --prof, --cpu-prof e heap snapshots" },
          ],
        },
      ],
    },
    {
      title: "Node.js: APIs, I/O e otimização avançada",
      sections: [
        {
          topics: [
            { planned: "Express, Fastify e o custo do framework" },
            { planned: "Serializar JSON mais rápido" },
            { planned: "Validação sem pesar" },
            { planned: "Pool de conexões" },
            { planned: "Keep-alive e o cliente HTTP undici" },
            { planned: "Limitar a concorrência" },
            { planned: "Uploads e downloads em fluxo" },
            { planned: "Cache em memória e cache externo" },
            { planned: "Compressão: no Node ou no proxy" },
            { planned: "Logs sem travar" },
            { planned: "Encerramento gracioso" },
            { planned: "Flame graphs" },
            { planned: "Caçar vazamentos de memória" },
          ],
        },
      ],
    },
    {
      title: "NestJS: arquitetura e ciclo de requisição",
      sections: [
        {
          topics: [
            { planned: "O ciclo de uma requisição no NestJS" },
            { planned: "O custo de guards, pipes e interceptors" },
            { planned: "Escopo de providers: singleton e request" },
            { planned: "Trocar Express por Fastify" },
            { planned: "Validação e transformação de DTOs" },
            { planned: "Serialização de respostas" },
            { planned: "Carregar módulos sob demanda" },
            { planned: "Cache com interceptors" },
            { planned: "Medir cada etapa" },
          ],
        },
      ],
    },
    {
      title: "NestJS: escalabilidade, microsserviços e processamento assíncrono",
      sections: [
        {
          topics: [
            { planned: "Tirar trabalho da requisição" },
            { planned: "Filas com BullMQ" },
            { planned: "Concorrência e limite de consumidores" },
            { planned: "Mensageria com RabbitMQ e Kafka" },
            { planned: "gRPC entre serviços" },
            { reference: "idempotencia", title: "Idempotência" },
            { reference: "outbox-e-inbox", title: "Outbox" },
            { planned: "Circuit breaker e tempo limite" },
            { planned: "Escalar horizontalmente" },
            { planned: "Health checks e encerramento" },
            { planned: "Rastrear entre serviços" },
          ],
        },
      ],
    },
    {
      title: "Bancos de dados: fundamentos e modelagem",
      sections: [
        {
          topics: [
            { planned: "Como um banco lê os dados" },
            { planned: "Índices: o que aceleram e o que custam" },
            { planned: "Índice composto e ordem das colunas" },
            { reference: "seletividade-e-scans", title: "Seletividade" },
            "consultas-n-mais-1",
            { planned: "Normalizar ou desnormalizar" },
            { reference: "paginacao-por-cursor", title: "Paginação por cursor" },
            { planned: "Transações curtas" },
            { planned: "Travas e contenção" },
            { planned: "Pool de conexões: qual tamanho" },
            { planned: "Réplicas de leitura" },
            { planned: "Particionamento e sharding" },
            { planned: "Operações em lote" },
          ],
        },
      ],
    },
    {
      title: "PostgreSQL de alta performance",
      sections: [
        {
          topics: [
            { planned: "Ler EXPLAIN ANALYZE" },
            { planned: "Tipos de scan e de join" },
            { planned: "Estatísticas e o planejador" },
            { planned: "Índices parciais, de expressão e INCLUDE" },
            { planned: "GIN, GiST e BRIN" },
            { planned: "VACUUM e bloat" },
            { planned: "Memória: shared_buffers e work_mem" },
            { reference: "pg-stat-statements", title: "pg_stat_statements" },
            { planned: "PgBouncer" },
            { planned: "Partições" },
            { planned: "Travas e consultas bloqueadas" },
            { planned: "Migrações sem parar o sistema" },
            { planned: "Carga em massa com COPY" },
            { reference: "views-materializadas", title: "Views materializadas" },
          ],
        },
      ],
    },
    {
      title: "MongoDB de alta performance",
      sections: [
        {
          topics: [
            { planned: "Modelar pelo uso" },
            { planned: "Ler o explain" },
            { planned: "Índices compostos e a regra ESR" },
            { planned: "Consultas cobertas pelo índice" },
            { planned: "Agregações eficientes" },
            { planned: "Documentos grandes e arrays sem limite" },
            { planned: "Working set e memória" },
            { planned: "Escritas em lote" },
            { planned: "Leitura em réplicas" },
            { planned: "Shard key" },
            { planned: "Profiler e métricas" },
          ],
        },
      ],
    },
    {
      title: "Redis, Valkey e estratégias de caching",
      sections: [
        {
          topics: [
            "cache",
            { planned: "O que vale a pena guardar em cache" },
            { planned: "Cache-aside, write-through e write-behind" },
            { planned: "Escolher o TTL" },
            { planned: "Invalidação" },
            { planned: "Cache stampede e como evitar" },
            { planned: "Chaves quentes" },
            { planned: "Pipelining e lotes" },
            { planned: "Memória e políticas de remoção" },
            { planned: "Cache em duas camadas" },
            { planned: "Taxa de acerto: medir" },
            { planned: "Comandos lentos" },
          ],
        },
      ],
    },
    {
      title: "Sistemas distribuídos e arquitetura de alta performance",
      sections: [
        {
          topics: [
            { planned: "As falácias da computação distribuída" },
            { planned: "CAP e PACELC" },
            { planned: "Consistência eventual" },
            { planned: "Balanceamento de carga" },
            { planned: "Sharding e consistent hashing" },
            { planned: "Filas e nivelamento de carga" },
            { reference: "backpressure", title: "Backpressure" },
            { planned: "Bulkhead e circuit breaker" },
            { planned: "Requisições em paralelo e a cauda lenta" },
            { planned: "Hedged requests" },
            { planned: "CQRS" },
            { planned: "Arquitetura em células" },
            { planned: "Degradar sem cair" },
          ],
        },
      ],
    },
    {
      title: "Observabilidade e análise de gargalos",
      sections: [
        {
          topics: [
            { planned: "Métricas, logs e traces juntos" },
            { planned: "Instrumentar com OpenTelemetry" },
            { planned: "Escolher as métricas certas" },
            { planned: "Seguir um trace até o gargalo" },
            { planned: "Profiling contínuo" },
            { planned: "Flame graphs: como ler" },
            { reference: "ebpf", title: "eBPF" },
            { planned: "Painéis para investigar" },
            { planned: "Alertas por SLO" },
            { planned: "Investigação guiada: a API ficou lenta" },
            { planned: "Post-mortem de performance" },
          ],
        },
      ],
    },
    {
      title: "Benchmarking, testes de carga e capacity planning",
      sections: [
        {
          topics: [
            { planned: "Benchmark, teste de carga, estresse e resistência" },
            { planned: "Desenhar um teste honesto" },
            { planned: "k6 do zero" },
            { planned: "Modelos de carga: aberto e fechado" },
            { planned: "Omissão coordenada" },
            { planned: "Dados e ambiente realistas" },
            { planned: "Ler o resultado" },
            { planned: "Achar o ponto de saturação" },
            { planned: "Testes no CI" },
            { reference: "planejamento-de-capacidade", title: "Planejar a capacidade" },
            { planned: "Preparar-se para um pico" },
          ],
        },
      ],
    },
    {
      title: "Infraestrutura, cloud e FinOps",
      sections: [
        {
          topics: [
            { planned: "Escolher o tamanho da máquina" },
            { planned: "Escalar para cima ou para os lados" },
            { planned: "Autoscaling: métrica e tempo de reação" },
            { planned: "Limites de CPU e memória em contêineres" },
            { planned: "CPU throttling no Kubernetes" },
            { planned: "Cold start em serverless" },
            { planned: "Rede entre zonas e regiões" },
            { planned: "Disco e IOPS" },
            { planned: "CDN e custo de saída" },
            { planned: "Custo por requisição" },
            { planned: "Spot e reservas" },
            { planned: "Performance que reduz a conta" },
          ],
        },
      ],
    },
    {
      title: "Segurança, disponibilidade e performance",
      sections: [
        {
          topics: [
            { planned: "O custo do TLS" },
            { planned: "Hash de senha: lento de propósito" },
            { planned: "Rate limiting" },
            { planned: "Proteção contra DDoS" },
            { planned: "WAF e latência" },
            { planned: "Expressões regulares que travam (ReDoS)" },
            { planned: "Limitar o tamanho das entradas" },
            { planned: "Validar tokens sem ir ao banco" },
            { planned: "Alta disponibilidade e redundância" },
            { planned: "Implantação sem parada" },
            { reference: "chaos-engineering", title: "Engenharia do caos" },
            { planned: "Segurança sem sacrificar a velocidade" },
          ],
        },
      ],
    },
    {
      title: "Bônus: animações, UX e frontend avançado",
      sections: [
        {
          topics: [
            { planned: "Os 60 quadros por segundo" },
            { planned: "transform e opacity" },
            { planned: "Transições em CSS" },
            { planned: "Web Animations API" },
            { reference: "view-transitions", title: "View Transitions" },
            { planned: "Animações ligadas à rolagem" },
            { planned: "GSAP e Motion" },
            { planned: "Esqueletos de carregamento" },
            { planned: "Resposta imediata ao toque" },
            { planned: "prefers-reduced-motion" },
            { planned: "Medir travadinhas (jank)" },
          ],
        },
      ],
    },
    {
      title: "Bônus: Three.js e computação gráfica para web",
      sections: [
        {
          topics: [
            { planned: "WebGL e WebGPU" },
            { reference: "cena-camera-e-renderizador", title: "Cena, câmera e renderizador" },
            { planned: "O orçamento de um quadro" },
            { planned: "Draw calls" },
            { planned: "Instancing" },
            { planned: "Geometrias unidas" },
            { planned: "Texturas comprimidas (KTX2)" },
            { planned: "Modelos com Draco e Meshopt" },
            { planned: "Nível de detalhe (LOD)" },
            { planned: "Sombras e luzes: o custo" },
            { planned: "Shaders eficientes" },
            { planned: "Liberar memória com dispose" },
            { planned: "Spector.js e stats" },
          ],
        },
      ],
    },
    {
      title: "Bônus: React Three Fiber e experiências 3D",
      sections: [
        {
          topics: [
            { planned: "O que é React Three Fiber" },
            { planned: "useFrame sem renderizar o React" },
            { planned: "Drei: componentes prontos" },
            { planned: "Carregar modelos com Suspense" },
            { planned: "Instâncias em R3F" },
            { planned: "Renderizar só quando muda" },
            { planned: "Estado fora do React" },
            { planned: "Física com Rapier" },
            { planned: "Pós-processamento" },
            { planned: "Adaptar a qualidade ao aparelho" },
            { planned: "3D acessível, com alternativa em texto" },
          ],
        },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        {
          topics: [
            { planned: "Projeto: diagnosticar uma API lenta" },
            { planned: "Projeto: página de produto rápida no celular" },
            { planned: "Projeto: painel com 100 mil linhas" },
            { planned: "Projeto: fila de processamento de pedidos" },
            { planned: "Projeto: cache em duas camadas" },
            { planned: "Projeto: teste de carga com relatório" },
            { planned: "Projeto: cena 3D a 60 quadros por segundo" },
            { planned: "Escrever um relatório de performance" },
            { planned: "Checklist de performance" },
            { planned: "Cheat sheet de engenharia de performance" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "loja-em-8-segundos",
            "loja-em-8-segundos-metodo",
          ],
        },
        {
          title: "A construção",
          topics: [
            "loja-em-8-segundos-banco",
            "loja-em-8-segundos-servidor",
            "loja-em-8-segundos-rede",
            "loja-em-8-segundos-navegador",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "loja-em-8-segundos-resultado",
            "loja-em-8-segundos-orcamento",
          ],
        },
      ],
    },
  ],

  // Variantes do Programador
  matematica: [
    {
      title: "Pré-Cálculo",
      sections: [
        {
          title: "Fundamentos da Matemágica: A Base do Pré-Cálculo",
          topics: [
            "logica-booleana",
            "conjuntos-numericos",
            "conjuntos-e-operacoes",
            "fracoes-razoes-e-porcentagem",
            "regra-de-tres",
            "potencias-e-raizes",
            "propriedades-das-potencias",
            "expressoes-algebricas-e-fatoracao",
            "equacoes-do-primeiro-grau",
            "equacoes-do-segundo-grau",
            "inequacoes",
            "modulo-valor-absoluto",
          ],
        },
        {
          title: "Transformações e Relações: Entendendo as Funções",
          topics: [
            "o-que-e-uma-funcao-matematica",
            "dominio-contradominio-e-imagem",
            "ler-e-desenhar-graficos",
            "funcao-composta",
            "funcao-inversa",
            "funcoes-pares-e-impares",
            "deslocar-esticar-e-refletir-graficos",
            "funcoes-por-partes",
          ],
        },
        {
          title: "Funções que Dominam o Mundo",
          topics: [
            "funcao-linear",
            "funcao-quadratica",
            "polinomios",
            "funcoes-racionais",
            "funcao-exponencial",
            "potencias-e-logaritmos",
            "propriedades-dos-logaritmos",
            "funcao-logaritmica",
            "piso-teto-e-resto",
            "crescimento-qual-funcao-vence",
          ],
        },
        {
          title: "Trigonometria I: Ângulos e Triângulos",
          topics: [
            "o-que-e-trigonometria",
            "angulos-e-graus",
            "triangulos-e-semelhanca",
            "teorema-de-pitagoras",
            "catetos-e-hipotenusa",
            "seno-de-um-angulo",
            "cosseno-de-um-angulo",
            "tangente-de-um-angulo",
            "qual-usar-seno-cosseno-ou-tangente",
            "angulos-notaveis",
            "alturas-e-distancias-com-trigonometria",
            "lei-dos-senos",
            "lei-dos-cossenos",
            "area-de-um-triangulo",
          ],
        },
        {
          title: "Trigonometria II: O Círculo",
          topics: [
            "radianos",
            "ciclo-trigonometrico",
            "arcos-congruos",
            "quadrantes-e-sinais",
            "reducao-ao-primeiro-quadrante",
            "secante-cossecante-e-cotangente",
            "funcoes-trigonometricas-inversas",
          ],
        },
        {
          title: "Trigonometria III: As Ondas",
          topics: [
            "graficos-de-seno-e-cosseno",
            "amplitude-periodo-e-fase",
            "grafico-da-tangente",
            "seno-e-cosseno-em-animacoes",
          ],
        },
        {
          title: "Trigonometria IV: Identidades e Equações",
          topics: [
            "relacao-fundamental-da-trigonometria",
            "identidades-trigonometricas",
            "soma-e-diferenca-de-angulos",
            "angulo-duplo-e-angulo-metade",
            "transformar-soma-em-produto",
            "equacoes-trigonometricas",
            "inequacoes-trigonometricas",
            "formulas-de-trigonometria",
          ],
        },
        {
          title: "Raciocínio Avançado",
          topics: [
            "sequencias-matematicas",
            "progressao-aritmetica-e-geometrica",
            "somatorios",
            "inducao-matematica",
            "tipos-de-demonstracao",
            "numeros-complexos",
            "aritmetica-modular",
            "numeros-primos-e-mdc",
          ],
        },
        {
          title: "Ferramentas do Vidente Matemático",
          topics: [
            "binomio-de-newton",
            "divisao-de-polinomios",
            "sistemas-de-equacoes",
            "coordenadas-polares",
            "a-ideia-de-limite",
            "cheat-sheet-de-pre-calculo",
          ],
        },
      ],
    },
    {
      title: "Cálculo",
      submodules: [
        {
          title: "Cálculo 1: Limites e Derivadas",
          sections: [
            {
              title: "Limites",
              topics: [
                "o-que-e-o-calculo",
                "o-que-e-um-limite",
                "limites-laterais",
                "propriedades-dos-limites",
                "calcular-limites",
                "indeterminacoes",
                "limites-infinitos",
                "limites-no-infinito",
                "teorema-do-confronto",
                "limites-fundamentais",
                "definicao-formal-de-limite",
              ],
            },
            {
              title: "Continuidade",
              topics: [
                "funcao-continua",
                "tipos-de-descontinuidade",
                "teorema-do-valor-intermediario",
                "teorema-de-weierstrass",
              ],
            },
            {
              title: "A Derivada",
              topics: [
                "taxa-de-variacao",
                "o-que-e-a-derivada",
                "derivada-pela-definicao",
                "reta-tangente-e-reta-normal",
                "quando-a-derivada-nao-existe",
                "grafico-da-derivada",
              ],
            },
            {
              title: "Regras de Derivação",
              topics: [
                "propriedades-das-derivadas",
                "regra-da-potencia",
                "regra-do-produto",
                "regra-do-quociente",
                "regra-da-cadeia",
                "derivada-da-exponencial-e-do-logaritmo",
                "derivadas-trigonometricas",
                "derivada-da-funcao-inversa",
                "derivacao-implicita",
                "derivacao-logaritmica",
                "derivadas-de-ordem-superior",
                "tabela-de-derivadas",
              ],
            },
            {
              title: "Teoremas das Derivadas",
              topics: [
                "teorema-de-fermat-e-pontos-criticos",
                "teorema-de-rolle",
                "teorema-do-valor-medio",
                "regra-de-lhopital",
              ],
            },
            {
              title: "Para que Servem as Derivadas",
              topics: [
                "crescimento-e-decrescimento",
                "maximos-e-minimos",
                "concavidade-e-ponto-de-inflexao",
                "esbocar-graficos-com-derivadas",
                "problemas-de-otimizacao",
                "taxas-relacionadas",
                "velocidade-e-aceleracao",
                "aproximacao-linear",
                "metodo-de-newton",
                "cheat-sheet-de-limites-e-derivadas",
              ],
            },
          ],
        },
        {
          title: "Cálculo 2: Integrais",
          sections: [
            {
              title: "A Integral",
              topics: [
                "o-que-e-a-integral",
                "antiderivadas",
                "somas-de-riemann",
                "integral-definida",
                "propriedades-das-integrais",
                "teorema-fundamental-do-calculo",
                "teorema-do-valor-medio-para-integrais",
                "tabela-de-integrais",
              ],
            },
            {
              title: "Técnicas de Integração",
              topics: [
                "integracao-por-substituicao",
                "integracao-por-partes",
                "integrais-trigonometricas",
                "substituicao-trigonometrica",
                "fracoes-parciais",
                "qual-tecnica-de-integracao-usar",
                "integrais-improprias",
                "integracao-numerica",
              ],
            },
            {
              title: "Para que Servem as Integrais",
              topics: [
                "area-entre-curvas",
                "volume-por-discos",
                "volume-por-cascas",
                "comprimento-de-arco",
                "area-de-superficie-de-revolucao",
                "integral-de-uma-taxa",
                "trabalho-de-uma-forca-variavel",
                "centro-de-massa",
                "cheat-sheet-de-integrais",
              ],
            },
          ],
        },
        {
          title: "Sequências e Séries Infinitas",
          sections: [
            {
              title: "Somar Infinitos Números",
              topics: [
                "limite-de-uma-sequencia",
                "o-que-e-uma-serie",
                "serie-geometrica",
                "series-telescopicas",
                "serie-harmonica-e-series-p",
                "propriedades-das-series",
              ],
            },
            {
              title: "Testes de Convergência",
              topics: [
                "teste-da-integral",
                "teste-da-comparacao",
                "teste-de-leibniz",
                "convergencia-absoluta",
                "teste-da-razao-e-da-raiz",
                "qual-teste-de-convergencia-usar",
              ],
            },
            {
              title: "Funções como Séries",
              topics: [
                "series-de-potencias",
                "derivar-e-integrar-series",
                "polinomio-de-taylor",
                "series-de-taylor-e-maclaurin",
                "erro-da-aproximacao-de-taylor",
                "usos-das-series",
                "cheat-sheet-de-series",
              ],
            },
          ],
        },
        {
          title: "Cálculo 3: Várias Variáveis",
          sections: [
            {
              title: "Funções de Várias Variáveis",
              topics: [
                "funcoes-de-varias-variaveis",
                "curvas-de-nivel",
                "superficies-mais-comuns",
                "limites-em-varias-variaveis",
                "curvas-parametricas-e-funcoes-vetoriais",
              ],
            },
            {
              title: "Derivadas em Várias Variáveis",
              topics: [
                "derivadas-parciais",
                "derivadas-parciais-de-segunda-ordem",
                "plano-tangente",
                "diferencial-total",
                "regra-da-cadeia-em-varias-variaveis",
                "derivada-direcional",
                "gradiente-de-uma-funcao",
                "teorema-da-funcao-implicita",
              ],
            },
            {
              title: "Otimização em Várias Variáveis",
              topics: [
                "pontos-criticos-em-varias-variaveis",
                "teste-da-hessiana",
                "maximos-e-minimos-em-uma-regiao",
                "multiplicadores-de-lagrange",
                "gradiente-descendente-no-calculo",
              ],
            },
            {
              title: "Integrais Múltiplas",
              topics: [
                "integrais-duplas",
                "teorema-de-fubini",
                "integrais-duplas-em-regioes-gerais",
                "integrais-duplas-em-coordenadas-polares",
                "integrais-triplas",
                "coordenadas-cilindricas-e-esfericas",
                "jacobiano",
                "aplicacoes-de-integrais-multiplas",
                "cheat-sheet-de-varias-variaveis",
              ],
            },
          ],
        },
        {
          title: "Cálculo 4: Cálculo Vetorial",
          sections: [
            {
              title: "Campos e Curvas",
              topics: [
                "campos-vetoriais",
                "integral-de-linha-de-um-campo-escalar",
                "integral-de-linha-de-um-campo-vetorial",
                "campos-conservativos",
                "teorema-fundamental-das-integrais-de-linha",
                "teorema-de-green",
              ],
            },
            {
              title: "Divergente e Rotacional",
              topics: [
                "divergente",
                "rotacional",
                "propriedades-do-operador-nabla",
              ],
            },
            {
              title: "Superfícies",
              topics: [
                "superficies-parametricas",
                "integrais-de-superficie",
                "fluxo-de-um-campo",
                "teorema-de-stokes",
                "teorema-de-gauss",
                "um-teorema-so",
                "cheat-sheet-de-calculo-vetorial",
              ],
            },
          ],
        },
        {
          title: "Equações Diferenciais",
          sections: [
            {
              title: "Primeiros Passos",
              topics: [
                "o-que-e-uma-equacao-diferencial",
                "campo-de-direcoes",
                "teorema-de-existencia-e-unicidade",
              ],
            },
            {
              title: "Equações de Primeira Ordem",
              topics: [
                "equacoes-separaveis",
                "crescimento-e-decaimento-exponencial",
                "equacao-logistica",
                "equacoes-lineares-de-primeira-ordem",
                "equacoes-exatas",
                "substituicoes-em-equacoes-diferenciais",
              ],
            },
            {
              title: "Equações de Segunda Ordem",
              topics: [
                "equacoes-lineares-homogeneas-de-segunda-ordem",
                "massa-mola-e-amortecimento",
                "coeficientes-a-determinar",
                "variacao-de-parametros",
                "ressonancia",
                "sistemas-de-equacoes-diferenciais",
              ],
            },
            {
              title: "Transformadas e Séries",
              topics: [
                "transformada-de-laplace",
                "propriedades-da-transformada-de-laplace",
                "resolver-equacoes-com-laplace",
                "series-de-fourier",
                "equacoes-diferenciais-parciais",
              ],
            },
            {
              title: "Métodos Numéricos",
              topics: [
                "metodo-de-euler",
                "runge-kutta",
                "cheat-sheet-de-equacoes-diferenciais",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Geometria Analítica",
      submodules: [
        {
          title: "Pontos e Vetores no Plano",
          sections: [
            {
              title: "Pontos e Distâncias",
              topics: [
                "o-que-e-geometria-analitica",
                "pontos-e-coordenadas",
                "distancia-entre-dois-pontos",
                "ponto-medio",
                "dividir-um-segmento",
                "simetrico-de-um-ponto",
                "baricentro-de-um-triangulo",
                "area-de-triangulo-por-coordenadas",
                "area-de-um-poligono-por-coordenadas",
                "tres-pontos-alinhados",
                "lugar-geometrico",
                "provar-teoremas-com-coordenadas",
              ],
            },
            {
              title: "Vetores",
              topics: [
                "o-que-e-um-vetor",
                "componentes-de-um-vetor",
                "vetor-entre-dois-pontos",
                "somar-e-subtrair-vetores",
                "multiplicar-vetor-por-numero",
                "propriedades-das-operacoes-com-vetores",
                "modulo-de-um-vetor",
                "vetor-unitario",
                "forcas-e-velocidades-como-vetores",
              ],
            },
            {
              title: "Produto Escalar",
              topics: [
                "produto-escalar",
                "propriedades-do-produto-escalar",
                "angulo-entre-vetores",
                "vetores-paralelos-e-perpendiculares",
                "projecao-de-um-vetor-em-outro",
                "desigualdade-de-cauchy-schwarz",
                "cheat-sheet-de-vetores",
              ],
            },
          ],
        },
        {
          title: "Retas e Circunferências",
          sections: [
            {
              title: "A Reta",
              topics: [
                "inclinacao-e-coeficiente-angular",
                "equacao-reduzida-da-reta",
                "equacao-geral-da-reta",
                "equacao-segmentaria-da-reta",
                "equacoes-parametricas-da-reta",
                "achar-a-equacao-de-uma-reta",
                "feixe-de-retas",
              ],
            },
            {
              title: "Retas Entre Si",
              topics: [
                "retas-paralelas",
                "retas-perpendiculares",
                "intersecao-de-duas-retas",
                "angulo-entre-duas-retas",
                "distancia-de-ponto-a-reta",
                "distancia-entre-retas-paralelas",
                "simetrico-em-relacao-a-uma-reta",
                "mediatriz-e-bissetriz",
                "pontos-notaveis-do-triangulo",
              ],
            },
            {
              title: "Regiões",
              topics: [
                "semiplanos",
                "programacao-linear",
              ],
            },
            {
              title: "Circunferência",
              topics: [
                "equacao-reduzida-da-circunferencia",
                "equacao-geral-da-circunferencia",
                "equacoes-parametricas-da-circunferencia",
                "ponto-e-circunferencia",
                "reta-e-circunferencia",
                "reta-tangente-a-circunferencia",
                "duas-circunferencias",
                "potencia-de-um-ponto",
                "circunferencia-por-tres-pontos",
                "cheat-sheet-de-retas-e-circunferencias",
              ],
            },
          ],
        },
        {
          title: "Cônicas",
          sections: [
            {
              title: "Elipse, Hipérbole e Parábola",
              topics: [
                "de-onde-vem-as-conicas",
                "elipse",
                "focos-e-eixos-da-elipse",
                "hiperbole",
                "assintotas-da-hiperbole",
                "hiperbole-equilatera",
                "parabola-foco-e-diretriz",
                "excentricidade",
                "desenhar-conicas-com-barbante",
              ],
            },
            {
              title: "Retas e Medidas",
              topics: [
                "equacoes-parametricas-das-conicas",
                "reta-e-conica",
                "reta-tangente-a-uma-conica",
                "propriedades-de-reflexao-das-conicas",
                "area-e-perimetro-da-elipse",
              ],
            },
            {
              title: "Mover e Reconhecer",
              topics: [
                "translacao-de-eixos",
                "conicas-fora-da-origem",
                "rotacao-de-eixos",
                "reconhecer-uma-conica-pela-equacao",
                "conicas-degeneradas",
                "conica-por-cinco-pontos",
                "intersecao-de-duas-conicas",
                "conicas-em-coordenadas-polares",
                "orbitas-dos-planetas",
                "cheat-sheet-de-conicas",
              ],
            },
          ],
        },
        {
          title: "Curvas Famosas",
          sections: [
            {
              title: "Curvas que Rolam",
              topics: [
                { reference: "curvas-parametricas-e-funcoes-vetoriais", title: "Curvas paramétricas" },
                "cicloide",
                "epicicloides-e-hipocicloides",
                "astroide",
                "evolvente",
              ],
            },
            {
              title: "Curvas em Polares",
              topics: [
                "espirais",
                "rosaceas",
                "cardioide-e-limacons",
                "lemniscata",
              ],
            },
            {
              title: "Curvas da Natureza",
              topics: [
                "catenaria",
                "curvas-de-lissajous",
                "helice",
                "fractais",
                "cheat-sheet-de-curvas-famosas",
              ],
            },
          ],
        },
        {
          title: "Transformações Geométricas",
          sections: [
            {
              title: "Movimentos Rígidos",
              topics: [
                "isometrias",
                "translacao-de-figuras",
                "rotacao-de-figuras",
                "reflexao-de-figuras",
                "reflexao-com-deslizamento",
                "os-quatro-movimentos-do-plano",
              ],
            },
            {
              title: "Mudar de Tamanho",
              topics: [
                "homotetia",
                "semelhancas-do-plano",
                "inversao-em-uma-circunferencia",
              ],
            },
            {
              title: "Outras Lentes",
              topics: [
                "simetrias-de-uma-figura",
                "mosaicos",
                "geometria-com-numeros-complexos",
                "coordenadas-baricentricas",
                "cheat-sheet-de-transformacoes-geometricas",
              ],
            },
          ],
        },
        {
          title: "Geometria no Espaço",
          sections: [
            {
              title: "Coordenadas e Vetores em 3D",
              topics: [
                "coordenadas-em-3d",
                "distancia-no-espaco",
                "vetores-em-3d",
                "angulos-diretores",
                "produto-vetorial",
                "propriedades-do-produto-vetorial",
                "duplo-produto-vetorial",
                "area-com-produto-vetorial",
                "produto-misto-e-volume",
                { reference: "coordenadas-cilindricas-e-esfericas", title: "Coordenadas cilíndricas e esféricas" },
              ],
            },
            {
              title: "Retas e Planos",
              topics: [
                "retas-no-espaco",
                "equacao-do-plano",
                "plano-por-tres-pontos",
                "equacoes-parametricas-do-plano",
                "duas-retas-no-espaco",
                "reta-e-plano",
                "dois-planos",
                "tres-planos",
                "feixe-de-planos",
              ],
            },
            {
              title: "Medir no Espaço",
              topics: [
                "angulos-no-espaco",
                "distancia-de-ponto-a-plano",
                "distancia-entre-retas-reversas",
                "projetar-ponto-em-reta-ou-plano",
                "simetrico-em-relacao-a-um-plano",
                "poliedros-por-coordenadas",
                "cheat-sheet-de-geometria-no-espaco",
              ],
            },
          ],
        },
        {
          title: "Superfícies",
          sections: [
            {
              title: "Redondas",
              topics: [
                "esfera",
                "esfera-por-quatro-pontos",
                "cilindros-e-cones",
                "superficies-de-revolucao",
                "toro",
              ],
            },
            {
              title: "Quádricas",
              topics: [
                "elipsoide",
                "paraboloides",
                "hiperboloides",
                "superficies-regradas",
                "reconhecer-uma-quadrica",
                "quadricas-giradas",
                "intersecao-de-superficies",
                "superficies-de-um-lado-so",
                "cheat-sheet-de-superficies",
              ],
            },
          ],
        },
        {
          title: "Geometria na Tela",
          sections: [
            {
              title: "Desenhar",
              topics: [
                "curvas-de-bezier",
                "splines",
                "coordenadas-homogeneas",
                "normal-de-uma-superficie",
                "intersecao-de-raio-com-objetos",
                "projecao-em-perspectiva",
                "quaternios",
              ],
            },
            {
              title: "Geometria Computacional",
              topics: [
                "orientacao-de-tres-pontos",
                "dois-segmentos-se-cruzam",
                "distancia-de-ponto-a-segmento",
                "ponto-dentro-de-um-poligono",
                "fecho-convexo",
                "colisao-entre-formas",
                "triangular-um-poligono",
                "diagrama-de-voronoi",
                "triangulacao-de-delaunay",
                "distancia-na-superficie-da-terra",
                "cheat-sheet-de-geometria-na-tela",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Álgebra Linear",
      submodules: [
        {
          title: "Sistemas Lineares",
          sections: [
            {
              title: "Primeiros Passos",
              topics: [
                "por-que-estudar-algebra-linear",
                "escalares-vetores-matrizes-e-tensores",
                "combinacao-linear",
                "onde-aparece-a-algebra-linear",
              ],
            },
            {
              title: "Resolver",
              topics: [
                "o-que-e-um-sistema-linear",
                "sistema-como-matriz",
                "operacoes-elementares",
                "escalonamento",
                "forma-escalonada-reduzida",
                "quantas-solucoes-tem-um-sistema",
                "sistemas-com-parametro",
                "sistemas-homogeneos",
              ],
            },
            {
              title: "Usar",
              topics: [
                "montar-um-sistema",
                "interpolacao-polinomial",
                "circuitos-e-redes-de-fluxo",
              ],
            },
          ],
        },
        {
          title: "Matrizes e Determinantes",
          sections: [
            {
              title: "Matrizes",
              topics: [
                "o-que-e-uma-matriz",
                "tipos-de-matrizes",
                "soma-e-multiplo-de-matrizes",
                "multiplicacao-de-matrizes",
                "propriedades-das-operacoes-com-matrizes",
                "matriz-transposta",
                "traco-de-uma-matriz",
                "matrizes-em-blocos",
                "matriz-de-adjacencia",
              ],
            },
            {
              title: "Inverter e Fatorar",
              topics: [
                "matriz-inversa",
                "calcular-a-matriz-inversa",
                "propriedades-da-transposta-e-da-inversa",
                "equacoes-com-matrizes",
                "matrizes-elementares",
                "decomposicao-lu",
                "cifra-de-hill",
              ],
            },
            {
              title: "Determinantes",
              topics: [
                "o-que-o-determinante-mede",
                "calcular-determinantes",
                "cofatores-e-teorema-de-laplace",
                "propriedades-dos-determinantes",
                "determinante-por-escalonamento",
                "determinante-de-vandermonde",
                "regra-de-cramer",
                "teorema-da-matriz-inversivel",
                "cheat-sheet-de-matrizes-e-sistemas",
              ],
            },
          ],
        },
        {
          title: "Espaços Vetoriais",
          sections: [
            {
              title: "A Ideia de Espaço",
              topics: [
                "o-que-e-um-espaco-vetorial",
                "regras-de-um-espaco-vetorial",
                "polinomios-e-funcoes-como-vetores",
                "espaco-das-matrizes",
                "subespacos-vetoriais",
                "soma-e-intersecao-de-subespacos",
                "conjunto-gerador",
              ],
            },
            {
              title: "Base e Dimensão",
              topics: [
                "dependencia-linear",
                "como-testar-independencia-linear",
                "base-de-um-espaco-vetorial",
                "completar-uma-base",
                "dimensao-de-um-espaco-vetorial",
                "coordenadas-em-uma-base",
                "mudanca-de-base",
              ],
            },
            {
              title: "Os Espaços de Uma Matriz",
              topics: [
                "espaco-coluna-e-espaco-linha",
                "nucleo-de-uma-matriz",
                "posto-de-uma-matriz",
                "teorema-do-posto-e-da-nulidade",
                "quatro-subespacos-fundamentais",
              ],
            },
            {
              title: "Indo Mais Fundo",
              topics: [
                "funcionais-lineares-e-espaco-dual",
                "espaco-quociente",
                "espacos-com-zeros-e-uns",
                "codigo-de-hamming",
                "cheat-sheet-de-espacos-vetoriais",
              ],
            },
          ],
        },
        {
          title: "Transformações Lineares",
          sections: [
            {
              title: "A Ideia",
              topics: [
                "o-que-e-uma-transformacao-linear",
                "propriedades-das-transformacoes-lineares",
                "matriz-de-uma-transformacao",
                "matriz-em-outras-bases",
                "nucleo-e-imagem",
                "teorema-do-nucleo-e-da-imagem",
                "isomorfismos",
              ],
            },
            {
              title: "Mover Figuras",
              topics: [
                "escala-e-reflexao",
                "rotacao-com-matrizes",
                "girar-em-torno-de-um-eixo",
                "cisalhamento",
                "projecao-como-matriz",
                "compor-e-desfazer-transformacoes",
                "transformacoes-afins",
                "matrizes-idempotentes-e-nilpotentes",
                "matrizes-semelhantes",
                "cheat-sheet-de-transformacoes-lineares",
              ],
            },
          ],
        },
        {
          title: "Ortogonalidade",
          sections: [
            {
              title: "Medir Tamanhos e Ângulos",
              topics: [
                "produto-interno",
                "propriedades-do-produto-interno",
                "produto-interno-de-funcoes",
                "normas-de-vetores",
                "similaridade-do-cosseno",
                "matriz-de-gram",
                "vetores-ortogonais",
                "complemento-ortogonal",
              ],
            },
            {
              title: "Projetar",
              topics: [
                "bases-ortonormais",
                "matrizes-ortogonais",
                "projecao-ortogonal",
                "distancia-a-um-subespaco",
                "processo-de-gram-schmidt",
                "decomposicao-qr",
                "reflexoes-de-householder",
              ],
            },
            {
              title: "Ajustar Dados",
              topics: [
                "minimos-quadrados",
                "ajustar-uma-reta-aos-dados",
                "ajustar-outras-curvas",
                "regularizacao-de-minimos-quadrados",
                "transformada-discreta-de-fourier",
                "cheat-sheet-de-ortogonalidade",
              ],
            },
          ],
        },
        {
          title: "Autovalores e Autovetores",
          sections: [
            {
              title: "A Ideia",
              topics: [
                "autovalores-e-autovetores",
                "polinomio-caracteristico",
                "autoespacos-e-multiplicidade",
                "propriedades-dos-autovalores",
                "autovalores-complexos",
                "subespacos-invariantes",
                "teorema-de-cayley-hamilton",
                "polinomio-minimo",
              ],
            },
            {
              title: "Diagonalização",
              topics: [
                "quando-da-para-diagonalizar",
                "diagonalizar-uma-matriz",
                "potencias-de-matrizes",
                "teorema-espectral",
                "matrizes-hermitianas-e-unitarias",
                "forma-de-jordan",
                "exponencial-de-uma-matriz",
              ],
            },
            {
              title: "Estimar e Calcular",
              topics: [
                "circulos-de-gershgorin",
                "quociente-de-rayleigh",
                "metodo-da-potencia",
                "algoritmo-qr",
              ],
            },
            {
              title: "Para que Servem",
              topics: [
                "fibonacci-com-matrizes",
                "sistemas-dinamicos-discretos",
                "cadeias-de-markov",
                "teorema-de-perron-frobenius",
                "pagerank-como-autovetor",
                "modos-de-vibracao",
                "cheat-sheet-de-autovalores",
              ],
            },
          ],
        },
        {
          title: "Decomposições",
          sections: [
            {
              title: "Formas Quadráticas",
              topics: [
                "formas-quadraticas",
                "matrizes-positivas-definidas",
                "conicas-com-autovalores",
                "decomposicao-de-cholesky",
              ],
            },
            {
              title: "Valores Singulares",
              topics: [
                "decomposicao-em-valores-singulares",
                "calcular-uma-svd",
                "aproximacao-de-posto-baixo",
                "comprimir-imagem-com-svd",
                "pseudoinversa",
                "decomposicao-polar",
                { reference: "pca", title: "PCA" },
                "qual-decomposicao-usar",
                "cheat-sheet-de-decomposicoes",
              ],
            },
          ],
        },
        {
          title: "Contas Grandes no Computador",
          sections: [
            {
              title: "Erros",
              topics: [
                "erros-de-arredondamento",
                "normas-de-matrizes",
                "numero-de-condicao",
              ],
            },
            {
              title: "Métodos",
              topics: [
                "metodos-iterativos-para-sistemas",
                "gradiente-conjugado",
                "matrizes-esparsas",
                "multiplicar-matrizes-mais-rapido",
                "cheat-sheet-de-contas-grandes",
              ],
            },
          ],
        },
        {
          title: "Tensores e Cálculo com Matrizes",
          sections: [
            {
              title: "Outros Produtos",
              topics: [
                "produto-de-hadamard",
                "produto-de-kronecker",
                "convolucao-como-matriz",
              ],
            },
            {
              title: "Tensores",
              topics: [
                "o-que-e-um-tensor",
                "notacao-de-einstein",
                "produto-tensorial",
              ],
            },
            {
              title: "Derivar com Matrizes",
              topics: [
                "derivadas-com-vetores-e-matrizes",
                "regra-da-cadeia-com-matrizes",
                "cheat-sheet-de-tensores",
              ],
            },
          ],
        },
        {
          title: "Álgebra Linear no Mundo Real",
          sections: [
            {
              title: "Inteligência Artificial",
              topics: [
                "palavras-como-vetores",
                "rede-neural-em-matrizes",
                "atencao-em-matrizes",
                "sistemas-de-recomendacao-com-matrizes",
              ],
            },
            {
              title: "Redes, Economia e Máquinas",
              topics: [
                "laplaciana-de-um-grafo",
                "modelo-de-leontief",
                "metodo-simplex",
                "braco-de-robo-com-matrizes",
                "cheat-sheet-de-algebra-linear",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Análise Combinatória, Probabilidade e Estatística",
      submodules: [
        {
          title: "Análise Combinatória",
          sections: [
            {
              title: "Contar sem Listar",
              topics: [
                "o-que-e-analise-combinatoria",
                "principio-da-contagem",
                "somar-ou-multiplicar",
                "contar-pelo-contrario",
                "fatorial",
              ],
            },
            {
              title: "Ordem e Escolha",
              topics: [
                "permutacao",
                "permutacao-com-repeticao",
                "permutacao-circular",
                "arranjo",
                "combinacao",
                "arranjo-ou-combinacao",
                "propriedades-das-combinacoes",
                "combinacao-com-repeticao",
                "contagem-com-restricoes",
              ],
            },
            {
              title: "Pascal e Caminhos",
              topics: [
                "triangulo-de-pascal",
                { reference: "binomio-de-newton", title: "Binômio de Newton" },
                "coeficiente-multinomial",
                "contar-caminhos-em-uma-grade",
              ],
            },
            {
              title: "Técnicas Avançadas",
              topics: [
                "principio-da-casa-dos-pombos",
                "inclusao-e-exclusao",
                "desarranjos",
                "contar-com-recorrencia",
                "numeros-de-catalan",
                "particoes-e-numeros-de-stirling",
                "funcoes-geradoras",
                "cheat-sheet-de-analise-combinatoria",
              ],
            },
          ],
        },
        {
          title: "Probabilidade",
          sections: [
            {
              title: "As Bases",
              topics: [
                "probabilidade",
                "espaco-amostral-e-eventos",
                "propriedades-da-probabilidade",
                "probabilidade-da-uniao",
                "probabilidade-de-pelo-menos-um",
                "probabilidade-com-combinatoria",
                "probabilidade-geometrica",
                "chance-e-odds",
              ],
            },
            {
              title: "Quando uma Coisa Muda a Outra",
              topics: [
                "probabilidade-condicional",
                "arvore-de-probabilidades",
                "eventos-independentes",
                "independentes-ou-exclusivos",
                "probabilidade-total",
                "teorema-de-bayes",
                "teste-positivo-e-falso-positivo",
              ],
            },
            {
              title: "Resultados que Surpreendem",
              topics: [
                "problema-do-aniversario",
                "problema-de-monty-hall",
                "falacia-do-apostador",
                "ruina-do-apostador",
                "cheat-sheet-de-probabilidade",
              ],
            },
          ],
        },
        {
          title: "Variáveis Aleatórias",
          sections: [
            {
              title: "A Ideia",
              topics: [
                "variavel-aleatoria",
                "distribuicao-de-uma-variavel-discreta",
                "funcao-densidade",
                "funcao-de-distribuicao-acumulada",
              ],
            },
            {
              title: "Resumir em um Número",
              topics: [
                "valor-esperado",
                "propriedades-do-valor-esperado",
                "esperanca-de-uma-funcao",
                "variancia-de-uma-variavel-aleatoria",
                "propriedades-da-variancia",
                "funcao-geradora-de-momentos",
              ],
            },
            {
              title: "Duas Variáveis Juntas",
              topics: [
                "distribuicao-conjunta",
                "variaveis-independentes",
                "esperanca-condicional",
                "covariancia",
                "soma-de-variaveis-aleatorias",
                "transformar-uma-variavel-aleatoria",
                "cheat-sheet-de-variaveis-aleatorias",
              ],
            },
          ],
        },
        {
          title: "Distribuições",
          sections: [
            {
              title: "Para Contar",
              topics: [
                "distribuicao-uniforme-discreta",
                "distribuicao-de-bernoulli",
                "distribuicao-binomial",
                "distribuicao-geometrica",
                "distribuicao-binomial-negativa",
                "distribuicao-hipergeometrica",
                "distribuicao-de-poisson",
                "distribuicao-multinomial",
              ],
            },
            {
              title: "A Curva Normal",
              topics: [
                "distribuicao-normal",
                "regra-68-95-99-7",
                "escore-z",
                "tabela-da-normal",
                "aproximar-a-binomial-pela-normal",
                "normal-em-duas-dimensoes",
              ],
            },
            {
              title: "Para Medir",
              topics: [
                "distribuicao-uniforme-continua",
                "distribuicao-exponencial",
                "distribuicao-gama",
                "distribuicao-beta",
                "distribuicao-log-normal",
                "distribuicao-de-weibull",
                "distribuicao-de-pareto",
              ],
            },
            {
              title: "Para Testar",
              topics: [
                "distribuicao-qui-quadrado",
                "distribuicao-t-de-student",
                "distribuicao-f",
                "qual-distribuicao-usar",
                "cheat-sheet-de-distribuicoes",
              ],
            },
          ],
        },
        {
          title: "Grandes Números e Processos",
          sections: [
            {
              title: "Repetir Muitas Vezes",
              topics: [
                "desigualdades-de-markov-e-chebyshev",
                "lei-dos-grandes-numeros",
                "teorema-central-do-limite",
                "simulacao-de-monte-carlo",
              ],
            },
            {
              title: "O Acaso no Tempo",
              topics: [
                "passeio-aleatorio",
                { reference: "cadeias-de-markov", title: "Cadeias de Markov" },
                "processo-de-poisson",
                "filas-e-lei-de-little",
                "movimento-browniano",
                "martingais",
                "entropia-e-surpresa",
                "cheat-sheet-de-processos-aleatorios",
              ],
            },
          ],
        },
        {
          title: "Estatística Descritiva",
          sections: [
            {
              title: "Os Dados",
              topics: [
                "o-que-e-estatistica",
                "populacao-e-amostra",
                "tipos-de-variaveis-estatisticas",
                "tabela-de-frequencias",
              ],
            },
            {
              title: "O Centro",
              topics: [
                "media-aritmetica",
                "media-ponderada",
                "medias-geometrica-e-harmonica",
                "mediana",
                "moda-estatistica",
                "media-mediana-ou-moda",
              ],
            },
            {
              title: "O Espalhamento",
              topics: [
                "amplitude-e-desvio-medio",
                "variancia",
                "desvio-padrao",
                "propriedades-da-media-e-do-desvio",
                "coeficiente-de-variacao",
                "quartis-e-percentis",
                "valores-atipicos",
                "assimetria-e-curtose",
              ],
            },
            {
              title: "Os Gráficos",
              topics: [
                "histograma",
                "boxplot",
                "qual-grafico-usar",
                "graficos-que-enganam",
                "cheat-sheet-de-estatistica-descritiva",
              ],
            },
          ],
        },
        {
          title: "Relações e Previsão",
          sections: [
            {
              title: "Duas Variáveis",
              topics: [
                "grafico-de-dispersao",
                "correlacao-de-pearson",
                "correlacao-de-spearman",
                "correlacao-nao-e-causa",
                "tabela-de-contingencia",
                "paradoxo-de-simpson",
              ],
            },
            {
              title: "Regressão",
              topics: [
                "reta-de-regressao",
                "residuos-da-regressao",
                "coeficiente-de-determinacao",
                "regressao-a-media",
                "regressao-com-varias-variaveis",
                "regressao-logistica-em-formulas",
              ],
            },
            {
              title: "Dados no Tempo",
              topics: [
                "series-temporais",
                "medias-moveis-e-suavizacao",
                "autocorrelacao",
                "cheat-sheet-de-relacoes-e-previsao",
              ],
            },
          ],
        },
        {
          title: "Estatística Inferencial",
          sections: [
            {
              title: "Da Amostra para o Todo",
              topics: [
                "tipos-de-amostragem",
                "erro-padrao",
                "estimadores",
                "por-que-dividir-por-n-menos-1",
                "maxima-verossimilhanca-em-formulas",
                "metodo-dos-momentos",
              ],
            },
            {
              title: "Intervalos",
              topics: [
                "intervalo-de-confianca",
                "intervalo-com-a-t-de-student",
                "margem-de-erro-das-pesquisas",
                "tamanho-da-amostra",
                "bootstrap-em-estatistica",
              ],
            },
            {
              title: "Testes de Hipóteses",
              topics: [
                "teste-de-hipoteses",
                "valor-p",
                "erros-tipo-1-e-tipo-2",
                "poder-de-um-teste",
                "teste-para-uma-media",
                "comparar-duas-medias",
                "teste-pareado",
                "teste-para-proporcoes",
                "teste-qui-quadrado",
                "anova",
                "testes-nao-parametricos",
                "tamanho-do-efeito",
                "comparacoes-multiplas",
                "qual-teste-usar",
                "cheat-sheet-de-estatistica-inferencial",
              ],
            },
          ],
        },
        {
          title: "Estatística Bayesiana e Experimentos",
          sections: [
            {
              title: "Atualizar a Crença",
              topics: [
                "estatistica-bayesiana",
                "priori-verossimilhanca-e-posteriori",
                "atualizar-uma-taxa-com-a-beta",
                "intervalo-de-credibilidade",
                "fator-de-bayes",
                "filtro-de-spam-com-bayes",
              ],
            },
            {
              title: "Experimentos e Armadilhas",
              topics: [
                "experimento-controlado",
                "teste-a-b",
                "variavel-de-confusao",
                "vieses-nos-dados",
                "p-hacking",
                "lei-de-benford",
                "cheat-sheet-de-probabilidade-e-estatistica",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Matemática Discreta",
      submodules: [
        {
          title: "Lógica",
          sections: [
            {
              title: "Verdadeiro ou Falso",
              topics: [
                "o-que-e-matematica-discreta",
                "proposicoes",
                "conectivos-e-ou-nao",
                "se-entao",
                "se-e-somente-se",
                "tabela-verdade",
                { reference: "logica-booleana", title: "Lógica booleana" },
              ],
            },
            {
              title: "Raciocinar sem Tropeçar",
              topics: [
                "equivalencias-logicas",
                "leis-de-de-morgan",
                "reciproca-inversa-e-contrapositiva",
                "tautologia-e-contradicao",
                "argumentos-validos",
                "falacias-logicas",
              ],
            },
            {
              title: "Para Todo e Existe",
              topics: [
                "predicados",
                "quantificadores",
                "negar-quantificadores",
                "quantificadores-aninhados",
              ],
            },
            {
              title: "Lógica nos Circuitos",
              topics: [
                "algebra-booleana",
                "portas-logicas",
                "formas-normais",
                "mapa-de-karnaugh",
                "problema-da-satisfacao",
                "cheat-sheet-de-logica",
              ],
            },
          ],
        },
        {
          title: "Demonstrações",
          sections: [
            {
              title: "Como Provar",
              topics: [
                "o-que-e-uma-demonstracao",
                { reference: "tipos-de-demonstracao", title: "Tipos de demonstração" },
                "prova-direta",
                "prova-pela-contrapositiva",
                "prova-por-absurdo",
                "prova-por-casos",
                "contraexemplo",
                "existencia-e-unicidade",
              ],
            },
            {
              title: "Indução e Invariantes",
              topics: [
                { reference: "inducao-matematica", title: "Indução matemática" },
                "inducao-forte",
                "inducao-estrutural",
                "principio-da-boa-ordenacao",
                "invariantes-na-matematica",
                "principio-do-extremo",
                "erros-comuns-em-demonstracoes",
                "cheat-sheet-de-demonstracoes",
              ],
            },
          ],
        },
        {
          title: "Conjuntos, Relações e Funções",
          sections: [
            {
              title: "Conjuntos",
              topics: [
                { reference: "conjuntos-e-operacoes", title: "Conjuntos e operações" },
                "conjunto-das-partes",
                "produto-cartesiano",
                "leis-dos-conjuntos",
                "provar-igualdade-de-conjuntos",
                "paradoxo-de-russell",
              ],
            },
            {
              title: "Relações",
              topics: [
                "o-que-e-uma-relacao",
                "propriedades-das-relacoes",
                "relacao-de-equivalencia",
                "classes-de-equivalencia",
                "relacao-de-ordem",
                "diagrama-de-hasse",
                "composicao-de-relacoes",
                "fecho-de-uma-relacao",
              ],
            },
            {
              title: "Funções e o Infinito",
              topics: [
                "injetora-sobrejetora-e-bijetora",
                "contar-com-bijecoes",
                "conjuntos-enumeraveis",
                "diagonal-de-cantor",
                "cheat-sheet-de-conjuntos-e-relacoes",
              ],
            },
          ],
        },
        {
          title: "Recursão e Recorrências",
          sections: [
            {
              title: "Definir com a Própria Definição",
              topics: [
                "o-que-e-recursao",
                "torre-de-hanoi",
                "fibonacci-e-a-razao-aurea",
                "problema-de-josephus",
                { reference: "contar-com-recorrencia", title: "Contar com recorrência" },
              ],
            },
            {
              title: "Achar a Fórmula",
              topics: [
                "desenrolar-uma-recorrencia",
                "recorrencias-lineares",
                "recorrencias-nao-homogeneas",
                { reference: "funcoes-geradoras", title: "Funções geradoras" },
              ],
            },
            {
              title: "Medir o Crescimento",
              topics: [
                "notacao-o-omega-e-teta",
                "comparar-crescimentos",
                "recorrencias-de-dividir-para-conquistar",
                "teorema-mestre",
                "cheat-sheet-de-recorrencias",
              ],
            },
          ],
        },
        {
          title: "Grafos",
          sections: [
            {
              title: "Pontos e Ligações",
              topics: [
                "o-que-e-um-grafo",
                "grau-de-um-vertice",
                "teorema-do-aperto-de-maos",
                "grafos-famosos",
                "grafos-dirigidos",
                "grafos-com-pesos",
                { reference: "matriz-de-adjacencia", title: "Grafo em forma de matriz" },
                "grafos-isomorfos",
              ],
            },
            {
              title: "Andar pelo Grafo",
              topics: [
                "passeio-trilha-caminho-e-ciclo",
                "grafos-conexos",
                "pontes-e-pontos-de-corte",
                "pontes-de-konigsberg",
                "caminho-de-euler",
                "ciclo-de-hamilton",
                "menor-caminho",
                "algoritmo-de-dijkstra",
                "caixeiro-viajante",
              ],
            },
            {
              title: "Colorir e Desenhar",
              topics: [
                "grafos-bipartidos",
                "coloracao-de-grafos",
                "numero-cromatico",
                "grafos-planares",
                "formula-de-euler-para-grafos",
                "teorema-das-quatro-cores",
              ],
            },
            {
              title: "Combinar e Transportar",
              topics: [
                "emparelhamento-em-grafos",
                "teorema-de-hall",
                "casamentos-estaveis",
                "ordenacao-topologica",
                "fluxo-maximo",
                "corte-minimo",
                "cheat-sheet-de-grafos",
              ],
            },
          ],
        },
        {
          title: "Árvores",
          sections: [
            {
              title: "A Ideia",
              topics: [
                "o-que-e-uma-arvore",
                "propriedades-das-arvores",
                "arvore-com-raiz",
                "arvores-binarias",
                "percorrer-uma-arvore",
              ],
            },
            {
              title: "Escolher as Ligações",
              topics: [
                "arvore-geradora",
                "arvore-geradora-minima",
                "algoritmo-de-kruskal",
                "algoritmo-de-prim",
                "formula-de-cayley",
              ],
            },
            {
              title: "Usar",
              topics: [
                "codigo-de-huffman",
                "quantas-perguntas-bastam",
                "arvores-de-jogo",
                "cheat-sheet-de-arvores",
              ],
            },
          ],
        },
        {
          title: "Discreta no Mundo Real",
          sections: [
            {
              title: "Problemas de Verdade",
              topics: [
                "montar-horarios-com-cores",
                "redes-de-amigos-e-seis-graus",
                "sudoku-e-um-grafo",
                "dividir-tarefas-entre-pessoas",
              ],
            },
            {
              title: "Códigos que se Consertam",
              topics: [
                "digito-verificador",
                "bit-de-paridade",
                "distancia-de-hamming",
                { reference: "codigo-de-hamming", title: "Código de Hamming" },
                "cheat-sheet-de-matematica-discreta",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Exercícios",
      submodules: [
        {
          title: "Exercícios de Pré-Cálculo",
          sections: [
            {
              title: "Base e Funções",
              topics: [
                "exercicios-de-base-do-pre-calculo",
                "exercicios-de-funcoes",
                "exercicios-de-familias-de-funcoes",
              ],
            },
            {
              title: "Trigonometria",
              topics: [
                "exercicios-de-angulos-e-triangulos",
                "exercicios-do-ciclo-trigonometrico",
                "exercicios-de-ondas",
                "exercicios-de-identidades-trigonometricas",
              ],
            },
            {
              title: "Raciocínio",
              topics: [
                "exercicios-de-sequencias-provas-e-numeros",
                "exercicios-de-polinomios-sistemas-e-polares",
              ],
            },
          ],
        },
        {
          title: "Exercícios de Cálculo",
          sections: [
            {
              title: "Cálculo 1",
              topics: [
                "exercicios-de-limites",
                "exercicios-de-continuidade",
                "exercicios-da-ideia-de-derivada",
                "exercicios-de-regras-de-derivacao",
                "exercicios-de-teoremas-das-derivadas",
                "exercicios-de-aplicacoes-da-derivada",
              ],
            },
            {
              title: "Cálculo 2",
              topics: [
                "exercicios-da-ideia-de-integral",
                "exercicios-de-tecnicas-de-integracao",
                "exercicios-de-aplicacoes-da-integral",
              ],
            },
            {
              title: "Séries",
              topics: [
                "exercicios-de-somas-infinitas",
                "exercicios-de-testes-de-convergencia",
                "exercicios-de-funcoes-como-series",
              ],
            },
            {
              title: "Cálculo 3",
              topics: [
                "exercicios-de-funcoes-de-varias-variaveis",
                "exercicios-de-derivadas-parciais",
                "exercicios-de-otimizacao-em-varias-variaveis",
                "exercicios-de-integrais-multiplas",
              ],
            },
            {
              title: "Cálculo 4",
              topics: [
                "exercicios-de-campos-e-curvas",
                "exercicios-de-divergente-e-rotacional",
                "exercicios-de-integrais-de-superficie",
              ],
            },
            {
              title: "Equações Diferenciais",
              topics: [
                "exercicios-de-primeiros-passos-em-edo",
                "exercicios-de-edo-de-primeira-ordem",
                "exercicios-de-edo-de-segunda-ordem",
                "exercicios-de-transformadas-e-series",
                "exercicios-de-metodos-numericos",
              ],
            },
          ],
        },
        {
          title: "Exercícios de Geometria Analítica",
          sections: [
            {
              title: "Plano e Vetores",
              topics: [
                "exercicios-de-pontos-e-distancias",
                "exercicios-de-vetores-no-plano",
                "exercicios-de-produto-escalar",
              ],
            },
            {
              title: "Retas e Circunferências",
              topics: [
                "exercicios-de-equacoes-da-reta",
                "exercicios-de-posicoes-entre-retas",
                "exercicios-de-regioes-do-plano",
                "exercicios-de-circunferencia",
              ],
            },
            {
              title: "Cônicas e Curvas",
              topics: [
                "exercicios-de-elipse-hiperbole-e-parabola",
                "exercicios-de-retas-e-medidas-nas-conicas",
                "exercicios-de-reconhecer-conicas",
                "exercicios-de-curvas-que-rolam",
                "exercicios-de-curvas-em-polares",
                "exercicios-de-curvas-da-natureza",
              ],
            },
            {
              title: "Transformações",
              topics: [
                "exercicios-de-movimentos-rigidos",
                "exercicios-de-mudar-de-tamanho",
                "exercicios-de-outras-lentes",
              ],
            },
            {
              title: "Espaço e Tela",
              topics: [
                "exercicios-de-vetores-em-3d",
                "exercicios-de-retas-e-planos",
                "exercicios-de-medidas-no-espaco",
                "exercicios-de-superficies-redondas",
                "exercicios-de-quadricas",
                "exercicios-de-desenhar-na-tela",
                "exercicios-de-geometria-computacional",
              ],
            },
          ],
        },
        {
          title: "Exercícios de Álgebra Linear",
          sections: [
            {
              title: "Sistemas e Matrizes",
              topics: [
                "exercicios-de-primeiros-sistemas",
                "exercicios-de-escalonamento",
                "exercicios-de-usar-sistemas",
                "exercicios-de-matrizes",
                "exercicios-de-matriz-inversa-e-lu",
                "exercicios-de-determinantes",
              ],
            },
            {
              title: "Espaços e Transformações",
              topics: [
                "exercicios-da-ideia-de-espaco-vetorial",
                "exercicios-de-base-e-dimensao",
                "exercicios-de-espacos-de-uma-matriz",
                "exercicios-de-espacos-mais-a-fundo",
                "exercicios-de-transformacoes-lineares",
                "exercicios-de-mover-figuras-com-matrizes",
              ],
            },
            {
              title: "Ortogonalidade",
              topics: [
                "exercicios-de-tamanhos-e-angulos",
                "exercicios-de-projecoes",
                "exercicios-de-minimos-quadrados",
              ],
            },
            {
              title: "Autovalores e Decomposições",
              topics: [
                "exercicios-da-ideia-de-autovalor",
                "exercicios-de-diagonalizacao",
                "exercicios-de-estimar-autovalores",
                "exercicios-de-usos-dos-autovalores",
                "exercicios-de-formas-quadraticas",
                "exercicios-de-valores-singulares",
              ],
            },
            {
              title: "Computador e Mundo Real",
              topics: [
                "exercicios-de-erros-de-conta",
                "exercicios-de-metodos-para-contas-grandes",
                "exercicios-de-outros-produtos",
                "exercicios-de-tensores",
                "exercicios-de-derivar-com-matrizes",
                "exercicios-de-algebra-na-inteligencia-artificial",
                "exercicios-de-redes-economia-e-maquinas",
              ],
            },
          ],
        },
        {
          title: "Exercícios de Probabilidade e Estatística",
          sections: [
            {
              title: "Combinatória",
              topics: [
                "exercicios-de-contar-sem-listar",
                "exercicios-de-ordem-e-escolha",
                "exercicios-de-pascal-e-caminhos",
                "exercicios-de-contagem-avancada",
              ],
            },
            {
              title: "Probabilidade",
              topics: [
                "exercicios-de-bases-da-probabilidade",
                "exercicios-de-probabilidade-condicional",
                "exercicios-de-probabilidades-que-surpreendem",
              ],
            },
            {
              title: "Variáveis e Distribuições",
              topics: [
                "exercicios-da-ideia-de-variavel-aleatoria",
                "exercicios-de-valor-esperado-e-variancia",
                "exercicios-de-duas-variaveis-juntas",
                "exercicios-de-distribuicoes-para-contar",
                "exercicios-da-curva-normal",
                "exercicios-de-distribuicoes-para-medir",
                "exercicios-de-distribuicoes-para-testar",
                "exercicios-de-grandes-numeros",
                "exercicios-do-acaso-no-tempo",
              ],
            },
            {
              title: "Descrever e Prever",
              topics: [
                "exercicios-de-coletar-dados",
                "exercicios-de-medidas-de-centro",
                "exercicios-de-medidas-de-espalhamento",
                "exercicios-de-graficos-estatisticos",
                "exercicios-de-correlacao",
                "exercicios-de-regressao",
                "exercicios-de-dados-no-tempo",
              ],
            },
            {
              title: "Concluir",
              topics: [
                "exercicios-de-amostra-e-populacao",
                "exercicios-de-intervalos-de-confianca",
                "exercicios-de-testes-de-hipoteses",
                "exercicios-de-estatistica-bayesiana",
                "exercicios-de-experimentos",
              ],
            },
          ],
        },
        {
          title: "Exercícios de Matemática Discreta",
          sections: [
            {
              title: "Lógica e Provas",
              topics: [
                "exercicios-de-verdadeiro-ou-falso",
                "exercicios-de-raciocinar-sem-tropecar",
                "exercicios-de-para-todo-e-existe",
                "exercicios-de-logica-nos-circuitos",
                "exercicios-de-como-provar",
                "exercicios-de-inducao-e-invariantes",
              ],
            },
            {
              title: "Conjuntos e Recorrências",
              topics: [
                "exercicios-de-conjuntos",
                "exercicios-de-relacoes",
                "exercicios-de-funcoes-e-o-infinito",
                "exercicios-de-recursao",
                "exercicios-de-resolver-recorrencias",
                "exercicios-de-medir-o-crescimento",
              ],
            },
            {
              title: "Grafos e Árvores",
              topics: [
                "exercicios-de-pontos-e-ligacoes",
                "exercicios-de-andar-pelo-grafo",
                "exercicios-de-colorir-e-desenhar",
                "exercicios-de-combinar-e-transportar",
                "exercicios-da-ideia-de-arvore",
                "exercicios-de-escolher-as-ligacoes",
                "exercicios-de-usar-arvores",
              ],
            },
            {
              title: "Mundo Real",
              topics: [
                "exercicios-de-problemas-de-verdade",
                "exercicios-de-codigos-que-se-consertam",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "arremesso-previsto",
            "arremesso-previsto-vetores-e-matrizes",
          ],
        },
        {
          title: "A construção",
          topics: [
            "arremesso-previsto-camera",
            "arremesso-previsto-desenho",
            "arremesso-previsto-derivadas-e-descida",
            "arremesso-previsto-chance",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "arremesso-previsto-desempenho",
            "arremesso-previsto-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "turma-cheia-no-trafego-pago",
            "turma-cheia-no-trafego-pago-conta-do-aluno",
          ],
        },
        {
          title: "A construção",
          topics: [
            "turma-cheia-no-trafego-pago-plano",
            "turma-cheia-no-trafego-pago-pagina",
            "turma-cheia-no-trafego-pago-medicao",
            "turma-cheia-no-trafego-pago-decisao",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "turma-cheia-no-trafego-pago-resultado",
            "turma-cheia-no-trafego-pago-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "gastos-em-python",
            "gastos-em-python-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "gastos-em-python-limpeza",
            "gastos-em-python-suspeitas",
            "gastos-em-python-busca",
            "gastos-em-python-processos",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "gastos-em-python-desempenho",
            "gastos-em-python-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  cpp: [
    {
      title: "Fundamentos da linguagem C++",
      sections: [
        {
          topics: [
            { planned: "O que é C++ e onde ele é usado" },
            { planned: "Instalar um compilador: GCC, Clang e MSVC" },
            { planned: "O primeiro programa" },
            "compilacao-em-cpp",
            { planned: "Variáveis e tipos fundamentais" },
            { planned: "const e constexpr" },
            { planned: "auto e inferência de tipos" },
            { planned: "Operadores e conversões" },
            { planned: "Entrada e saída com iostream e std::print" },
            { planned: "Condicionais e laços" },
            { planned: "Funções, parâmetros e sobrecarga" },
            { planned: "Arquivos .h e .cpp" },
            { planned: "Namespaces" },
            { planned: "Módulos do C++20" },
            { planned: "Comportamento indefinido: o que é e por que evitar" },
          ],
        },
      ],
    },
    {
      title: "Gerenciamento de memória",
      sections: [
        {
          topics: [
            { planned: "Stack e heap" },
            "referencias-e-ponteiros",
            { planned: "Aritmética de ponteiros" },
            { planned: "new e delete, e por que quase não usar" },
            "raii-em-cpp",
            { planned: "unique_ptr" },
            { planned: "shared_ptr e weak_ptr" },
            { planned: "Cópia e movimentação" },
            { planned: "Regra dos zero, três e cinco" },
            { planned: "Alinhamento e padding" },
            { planned: "Alocadores: arena, pool e stack" },
            { planned: "Erros clássicos: vazamento, uso após liberar e estouro" },
            { planned: "AddressSanitizer e Valgrind" },
          ],
        },
      ],
    },
    {
      title: "Orientação a objetos e C++ moderno",
      sections: [
        {
          topics: [
            { planned: "Classes e structs" },
            { planned: "Construtores e destrutores" },
            { planned: "Encapsulamento e const em métodos" },
            { planned: "Herança" },
            { planned: "Funções virtuais e polimorfismo" },
            { planned: "Classes abstratas e interfaces" },
            { planned: "Composição no lugar da herança" },
            { planned: "Sobrecarga de operadores" },
            { planned: "Templates de função e de classe" },
            { planned: "Concepts" },
            { planned: "Lambdas" },
            { planned: "std::optional, std::variant e std::expected" },
            { planned: "Exceções e noexcept" },
            { planned: "O que mudou do C++11 ao C++26" },
          ],
        },
      ],
    },
    {
      title: "Standard Library e estruturas de dados",
      sections: [
        {
          topics: [
            { planned: "std::string e std::string_view" },
            { planned: "std::vector" },
            { planned: "std::array e std::span" },
            { planned: "std::deque e std::list" },
            { planned: "std::map e std::set" },
            { planned: "std::unordered_map e std::unordered_set" },
            { planned: "Pilha, fila e fila de prioridade" },
            { planned: "Iteradores" },
            { planned: "Algoritmos da biblioteca padrão" },
            { planned: "Ranges e views" },
            { planned: "std::chrono" },
            { planned: "std::filesystem" },
            { planned: "Números aleatórios com random" },
            { planned: "Como escolher o contêiner" },
          ],
        },
      ],
    },
    {
      title: "Matemática aplicada ao desenvolvimento de jogos",
      sections: [
        {
          topics: [
            { planned: "Vetores 2D e 3D" },
            { planned: "Produto escalar e produto vetorial" },
            { planned: "Normalizar e medir distância" },
            { planned: "Matrizes e transformações" },
            { planned: "Translação, rotação e escala" },
            { planned: "Espaços de coordenadas: local, mundo, câmera e tela" },
            { planned: "Ângulos de Euler e gimbal lock" },
            { planned: "Quatérnions" },
            { planned: "Interpolação: lerp, slerp e easing" },
            { planned: "Curvas de Bézier e splines" },
            { planned: "Interseções: raio, plano, esfera e caixa" },
            { planned: "Ponto flutuante e precisão" },
          ],
        },
      ],
    },
    {
      title: "Engenharia de performance e otimização",
      sections: [
        {
          topics: [
            { planned: "Medir antes de otimizar" },
            { planned: "Profilers: perf, Tracy e VTune" },
            { planned: "Cache da CPU e localidade" },
            { planned: "Data-Oriented Design" },
            { planned: "AoS e SoA" },
            { planned: "Predição de desvio" },
            { planned: "SIMD" },
            { planned: "Inlining e otimizações do compilador" },
            { planned: "Evitar alocações no quadro" },
            { planned: "Orçamento de tempo por quadro" },
            { planned: "Benchmarks com Google Benchmark" },
            { planned: "LTO e PGO" },
          ],
        },
      ],
    },
    {
      title: "Concorrência e processamento paralelo",
      sections: [
        {
          topics: [
            { planned: "Threads com std::jthread" },
            { planned: "Mutex, lock_guard e scoped_lock" },
            { planned: "Condição de corrida e deadlock" },
            { planned: "Variáveis de condição" },
            { planned: "std::atomic" },
            { planned: "Ordem de memória" },
            { planned: "Futures, promises e async" },
            { planned: "Pool de threads" },
            { planned: "Job system para jogos" },
            { planned: "Filas sem trava (lock-free)" },
            { planned: "Corrotinas" },
            { planned: "ThreadSanitizer" },
          ],
        },
      ],
    },
    {
      title: "Arquitetura de software em C++",
      sections: [
        {
          topics: [
            { planned: "Organizar um projeto grande" },
            { planned: "Interfaces e dependências" },
            { planned: "Pimpl e tempo de compilação" },
            { planned: "SOLID em C++" },
            { planned: "Injeção de dependência" },
            { planned: "Observer e sistema de eventos" },
            { planned: "State e Command" },
            { planned: "Factory e registro de tipos" },
            { planned: "CRTP e polimorfismo estático" },
            { planned: "Bibliotecas estáticas e dinâmicas" },
            { planned: "Estabilidade de ABI" },
            { planned: "Tratamento de erros em um projeto" },
          ],
        },
      ],
    },
    {
      title: "Fundamentos de Game Engine Architecture",
      sections: [
        {
          topics: [
            { planned: "O que é uma game engine" },
            { planned: "As camadas de uma engine" },
            { planned: "O game loop" },
            { planned: "Passo de tempo fixo e variável" },
            { planned: "Janela, entrada e plataforma" },
            { planned: "Cena e grafo de cena" },
            { planned: "Entidades e componentes" },
            { planned: "Entity Component System (ECS)" },
            { planned: "Gerenciador de recursos" },
            { planned: "Sistema de eventos da engine" },
            { planned: "Inicialização e encerramento dos subsistemas" },
          ],
        },
      ],
    },
    {
      title: "Computação gráfica e renderização",
      sections: [
        {
          topics: [
            { planned: "Como a GPU desenha um quadro" },
            { planned: "O pipeline gráfico" },
            { planned: "OpenGL, Vulkan, DirectX 12 e Metal" },
            { planned: "Vertex e fragment shaders" },
            { planned: "GLSL e HLSL" },
            { planned: "Texturas, filtros e mipmaps" },
            { planned: "Câmera e projeção" },
            { planned: "Iluminação: Phong e PBR" },
            { planned: "Sombras" },
            { planned: "Renderização forward e deferred" },
            { planned: "Pós-processamento: bloom, tone mapping e anti-aliasing" },
            { planned: "Culling e nível de detalhe (LOD)" },
            { planned: "Compute shaders" },
            { planned: "Ray tracing: a ideia" },
            { planned: "Depurar com RenderDoc" },
          ],
        },
      ],
    },
    {
      title: "Física, colisões e simulação",
      sections: [
        {
          topics: [
            { planned: "Posição, velocidade e aceleração" },
            { planned: "Integração: Euler e Verlet" },
            { planned: "Corpos rígidos" },
            { planned: "Formas de colisão" },
            { planned: "Broad phase e narrow phase" },
            { planned: "AABB, OBB e o teorema do eixo separador" },
            { planned: "GJK e EPA" },
            { planned: "Resposta à colisão, atrito e restituição" },
            { planned: "Raycast e consultas" },
            { planned: "Juntas e restrições" },
            { planned: "Objetos rápidos: colisão contínua" },
            { planned: "Bibliotecas: Box2D, Jolt e PhysX" },
            { planned: "Tecido, fluidos e partículas" },
          ],
        },
      ],
    },
    {
      title: "Gameplay Programming",
      sections: [
        {
          topics: [
            { planned: "Entrada do jogador e mapeamento de ações" },
            { planned: "Movimento de personagem" },
            { planned: "Câmera em primeira e terceira pessoa" },
            { planned: "Máquina de estados do personagem" },
            { planned: "Sistema de vida e dano" },
            { planned: "Inventário e itens" },
            { planned: "Habilidades e tempo de recarga" },
            { planned: "Missões e diálogos" },
            { planned: "Interface do jogo (HUD)" },
            { planned: "Resposta ao jogador: game feel" },
            { planned: "Balanceamento guiado por dados" },
            { planned: "Protótipo rápido e teste com jogadores" },
          ],
        },
      ],
    },
    {
      title: "Inteligência artificial para jogos",
      sections: [
        {
          topics: [
            { planned: "Máquinas de estados finitos" },
            { planned: "Árvores de comportamento" },
            { planned: "Utility AI" },
            { planned: "GOAP: planejamento por objetivos" },
            { planned: "Busca de caminho com A*" },
            { planned: "NavMesh" },
            { planned: "Steering behaviors" },
            { planned: "Percepção: visão, audição e memória" },
            { planned: "Comportamento de grupo" },
            { planned: "Dificuldade adaptativa" },
            { planned: "Aprendizado de máquina em jogos" },
            { planned: "Depurar a IA com desenho na tela" },
          ],
        },
      ],
    },
    {
      title: "Animação e sistemas audiovisuais",
      sections: [
        {
          topics: [
            { planned: "Animação por quadros e por esqueleto" },
            { planned: "Skinning" },
            { planned: "Mistura de animações (blending)" },
            { planned: "Máquina de estados de animação" },
            { planned: "Root motion" },
            { planned: "Cinemática inversa (IK)" },
            { planned: "Animação procedural" },
            { planned: "Sistema de partículas" },
            { planned: "Áudio: fontes, canais e mixagem" },
            { planned: "Som em 3D" },
            { planned: "FMOD e Wwise" },
            { planned: "Cutscenes e linha do tempo" },
          ],
        },
      ],
    },
    {
      title: "Desenvolvimento multiplayer e networking",
      sections: [
        {
          topics: [
            { planned: "TCP e UDP em jogos" },
            { planned: "Cliente-servidor e ponto a ponto" },
            { planned: "Servidor com autoridade" },
            { planned: "Replicação de estado" },
            { planned: "Latência, jitter e perda de pacotes" },
            { planned: "Predição no cliente e reconciliação" },
            { planned: "Interpolação de entidades" },
            { planned: "Compensação de lag" },
            { planned: "Rollback netcode" },
            { planned: "Lockstep determinístico" },
            { planned: "Compactar e priorizar dados" },
            { planned: "Matchmaking e salas" },
            { planned: "Proteção contra trapaça no servidor" },
            { planned: "Servidores dedicados na nuvem" },
          ],
        },
      ],
    },
    {
      title: "Mundos abertos e geração procedural",
      sections: [
        {
          topics: [
            { planned: "Carregar o mundo em pedaços (streaming)" },
            { planned: "Nível de detalhe em terreno" },
            { planned: "Mapas de altura" },
            { planned: "Ruído de Perlin e Simplex" },
            { planned: "Geração de terreno e biomas" },
            { planned: "Geração de masmorras" },
            { planned: "Wave Function Collapse" },
            { planned: "Sementes e resultados repetíveis" },
            { planned: "Vegetação com instancing" },
            { planned: "Origem flutuante e mundos enormes" },
            { planned: "Ciclo de dia, noite e clima" },
            { planned: "Voxels" },
          ],
        },
      ],
    },
    {
      title: "Serialização, persistência e Asset Pipeline",
      sections: [
        {
          topics: [
            { planned: "O que é serialização" },
            { planned: "JSON e formatos binários" },
            { planned: "FlatBuffers e Protocol Buffers" },
            { planned: "Versões do arquivo de save" },
            { planned: "Salvar sem corromper" },
            { planned: "Reflexão em C++" },
            { planned: "O caminho de um asset até o jogo" },
            { planned: "Importar modelos com glTF e FBX" },
            { planned: "Compressão de texturas" },
            { planned: "Empacotar assets" },
            { planned: "Recarregar assets com o jogo aberto (hot reload)" },
            { planned: "Carregamento assíncrono" },
          ],
        },
      ],
    },
    {
      title: "Scripting, extensibilidade e modding",
      sections: [
        {
          topics: [
            { planned: "Por que usar uma linguagem de script" },
            { planned: "Embutir Lua com sol2" },
            { planned: "Expor classes e funções ao script" },
            { planned: "Corrotinas no gameplay" },
            { planned: "Isolar scripts (sandbox)" },
            { planned: "Recarregar scripts em execução" },
            { planned: "Sistema de plugins" },
            { planned: "API pública para mods" },
            { planned: "Carregar mods e resolver conflitos" },
            { planned: "Scripting visual" },
            { planned: "Versões e compatibilidade de mods" },
          ],
        },
      ],
    },
    {
      title: "Game Engine Editor e ferramentas",
      sections: [
        {
          topics: [
            { planned: "O que um editor de engine faz" },
            { planned: "Interface com Dear ImGui" },
            { planned: "Hierarquia de cena e inspetor" },
            { planned: "Gizmos: mover, girar e escalar" },
            { planned: "Desfazer e refazer" },
            { planned: "Prefabs" },
            { planned: "Rodar o jogo dentro do editor" },
            { planned: "Editor de materiais" },
            { planned: "Ferramentas para designers de fase" },
            { planned: "Automatizar tarefas repetidas" },
            { planned: "Erros e avisos que ajudam a equipe" },
          ],
        },
      ],
    },
    {
      title: "Desenvolvimento multiplataforma",
      sections: [
        {
          topics: [
            { planned: "Diferenças entre Windows, Linux e macOS" },
            { planned: "Camada de abstração de plataforma" },
            { planned: "SDL e GLFW" },
            { planned: "Ordem dos bytes e tamanho dos tipos" },
            { planned: "Compilação cruzada" },
            { planned: "Consoles: o que muda" },
            { planned: "Celulares: toque, bateria e memória" },
            { planned: "WebAssembly com Emscripten" },
            { planned: "Controles e formatos de tela" },
            { planned: "Testar em vários aparelhos" },
          ],
        },
      ],
    },
    {
      title: "Build Systems, tooling e DevOps",
      sections: [
        {
          topics: [
            { planned: "CMake do zero" },
            { planned: "CMake moderno: targets e propriedades" },
            { planned: "Ninja e Make" },
            { planned: "Dependências com vcpkg e Conan" },
            { planned: "CMake Presets" },
            { planned: "clang-format e clang-tidy" },
            { planned: "ccache e builds rápidas" },
            { planned: "Cabeçalhos pré-compilados" },
            { planned: "Integração contínua para C++" },
            { planned: "Git LFS e arquivos grandes" },
            { planned: "Empacotar e distribuir" },
            { planned: "Símbolos de depuração e versões" },
          ],
        },
      ],
    },
    {
      title: "Testes, debugging e observabilidade",
      sections: [
        {
          topics: [
            { planned: "Testes com GoogleTest e Catch2" },
            { planned: "Testar código de jogo" },
            { planned: "Mocks em C++" },
            { planned: "GDB e LLDB" },
            { planned: "Depurar no Visual Studio" },
            { planned: "Sanitizers: endereço, thread e comportamento indefinido" },
            { planned: "Análise estática" },
            { planned: "Fuzzing" },
            { planned: "Logs em uma engine" },
            { planned: "Relatórios de falha (crash dumps)" },
            { planned: "Telemetria do jogo" },
            { planned: "Desenho de depuração na tela" },
          ],
        },
      ],
    },
    {
      title: "Unreal Engine com C++",
      sections: [
        {
          topics: [
            { planned: "Instalar e criar um projeto C++" },
            { planned: "A estrutura de um projeto Unreal" },
            { planned: "UObject e o sistema de reflexão" },
            { planned: "UCLASS, UPROPERTY e UFUNCTION" },
            { planned: "Actors, Components e Pawns" },
            { planned: "O ciclo de vida de um Actor" },
            { planned: "C++ e Blueprints juntos" },
            { planned: "Enhanced Input" },
            { planned: "Coletor de lixo e ponteiros da Unreal" },
            { planned: "Delegates e eventos" },
            { planned: "Gameplay Framework: GameMode, PlayerController e GameState" },
            { planned: "Gameplay Ability System" },
            { planned: "Replicação na Unreal" },
            { planned: "Behavior Trees na Unreal" },
            { planned: "UMG e interface" },
            { planned: "Nanite e Lumen" },
            { planned: "Profiling com Unreal Insights" },
            { planned: "Empacotar o jogo" },
          ],
        },
      ],
    },
    {
      title: "Outras engines e frameworks",
      sections: [
        {
          topics: [
            { planned: "Godot com C++ (GDExtension)" },
            { planned: "Unity e plugins nativos" },
            { planned: "raylib" },
            { planned: "SFML" },
            { planned: "SDL" },
            { planned: "Cocos2d-x e Axmol" },
            { planned: "O3DE" },
            { planned: "bgfx e outras camadas gráficas" },
            { planned: "EnTT: ECS pronto" },
            { planned: "Como escolher uma engine" },
          ],
        },
      ],
    },
    {
      title: "Arquitetura de uma Game Engine própria",
      sections: [
        {
          topics: [
            { planned: "Definir o escopo da engine" },
            { planned: "Estrutura de pastas e módulos" },
            { planned: "Núcleo: log, memória e tempo" },
            { planned: "Camada de plataforma" },
            { planned: "Abstração do renderizador" },
            { planned: "Render graph" },
            { planned: "ECS próprio" },
            { planned: "Gerenciador de recursos com handles" },
            { planned: "Integração com física e áudio" },
            { planned: "Scripting na engine" },
            { planned: "Editor da engine" },
            { planned: "Documentar e versionar a engine" },
            { planned: "Quando usar uma engine pronta" },
          ],
        },
      ],
    },
    {
      title: "Projetos práticos e consolidação",
      sections: [
        {
          topics: [
            { planned: "Projeto: jogo de terminal" },
            { planned: "Projeto: Pong" },
            { planned: "Projeto: plataforma 2D" },
            { planned: "Projeto: renderizador por software" },
            { planned: "Projeto: motor de física 2D" },
            { planned: "Projeto: jogo multiplayer com servidor" },
            { planned: "Projeto: terreno procedural" },
            { planned: "Projeto: mini game engine" },
            { planned: "Projeto: jogo em Unreal com C++" },
            { planned: "Montar um portfólio de jogos" },
            { planned: "Cheat sheet de C++" },
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "particulas-em-cpp",
            "particulas-em-cpp-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "particulas-em-cpp-tabela",
            "particulas-em-cpp-grade",
            "particulas-em-cpp-equipe",
            "particulas-em-cpp-oito-por-vez",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "particulas-em-cpp-desempenho",
            "particulas-em-cpp-testes-e-entrega",
          ],
        },
      ],
    },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "motor-de-missoes-em-lua",
            "motor-de-missoes-em-lua-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "motor-de-missoes-em-lua-roteiros",
            "motor-de-missoes-em-lua-agenda",
            "motor-de-missoes-em-lua-cercado",
            "motor-de-missoes-em-lua-salvar",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "motor-de-missoes-em-lua-desempenho",
            "motor-de-missoes-em-lua-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "coletor-de-logs-em-go",
            "coletor-de-logs-em-go-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "coletor-de-logs-em-go-fila",
            "coletor-de-logs-em-go-janelas",
            "coletor-de-logs-em-go-disco",
            "coletor-de-logs-em-go-consulta",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "coletor-de-logs-em-go-desempenho",
            "coletor-de-logs-em-go-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "banco-chave-valor-em-rust",
            "banco-chave-valor-em-rust-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "banco-chave-valor-em-rust-segmentos",
            "banco-chave-valor-em-rust-indice",
            "banco-chave-valor-em-rust-compactacao",
            "banco-chave-valor-em-rust-servidor",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "banco-chave-valor-em-rust-desempenho",
            "banco-chave-valor-em-rust-testes-e-entrega",
          ],
        },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "detector-de-fraude",
            "detector-de-fraude-dados",
          ],
        },
        {
          title: "A construção",
          topics: [
            "detector-de-fraude-atributos",
            "detector-de-fraude-treino",
            "detector-de-fraude-limiar",
            "detector-de-fraude-servico",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "detector-de-fraude-vigia",
            "detector-de-fraude-testes-e-entrega",
          ],
        },
      ],
    },
  ],
  "cybersec-devsecops": [
    {
      title: "Comece por aqui",
      sections: [
        {
          title: "O mapa",
          topics: [
            "o-que-e-ciberseguranca",
            "quem-ataca-e-por-que",
            "como-um-ataque-acontece",
            "atacar-para-defender",
            "as-areas-da-ciberseguranca",
          ],
        },
        {
          title: "As regras do jogo",
          topics: [
            "hacker-cracker-e-pesquisador",
            "o-que-a-lei-brasileira-permite-e-proibe",
            "autorizacao-por-escrito",
          ],
        },
        {
          title: "Proteja a si mesmo primeiro",
          topics: [
            "as-suas-contas-o-seu-celular-e-a-sua-casa",
            "o-que-a-internet-ja-sabe-sobre-voce",
          ],
        },
      ],
    },
    {
      title: "Sistemas Operacionais",
      sections: [
        {
          title: "Como o sistema se protege",
          topics: [
            "o-que-um-sistema-operacional-protege",
            "modo-usuario-e-modo-kernel",
            "memoria-processos-e-isolamento",
            "atualizacoes-e-correcoes",
          ],
        },
        {
          title: "Linux",
          topics: [
            "usuarios-e-permissoes-para-defesa",
            "sudo-e-menor-privilegio",
            "processos-e-servicos-para-defesa",
            "logs-do-linux-para-defesa",
            "selinux-e-apparmor-para-defesa",
            { reference: "linux-para-seguranca", title: "Linux para segurança" },
            { reference: "auditoria-e-fail2ban", title: "Auditoria e Fail2ban" },
          ],
        },
        {
          title: "Windows",
          topics: [
            "contas-e-permissoes-no-windows",
            "registro-do-windows",
            "visualizador-de-eventos",
            "servicos-e-tarefas-agendadas-no-windows",
            "uac-defender-e-smartscreen",
            "powershell-para-defesa",
            "active-directory-a-base",
          ],
        },
        {
          title: "Deixar mais forte",
          topics: [
            "reforcar-a-configuracao-hardening",
            "cis-benchmarks",
            "criptografia-de-disco",
            "secure-boot-e-tpm",
            "protecoes-do-macos",
          ],
        },
      ],
    },
    {
      title: "Redes de computadores",
      sections: [
        {
          title: "A base",
          topics: [
            "modelos-osi-e-tcp-ip",
            "enderecos-ip-mascaras-e-sub-redes",
            "ipv6-para-quem-defende",
            "portas-e-protocolos",
            "tcp-e-udp",
            "dns",
            "dhcp-e-arp",
            "nat",
          ],
        },
        {
          title: "Os equipamentos",
          topics: [
            "roteadores-switches-e-vlans",
            "firewall",
            "proxy-proxy-reverso-e-waf",
            "vpn",
            "wi-fi-wpa2-e-wpa3",
            "segmentacao-de-rede",
          ],
        },
        {
          title: "Olhar o tráfego",
          topics: [
            "capturar-pacotes-com-wireshark",
            "tcpdump-capturar-pelo-terminal",
            "ler-uma-conversa-tcp",
            "o-que-o-trafego-cifrado-ainda-revela",
            "netflow-a-conta-de-telefone-da-rede",
            { reference: "strace-lsof-e-tcpdump", title: "strace, lsof e tcpdump" },
          ],
        },
      ],
    },
    {
      title: "HTTP e web básico",
      sections: [
        {
          title: "A conversa",
          topics: [
            "como-o-navegador-conversa-com-o-servidor",
            "metodos-e-codigos-de-status",
            "cabecalhos-http",
            "cookies-e-sessoes",
            "apis-rest-para-quem-defende",
            "ver-requisicoes-no-devtools",
            "requisicoes-a-mao-com-curl",
            "codificacoes-url-base64-e-html",
          ],
        },
        {
          title: "As proteções",
          topics: [
            "https-e-tls",
            "certificados-tls",
            "same-origin-policy-e-cors",
            "cabecalhos-de-seguranca",
            "autenticacao-e-autorizacao",
            "jwt-usos-e-cuidados",
          ],
        },
      ],
    },
    {
      title: "Virtualização e laboratório",
      sections: [
        {
          title: "Montar",
          topics: [
            "o-que-e-uma-maquina-virtual",
            "virtualbox-e-vmware",
            "rede-isolada-para-estudos",
            "snapshots-voltar-no-tempo",
            "conteineres-no-laboratorio",
            "kali-linux",
            "alvos-feitos-para-treinar",
            "laboratorio-de-windows-e-active-directory",
            "laboratorio-de-defesa",
          ],
        },
        {
          title: "Praticar",
          topics: [
            "regras-do-laboratorio",
            "tryhackme-hack-the-box-e-ctfs",
            "como-resolver-um-ctf",
            "anotar-e-documentar",
          ],
        },
      ],
    },
    {
      title: "Programação para segurança",
      sections: [
        {
          title: "Bash",
          topics: [
            "logs-com-grep-awk-e-jq",
            "automatizar-seguranca-com-bash",
            "expressoes-regulares-para-seguranca",
          ],
        },
        {
          title: "Python",
          topics: [
            "python-para-seguranca",
            "sockets-em-python",
            "verificador-de-portas-do-laboratorio",
            "sites-e-apis-com-python",
            "pacotes-com-scapy",
            "analisar-logs-com-python",
            "integridade-de-arquivos-com-python",
          ],
        },
        {
          title: "Ler o que os outros escreveram",
          topics: [
            "ler-codigo-procurando-falhas",
            "ler-uma-prova-de-conceito",
            "nocoes-de-c-e-memoria",
            "nocoes-de-assembly",
          ],
        },
      ],
    },
    {
      title: "Princípios de segurança da informação",
      sections: [
        {
          title: "As ideias",
          topics: [
            "confidencialidade-integridade-e-disponibilidade",
            "ameaca-vulnerabilidade-e-risco",
            "superficie-de-ataque",
            "defesa-em-profundidade",
            "menor-privilegio",
            "zero-trust",
            "seguranca-por-projeto-e-por-padrao",
          ],
        },
        {
          title: "As pessoas e as provas",
          topics: [
            "mfa-e-passkeys",
            "hash-sal-e-senhas",
            "criptografia-simetrica-e-assimetrica",
            "assinatura-digital",
            "conscientizacao-das-pessoas",
          ],
        },
        {
          title: "Pensar antes",
          topics: [
            "modelagem-de-ameacas-com-stride",
            "arvores-de-ataque",
            "desenhar-o-caminho-dos-dados",
            { reference: "risk-management", title: "Gestão de riscos" },
          ],
        },
        {
          title: "As regras",
          topics: [
            "iso-27001-nist-csf-e-cis-controls",
            "lgpd",
            "etica-e-lei-carolina-dieckmann",
          ],
        },
      ],
    },
    {
      title: "Criptografia na prática",
      sections: [
        {
          title: "As peças",
          topics: [
            "aes-e-modos-de-operacao",
            "criptografia-autenticada",
            "rsa-e-curvas-elipticas",
            "diffie-hellman",
            "hmac-provar-quem-escreveu",
            "numeros-aleatorios-de-verdade",
            "argon2-scrypt-e-bcrypt",
          ],
        },
        {
          title: "As peças juntas",
          topics: [
            "aperto-de-maos-do-tls-1-3",
            "autoridades-certificadoras-e-pki",
            "a-sua-propria-autoridade-certificadora",
            "mtls",
            "criptografia-de-ponta-a-ponta",
            "guardar-e-trocar-chaves-kms-e-hsm",
          ],
        },
        {
          title: "Onde ela quebra",
          topics: [
            "erros-comuns-ao-usar-criptografia",
            "criptografia-mal-usada-no-laboratorio",
            "criptografia-pos-quantica",
          ],
        },
      ],
    },
    {
      title: "Identidade e acesso",
      sections: [
        {
          title: "Entrar",
          topics: [
            "o-ciclo-de-vida-de-uma-conta",
            "login-unico-saml-e-openid-connect",
            "oauth-2-passo-a-passo",
            "passkeys-por-dentro",
            "sessoes-e-tokens-guardar-renovar-e-revogar",
          ],
        },
        {
          title: "Poder",
          topics: [
            "rbac-abac-e-rebac",
            "contas-privilegiadas-e-pam",
            "contas-de-servico-e-identidade-de-maquinas",
            "revisar-acessos-sem-enlouquecer",
          ],
        },
        {
          title: "Atacar e defender",
          topics: [
            "ataques-a-login-e-a-sessao-no-laboratorio",
            "erros-comuns-em-oauth-e-saml",
            "cansaco-de-mfa-e-roubo-de-sessao",
            "recuperacao-de-conta-a-porta-dos-fundos",
            "detectar-uma-conta-invadida",
          ],
        },
      ],
    },
    {
      title: "Principais ataques",
      sections: [
        {
          title: "As listas",
          topics: [
            "owasp-top-10",
            "o-top-10-de-2025-item-por-item",
            "cwe-o-catalogo-dos-erros",
          ],
        },
        {
          title: "Contra as pessoas",
          topics: [
            "phishing-e-engenharia-social",
            "golpe-do-falso-chefe-e-da-falsa-fatura",
            "golpes-brasileiros-pix-whatsapp-e-falsa-central",
            "golpes-com-deepfake",
            "ataques-a-senhas-e-credential-stuffing",
          ],
        },
        {
          title: "Contra a web",
          topics: [
            "sql-injection-entender-e-fechar",
            "cross-site-scripting-xss",
            "cross-site-request-forgery-csrf",
            "quebra-de-controle-de-acesso-e-idor",
            "ssrf-o-servidor-que-busca-demais",
            "injecao-de-comandos",
            "path-traversal",
            "upload-de-arquivos-maliciosos",
            "desserializacao-insegura",
            "prompt-injection-e-ataques-a-sistemas-com-ia",
          ],
        },
        {
          title: "Contra redes e sistemas",
          topics: [
            "man-in-the-middle",
            "envenenamento-de-dns-e-arp",
            "dos-e-ddos",
            "pontos-de-acesso-wi-fi-falsos",
            "estouro-de-memoria-buffer-overflow",
            "ataques-a-cadeia-de-suprimentos",
            "zero-day",
          ],
        },
        {
          title: "Juntar tudo",
          topics: [
            "como-se-defender-de-cada-um",
          ],
        },
      ],
    },
    {
      title: "Malwares",
      sections: [
        {
          title: "As famílias",
          topics: [
            "o-que-e-malware",
            "virus-e-worms",
            "trojan",
            "ransomware-como-funciona-e-como-resistir",
            "spyware-keylogger-e-infostealer",
            "adware",
            "rootkit-e-bootkit",
            "botnets",
            "malware-sem-arquivo-fileless",
            "mineradores-escondidos",
            "malware-de-celular",
            "wiper-feito-so-para-destruir",
          ],
        },
        {
          title: "O caminho e os sinais",
          topics: [
            "como-um-malware-chega-ate-voce",
            "como-um-malware-fala-com-o-dono",
            "sinais-de-infeccao",
            "antivirus-assinatura-e-comportamento",
            "analise-segura-em-sandbox-visao-geral",
            "regras-yara",
            "o-que-fazer-se-for-infectado",
          ],
        },
        {
          title: "As histórias",
          topics: [
            "casos-que-marcaram-wannacry-notpetya-e-stuxnet",
            "o-negocio-do-ransomware",
            "o-caso-solarwinds-e-o-caso-xz",
          ],
        },
      ],
    },
    {
      title: "Ferramentas",
      sections: [
        {
          title: "Ver e testar",
          topics: [
            "nmap",
            "wireshark-ver-a-conversa",
            "burp-suite-e-owasp-zap",
            "metasploit-para-que-serve",
            "nuclei",
            "openvas-e-nessus",
            "hashcat-e-john-auditar-senhas",
            "ffuf-e-listas-de-palavras",
            "ghidra-abrir-um-programa-por-dentro",
            "cyberchef-o-canivete-dos-dados",
          ],
        },
        {
          title: "Vigiar e responder",
          topics: [
            "suricata-e-snort",
            "zeek-o-diario-da-rede",
            "wazuh",
            "splunk-e-elastic-security",
            "osquery-perguntar-ao-computador-em-sql",
            "velociraptor",
            "autopsy-e-volatility",
          ],
        },
        {
          title: "Construir seguro",
          topics: [
            "trivy-e-grype",
            "semgrep-e-codeql",
            "gitleaks",
            "vault",
            "checkov-e-opa",
          ],
        },
        {
          title: "O kit",
          topics: [
            "gerenciadores-de-senhas",
            "bibliotecas-de-consulta-cve-nvd-e-exploit-db",
            "montar-o-seu-kit-de-estudos",
            "cheat-sheet-de-seguranca",
          ],
        },
      ],
    },
    {
      title: "Red Team",
      sections: [
        {
          title: "O trabalho",
          topics: [
            "o-que-faz-o-red-team",
            "autorizacao-escopo-e-contrato",
            "pentest-red-team-e-bug-bounty",
            "as-fases-de-um-teste",
            "caixa-preta-cinza-e-branca",
            "regras-de-engajamento-e-contato-de-emergencia",
          ],
        },
        {
          title: "Do começo ao fim",
          topics: [
            "reconhecimento-e-osint",
            "varredura-e-enumeracao",
            "analise-de-vulnerabilidades",
            "exploracao-em-ambiente-autorizado",
            "pos-exploracao-medir-o-impacto",
            "movimentacao-lateral-o-conceito",
            "escalada-de-privilegios-o-conceito",
            "limpar-a-casa-depois-do-teste",
            "testar-aplicacoes-web-com-o-guia-da-owasp",
            "testar-apis",
          ],
        },
        {
          title: "Entregar valor",
          topics: [
            "escrever-o-relatorio",
            "apresentar-para-quem-decide",
            "testar-de-novo-depois-da-correcao",
            "divulgacao-responsavel",
            "bug-bounty-o-primeiro-relatorio",
            "purple-team-atacar-e-defender-juntos",
            "certificacoes-e-carreira",
          ],
        },
      ],
    },
    {
      title: "Reconhecimento na prática",
      sections: [
        {
          title: "De longe",
          topics: [
            "descobrir-dominios-e-subdominios",
            "certificados-publicos-contam-segredos",
            "buscas-avancadas-e-o-que-ficou-esquecido",
            "shodan-e-censys-o-que-esta-exposto",
            "metadados-em-fotos-e-documentos",
            "vazamentos-conferir-se-a-empresa-esta-neles",
          ],
        },
        {
          title: "De perto",
          topics: [
            "varredura-com-nmap-no-laboratorio",
            "descobrir-versoes-e-servicos",
            "enumerar-smb-ssh-ftp-e-snmp",
            "mapear-uma-aplicacao-web",
            "do-achado-a-prioridade",
          ],
        },
        {
          title: "Defender",
          topics: [
            "inventario-nao-se-defende-o-que-nao-se-conhece",
            "reduzir-o-que-aparece-de-fora",
            "perceber-que-alguem-esta-olhando",
          ],
        },
      ],
    },
    {
      title: "Aplicações web: ataque e defesa",
      sections: [
        {
          title: "Preparar",
          topics: [
            "montar-o-alvo-e-o-proxy",
            "entender-a-aplicacao-antes-de-testar",
          ],
        },
        {
          title: "Entradas",
          topics: [
            "sql-injection-do-erro-ao-banco-no-laboratorio",
            "sql-injection-as-cegas",
            "consertar-sql-injection-de-verdade",
            "nosql-injection",
            "xss-refletido-armazenado-e-no-dom",
            "consertar-xss-escapar-sanear-e-csp",
            "injecao-de-modelos-no-servidor-ssti",
            "xxe-quando-o-xml-busca-arquivos",
            "path-traversal-e-inclusao-de-arquivos-no-laboratorio",
            "upload-seguro-do-formulario-ao-disco",
          ],
        },
        {
          title: "Acesso",
          topics: [
            "idor-no-laboratorio-trocar-um-numero",
            "autorizacao-que-nao-se-esquece",
            "atacar-e-consertar-o-fluxo-de-senha",
            "atacar-e-consertar-jwt",
            "csrf-no-laboratorio-e-samesite",
            "cors-mal-configurado",
          ],
        },
        {
          title: "Servidor e lógica",
          topics: [
            "ssrf-no-laboratorio-e-a-rede-interna",
            "desserializacao-insegura-no-laboratorio",
            "condicoes-de-corrida-gastar-o-mesmo-saldo-duas-vezes",
            "falhas-de-logica-comprar-por-valor-negativo",
            "cache-e-cabecalhos-envenenar-e-proteger",
            "request-smuggling-dois-servidores-duas-leituras",
            "poluicao-de-prototipo-no-javascript",
            "websocket-testar-e-proteger",
          ],
        },
        {
          title: "Defender em volta",
          topics: [
            { reference: "content-security-policy", title: "Content Security Policy" },
            "waf-o-que-ele-pega-e-o-que-nao-pega",
            "limite-de-tentativas-que-funciona",
            "logs-que-ajudam-no-dia-do-ataque",
            "missao-invadir-e-consertar-uma-loja",
          ],
        },
      ],
    },
    {
      title: "APIs e aplicativos móveis",
      sections: [
        {
          title: "APIs",
          topics: [
            "o-top-10-de-apis-da-owasp",
            { reference: "owasp-para-apis", title: "OWASP para APIs" },
            "mapear-uma-api-sem-documentacao",
            "bola-o-objeto-que-nao-e-seu",
            "dados-demais-na-resposta",
            "atribuicao-em-massa-o-campo-que-ninguem-esperava",
            "consumo-sem-limite",
            "graphql-testar-e-proteger",
            "chaves-de-api-criar-guardar-e-trocar",
          ],
        },
        {
          title: "Celular",
          topics: [
            "como-se-testa-um-aplicativo-de-celular",
            "o-que-se-acha-dentro-de-um-apk",
            "guardar-dados-no-aparelho-com-seguranca",
            "interceptar-o-trafego-do-seu-proprio-aplicativo",
            "masvs-a-regua-dos-aplicativos-moveis",
            "missao-revisar-um-aplicativo-de-ponta-a-ponta",
          ],
        },
      ],
    },
    {
      title: "Servidores e redes: ataque e defesa",
      sections: [
        {
          title: "Entrar",
          topics: [
            "servico-exposto-e-senha-padrao",
            "vulnerabilidade-conhecida-do-cve-ao-laboratorio",
            "shell-reverso-entender-para-detectar",
          ],
        },
        {
          title: "Linux",
          topics: [
            "enumerar-um-linux-por-dentro",
            "escalar-privilegios-no-linux-sudo-e-suid",
            "escalar-privilegios-no-linux-cron-path-e-capabilities",
            "fechar-os-caminhos-no-linux",
          ],
        },
        {
          title: "Windows",
          topics: [
            "enumerar-um-windows-por-dentro",
            "escalar-privilegios-no-windows-servicos-e-permissoes",
            "credenciais-na-memoria-e-como-protege-las",
            "fechar-os-caminhos-no-windows",
          ],
        },
        {
          title: "Rede",
          topics: [
            "tuneis-e-pivo-no-laboratorio",
            "ataques-na-rede-local-e-como-trava-los",
            "wi-fi-auditar-a-sua-propria-rede",
            "persistencia-onde-o-invasor-se-esconde",
            "missao-de-uma-porta-aberta-ao-administrador-e-a-correcao",
          ],
        },
      ],
    },
    {
      title: "Active Directory: ataque e defesa",
      sections: [
        {
          title: "Entender",
          topics: [
            "dominio-floresta-e-controlador",
            "kerberos-o-parque-de-diversoes-e-os-ingressos",
            "ntlm-o-jeito-antigo",
            "gpo-regras-para-todos-os-computadores",
          ],
        },
        {
          title: "Atacar no laboratório",
          topics: [
            "enumerar-o-dominio",
            "ver-os-caminhos-com-bloodhound",
            "password-spraying",
            "kerberoasting-e-as-rep-roasting",
            "pass-the-hash-e-pass-the-ticket",
            "delegacao-perigosa",
            "certificados-do-dominio-ad-cs",
            "dcsync-e-golden-ticket-o-dominio-perdido",
          ],
        },
        {
          title: "Defender",
          topics: [
            "contas-em-camadas-tiering",
            "laps-e-senhas-de-administrador-local",
            "detectar-ataques-ao-active-directory",
            "entra-id-a-identidade-na-nuvem",
            "recuperar-um-dominio-invadido",
          ],
        },
      ],
    },
    {
      title: "Nuvem e contêineres: ataque e defesa",
      sections: [
        {
          title: "Nuvem",
          topics: [
            "quem-cuida-do-que-responsabilidade-compartilhada",
            "como-se-invade-uma-conta-de-nuvem",
            "permissoes-demais-no-iam",
            "armazenamento-aberto-por-engano",
            "o-servico-de-metadados-e-o-ssrf",
            "chave-vazada-os-primeiros-minutos",
            "logs-da-nuvem-cloudtrail-e-parentes",
            "cspm-achar-a-configuracao-errada",
            "conta-de-aterrissagem-segura-landing-zone",
          ],
        },
        {
          title: "Contêineres",
          topics: [
            "fuga-de-conteiner-no-laboratorio",
            { reference: "seguranca-de-containers", title: "Segurança de containers" },
            { reference: "docker-rootless", title: "Docker rootless" },
            { reference: "escanear-imagens", title: "Escanear imagens" },
          ],
        },
        {
          title: "Kubernetes",
          topics: [
            "como-se-invade-um-cluster",
            { reference: "rbac-no-kubernetes", title: "RBAC no Kubernetes" },
            { reference: "networkpolicy", title: "NetworkPolicy" },
            { reference: "seguranca-do-cluster", title: "Endurecer o cluster" },
            "detectar-em-tempo-real-com-falco",
            "missao-proteger-um-cluster-furado",
          ],
        },
      ],
    },
    {
      title: "Inteligência artificial: ataque e defesa",
      sections: [
        {
          title: "Atacar no laboratório",
          topics: [
            "o-top-10-de-llms-da-owasp",
            "prompt-injection-direta-e-indireta",
            "vazar-o-que-o-modelo-nao-devia-contar",
            "envenenar-dados-e-documentos-do-rag",
            "o-top-10-de-agentes-da-owasp",
            "agentes-com-ferramentas-demais",
            "enganar-modelos-de-imagem",
          ],
        },
        {
          title: "Defender",
          topics: [
            "separar-instrucao-de-dado",
            "dar-pouco-poder-ao-agente",
            "filtrar-a-saida-antes-de-usar",
            { reference: "seguranca-de-sistemas-com-llm", title: "Não obedecer a qualquer texto que chega" },
            "testar-uma-ia-como-um-red-team",
            "ia-para-defender-triagem-e-resumo-de-alertas",
            "missao-um-assistente-que-nao-entrega-o-cofre",
          ],
        },
      ],
    },
    {
      title: "Blue Team",
      sections: [
        {
          title: "A equipe",
          topics: [
            "o-que-faz-o-blue-team",
            "soc-centro-de-operacoes-de-seguranca",
            "triagem-de-alertas-no-soc",
            "runbooks-e-playbooks-de-seguranca",
          ],
        },
        {
          title: "Os olhos",
          topics: [
            "coletar-e-centralizar-logs",
            "siem",
            "edr-e-xdr",
            "ids-e-ips",
            "mitre-attack",
            "d3fend",
          ],
        },
        {
          title: "O dia a dia",
          topics: [
            "gestao-de-vulnerabilidades-cve-cvss-e-epss",
            "backup-que-resiste-a-ransomware",
            "honeypots",
            "spf-dkim-e-dmarc",
            "proteger-navegadores-e-estacoes",
            "dlp-impedir-que-os-dados-saiam",
          ],
        },
        {
          title: "Os temas",
          topics: [
            "regras-de-deteccao-com-sigma",
            "threat-hunting",
            "inteligencia-de-ameacas",
            "resposta-a-incidentes",
            "pericia-digital-preservar-evidencias",
            "seguranca-no-pipeline",
            "sast-dast-e-sca",
            "segredos-fora-do-codigo",
            "cadeia-de-suprimentos-e-sbom",
            "seguranca-de-conteineres-e-kubernetes",
            "seguranca-na-nuvem",
          ],
        },
      ],
    },
    {
      title: "Engenharia de detecção",
      sections: [
        {
          title: "Ter o que olhar",
          topics: [
            "quais-logs-valem-a-pena",
            "sysmon",
            "auditd",
            "normalizar-logs",
            "relogios-certos-ntp-e-fusos",
          ],
        },
        {
          title: "Escrever detecções",
          topics: [
            "do-ataque-ao-rastro",
            "piramide-da-dor",
            "regras-de-rede-com-suricata",
            "detectar-forca-bruta-e-password-spraying",
            "detectar-comandos-estranhos",
            "detectar-dados-saindo",
            "correlacionar-sinais-fracos",
          ],
        },
        {
          title: "Cuidar das detecções",
          topics: [
            "alarme-falso-medir-e-reduzir",
            "testar-deteccoes-com-atomic-red-team",
            "deteccao-como-codigo",
            "cobertura-no-attack-sem-se-enganar",
            "resposta-automatica-soar",
            "missao-um-soc-em-casa",
          ],
        },
      ],
    },
    {
      title: "Caça e inteligência",
      sections: [
        {
          title: "Caçar",
          topics: [
            "uma-caca-comeca-com-uma-pergunta",
            "cacar-persistencia",
            "cacar-movimentacao-lateral",
            "cacar-conversas-com-servidores-de-comando",
            "da-caca-a-deteccao-permanente",
          ],
        },
        {
          title: "Inteligência",
          topics: [
            "indicadores-ip-dominio-e-hash",
            "taticas-tecnicas-e-procedimentos",
            "misp-stix-e-taxii",
            "o-modelo-diamante-e-a-kill-chain",
            "ler-um-relatorio-de-ameaca-e-agir",
            "grupos-conhecidos-e-a-armadilha-da-atribuicao",
          ],
        },
      ],
    },
    {
      title: "Resposta a incidentes",
      sections: [
        {
          title: "Antes",
          topics: [
            "plano-de-resposta-a-incidentes",
            "papeis-e-contatos-no-incidente",
            "exercicios-de-mesa",
          ],
        },
        {
          title: "Durante",
          topics: [
            "confirmar-um-incidente",
            "conter-sem-destruir-as-provas",
            "erradicar-e-recuperar",
            "linha-do-tempo-do-ataque",
            "comunicar-um-incidente",
            "comunicar-a-anpd",
          ],
        },
        {
          title: "Situações",
          topics: [
            "ransomware-as-primeiras-horas",
            "conta-de-e-mail-invadida",
            "servidor-web-invadido",
            "funcionario-mal-intencionado",
            "fornecedor-invadido",
          ],
        },
        {
          title: "Depois",
          topics: [
            "aprender-sem-procurar-culpados",
            "mttd-e-mttr",
            "missao-um-incidente-do-alerta-ao-relatorio",
          ],
        },
      ],
    },
    {
      title: "Perícia digital",
      sections: [
        {
          title: "Preservar",
          topics: [
            "cadeia-de-custodia",
            "copiar-um-disco-sem-alterar-nada",
            "ordem-de-volatilidade",
          ],
        },
        {
          title: "Investigar",
          topics: [
            "sistema-de-arquivos-e-arquivos-apagados",
            "linha-do-tempo-com-plaso",
            "rastros-no-windows",
            "rastros-no-linux",
            "memoria-com-volatility",
            "navegador-e-mail-e-documentos",
            "pericia-de-rede",
            "pericia-na-nuvem",
            "pericia-em-celulares",
          ],
        },
        {
          title: "Contar",
          topics: [
            "o-laudo-que-se-sustenta",
            "missao-o-computador-que-sabia-demais",
          ],
        },
      ],
    },
    {
      title: "Análise de malware",
      sections: [
        {
          title: "Com segurança",
          topics: [
            "um-laboratorio-que-nao-vaza",
            "conseguir-amostras-seguras-para-estudo",
          ],
        },
        {
          title: "Olhar parado",
          topics: [
            "analise-estatica-strings-hash-e-cabecalhos",
            "arquivos-pe-e-elf",
            "empacotados-e-ofuscados",
            "documentos-e-scripts-maliciosos",
          ],
        },
        {
          title: "Olhar funcionando",
          topics: [
            "analise-dinamica-arquivos-processos-e-rede",
            "fingir-a-internet",
            "ler-assembly-com-o-ghidra",
            "usar-um-depurador",
          ],
        },
        {
          title: "Devolver para a defesa",
          topics: [
            "extrair-indicadores",
            "escrever-yara-que-nao-erra",
            "o-relatorio-de-analise",
            "missao-desmontar-uma-amostra-inofensiva",
          ],
        },
      ],
    },
    {
      title: "Desenvolvimento seguro",
      sections: [
        {
          title: "Desenhar",
          topics: [
            "seguranca-no-ciclo-de-desenvolvimento",
            "requisitos-de-seguranca-e-asvs",
            "modelar-ameacas-com-o-time",
            "padroes-seguros-por-padrao",
          ],
        },
        {
          title: "Escrever",
          topics: [
            "validar-entradas-e-codificar-saidas",
            "tratar-erros-sem-contar-segredos",
            "guardar-segredos-na-aplicacao",
            "memoria-segura-por-que-rust-ajuda",
            "dependencias-escolher-e-atualizar",
          ],
        },
        {
          title: "Revisar",
          topics: [
            "revisao-de-codigo-com-olhos-de-seguranca",
            "fuzzing-jogar-lixo-ate-quebrar",
            "testes-de-seguranca-automatizados",
            "security-champions",
            "programa-de-recompensa-e-canal-de-denuncia",
          ],
        },
      ],
    },
    {
      title: "DevSecOps na prática",
      sections: [
        {
          title: "A esteira",
          topics: [
            "desenhar-uma-esteira-segura",
            "barrar-segredos-antes-do-commit",
            "sast-sem-afogar-o-time",
            "sca-a-biblioteca-vulneravel",
            "dast-contra-o-ambiente-de-teste",
            "analisar-terraform-e-manifestos",
            "escanear-e-assinar-imagens",
            "quando-quebrar-o-build",
          ],
        },
        {
          title: "Proteger a própria esteira",
          topics: [
            "como-se-invade-um-pipeline",
            { reference: "segredos-no-github-actions", title: "Segredos no GitHub Actions" },
            { reference: "permissoes-do-github-token", title: "GITHUB_TOKEN e permissões" },
            { reference: "injecao-de-script", title: "Injeção de script no GitHub Actions" },
            "trocar-chaves-fixas-por-oidc",
          ],
        },
        {
          title: "A cadeia de suprimentos",
          topics: [
            "sbom-na-pratica",
            "slsa-de-onde-veio-este-arquivo",
            "sigstore-e-cosign",
            "pacotes-falsos-typosquatting-e-confusao-de-dependencia",
            "vex-vulneravel-mas-nao-exploravel",
          ],
        },
        {
          title: "Em produção",
          topics: [
            "politica-como-codigo-com-opa-e-kyverno",
            "trocar-segredos-sem-parar-nada",
            "juntar-os-achados-e-priorizar",
            "missao-uma-esteira-que-barra-cinco-ataques",
          ],
        },
      ],
    },
    {
      title: "Governança, risco e conformidade",
      sections: [
        {
          title: "Organizar",
          topics: [
            "politica-norma-e-procedimento",
            "nist-csf-2-0-por-funcoes",
            "iso-27001-o-caminho-da-certificacao",
            "cis-controls-por-onde-comecar",
            "pci-dss-para-quem-recebe-cartao",
            "soc-2-explicado",
          ],
        },
        {
          title: "Risco",
          topics: [
            "calcular-e-tratar-riscos-na-pratica",
            "risco-de-fornecedores",
            "continuidade-de-negocios-bia-rto-e-rpo",
            "seguro-cibernetico",
            "metricas-que-a-diretoria-entende",
          ],
        },
        {
          title: "Privacidade",
          topics: [
            "lgpd-para-quem-desenvolve",
            "mapear-os-dados-pessoais",
            "anonimizar-e-pseudonimizar",
            "privacidade-desde-o-projeto",
            "direitos-do-titular-na-pratica",
          ],
        },
        {
          title: "Auditoria",
          topics: [
            "auditoria-evidencias-e-achados",
            "montar-um-programa-de-conscientizacao",
            "seguranca-para-empresa-pequena",
          ],
        },
      ],
    },
    {
      title: "Indústria, IoT e o mundo físico",
      sections: [
        {
          title: "Coisas conectadas",
          topics: [
            "por-que-cameras-e-roteadores-sao-alvos",
            "olhar-um-firmware-por-dentro",
            "mqtt-e-bluetooth-riscos-e-protecao",
            "uma-rede-separada-para-as-coisas",
          ],
        },
        {
          title: "Indústria",
          topics: [
            "scada-e-clp-quando-o-ataque-mexe-no-mundo",
            "o-modelo-purdue",
            "vigiar-sem-parar-a-fabrica",
          ],
        },
        {
          title: "Físico e rádio",
          topics: [
            "seguranca-fisica-portas-crachas-e-pendrives",
            "rfid-e-nfc",
            "carros-e-drones-visao-geral",
          ],
        },
      ],
    },
    {
      title: "Purple Team e missões",
      sections: [
        {
          title: "Juntar os lados",
          topics: [
            "emular-um-adversario-com-o-attack",
            "planejar-um-exercicio-de-purple-team",
            "medir-o-que-foi-detectado",
          ],
        },
        {
          title: "Missões completas",
          topics: [
            "missao-o-ataque-de-phishing-dos-dois-lados",
            "missao-ransomware-simulado-e-recuperacao",
            "missao-a-web-o-servidor-e-o-dominio",
            "missao-a-chave-de-nuvem-que-vazou",
            "missao-capture-a-bandeira-do-codex",
          ],
        },
      ],
    },
    {
      title: "Carreira",
      sections: [
        {
          title: "Entrar",
          topics: [
            "por-onde-comecar-sem-experiencia",
            "um-plano-de-estudos-de-doze-meses",
            "portfolio-laboratorio-relatorios-e-ctfs",
            "certificacoes-da-entrada-ao-avancado",
            "ingles-comunidade-e-eventos-no-brasil",
          ],
        },
        {
          title: "Crescer",
          topics: [
            "curriculo-e-entrevista-tecnica",
            "trabalhar-por-conta-propria",
            "saude-mental-em-plantoes-e-incidentes",
          ],
        },
      ],
    },
    {
      title: "Consulta rápida",
      sections: [
        {
          title: "Colar na parede",
          topics: [
            "cheat-sheet-de-nmap-e-redes",
            "cheat-sheet-de-testes-em-aplicacoes-web",
            "cheat-sheet-de-linux-e-windows-para-investigacao",
            "cheat-sheet-de-resposta-a-incidentes",
            "cheat-sheet-de-cabecalhos-e-configuracoes-seguras",
            "portas-e-servicos-mais-comuns",
            "eventos-do-windows-que-importam",
            "glossario-de-ciberseguranca",
          ],
        },
      ],
    },
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "loja-com-devsecops",
            "loja-com-devsecops-ameacas",
          ],
        },
        {
          title: "A construção",
          topics: [
            "loja-com-devsecops-entrada",
            "loja-com-devsecops-identidade",
            "loja-com-devsecops-esteira",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "loja-com-devsecops-imagem",
            "loja-com-devsecops-incidente",
            "loja-com-devsecops-testes-e-entrega",
          ],
        },
      ],
    },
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
    {
      title: "Projeto integrador",
      sections: [
        {
          title: "O projeto",
          topics: [
            "noventa-dias-de-lideranca",
            "noventa-dias-de-lideranca-arquitetura",
          ],
        },
        {
          title: "A construção",
          topics: [
            "noventa-dias-de-lideranca-diagnostico",
            "noventa-dias-de-lideranca-prioridades",
            "noventa-dias-de-lideranca-pessoas",
            "noventa-dias-de-lideranca-custo-e-risco",
          ],
        },
        {
          title: "Pronto para o mundo",
          topics: [
            "noventa-dias-de-lideranca-diretoria",
            "noventa-dias-de-lideranca-revisao-e-entrega",
          ],
        },
      ],
    },
  ],
} as const satisfies Record<string, readonly (ModuleOutline | ModuleGroupOutline)[]>;
