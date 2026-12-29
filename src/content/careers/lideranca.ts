import { shared } from "./shared";
import type { Career } from "./types";

export const lideranca: Career[] = [
  {
    slug: "tech-lead",
    title: "Tech Lead",
    aliases: ["Líder Técnico", "Líder Técnica", "Technical Lead"],
    keywords: ["liderança técnica", "time", "decisões"],
    summary: "Conduz as decisões técnicas de um time e ajuda cada pessoa a entregar melhor.",
    purpose:
      "Seis pessoas boas puxando para lados diferentes andam pouco. A função dá direção, tira pedras do caminho e continua com a mão no código.",
    tasks: [
      "Dividir problemas grandes",
      "Revisar código e desenho",
      "Destravar pessoas",
      "Negociar prazo e escopo",
      "Cuidar da dívida técnica",
    ],
    entry: "Chega depois de alguns anos de desenvolvimento, em geral no próprio time.",
    path: [
      shared.arquitetura,
      {
        title: "Decidir",
        goal: "Escolher e registrar.",
        steps: [
          "as-5-variaveis",
          "architecture-decision-records",
          "one-way-two-way-doors",
          "pragmatismo-arquitetural",
          "request-for-comments",
        ],
      },
      {
        title: "Pessoas",
        goal: "Liderar sem mandar.",
        steps: [
          "o-comandante-e-sua-tropa",
          "servant-leadership",
          "triade-tecnologica",
          "delegation-poker",
          "disagree-and-commit",
        ],
      },
      {
        title: "Entrega",
        goal: "Manter o ritmo saudável.",
        steps: ["kanban", "trunk-based-development", "code-review", "dora-metrics", "feature-flags"],
      },
      {
        title: "Produção",
        goal: "Responder pelo que o time publica.",
        steps: ["incident-management", "blameless-postmortem", "sli-slo-sla", "noventa-dias-de-lideranca"],
        project: "noventa-dias-de-lideranca",
      },
    ],
    similar: [
      { career: "gerente-de-engenharia", difference: "cuida de carreira, contratação e time" },
      { career: "staff-engineer", difference: "influencia vários times" },
    ],
  },
  {
    slug: "staff-engineer",
    title: "Staff e Principal Engineer",
    aliases: ["Engenheiro Principal", "Principal Engineer", "Staff Engineer", "Especialista técnico"],
    keywords: ["carreira técnica", "influência"],
    summary: "Resolve problemas técnicos que atravessam vários times, sem ser chefe de ninguém.",
    purpose:
      "Alguns problemas não cabem em um time só: uma migração, um padrão, uma plataforma que não escala. A função encontra o caminho e convence as pessoas a andar juntas.",
    tasks: [
      "Escolher problemas que importam",
      "Escrever propostas",
      "Construir a parte mais arriscada",
      "Orientar outras lideranças técnicas",
      "Dizer o que parar de fazer",
    ],
    entry: "É a carreira de quem quer crescer sem virar gerente. Pede muitos anos e resultados visíveis.",
    path: [
      {
        title: "Visão de sistemas",
        goal: "Entender o conjunto, e não só o seu pedaço.",
        steps: ["arquitetura-de-software-2", "lei-de-conway", "sagas", "resilience-engineering", "as-5-variaveis"],
      },
      {
        title: "Influência",
        goal: "Convencer por escrito.",
        steps: [
          "request-for-comments",
          "advice-process",
          "technical-steering-committee",
          "engineering-guilds",
          "o-jogo-dos-tronos",
        ],
      },
      {
        title: "Estratégia técnica",
        goal: "Ligar anos de trabalho a um objetivo.",
        steps: ["wardley-mapping", "strategic-roadmaps", "cost-of-delay", "technical-working-groups"],
      },
      {
        title: "Mudanças grandes",
        goal: "Conduzir uma migração até o fim.",
        steps: ["arquitetura-de-software-4", "progressive-delivery", "loja-em-8-segundos", "sebo-sem-parar"],
        project: "sebo-sem-parar",
      },
    ],
    similar: [
      { career: "tech-lead", difference: "lidera um time" },
      { career: "arquiteto-de-software", difference: "tem o desenho como trabalho principal" },
    ],
  },
  {
    slug: "gerente-de-engenharia",
    title: "Gerente de Engenharia",
    aliases: [
      "Engineering Manager",
      "Coordenador de Desenvolvimento",
      "Head de Engenharia",
      "Coordenadora de Desenvolvimento",
    ],
    keywords: ["gestão de pessoas", "time", "contratação"],
    summary: "Cria as condições para um time de tecnologia trabalhar bem e crescer.",
    purpose:
      "Pessoas saem de empresas por falta de clareza, de respeito e de futuro. A função cuida disso, e o resultado aparece na entrega.",
    tasks: [
      "Conversar com cada pessoa toda semana",
      "Contratar e desenvolver",
      "Definir metas",
      "Proteger o foco",
      "Resolver conflitos",
    ],
    entry: "Vem da liderança técnica. Vale experimentar antes de aceitar: o trabalho muda por completo.",
    path: [
      {
        title: "Liderar pessoas",
        goal: "Ouvir, orientar e cobrar.",
        steps: [
          "o-comandante-e-sua-tropa",
          "servant-leadership",
          "management-3-0",
          "delegation-board",
          "ownership-e-accountability",
        ],
      },
      {
        title: "Organizar times",
        goal: "Desenhar equipes que dependem menos umas das outras.",
        steps: [
          "team-topologies",
          "cross-functional-teams",
          "inverse-conway-maneuver",
          "two-pizza-teams",
          "squads-tribes-chapters-guilds",
        ],
      },
      {
        title: "Medir sem estragar",
        goal: "Olhar o sistema, e não vigiar pessoas.",
        steps: ["dora-metrics", "space-framework", "developer-experience", "okrs"],
      },
      {
        title: "Melhorar sempre",
        goal: "Aprender com o que aconteceu.",
        steps: ["retrospectives", "blameless-postmortem", "kaizen", "incident-management"],
      },
      {
        title: "Primeiros meses",
        goal: "Começar bem.",
        steps: ["noventa-dias-de-lideranca"],
        project: "noventa-dias-de-lideranca",
      },
    ],
    similar: [
      { career: "tech-lead", difference: "responde pela parte técnica" },
      { career: "cto", difference: "responde pela tecnologia da empresa" },
    ],
  },
  {
    slug: "gerente-de-projetos",
    title: "Gerente de Projetos",
    aliases: ["Gestora de Projetos", "Project Manager", "PMO", "Delivery Manager", "Scrum of Scrums", "Head de Projetos"],
    keywords: ["prazo", "escopo", "cronograma", "PMP"],
    summary: "Leva um projeto do início ao fim, com prazo, custo e riscos às claras.",
    purpose:
      "Quando cinco equipes e dois fornecedores dependem uns dos outros, alguém precisa ver o conjunto. A função antecipa o atraso enquanto ainda dá para agir.",
    tasks: [
      "Planejar entregas e dependências",
      "Acompanhar riscos",
      "Comunicar sem enfeitar",
      "Negociar mudanças",
      "Encerrar e registrar lições",
    ],
    entry: "Vem de análise, coordenação ou de outra área com experiência em projetos.",
    path: [
      {
        title: "Jeitos de trabalhar",
        goal: "Escolher o método pelo problema.",
        steps: ["agile-manifesto", "scrum", "kanban", "cynefin-framework", "plan-build-ship"],
      },
      {
        title: "Planejar",
        goal: "Prever sem fingir certeza.",
        steps: ["strategic-roadmaps", "cost-of-delay", "theory-of-constraints", "moscow", "evidence-based-management"],
      },
      {
        title: "Riscos e papéis",
        goal: "Saber quem decide e o que pode falhar.",
        steps: ["risk-management", "raci", "daci", "directly-responsible-individual"],
      },
      {
        title: "Muitos times",
        goal: "Coordenar sem afogar em reunião.",
        steps: ["scrum-of-scrums", "flight-levels", "safe", "lean-portfolio-management"],
      },
      {
        title: "Falar de tecnologia",
        goal: "Entender o que o time explica.",
        steps: [
          "integracao-e-entrega-continuas",
          "monolito-e-microsservicos",
          "dora-metrics",
          "recuperacao-de-desastres",
        ],
      },
    ],
    beyond: ["Certificação PMP, pedida em muitas vagas"],
    similar: [
      { career: "product-manager", difference: "decide o que construir" },
      { career: "agilista", difference: "melhora o jeito de trabalhar" },
    ],
  },
  {
    slug: "agilista",
    title: "Agilista e Scrum Master",
    aliases: ["Scrum Master", "Agile Coach", "Agile Master", "Facilitador"],
    keywords: ["Scrum", "Kanban", "facilitação"],
    summary: "Ajuda times a enxergar e melhorar o próprio jeito de trabalhar.",
    purpose:
      "Reuniões demais, trabalho parado, mudança de prioridade toda hora. A função torna isso visível e ajuda o time a experimentar uma saída.",
    tasks: [
      "Conduzir encontros úteis e curtos",
      "Mostrar onde o trabalho para",
      "Remover obstáculos",
      "Treinar lideranças",
      "Medir o fluxo",
    ],
    entry: "Vem de qualquer função do time. Saber ouvir pesa mais do que o certificado.",
    path: [
      {
        title: "Os princípios",
        goal: "Entender o porquê antes do ritual.",
        steps: ["agile-manifesto", "lean-software-development", "modern-agile", "pdca"],
      },
      {
        title: "Os métodos",
        goal: "Conhecer mais de um.",
        steps: ["scrum", "kanban", "scrumban", "shape-up", "extreme-programming"],
      },
      {
        title: "Fluxo",
        goal: "Achar onde o trabalho espera.",
        steps: ["value-stream-mapping", "theory-of-constraints", "dora-metrics", "flight-levels"],
      },
      {
        title: "Facilitar",
        goal: "Fazer o grupo decidir bem.",
        steps: ["retrospectives", "consent-decision-making", "delegation-poker", "ishikawa", "sociocracy-3-0"],
      },
      {
        title: "Várias equipes",
        goal: "Crescer sem copiar receita.",
        steps: ["less", "nexus", "spotify-model", "team-topologies", "unfix-model"],
      },
    ],
    similar: [
      { career: "gerente-de-projetos", difference: "responde por prazo e escopo" },
      { career: "gerente-de-engenharia", difference: "responde pelas pessoas" },
    ],
  },
  {
    slug: "gestor-de-ti",
    title: "Gestor de TI e CIO",
    aliases: [
      "CIO",
      "Chief Information Officer",
      "Gerente de TI",
      "Diretor de TI",
      "Diretora de TI",
      "Coordenador de TI",
    ],
    keywords: ["orçamento", "fornecedores", "ITIL", "governança"],
    summary: "Responde pela tecnologia que a empresa usa para funcionar.",
    purpose:
      "Sistema fora do ar, contrato vencendo, orçamento curto e três áreas pedindo prioridade. A função equilibra serviço, custo e risco, e liga a tecnologia ao plano da empresa.",
    tasks: [
      "Planejar orçamento",
      "Negociar com fornecedores",
      "Cuidar do atendimento interno",
      "Priorizar projetos",
      "Prestar contas à direção",
    ],
    entry: "Vem de infraestrutura, sistemas ou projetos, com vivência de gestão.",
    path: [
      {
        title: "Serviço",
        goal: "Fazer o básico funcionar todo dia.",
        steps: ["itil", "sli-slo-sla", "incident-management", "kpis"],
      },
      {
        title: "Governança",
        goal: "Decidir com regra e transparência.",
        steps: ["introducao-a-governanca-de-tecnologia", "it-governance", "cobit-2019", "iso-iec-38500", "raci"],
      },
      {
        title: "Dinheiro",
        goal: "Mostrar para onde vai cada real.",
        steps: ["technology-business-management", "finops", "lean-portfolio-management", "balanced-scorecard"],
      },
      {
        title: "Risco",
        goal: "Dormir com o que ficou de fora.",
        steps: [
          "risk-management",
          "recuperacao-de-desastres",
          "backup-que-resiste-a-ransomware",
          "lgpd",
          "iso-27001-nist-csf-e-cis-controls",
        ],
      },
      {
        title: "Direção",
        goal: "Falar de resultado.",
        steps: [
          "o-jogo-dos-tronos",
          "strategic-roadmaps",
          "hoshin-kanri",
          "quarterly-business-review",
          "noventa-dias-de-lideranca-diretoria",
        ],
        project: "noventa-dias-de-lideranca-diretoria",
      },
    ],
    similar: [
      { career: "cto", difference: "cuida da tecnologia que a empresa vende" },
      { career: "arquiteto-corporativo", difference: "mantém o mapa dos sistemas" },
    ],
  },
  {
    slug: "cto",
    title: "CTO",
    aliases: ["Chief Technology Officer", "Diretor de Tecnologia", "Diretora de Tecnologia", "VP de Engenharia"],
    keywords: ["diretoria", "estratégia", "startup"],
    summary: "Responde pela tecnologia do produto e pela organização que a constrói.",
    purpose:
      "Em uma empresa pequena, escolhe a linguagem e escreve código. Em uma grande, decide onde investir, que riscos aceitar e quem lidera. O fio comum é ligar tecnologia e futuro do negócio.",
    tasks: [
      "Definir direção técnica",
      "Montar a liderança",
      "Decidir construir ou comprar",
      "Representar a tecnologia fora da empresa",
      "Cuidar de custo e risco",
    ],
    entry: "Chega pela liderança de engenharia ou fundando uma empresa.",
    path: [
      {
        title: "Técnica com largura",
        goal: "Entender o suficiente de tudo.",
        steps: [
          "arquitetura-de-software-2",
          "as-5-variaveis",
          "devops",
          "confidencialidade-integridade-e-disponibilidade",
          "o-que-e-rag",
        ],
      },
      {
        title: "Da garagem à empresa",
        goal: "Mudar de papel conforme o tamanho.",
        steps: [
          "da-startup-a-grande-empresa",
          "product-market-fit",
          "team-topologies",
          "estudos-de-caso-de-tecnologia",
        ],
      },
      {
        title: "Estratégia",
        goal: "Escolher poucas apostas.",
        steps: ["wardley-mapping", "okrs", "strategic-roadmaps", "one-way-two-way-doors", "working-backwards"],
      },
      {
        title: "Organização",
        goal: "Desenhar times e decisões.",
        steps: ["engineering-leadership-team", "technology-leadership-council", "lei-de-conway", "delegation-board"],
      },
      {
        title: "Dinheiro e risco",
        goal: "Responder ao conselho.",
        steps: ["finops", "risk-management", "security-steering-committee", "ai-governance-council"],
      },
      {
        title: "Começar",
        goal: "Conduzir os primeiros noventa dias.",
        steps: ["o-jogo-dos-tronos", "noventa-dias-de-lideranca"],
        project: "noventa-dias-de-lideranca",
      },
    ],
    similar: [
      { career: "gestor-de-ti", difference: "cuida da tecnologia interna" },
      { career: "gerente-de-engenharia", difference: "lidera um ou alguns times" },
    ],
  },
  {
    slug: "ciso",
    title: "CISO",
    aliases: [
      "Chief Information Security Officer",
      "Diretor de Segurança",
      "Diretora de Segurança",
      "Gerente de Segurança da Informação",
    ],
    keywords: ["estratégia de segurança", "risco", "conselho"],
    summary: "Responde pela segurança da informação de toda a organização.",
    purpose:
      "Não existe risco zero, e o orçamento tem fim. A função mostra quais riscos sobram, quanto custa reduzi-los e quem aceitou cada um. Também comanda na crise.",
    tasks: [
      "Definir prioridades de proteção",
      "Montar e desenvolver o time",
      "Apresentar risco à direção",
      "Preparar a empresa para incidentes",
      "Avaliar fornecedores",
    ],
    entry: "Vem de segurança técnica ou de governança, e precisa da outra metade.",
    path: [
      shared.seguranca,
      {
        title: "Programa de segurança",
        goal: "Organizar o trabalho por referência.",
        steps: [
          "iso-27001-nist-csf-e-cis-controls",
          "cybersec-devsecops-29",
          "zero-trust",
          "gestao-de-vulnerabilidades-cve-cvss-e-epss",
          "conscientizacao-das-pessoas",
        ],
      },
      {
        title: "Defender e responder",
        goal: "Saber o que cobrar dos times.",
        steps: [
          "soc-centro-de-operacoes-de-seguranca",
          "resposta-a-incidentes",
          "cybersec-devsecops-24",
          "backup-que-resiste-a-ransomware",
        ],
      },
      {
        title: "Lei e terceiros",
        goal: "Cumprir e exigir.",
        steps: [
          "lgpd",
          "cadeia-de-suprimentos-e-sbom",
          "responsabilidade-compartilhada-no-azure",
          "ai-governance-council",
        ],
      },
      {
        title: "Direção",
        goal: "Traduzir ataque em consequência.",
        steps: [
          "risk-management",
          "security-steering-committee",
          "balanced-scorecard",
          "o-jogo-dos-tronos",
          "noventa-dias-de-lideranca-custo-e-risco",
        ],
      },
    ],
    similar: [
      { career: "arquiteto-de-seguranca", difference: "desenha as proteções" },
      { career: "analista-de-grc", difference: "mantém riscos e evidências em ordem" },
    ],
  },
  {
    slug: "professor-de-tecnologia",
    title: "Professor de Tecnologia",
    aliases: ["Professora de Tecnologia", "Instrutor de Programação", "Instrutora de Programação", "Educador", "Mentor"],
    keywords: ["ensino", "didática", "curso", "aula"],
    summary: "Ensina programação e tecnologia para outras pessoas aprenderem a se virar sozinhas.",
    purpose:
      "Saber fazer e saber ensinar são habilidades diferentes. A função escolhe a ordem, inventa bons exemplos e percebe onde a turma se perdeu.",
    tasks: [
      "Planejar aulas e projetos",
      "Explicar com exemplos",
      "Corrigir com cuidado",
      "Atualizar o material",
      "Acompanhar quem ficou para trás",
    ],
    entry: "Cursos livres e mentorias aceitam quem tem prática. Ensino superior costuma pedir pós-graduação.",
    path: [
      shared.logica,
      shared.ferramentas,
      {
        title: "Uma área para ensinar",
        goal: "Dominar um assunto do começo ao fim.",
        steps: ["html", "javascript", "python", "fundamentos-da-programacao-1", "javascript-10"],
      },
      {
        title: "Projetos que ensinam",
        goal: "Dar problemas com começo, meio e fim.",
        steps: ["elevadores-do-predio", "planilha-em-javascript", "gastos-em-python", "como-resolver-um-ctf"],
      },
      {
        title: "Ensinar gente",
        goal: "Criar um ambiente em que se pode errar.",
        steps: ["o-comandante-e-sua-tropa", "communities-of-practice", "retrospectives", "acessibilidade-visual"],
      },
    ],
    beyond: ["Didática e avaliação", "Licenciatura, para dar aula na educação básica"],
    similar: [
      { career: "developer-advocate", difference: "ensina a comunidade de um produto" },
      { career: "tech-lead", difference: "ensina o próprio time" },
    ],
  },
];
