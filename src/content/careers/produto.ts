import { shared } from "./shared";
import type { Career } from "./types";

export const produto: Career[] = [
  {
    slug: "product-manager",
    title: "Gerente de Produto",
    aliases: ["Product Manager", "PM", "Gestora de Produto", "Gestor de Produto"],
    keywords: ["produto", "estratégia", "descoberta"],
    summary: "Decide qual problema vale a pena resolver e por quê.",
    purpose:
      "Construir rápido a coisa errada continua sendo desperdício. A função ouve clientes, olha dados, escolhe e explica a escolha.",
    tasks: [
      "Conversar com quem usa",
      "Definir metas e prioridades",
      "Alinhar design, tecnologia e negócio",
      "Acompanhar resultado",
      "Dizer não com motivo",
    ],
    entry: "Vem de suporte, negócio, design ou tecnologia. Conhecer o cliente pesa muito.",
    path: [
      {
        title: "Descobrir",
        goal: "Encontrar o problema antes da solução.",
        steps: [
          "product-discovery",
          "jobs-to-be-done",
          "continuous-discovery",
          "opportunity-solution-tree",
          "design-thinking",
        ],
      },
      {
        title: "Escolher",
        goal: "Priorizar com critério.",
        steps: ["rice", "kano-model", "cost-of-delay", "north-star-metric", "okrs", "strategic-roadmaps"],
      },
      {
        title: "Experimentar",
        goal: "Aprender gastando pouco.",
        steps: ["lean-startup", "minimum-viable-product", "a-b-testing", "experimentos-ab", "analise-de-coorte"],
      },
      {
        title: "Entender a tecnologia",
        goal: "Conversar com o time de igual para igual.",
        steps: [
          "como-o-navegador-conversa-com-o-servidor",
          "monolito-e-microsservicos",
          "feature-flags",
          "o-que-e-sql",
          "lgpd",
        ],
      },
      {
        title: "Entregar e contar",
        goal: "Lançar, medir e ajustar.",
        steps: [
          "working-backwards",
          "pr-faq",
          "product-delivery",
          "product-led-growth",
          "quarterly-business-review",
          "product-operating-model",
        ],
      },
    ],
    similar: [
      { career: "product-owner", difference: "trabalha mais perto do time, na ordem das tarefas" },
      { career: "gerente-de-projetos", difference: "cuida de prazo e entrega" },
    ],
  },
  {
    slug: "product-owner",
    title: "Product Owner",
    aliases: ["PO", "Dona do Produto", "Dono do Produto"],
    keywords: ["backlog", "Scrum", "prioridade"],
    summary: "Mantém a lista de trabalho do time clara, em ordem e ligada ao valor.",
    purpose:
      "Um time parado esperando definição custa caro. A função garante que a próxima tarefa seja a mais importante e que todos entendam quando ela está pronta.",
    tasks: [
      "Escrever e fatiar pedidos",
      "Ordenar a lista",
      "Tirar dúvidas durante a construção",
      "Aceitar ou devolver entregas",
      "Trazer retorno de quem usa",
    ],
    entry: "Vem de análise de negócios, suporte ou da área que usa o sistema.",
    path: [
      {
        title: "Trabalho em ciclos",
        goal: "Conhecer o ritmo do time.",
        steps: ["agile-manifesto", "scrum", "kanban", "retrospectives", "extreme-programming"],
      },
      {
        title: "Pedidos claros",
        goal: "Descrever o resultado, com exemplos.",
        steps: ["tdd-bdd-atdd", "jobs-to-be-done", "moscow", "minimum-viable-product", "dual-track-agile"],
      },
      {
        title: "Ordem",
        goal: "Defender o que vem primeiro.",
        steps: ["wsjf", "cost-of-delay", "rice", "kano-model"],
      },
      {
        title: "Noções técnicas",
        goal: "Entender o que o time responde.",
        steps: ["http", "o-que-e-sql", "feature-flags", "integracao-e-entrega-continuas", "acessibilidade-no-html"],
      },
      {
        title: "Medir",
        goal: "Saber se valeu.",
        steps: ["kpis", "metricas-de-vaidade", "a-b-testing", "evidence-based-management"],
      },
    ],
    similar: [
      { career: "product-manager", difference: "decide a direção" },
      { career: "agilista", difference: "cuida do processo" },
    ],
  },
  {
    slug: "designer-de-produto",
    title: "Designer de Produto (UX/UI)",
    aliases: ["UX Designer", "UI Designer", "Product Designer", "Designer de Interface", "UX Researcher", "UX Writer"],
    keywords: ["experiência", "interface", "Figma", "pesquisa"],
    summary: "Desenha como as pessoas usam o produto, da primeira tela à mensagem de erro.",
    purpose:
      "Um sistema pode funcionar perfeitamente e ninguém conseguir usar. A função pesquisa, desenha, testa com gente de verdade e simplifica.",
    tasks: [
      "Entrevistar e observar",
      "Desenhar fluxos e telas",
      "Testar protótipos",
      "Escrever textos curtos e claros",
      "Trabalhar com quem desenvolve",
    ],
    entry: "Um portfólio que mostre o raciocínio conta mais do que telas bonitas.",
    path: [
      {
        title: "Entender pessoas",
        goal: "Descobrir o problema de verdade.",
        steps: ["design-thinking", "double-diamond", "jobs-to-be-done", "product-discovery", "design-sprint"],
      },
      {
        title: "O material da web",
        goal: "Saber o que é fácil e o que é caro de construir.",
        steps: ["html", "css", "flexbox", "css-grid", "design-responsivo", "container-queries"],
      },
      {
        title: "Para todo mundo",
        goal: "Desenhar com as diferenças em mente.",
        steps: [
          "acessibilidade-visual",
          "acessibilidade-no-html",
          "tipografia-fluida",
          "temas-no-css",
          "internacionalizacao-no-react",
        ],
      },
      {
        title: "Movimento e sistema",
        goal: "Manter coerência em cem telas.",
        steps: ["transicoes-css", "view-transitions", "tailwindcss-8", "componentes-e-props"],
      },
      {
        title: "No celular",
        goal: "Respeitar o jeito de cada sistema.",
        steps: [
          "material-3-em-kotlin",
          "liquid-glass-e-o-visual-do-sistema-em-swift",
          "gestos-no-compose",
          "flutter-dart-6",
        ],
      },
      {
        title: "Medir",
        goal: "Saber se melhorou.",
        steps: ["a-b-testing", "kpis", "pagina-de-destino", "funil-de-conversao"],
      },
    ],
    beyond: ["Figma", "Pesquisa com usuários e escrita para interfaces", "Teoria de cor, tipografia e composição"],
    similar: [
      { career: "desenvolvedor-front-end", difference: "constrói a tela" },
      { career: "engenheiro-de-design-systems", difference: "transforma as peças em código" },
    ],
  },
  {
    slug: "analista-de-negocios",
    title: "Analista de Negócios",
    aliases: ["Business Analyst", "Analista de Requisitos", "BA"],
    keywords: ["requisitos", "processos", "levantamento"],
    summary: "Traduz a necessidade de uma área em algo que um time consegue construir.",
    purpose:
      "Quem pede fala em dor, e quem constrói precisa de regra. A função faz as perguntas do meio: e no feriado? E se o cliente cancelar depois do envio?",
    tasks: [
      "Entrevistar áreas",
      "Desenhar processos",
      "Escrever regras e exceções",
      "Validar com quem vai usar",
      "Acompanhar a implantação",
    ],
    entry: "Conhecer bem um setor, como saúde ou logística, abre portas.",
    path: [
      {
        title: "Processos",
        goal: "Desenhar o trabalho como ele é.",
        steps: ["bpm", "value-stream-mapping", "ishikawa", "5-whys", "theory-of-constraints"],
      },
      {
        title: "Regras",
        goal: "Escrever sem ambiguidade.",
        steps: ["logica-booleana", "introducao-ao-ddd", "conceitos-do-ddd", "tdd-bdd-atdd"],
      },
      {
        title: "Dados",
        goal: "Conferir a regra com o que já aconteceu.",
        steps: ["tabelas-linhas-e-colunas", "o-que-e-sql", "join", "sql-5"],
      },
      {
        title: "Como sistemas conversam",
        goal: "Prever o que a integração exige.",
        steps: ["http", "como-o-navegador-conversa-com-o-servidor", "idempotencia", "desenhar-o-caminho-dos-dados"],
      },
      {
        title: "Combinar",
        goal: "Alinhar gente com interesses diferentes.",
        steps: ["raci", "moscow", "request-for-comments", "scrum"],
      },
    ],
    similar: [
      { career: "product-owner", difference: "decide a ordem" },
      { career: "analista-de-sistemas", difference: "desenha também a solução técnica" },
    ],
  },
  {
    slug: "analista-de-sistemas",
    title: "Analista de Sistemas",
    aliases: ["Systems Analyst", "Analista Desenvolvedor"],
    keywords: ["requisitos", "documentação", "sistemas"],
    summary: "Estuda uma necessidade, desenha a solução e acompanha a construção do sistema.",
    purpose:
      "É o título clássico das empresas brasileiras e dos concursos. Junta análise de negócio, modelagem, banco de dados e, muitas vezes, programação.",
    tasks: [
      "Levantar necessidades",
      "Modelar dados e telas",
      "Escrever especificações",
      "Programar ou orientar quem programa",
      "Dar suporte ao que está em uso",
    ],
    entry: "Cursos de Análise e Desenvolvimento de Sistemas levam até aqui. Há muitas vagas em concursos.",
    path: [
      shared.logica,
      shared.sql,
      {
        title: "Entender e modelar",
        goal: "Sair da conversa com um desenho.",
        steps: ["bpm", "introducao-ao-ddd", "postgresql-4", "chaves-naturais-ou-artificiais", "raci"],
      },
      shared.web,
      shared.arquitetura,
      {
        title: "Entregar e manter",
        goal: "Cuidar do sistema depois da festa.",
        steps: ["integracao-e-entrega-continuas", "itil", "root-cause-analysis", "logs-metricas-e-traces"],
      },
      {
        title: "Segurança e lei",
        goal: "Cumprir o mínimo desde o projeto.",
        steps: ["sql-injection", "autenticacao-e-autorizacao", "lgpd", "menor-privilegio"],
      },
    ],
    similar: [
      { career: "analista-de-negocios", difference: "para antes da parte técnica" },
      { career: "engenheiro-de-software", difference: "foca em construir" },
    ],
  },
  {
    slug: "redator-tecnico",
    title: "Redator Técnico",
    aliases: ["Redatora Técnica", "Technical Writer", "Documentador", "Documentation Engineer"],
    keywords: ["documentação", "manual", "escrita"],
    summary: "Escreve a documentação que faz as pessoas conseguirem usar um produto ou uma API.",
    purpose:
      "Um recurso que ninguém entende é como se não existisse. A função testa o que escreve, corta o que sobra e mantém o texto em dia com o sistema.",
    tasks: [
      "Usar o produto como quem chega agora",
      "Escrever guias e referências",
      "Revisar textos de outros",
      "Organizar o que já existe",
      "Medir o que as pessoas não encontram",
    ],
    entry: "Combina com quem escreve bem e gosta de aprender. Contribuir com projetos abertos mostra serviço.",
    path: [
      shared.ferramentas,
      shared.web,
      {
        title: "Documentar uma API",
        goal: "Explicar um pedido, uma resposta e um erro.",
        steps: ["http", "apis-rest-para-quem-defende", "curl-e-wget", "express-11", "o-que-e-graphql"],
      },
      {
        title: "Páginas bem estruturadas",
        goal: "Publicar textos fáceis de achar e de ler.",
        steps: ["html", "html-3", "links-em-html", "acessibilidade-no-html", "seo-e-open-graph"],
      },
      {
        title: "Decisões por escrito",
        goal: "Registrar o que o time combinou.",
        steps: [
          "architecture-decision-records",
          "request-for-comments",
          "runbooks-e-playbooks-de-seguranca",
          "anotar-e-documentar",
        ],
      },
    ],
    beyond: ["Inglês escrito", "Markdown e geradores de documentação"],
    similar: [
      { career: "developer-advocate", difference: "também fala e ouve em público" },
      { career: "designer-de-produto", difference: "escreve os textos da tela" },
    ],
  },
  {
    slug: "developer-advocate",
    title: "Developer Advocate (DevRel)",
    aliases: ["DevRel", "Developer Relations", "Evangelista Técnico", "Developer Evangelist"],
    keywords: ["comunidade", "palestra", "conteúdo"],
    summary: "Aproxima uma tecnologia das pessoas que desenvolvem com ela, nos dois sentidos.",
    purpose:
      "Quem cria uma ferramenta precisa saber onde ela atrapalha. A função ensina com exemplos honestos e leva as queixas de volta para o produto.",
    tasks: [
      "Criar exemplos e tutoriais",
      "Falar em eventos",
      "Responder na comunidade",
      "Testar versões novas",
      "Defender quem usa nas reuniões internas",
    ],
    entry: "Vem de desenvolvimento, com gosto por ensinar.",
    path: [
      shared.logica,
      shared.ferramentas,
      {
        title: "Construir para mostrar",
        goal: "Fazer projetos pequenos que funcionam.",
        steps: ["javascript", "react", "nodejs", "docker-1", "github-actions-1"],
      },
      {
        title: "Comunidade",
        goal: "Ouvir e reunir.",
        steps: ["forks", "git-github-5", "communities-of-practice", "developer-experience"],
      },
      {
        title: "Medir",
        goal: "Saber se ajudou.",
        steps: ["product-led-growth", "north-star-metric", "metricas-de-vaidade", "funil-de-conversao"],
      },
    ],
    beyond: ["Falar em público", "Gravação e edição simples"],
    similar: [
      { career: "redator-tecnico", difference: "foca na documentação" },
      { career: "professor-de-tecnologia", difference: "ensina uma turma até o fim" },
    ],
  },
  {
    slug: "gestor-de-trafego",
    title: "Gestor de Tráfego e Growth",
    aliases: ["Gestora de Tráfego", "Growth", "Analista de Mídia", "Performance Marketing", "Growth Engineer"],
    keywords: ["anúncios", "marketing", "Google Ads", "Meta Ads"],
    summary: "Compra atenção em anúncios e mede se ela virou resultado.",
    purpose:
      "Um bom produto que ninguém conhece fecha as portas. A função traz gente pelo custo certo e mostra, com dados, de onde veio cada venda.",
    tasks: [
      "Planejar campanhas",
      "Criar e testar anúncios",
      "Instalar medições",
      "Ajustar lances e públicos",
      "Prestar contas do investimento",
    ],
    entry: "Entrada rápida, com campanhas pequenas próprias. Dinheiro dos outros só com método.",
    path: [
      {
        title: "Fundamentos",
        goal: "Falar a língua dos números.",
        steps: ["trafego-pago-1", "campanhas-e-leilao", "funil-de-conversao", "margem-roas-e-roi", "cpa-e-cac"],
      },
      {
        title: "Medir",
        goal: "Saber de onde veio a venda.",
        steps: [
          "rastreamento-de-conversoes",
          "utms",
          "google-tag-manager-e-ga4",
          "modelos-de-atribuicao",
          "trafego-pago-2",
        ],
      },
      {
        title: "Plataformas",
        goal: "Escolher onde anunciar.",
        steps: ["google-ads", "meta-ads", "youtube-ads", "tiktok-ads", "trafego-pago-3"],
      },
      {
        title: "Otimizar",
        goal: "Melhorar sem se enganar.",
        steps: [
          "trafego-pago-5",
          "teste-a-b-de-anuncios",
          "incrementalidade",
          "pagina-de-destino",
          "criativos-de-anuncio",
        ],
      },
      {
        title: "Regras",
        goal: "Respeitar pessoas e plataformas.",
        steps: ["lgpd-no-trafego-pago", "consent-mode", "segmentacao-responsavel"],
      },
      {
        title: "Um pouco de código",
        goal: "Resolver a própria medição.",
        steps: ["html", "ver-requisicoes-no-devtools", "coletor-de-eventos", "o-que-e-sql", "trafego-pago-7"],
        project: "trafego-pago-7",
      },
    ],
    similar: [
      { career: "analista-de-dados", difference: "responde perguntas de toda a empresa" },
      { career: "product-manager", difference: "cuida do produto anunciado" },
    ],
  },
  {
    slug: "engenheiro-de-vendas",
    title: "Engenheiro de Vendas (Pré-vendas)",
    aliases: ["Sales Engineer", "Pré-vendas", "Solutions Engineer", "Engenheira de Vendas", "Customer Success técnico"],
    keywords: ["demonstração", "prova de conceito", "cliente"],
    summary: "Mostra a clientes, com verdade técnica, se e como um produto resolve o problema deles.",
    purpose:
      "Vender algo que não serve custa caro para os dois lados. A função demonstra, responde às perguntas difíceis e diz quando a resposta é não.",
    tasks: [
      "Entender o cenário do cliente",
      "Preparar demonstrações",
      "Conduzir provas de conceito",
      "Responder a questionários de segurança",
      "Levar pedidos ao produto",
    ],
    entry: "Vem de suporte, desenvolvimento ou infraestrutura, com facilidade para conversar.",
    path: [
      shared.web,
      {
        title: "Ligar sistemas",
        goal: "Explicar como o produto entra na casa do cliente.",
        steps: [
          "http",
          "apis-rest-para-quem-defende",
          "login-unico-saml-e-openid-connect",
          "api-gateway",
          "conexao-websocket",
        ],
      },
      {
        title: "Nuvem e dados",
        goal: "Responder onde roda e onde fica guardado.",
        steps: ["o-que-e-computacao-em-nuvem", "docker-1", "o-que-e-sql", "responsabilidade-compartilhada-no-gcp"],
      },
      {
        title: "Segurança e contrato",
        goal: "Passar pela avaliação do cliente.",
        steps: [
          "iso-27001-nist-csf-e-cis-controls",
          "lgpd",
          "sli-slo-sla",
          "confidencialidade-integridade-e-disponibilidade",
        ],
      },
      {
        title: "Contar bem",
        goal: "Ligar recurso a resultado.",
        steps: ["jobs-to-be-done", "working-backwards", "rice", "as-5-variaveis"],
      },
    ],
    similar: [
      { career: "arquiteto-de-solucoes", difference: "desenha e acompanha a solução inteira" },
      { career: "developer-advocate", difference: "fala com a comunidade, sem meta de venda" },
    ],
  },
];
