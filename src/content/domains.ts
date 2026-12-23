import type { Domain, DomainSlug } from "./types";

/** As áreas da biblioteca, exibidas no menu na ordem de `domainSlugs`. */
export const domains: Record<DomainSlug, Domain> = {
  "fundamentos-da-programacao": {
    slug: "fundamentos-da-programacao",
    title: "Fundamentos da Programação",
    menuLabel: "Fundamentos",
    description: "A base da linguagem e do raciocínio por trás do código.",
    intro: [
      "Decisões, repetições, estruturas de dados e formas de organizar o código aparecem em qualquer sistema. Quem domina essa base aprende ferramentas novas com menos esforço.",
      "O Git registra a evolução do código e permite trabalhar em equipe. HTML e CSS montam a página, JavaScript dá comportamento a ela, e TypeScript acrescenta tipos verificados antes da execução.",
    ],
    visual: "fluxo-condicional",
    aliases: ["Fundamentos"],
    keywords: ["lógica de programação", "estruturas de dados", "paradigmas", "fluxo de controle"],
  },
  "front-end": {
    slug: "front-end",
    title: "Front-End",
    description: "Como construir a interface que as pessoas usam.",
    intro: [
      "O front-end é a parte do sistema que roda no navegador: mostra informações, responde às ações da pessoa e conversa com o servidor.",
      "Dividir a tela em componentes permite construir, testar e reaproveitar cada parte separadamente.",
    ],
    visual: "componentes",
    aliases: ["Frontend"],
    keywords: ["interface", "navegador", "componentes", "UI"],
  },
  "back-end": {
    slug: "back-end",
    title: "Back-End",
    description: "Como receber pedidos, aplicar regras e responder.",
    intro: [
      "O back-end recebe requisições, aplica as regras do negócio, acessa os dados e devolve uma resposta.",
      "É nele que ficam as validações e permissões, porque tudo o que roda no navegador pode ser alterado por quem o usa.",
    ],
    visual: "servidor",
    aliases: ["Backend"],
    keywords: ["servidor", "API", "redes", "requisição"],
  },
  "bibliotecas-e-complementos": {
    slug: "bibliotecas-e-complementos",
    title: "Bibliotecas e Complementos",
    description: "Ferramentas que se somam ao front-end e ao back-end.",
    intro: [
      "Um projeto raramente vive só do framework principal. Bibliotecas de estilo e de 3D ampliam o que a interface faz, e filas, mensagens e conexões em tempo real ampliam o servidor.",
      "Cada uma resolve um problema específico e traz um custo de manutenção. Conheça o problema antes de escolher a ferramenta.",
    ],
    visual: "complementos",
    aliases: ["Bibliotecas", "Complementos"],
    keywords: ["estilos", "filas", "tempo real", "mensageria", "3D", "ferramentas"],
  },
  "banco-de-dados": {
    slug: "banco-de-dados",
    title: "Banco de Dados",
    description: "Como guardar dados e encontrá-los depois.",
    intro: [
      "Um banco de dados guarda informações de forma durável e responde a consultas, mesmo com vários usuários acessando ao mesmo tempo.",
      "O desempenho depende de como os dados são modelados e lidos. Entender isso explica por que a mesma consulta pode levar milissegundos ou minutos.",
    ],
    visual: "tabelas",
    aliases: ["Bancos de dados", "Database", "BD"],
    keywords: ["consulta", "tabela", "documento", "persistência"],
  },
  "ci-cd": {
    slug: "ci-cd",
    title: "CI/CD",
    description: "Como testar e publicar cada mudança automaticamente.",
    intro: [
      "CI/CD automatiza o caminho entre o commit e a produção. Cada mudança é testada, empacotada e publicada do mesmo jeito.",
      "Aqui, o GitHub Actions executa os testes e gera os pacotes, e o Argo CD mantém o cluster igual ao que está descrito no Git.",
    ],
    visual: "pipeline",
    aliases: ["CI", "CD", "CICD"],
    keywords: ["integração contínua", "entrega contínua", "deploy", "automação", "pipeline"],
  },
  "infraestrutura-devops": {
    slug: "infraestrutura-devops",
    title: "Infraestrutura & DevOps",
    description: "Como empacotar, publicar e operar software.",
    intro: [
      "Escrever o código é metade do caminho. A outra metade é fazê-lo rodar de forma previsível em máquinas que não são a sua.",
      "Contêineres padronizam o ambiente, provedores de nuvem oferecem infraestrutura sob demanda, e o Terraform permite descrevê-la em arquivos versionados.",
    ],
    visual: "publicacao",
    aliases: ["Infraestrutura", "DevOps", "Infra", "Cloud"],
    keywords: ["nuvem", "deploy", "automação"],
  },
  "observabilidade-e-qualidade": {
    slug: "observabilidade-e-qualidade",
    title: "Observabilidade e Qualidade",
    description: "Como saber se o sistema e o código estão saudáveis.",
    intro: [
      "Depois de publicar, é preciso saber o que está acontecendo. Logs, métricas e traces mostram o comportamento do sistema em uso e ajudam a encontrar a causa de uma falha.",
      "A qualidade do código é acompanhada antes disso, com análise automática e critérios claros para aceitar cada mudança.",
    ],
    visual: "monitoramento",
    aliases: ["Observabilidade", "Qualidade de código"],
    keywords: ["monitoramento", "métricas", "alertas", "análise estática", "telemetria"],
  },
  "arquitetura-de-software": {
    slug: "arquitetura-de-software",
    title: "Arquitetura de Software",
    description: "Como dividir responsabilidades entre componentes.",
    intro: [
      "Arquitetura é o conjunto de decisões sobre as partes de um sistema, a responsabilidade de cada uma e a forma como elas conversam.",
      "São as decisões mais caras de mudar depois. Cada divisão resolve um problema e cobra um preço em operação, latência ou complexidade.",
    ],
    visual: "gateway",
    aliases: ["Arquitetura", "Arquitetura de Softwares"],
    keywords: ["design patterns", "sistemas distribuídos", "microsserviços", "acoplamento"],
  },
  "engenharia-de-performance": {
    slug: "engenharia-de-performance",
    title: "Engenharia de Performance",
    description: "Como medir o custo do código e reduzir trabalho.",
    intro: [
      "Performance começa por entender quanto trabalho o programa faz e como esse trabalho cresce com a entrada.",
      "Escolher o algoritmo certo costuma valer mais do que ajustar detalhes. Depois disso, meça com dados reais antes de otimizar.",
    ],
    visual: "comparacao-de-buscas",
    aliases: ["Performance", "Desempenho"],
    keywords: ["algoritmos", "otimização", "eficiência", "latência"],
  },
  "variantes-do-programador": {
    slug: "variantes-do-programador",
    title: "Variantes do Programador",
    tracksLabel: "Temas",
    description: "Outras linguagens e áreas que ampliam o que você sabe fazer.",
    intro: [
      "Programar bem também envolve assuntos fora da trilha principal. A matemática ajuda a raciocinar sobre problemas, e o tráfego pago mostra como um produto chega às pessoas.",
      "Aprender outra linguagem revela novas formas de pensar. Python é direta, C++ dá controle sobre a memória, e Lua se encaixa dentro de outros programas.",
    ],
    visual: "variantes",
    aliases: ["Variantes"],
    keywords: ["linguagens", "matemática", "marketing", "complementar"],
  },
};
