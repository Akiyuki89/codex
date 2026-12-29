import { shared } from "./shared";
import type { Career } from "./types";

export const qualidade: Career[] = [
  {
    slug: "analista-de-qualidade",
    title: "Analista de Qualidade (QA)",
    aliases: ["Analista de Testes", "Quality Assurance", "QA Analyst", "Tester", "Testador de software"],
    keywords: ["teste", "defeito", "qualidade"],
    summary: "Descobre como um sistema falha antes que o cliente descubra.",
    purpose:
      "Quem escreveu o código testa o caminho que imaginou. A função traz outro olhar: e se a pessoa clicar duas vezes, voltar a página ou digitar um emoji no telefone?",
    tasks: [
      "Participar do pedido desde o começo",
      "Planejar testes pelo risco",
      "Explorar o sistema",
      "Descrever defeitos que qualquer pessoa consiga repetir",
      "Decidir com o time se dá para publicar",
    ],
    entry: "Boa porta de entrada. Curiosidade e escrita clara contam tanto quanto a técnica.",
    path: [
      {
        title: "Entender o produto",
        goal: "Saber o que é certo antes de procurar o errado.",
        steps: ["product-discovery", "jobs-to-be-done", "tdd-bdd-atdd", "moscow", "scrum"],
      },
      shared.web,
      {
        title: "Testar com método",
        goal: "Escolher o que testar primeiro.",
        steps: [
          "risk-management",
          "validacao-de-formularios-em-html",
          "acessibilidade-no-html",
          "ver-requisicoes-no-devtools",
          "5-whys",
        ],
      },
      {
        title: "Dados",
        goal: "Conferir o que ficou gravado.",
        steps: ["o-que-e-sql", "join", "sql-2", "http", "curl-e-wget"],
      },
      {
        title: "Primeiros testes automáticos",
        goal: "Deixar a máquina repetir.",
        steps: [
          "testes-de-ponta-a-ponta-no-react",
          "introducao-aos-testes-no-react",
          "checks-obrigatorios",
          "integracao-e-entrega-continuas",
        ],
      },
    ],
    similar: [
      { career: "engenheiro-de-testes", difference: "escreve a automação" },
      { career: "product-owner", difference: "decide o que vale mais" },
    ],
  },
  {
    slug: "engenheiro-de-testes",
    title: "Engenheiro de Automação de Testes (SDET)",
    aliases: ["SDET", "Engenheira de Testes", "Test Engineer", "QA Automation", "Automação de testes"],
    keywords: ["Playwright", "Cypress", "automação", "cobertura"],
    summary: "Escreve programas que testam programas, a cada mudança.",
    purpose:
      "Repetir quinhentos testes à mão a cada versão é impossível. A função decide o que automatizar, em que nível, e mantém os testes rápidos e confiáveis.",
    tasks: [
      "Escrever testes de unidade, API e tela",
      "Cuidar de dados de teste",
      "Eliminar testes instáveis",
      "Ligar tudo à esteira",
      "Orientar quem desenvolve",
    ],
    entry: "Vem de QA que aprendeu a programar ou de desenvolvimento.",
    path: [
      shared.logica,
      shared.ferramentas,
      {
        title: "Testes em cada camada",
        goal: "Pôr cada teste no lugar mais barato.",
        steps: [
          "tdd-bdd-atdd",
          "react-12",
          "testes-e-qualidade-no-node",
          "nestjs-9",
          "express-13",
          "fakes-ou-mocks-em-kotlin",
        ],
      },
      {
        title: "Tela e celular",
        goal: "Imitar uma pessoa usando.",
        steps: [
          "testes-de-ponta-a-ponta-no-react",
          "testing-library-no-react",
          "simular-api-com-msw",
          "flutter-dart-17",
          "react-native-14",
        ],
      },
      {
        title: "Na esteira",
        goal: "Dar resposta em minutos.",
        steps: [
          "github-actions-5",
          "matrix-no-github-actions",
          "checks-obrigatorios",
          "quality-gate",
          "artefatos-no-github-actions",
        ],
      },
      {
        title: "Além do certo e errado",
        goal: "Testar carga, falha e acesso.",
        steps: [
          "percentis-de-latencia",
          "chaos-engineering",
          "acessibilidade-no-react",
          "sast-dast-e-sca",
          "deteccao-como-codigo",
        ],
      },
    ],
    similar: [
      { career: "analista-de-qualidade", difference: "explora e questiona" },
      { career: "engenheiro-de-performance", difference: "testa o sistema sob carga" },
    ],
  },
  {
    slug: "engenheiro-de-performance",
    title: "Engenheiro de Performance",
    aliases: ["Engenheira de Performance", "Performance Engineer"],
    keywords: ["lentidão", "carga", "otimização", "latência"],
    summary: "Descobre por que um sistema é lento e prova, com números, que ficou rápido.",
    purpose:
      "Um segundo a mais espanta clientes e aumenta a conta da nuvem. A função mede antes de mexer, corrige o gargalo de verdade e deixa um limite para ninguém piorar sem notar.",
    tasks: [
      "Medir com tráfego parecido com o real",
      "Achar o gargalo",
      "Corrigir com o time",
      "Definir orçamentos de desempenho",
      "Planejar capacidade",
    ],
    entry: "Vem de back-end, front-end ou banco, com gosto por investigação.",
    path: [
      {
        title: "Medir direito",
        goal: "Escolher o número certo.",
        steps: [
          "percentis-de-latencia",
          "engenharia-de-performance-1",
          "metodo-use",
          "cpu-e-load-average",
          "complexidade-big-o",
        ],
      },
      {
        title: "Banco",
        goal: "Resolver onde mais dói.",
        steps: [
          "consultas-n-mais-1",
          "plano-de-execucao",
          "receita-para-query-lenta",
          "postgresql-9",
          "cache-com-ttl-e-estrategias",
        ],
      },
      {
        title: "Servidor",
        goal: "Usar bem processador e espera.",
        steps: ["event-loop", "nodejs-8", "fastify-13", "go-12", "bullmq-5"],
      },
      {
        title: "Navegador",
        goal: "Fazer a tela aparecer logo.",
        steps: [
          "desempenho-de-renderizacao",
          "tamanho-do-bundle-no-react",
          "medir-desempenho-no-react",
          "nextjs-10",
          "loja-em-8-segundos-navegador",
        ],
      },
      {
        title: "Sistema",
        goal: "Ver o caminho inteiro.",
        steps: ["opentelemetry-5", "paineis-no-grafana", "cache", "kubernetes-10", "loja-em-8-segundos"],
        project: "loja-em-8-segundos",
      },
    ],
    similar: [
      { career: "sre", difference: "olha confiabilidade como um todo" },
      { career: "programador-de-sistemas", difference: "cria o software de base" },
    ],
  },
  {
    slug: "especialista-em-acessibilidade",
    title: "Especialista em Acessibilidade Digital",
    aliases: ["Accessibility Specialist", "Analista de Acessibilidade", "A11y"],
    keywords: ["WCAG", "leitor de tela", "inclusão"],
    summary: "Garante que pessoas com deficiência consigam usar o produto.",
    purpose:
      "Milhões de brasileiros têm alguma deficiência, e a Lei Brasileira de Inclusão pede sites acessíveis. A função encontra as barreiras, ensina a evitá-las e testa com quem as enfrenta.",
    tasks: [
      "Avaliar telas com teclado e leitor de tela",
      "Conduzir testes com pessoas com deficiência",
      "Orientar design e código",
      "Escrever padrões",
      "Acompanhar correções",
    ],
    entry: "Vem de front-end, design ou QA, ou da própria vivência com tecnologia assistiva.",
    path: [
      {
        title: "Estrutura",
        goal: "Começar pelo HTML certo.",
        steps: ["html-8", "acessibilidade-no-html", "html-7", "html-6", "validador-de-html"],
      },
      {
        title: "Componentes difíceis",
        goal: "Cuidar de janela, menu e aviso.",
        steps: ["aria-basico", "foco-e-modais-no-react", "acessibilidade-no-react", "react-13"],
      },
      {
        title: "Ver e mover",
        goal: "Cuidar de contraste, tamanho e movimento.",
        steps: ["acessibilidade-visual", "tipografia-fluida", "temas-no-css", "design-responsivo"],
      },
      {
        title: "No celular",
        goal: "Levar os cuidados para os aplicativos.",
        steps: ["react-native-13", "kotlin-15", "swift-15", "flutter-dart-15"],
      },
      {
        title: "Manter",
        goal: "Fazer parte da rotina do time.",
        steps: ["code-review", "checks-obrigatorios", "engineering-guilds", "conscientizacao-das-pessoas"],
      },
    ],
    beyond: ["As diretrizes WCAG, do W3C", "Uso diário de um leitor de tela, como NVDA, VoiceOver ou TalkBack"],
    similar: [
      { career: "designer-de-produto", difference: "decide a experiência" },
      { career: "desenvolvedor-front-end", difference: "constrói a tela" },
    ],
  },
];
