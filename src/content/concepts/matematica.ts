import type { ConceptMap } from "../types";

export const matematica = {
  probabilidade: {
    slug: "probabilidade",
    title: "Probabilidade",
    domain: "variantes-do-programador",
    track: "matematica",
    aliases: ["Eventos independentes", "Chance"],
    keywords: ["estatística", "acaso", "falha", "disponibilidade", "risco"],
    summary: "Um número entre 0 e 1 que mede a chance de algo acontecer.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Uma requisição", detail: "1% de chance de ser lenta." },
        { title: "Nenhuma lenta em 100", detail: "0,99 multiplicado 100 vezes: 36,6%." },
        { title: "Pelo menos uma", detail: "O que falta para 100%: 63,4%." },
      ],
    },
    visualCaption: "Um caso raro se torna comum quando se repete muitas vezes.",
    whatItIs: ["Probabilidade 0 indica algo impossível, e 1, algo certo. Dois eventos são independentes quando um não muda a chance do outro."],
    problem: ["A intuição engana. Uma falha de 1% parece desprezível, mas atinge a maioria das pessoas quando uma tela depende de cem chamadas."],
    howItWorks: [
      "A chance de algo não acontecer é 1 menos a chance de acontecer.",
      "Para dois eventos independentes acontecerem juntos, multiplique as chances.",
      "Para “pelo menos um”, calcule a chance de nenhum e subtraia de 1.",
    ],
    whenToUse: ["Para estimar disponibilidade quando há várias dependências.", "Em testes A/B, jogos e simulações."],
    limitations: ["A multiplicação direta só vale para eventos independentes. Servidores no mesmo local podem falhar juntos.", "A probabilidade descreve muitas repetições e não garante o próximo resultado."],
    example: {
      intro: "Calcule dois casos comuns em sistemas. Os números são ilustrativos.",
      samples: [{ language: "TypeScript", code: `const peloMenosUma = 1 - 0.99 ** 100;
console.log((peloMenosUma * 100).toFixed(1) + "%");

const tresServicos = 0.999 ** 3;
console.log((tresServicos * 100).toFixed(1) + "%");` }],
      result: "63.4%\n99.7%",
      explanation: "Na primeira conta, 100 chamadas têm 1% de chance de lentidão cada uma. Na segunda, um sistema precisa de três serviços, cada um disponível 99,9% do tempo.",
    },
    commonMistake: {
      title: "Achar que o acaso compensa",
      description: "Depois de cinco caras seguidas, a chance de coroa continua sendo de 50%. A moeda não guarda memória dos lançamentos anteriores.",
    },
    related: ["percentis-de-latencia", "potencias-e-logaritmos", "metricas-de-anuncios"],
  },
} satisfies ConceptMap;
