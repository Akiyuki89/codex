import type { ConceptMap } from "../types";

export const performance = {
  cache: {
    slug: "cache",
    title: "Cache",
    domain: "engenharia-de-performance",
    aliases: ["Caching", "Memoização", "TTL"],
    keywords: ["invalidação", "Redis", "CDN", "latência", "expiração"],
    summary: "Guarda um resultado já calculado para responder mais rápido na próxima vez.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Consulta", detail: "Procura a chave no cache." },
        { title: "Encontrou", detail: "Devolve sem acessar a origem." },
        { title: "Não encontrou", detail: "Busca na origem e guarda com prazo." },
      ],
    },
    visualCaption: "O ganho depende da proporção de consultas que encontram o valor guardado.",
    whatItIs: ["Cache é uma cópia temporária de dados em um lugar mais rápido ou mais próximo. Existe em vários níveis: processador, memória da aplicação, serviços como Redis, CDNs e navegador."],
    problem: ["Refazer o mesmo cálculo ou consulta para cada pessoa desperdiça tempo e sobrecarrega a origem. Se o resultado muda pouco, vale guardá-lo."],
    howItWorks: [
      "Uma chave identifica o resultado, incluindo tudo o que o faz variar.",
      "Se a chave existe e não venceu, o valor é devolvido.",
      "Caso contrário, a origem é consultada e o valor é guardado.",
      "O prazo de validade (TTL) ou uma invalidação explícita remove valores antigos.",
    ],
    whenToUse: ["Dados lidos muito mais vezes do que alterados.", "Cálculos caros com entradas repetidas.", "Conteúdo estático, perto de quem acessa."],
    limitations: ["O valor pode estar desatualizado. Decida quanto atraso é aceitável.", "Quando uma chave popular vence, muitas requisições podem atingir a origem juntas.", "Cache esconde uma consulta ruim, mas não a corrige."],
    example: {
      intro: "Um cache em memória com prazo de validade.",
      samples: [{ language: "TypeScript", code: `function comCache<T>(buscar: (chave: string) => T, validadeMs: number) {
  const guardados = new Map<string, { valor: T; venceEm: number }>();

  return (chave: string, agora = Date.now()): T => {
    const item = guardados.get(chave);
    if (item && agora < item.venceEm) return item.valor;

    const valor = buscar(chave);
    guardados.set(chave, { valor, venceEm: agora + validadeMs });
    return valor;
  };
}

let consultas = 0;
const cotacao = comCache((moeda) => {
  consultas += 1;
  return \`cotação de \${moeda}\`;
}, 1000);

cotacao("USD", 0);
cotacao("USD", 500);
console.log(consultas);

cotacao("USD", 1500);
console.log(consultas);` }],
      result: "1\n2",
      explanation: "A segunda chamada usa o valor guardado. A terceira ocorre depois do prazo e volta à origem. Um cache real também precisa limitar a quantidade de itens.",
    },
    commonMistake: {
      title: "Esquecer parte do contexto na chave",
      description: "Se o resultado depende do usuário e a chave tem só o caminho, uma pessoa pode receber os dados de outra. Inclua na chave tudo o que altera a resposta.",
    },
    related: ["estrategias-de-renderizacao", "percentis-de-latencia", "consultas-n-mais-1"],
  },
  "consultas-n-mais-1": {
    slug: "consultas-n-mais-1",
    title: "Consultas N+1",
    domain: "engenharia-de-performance",
    aliases: ["N+1", "Problema N+1", "N mais 1"],
    keywords: ["ORM", "banco", "laço", "JOIN", "DataLoader", "lentidão"],
    summary: "Uma consulta traz a lista e outra é feita para cada item, multiplicando as idas ao banco.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "N+1", items: ["1 consulta para 100 pedidos.", "100 consultas para os clientes.", "Total: 101."] },
        { title: "Em lote", items: ["1 consulta para os pedidos.", "1 consulta para todos os clientes.", "Total: 2."] },
      ],
    },
    visualCaption: "Cada ida ao banco paga a latência da rede, mesmo que a consulta seja rápida.",
    whatItIs: ["O problema N+1 aparece quando o código busca N registros e depois faz uma consulta separada para completar cada um. É comum com ORMs que carregam relações quando a propriedade é acessada."],
    problem: ["Com dez itens no ambiente local, ninguém nota. Com mil em produção, e 1 ms por ida ao banco, a página gasta ao menos um segundo só esperando."],
    howItWorks: [
      "Observe quantas consultas uma requisição faz.",
      "Procure a mesma consulta repetida com ids diferentes.",
      "Reúna os ids e busque todos de uma vez, ou use uma junção.",
      "Associe os resultados em memória, com um mapa por id.",
    ],
    whenToUse: ["Suspeite dele quando o tempo cresce junto com o número de itens da página.", "Revise laços que contêm acesso a banco ou a uma API."],
    limitations: ["Uma junção com listas grandes repete dados. Às vezes, duas consultas são melhores.", "Listas de ids muito longas podem atingir limites do banco. Divida em lotes."],
    example: {
      intro: "Conte as consultas de cada abordagem com um banco simulado.",
      samples: [{ language: "TypeScript", code: `let consultas = 0;
const clientes = new Map([[1, "Ana"], [2, "Rui"]]);
const pedidos = [
  { id: 41, clienteId: 1 },
  { id: 42, clienteId: 2 },
  { id: 43, clienteId: 1 },
];

const buscarPedidos = () => (consultas++, pedidos);
const buscarCliente = (id: number) => (consultas++, clientes.get(id));
const buscarClientes = (ids: number[]) => {
  consultas++;
  return new Map(ids.map((id) => [id, clientes.get(id)]));
};

for (const pedido of buscarPedidos()) buscarCliente(pedido.clienteId);
console.log(consultas);

consultas = 0;
const lista = buscarPedidos();
const porId = buscarClientes([...new Set(lista.map((p) => p.clienteId))]);
const nomes = lista.map((p) => porId.get(p.clienteId));
console.log(consultas, nomes.join(", "));` }],
      result: "4\n2 Ana, Rui, Ana",
      explanation: "Três pedidos geram quatro consultas na primeira forma. Na segunda, seriam sempre duas, com três ou três mil pedidos.",
    },
    commonMistake: {
      title: "Trocar o laço por Promise.all",
      description: "As consultas continuam sendo N, só que simultâneas. O tempo cai, mas o banco recebe um pico de carga e as conexões podem se esgotar. Reduza a quantidade, não apenas a espera.",
      sample: { language: "TypeScript", code: `// Ainda são N consultas
await Promise.all(pedidos.map((p) => buscarCliente(p.clienteId)));` },
    },
    related: ["join", "plano-de-execucao", "complexidade-big-o"],
  },
  "percentis-de-latencia": {
    slug: "percentis-de-latencia",
    title: "Percentis de latência",
    domain: "engenharia-de-performance",
    aliases: ["p95", "p99", "Latência", "Percentil"],
    keywords: ["média", "monitoramento", "SLO", "cauda", "tempo de resposta"],
    summary: "Mostram o tempo que certa parcela das requisições não ultrapassa, o que a média esconde.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "p50", items: ["Metade respondeu em até 100 ms."] },
        { title: "p95", items: ["95% responderam em até 300 ms."] },
        { title: "p99", items: ["1% esperou mais de 2 s."] },
      ],
    },
    visualCaption: "Valores ilustrativos: a experiência típica é boa, mas uma minoria espera muito.",
    whatItIs: ["O percentil 95, ou p95, é o valor abaixo do qual ficam 95% das medições. O p50 é a mediana. Percentis altos descrevem a cauda: as respostas mais lentas."],
    problem: ["Uma média de 200 ms pode vir de todas as respostas em 200 ms ou de quase todas em 50 ms e algumas em 5 s. Só os percentis distinguem os dois casos."],
    howItWorks: [
      "Registre a duração de cada requisição.",
      "Ordene os valores ou use um histograma aproximado.",
      "Pelo método da posição mais próxima, o percentil p está na posição `teto(p / 100 × n)`.",
      "Acompanhe p50 e p95 ou p99 ao longo do tempo e compare com uma meta.",
    ],
    whenToUse: ["Definir metas de tempo de resposta.", "Comparar o antes e o depois de uma otimização.", "Encontrar lentidão que afeta só parte das pessoas."],
    limitations: ["Com poucas amostras, percentis altos são instáveis.", "Não se deve tirar a média de percentis de servidores diferentes. Junte os histogramas.", "Meça também no navegador: a rede do usuário não aparece no servidor."],
    example: {
      intro: "Dez medições em milissegundos, com uma muito lenta.",
      samples: [{ language: "TypeScript", code: `function percentil(valores: number[], p: number): number {
  const ordenados = [...valores].sort((a, b) => a - b);
  return ordenados[Math.ceil((p / 100) * ordenados.length) - 1];
}

const duracoes = [90, 95, 100, 100, 105, 110, 110, 120, 130, 2040];
const media = duracoes.reduce((soma, valor) => soma + valor, 0) / duracoes.length;

console.log("média", media);
console.log("p50", percentil(duracoes, 50));
console.log("p95", percentil(duracoes, 95));` }],
      result: "média 300\np50 105\np95 2040",
      explanation: "Nenhuma requisição levou perto de 300 ms. A mediana descreve o caso comum, e o p95 revela o problema.",
    },
    commonMistake: {
      title: "Otimizar sem medir antes",
      description: "Sem uma referência, não há como saber se a mudança ajudou nem se atacou a parte certa. Registre os percentis, mude uma coisa por vez e compare sob carga parecida.",
    },
    related: ["cache", "complexidade-big-o", "consultas-n-mais-1"],
  },
} satisfies ConceptMap;
