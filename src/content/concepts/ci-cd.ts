import type { ConceptMap } from "../types";

export const ciCd = {
  "integracao-e-entrega-continuas": {
    slug: "integracao-e-entrega-continuas",
    title: "Integração e entrega contínuas",
    domain: "ci-cd",
    aliases: ["Integração contínua", "Entrega contínua", "Continuous integration", "Continuous delivery", "Pipeline de CI"],
    keywords: ["CI", "CD", "pipeline", "deploy", "automação", "testes"],
    summary: "Cada mudança é integrada, testada e preparada para publicação por um processo automático.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Integração contínua (CI)", items: ["Integra mudanças pequenas com frequência", "Compila e testa cada uma", "Responde: funciona junto com o resto?"] },
        { title: "Entrega contínua (CD)", items: ["Gera um pacote pronto para publicar", "Leva o mesmo pacote de um ambiente a outro", "Responde: dá para publicar agora?"] },
      ],
    },
    visualCaption: "CD também pode significar implantação contínua, em que a publicação dispensa aprovação manual.",
    whatItIs: ["CI é a prática de integrar o trabalho de todos com frequência e verificar cada integração de forma automática. CD mantém o resultado sempre pronto para ser publicado."],
    problem: ["Quando a integração e a publicação são raras, cada uma junta muitas mudanças. Fica difícil saber qual causou a falha, e o processo manual varia conforme quem o executa."],
    howItWorks: [
      "Um envio ao repositório dispara o pipeline.",
      "As etapas rápidas vêm antes, para a falha aparecer cedo.",
      "Uma etapa que falha impede as que dependem dela.",
      "O pacote aprovado é guardado e publicado sem ser recompilado.",
    ],
    whenToUse: ["Qualquer projeto com testes automatizados e mais de uma pessoa.", "Sistemas publicados com frequência."],
    limitations: ["O pipeline só encontra o que os testes verificam.", "Testes lentos ou instáveis levam as pessoas a ignorar as falhas.", "A automação tem acesso à produção. Proteja-a como tal."],
    example: {
      intro: "Um pipeline mínimo: as etapas rodam em ordem e param na primeira falha.",
      samples: [{ language: "TypeScript", code: `type Etapa = { nome: string; executar: () => boolean };

function rodarPipeline(etapas: Etapa[]): boolean {
  let falhou = false;
  for (const { nome, executar } of etapas) {
    if (falhou) {
      console.log(\`\${nome}: ignorada\`);
      continue;
    }
    falhou = !executar();
    console.log(\`\${nome}: \${falhou ? "falhou" : "ok"}\`);
  }
  return !falhou;
}

const publicado = rodarPipeline([
  { nome: "lint", executar: () => true },
  { nome: "testes", executar: () => 2 + 2 === 5 },
  { nome: "publicação", executar: () => true },
]);
console.log(publicado ? "versão no ar" : "nada foi publicado");` }],
      result: "lint: ok\ntestes: falhou\npublicação: ignorada\nnada foi publicado",
      explanation: "O teste com defeito barrou a publicação. Ferramentas reais fazem o mesmo e ainda executam em paralelo as etapas independentes.",
    },
    commonMistake: {
      title: "Recompilar para cada ambiente",
      description: "Se homologação e produção recebem pacotes diferentes, o que foi testado não é o que foi publicado. Gere um pacote só e mude apenas a configuração.",
    },
    related: ["workflow-do-github-actions", "gitops", "pull-requests"],
  },
} satisfies ConceptMap;
