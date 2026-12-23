import type { ConceptMap } from "../types";

export const trafegoPago = {
  "campanhas-e-leilao": {
    slug: "campanhas-e-leilao",
    title: "Campanhas e leilão de anúncios",
    domain: "variantes-do-programador",
    track: "trafego-pago",
    aliases: ["Campanha", "Leilão de anúncios", "Google Ads", "Meta Ads"],
    keywords: ["anúncio", "público", "lance", "orçamento", "criativo", "começar"],
    summary: "Como as contas de anúncios se organizam e como a plataforma escolhe o que mostrar.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Campanha", detail: "Define o objetivo, como vendas." },
        { title: "Grupo ou conjunto", detail: "Reúne anúncios com o mesmo tema ou público." },
        { title: "Anúncio", detail: "O texto, a imagem e a página de destino." },
      ],
    },
    visualCaption: "O Google Ads usa grupos de anúncios. A Meta usa conjuntos de anúncios.",
    whatItIs: ["Tráfego pago é a visita que vem de um anúncio. A cada oportunidade de exibição, a plataforma faz um leilão automático entre os anunciantes interessados."],
    problem: ["Um site novo demora a ser encontrado. O anúncio leva pessoas até ele logo no início, e a estrutura de campanhas permite controlar para quem, com que verba e com qual mensagem."],
    howItWorks: [
      "Você escolhe o objetivo, o público e o orçamento.",
      "A pessoa faz uma busca ou abre um aplicativo com espaço para anúncios.",
      "A plataforma compara os concorrentes pelo lance e pela qualidade esperada.",
      "O vencedor aparece. Na busca, em geral, paga-se por clique.",
    ],
    whenToUse: ["Para validar uma oferta ou divulgar um lançamento.", "Quando você já consegue medir vendas ou contatos no site."],
    limitations: ["As visitas param quando a verba acaba.", "As plataformas mudam regras com frequência e recusam anúncios de alguns setores.", "Anúncio bom não compensa página lenta ou confusa."],
    example: {
      intro: "Um modelo simplificado do leilão. As fórmulas reais têm mais fatores e não são públicas por completo.",
      samples: [{ language: "TypeScript", code: `const anuncios = [
  { nome: "A", lance: 4, qualidade: 3 },
  { nome: "B", lance: 3, qualidade: 5 },
];

const pontos = (a: { lance: number; qualidade: number }) => a.lance * a.qualidade;
const [vencedor] = anuncios.toSorted((x, y) => pontos(y) - pontos(x));
console.log(\`\${vencedor.nome} vence com \${pontos(vencedor)} pontos\`);` }],
      result: "B vence com 15 pontos",
      explanation: "B oferece menos dinheiro, mas é mais relevante para a pessoa. Por isso, melhorar o anúncio e a página pode reduzir o custo.",
    },
    commonMistake: {
      title: "Mudar tudo ao mesmo tempo",
      description: "Trocar público, texto e página no mesmo dia impede saber o que causou a diferença. Altere uma coisa por vez e espere ter dados suficientes.",
    },
    related: ["metricas-de-anuncios", "rastreamento-de-conversoes", "design-responsivo"],
  },
  "metricas-de-anuncios": {
    slug: "metricas-de-anuncios",
    title: "Métricas de anúncios",
    domain: "variantes-do-programador",
    track: "trafego-pago",
    aliases: ["CTR", "CPC", "CPA", "ROAS"],
    keywords: ["clique", "impressão", "conversão", "retorno", "custo", "margem"],
    summary: "Quatro contas simples mostram se o anúncio atrai, quanto custa e se dá retorno.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Impressões", detail: "Quantas vezes o anúncio apareceu." },
        { title: "Cliques", detail: "Quantas vezes levou ao site." },
        { title: "Conversões", detail: "Quantas vezes gerou a ação desejada." },
      ],
    },
    visualCaption: "A quantidade diminui a cada etapa. As métricas mostram onde a perda é maior.",
    whatItIs: ["São razões entre os números da campanha. CTR é a taxa de cliques, CPC é o custo por clique, CPA é o custo por conversão, e ROAS é a receita dividida pelo gasto com anúncios."],
    problem: ["Totais isolados não dizem se a campanha vai bem. Quatrocentos cliques podem ser ótimos ou péssimos, conforme o que custaram e o que venderam."],
    howItWorks: [
      "CTR = cliques ÷ impressões. Indica se o anúncio desperta interesse.",
      "CPC = custo ÷ cliques.",
      "CPA = custo ÷ conversões.",
      "ROAS = receita ÷ custo. Um ROAS de 5 significa 5 reais de receita para cada real gasto.",
    ],
    whenToUse: ["Para comparar anúncios da mesma campanha.", "Para decidir onde aumentar ou cortar a verba."],
    limitations: ["O ROAS usa a receita, e não o lucro.", "Com poucas conversões, a diferença entre dois anúncios pode ser só acaso.", "Plataformas diferentes podem contar a mesma venda, cada uma para si."],
    example: {
      intro: "Calcule as métricas de uma campanha. Os valores são ilustrativos.",
      samples: [{ language: "TypeScript", code: `const campanha = {
  impressoes: 20_000, cliques: 400, conversoes: 20, custo: 600, receita: 3000,
};

const { impressoes, cliques, conversoes, custo, receita } = campanha;
console.log("CTR", ((cliques / impressoes) * 100).toFixed(1) + "%");
console.log("CPC", (custo / cliques).toFixed(2));
console.log("CPA", (custo / conversoes).toFixed(2));
console.log("ROAS", receita / custo);` }],
      result: "CTR 2.0%\nCPC 1.50\nCPA 30.00\nROAS 5",
      explanation: "Cada venda custou R$ 30 em anúncios e trouxe, em média, R$ 150 de receita. O próximo passo é descontar o custo do produto.",
    },
    commonMistake: {
      title: "Comemorar o ROAS sem olhar a margem",
      description: "Com margem de 15%, os R$ 3000 de receita deixam R$ 450, menos do que os R$ 600 gastos. Para empatar, o ROAS precisa ser 1 ÷ margem: neste caso, cerca de 6,7.",
    },
    related: ["campanhas-e-leilao", "rastreamento-de-conversoes", "probabilidade"],
  },
  "rastreamento-de-conversoes": {
    slug: "rastreamento-de-conversoes",
    title: "Rastreamento de conversões",
    domain: "variantes-do-programador",
    track: "trafego-pago",
    aliases: ["UTM", "Pixel", "Conversão", "Atribuição"],
    keywords: ["parâmetro", "URL", "evento", "LGPD", "consentimento", "analytics"],
    summary: "O código que liga uma venda no site ao anúncio que trouxe a pessoa.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Clique", detail: "O endereço leva a origem em parâmetros." },
        { title: "Visita", detail: "Com consentimento, o site registra a origem." },
        { title: "Compra", detail: "Um evento informa o valor e o número do pedido." },
      ],
    },
    visualCaption: "É a parte do tráfego pago que mais depende de programação.",
    whatItIs: ["Conversão é a ação que você quer medir, como uma compra. Parâmetros UTM são textos no endereço que identificam a origem da visita. Atribuição é decidir a qual anúncio a conversão pertence."],
    problem: ["Sem medição, a plataforma sabe que houve um clique, mas não se ele virou venda. Fica impossível saber qual anúncio merece mais verba."],
    howItWorks: [
      "O link do anúncio recebe `utm_source`, `utm_medium` e `utm_campaign`.",
      "A ferramenta de análise lê esses valores ao abrir a página.",
      "Na confirmação da compra, o site envia um evento de conversão.",
      "O número do pedido evita contar a mesma compra duas vezes.",
    ],
    whenToUse: ["Antes de gastar com a primeira campanha.", "Em links de e-mail e redes sociais, para comparar as origens."],
    limitations: ["Bloqueadores e a falta de consentimento deixam parte das conversões de fora.", "Dados de navegação podem ser pessoais. No Brasil, a LGPD exige uma base legal e informação clara.", "Modelos de atribuição diferentes dão resultados diferentes para as mesmas vendas."],
    example: {
      intro: "Monte o link de uma campanha e leia a origem do outro lado.",
      samples: [{ language: "TypeScript", code: `const link = new URL("https://loja.example/caderno");
link.searchParams.set("utm_source", "google");
link.searchParams.set("utm_medium", "cpc");
link.searchParams.set("utm_campaign", "volta-as-aulas");
console.log(link.href);

const visita = new URL(link.href).searchParams;
console.log(visita.get("utm_campaign"));` }],
      result: "https://loja.example/caderno?utm_source=google&utm_medium=cpc&utm_campaign=volta-as-aulas\nvolta-as-aulas",
      explanation: "`searchParams` cuida de caracteres especiais, como espaços e acentos. Montar o endereço juntando textos costuma gerar links quebrados.",
    },
    commonMistake: {
      title: "Colocar dados pessoais no endereço",
      description: "E-mail e telefone em parâmetros ficam no histórico, nos registros do servidor e em outras ferramentas. Use apenas nomes de campanha, sempre com a mesma grafia, porque `Google` e `google` podem aparecer como origens diferentes.",
    },
    related: ["metricas-de-anuncios", "http", "idempotencia"],
  },
} satisfies ConceptMap;
