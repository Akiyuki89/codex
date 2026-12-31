import type { ConceptMap } from "../types";

export const mongodbBase = {
  "documentos-e-colecoes": {
    slug: "documentos-e-colecoes",
    title: "Documentos e coleções",
    domain: "banco-de-dados",
    track: "mongodb",
    aliases: ["CRUD no MongoDB", "insertOne", "updateOne", "Documento BSON"],
    keywords: ["find", "deleteOne", "_id", "ObjectId", "mongosh", "JSON", "começar"],
    summary: "Um documento guarda um registro em formato parecido com JSON. Uma coleção reúne documentos.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Banco relacional", items: ["Tabela", "Linha", "Coluna"] },
        { title: "MongoDB", items: ["Coleção", "Documento", "Campo, que pode conter listas e objetos"] },
      ],
    },
    visualCaption: "Uma comparação para quem já conhece tabelas. Os modelos não são idênticos.",
    whatItIs: ["Um documento é um conjunto de campos e valores, identificado por `_id`. Documentos da mesma coleção podem ter campos diferentes, embora na prática sigam um formato comum."],
    problem: ["Dados com listas e partes opcionais precisam de várias tabelas no modelo relacional. Um documento os guarda no formato em que a aplicação já os usa."],
    howItWorks: [
      "`insertOne` grava um documento e cria o `_id`, se ele não for informado.",
      "`find` recebe um filtro e, se você quiser, os campos a devolver.",
      "`updateOne` altera campos com operadores como `$set` e `$inc`.",
      "`deleteOne` remove o primeiro documento que atende ao filtro.",
    ],
    whenToUse: ["Catálogos e perfis com campos variados.", "Dados lidos e gravados como uma unidade."],
    limitations: ["A coleção é criada na primeira gravação, até com o nome digitado errado.", "Sem regras de validação, o banco aceita campos com tipos trocados."],
    example: {
      intro: "No `mongosh`, grave dois produtos, altere um e consulte.",
      samples: [{ language: "JavaScript", external: true, code: `db.produtos.insertMany([
  { _id: 1, nome: "Caderno", preco: 20, cores: ["azul", "verde"] },
  { _id: 2, nome: "Caneta", preco: 3 },
]);

db.produtos.updateOne({ _id: 2 }, { $inc: { preco: 1 } });

db.produtos.find({ preco: { $lt: 10 } });` }],
      result: "[ { _id: 2, nome: 'Caneta', preco: 4 } ]",
      explanation: "Os documentos têm campos diferentes, e isso é permitido. `$lt` significa “menor que”.",
    },
    commonMistake: {
      title: "Trocar o documento inteiro sem querer",
      description: "`replaceOne` substitui todos os campos, exceto o `_id`. Para mudar só um, use `updateOne` com `$set`.",
      sample: { language: "JavaScript", code: `db.produtos.replaceOne({ _id: 1 }, { preco: 25 });          // perde nome e cores
db.produtos.updateOne({ _id: 1 }, { $set: { preco: 25 } }); // muda só o preço` },
    },
    related: ["modelagem-de-documentos", "pipeline-de-agregacao", "select-e-filtros"],
  },
  "modelagem-de-documentos": {
    slug: "modelagem-de-documentos",
    title: "Modelagem de documentos",
    domain: "banco-de-dados",
    track: "mongodb",
    aliases: ["Embedding", "Documentos incorporados", "Modelagem NoSQL"],
    keywords: ["referência", "coleção", "desnormalização", "16 MB", "esquema"],
    summary: "Decide o que fica no mesmo documento e o que é ligado por referência.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Incorporar", items: ["Itens dentro do pedido.", "Lidos juntos, quantidade limitada."] },
        { title: "Referenciar", items: ["Pedido guarda `clienteId`.", "Dado compartilhado ou que cresce sem limite."] },
      ],
    },
    visualCaption: "A pergunta que guia o modelo é: o que a aplicação lê junto?",
    whatItIs: ["No MongoDB, um registro é um documento que pode conter objetos e listas. Modelar é escolher entre incorporar os dados relacionados ou guardá-los em outra coleção e referenciar pelo identificador."],
    problem: ["Copiar o modelo relacional para o MongoDB obriga a buscar várias coleções para montar uma tela. Incorporar tudo cria documentos enormes e cópias difíceis de atualizar."],
    howItWorks: [
      "Liste as consultas mais frequentes da aplicação.",
      "Incorpore o que é lido junto e tem quantidade limitada.",
      "Referencie o que é compartilhado, muda sozinho ou cresce sem limite.",
      "Alterações em um único documento são atômicas, o que favorece manter juntos os dados que mudam juntos.",
    ],
    whenToUse: ["Pedido com itens, artigo com etiquetas, perfil com preferências: incorporar.", "Clientes, produtos e comentários numerosos: referenciar."],
    limitations: ["Um documento tem no máximo 16 MB.", "Dados copiados em vários documentos precisam de uma rotina que os atualize.", "O esquema é flexível, mas a aplicação ainda depende de um formato. Regras de validação ajudam."],
    example: {
      intro: "Um pedido guarda os itens e uma cópia do preço no momento da compra.",
      samples: [{ language: "JavaScript", external: true, code: `db.pedidos.insertOne({
  _id: 42,
  clienteId: 3,
  itens: [
    { produto: "Caderno", preco: 20, quantidade: 2 },
    { produto: "Caneta", preco: 3, quantidade: 1 },
  ],
});

db.pedidos.findOne(
  { "itens.produto": "Caneta" },
  { clienteId: 1 },
);` }],
      result: "{ _id: 42, clienteId: 3 }",
      explanation: "A consulta alcança o campo dentro da lista. O cliente fica por referência, porque é usado por muitos pedidos e muda por conta própria.",
    },
    commonMistake: {
      title: "Manter uma lista que cresce para sempre",
      description: "Guardar todos os comentários dentro do artigo aumenta o documento a cada comentário, até ficar lento ou atingir o limite. Use uma coleção própria com a referência ao artigo.",
    },
    related: ["normalizacao", "pipeline-de-agregacao", "jsonb"],
  },
  "pipeline-de-agregacao": {
    slug: "pipeline-de-agregacao",
    title: "Pipeline de agregação",
    domain: "banco-de-dados",
    track: "mongodb",
    aliases: ["aggregate", "Aggregation pipeline", "$group"],
    keywords: ["$match", "$sort", "$lookup", "relatório", "etapas"],
    summary: "Sequência de etapas que filtra, agrupa e transforma documentos dentro do MongoDB.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "$match", detail: "Mantém os pedidos pagos." },
        { title: "$group", detail: "Soma por cliente." },
        { title: "$sort", detail: "Ordena pelo gasto." },
      ],
    },
    visualCaption: "A saída de cada etapa é a entrada da seguinte.",
    whatItIs: ["O pipeline é uma lista de etapas passada a `aggregate`. Cada uma recebe documentos, faz uma operação e entrega o resultado à próxima."],
    problem: ["Relatórios precisam resumir muitos documentos. Trazer todos para a aplicação gastaria rede e memória. O pipeline faz o trabalho perto dos dados."],
    howItWorks: [
      "`$match` filtra e pode usar índices quando está no início.",
      "`$group` reúne documentos por `_id` e calcula acumuladores como `$sum`.",
      "`$project` escolhe e calcula campos.",
      "`$lookup` busca documentos relacionados em outra coleção.",
    ],
    whenToUse: ["Totais, médias e rankings.", "Transformar o formato dos documentos antes de devolver."],
    limitations: ["Etapas que acumulam dados têm limite de memória e podem recorrer ao disco.", "`$lookup` frequente sugere que o modelo deveria ser repensado.", "Pipelines longos ficam difíceis de testar. Construa etapa por etapa."],
    example: {
      intro: "Some os pedidos pagos de cada cliente.",
      samples: [{ language: "JavaScript", external: true, code: `db.pedidos.insertMany([
  { cliente: "Ana", total: 50, pago: true },
  { cliente: "Ana", total: 30, pago: true },
  { cliente: "Rui", total: 40, pago: true },
  { cliente: "Rui", total: 90, pago: false },
]);

db.pedidos.aggregate([
  { $match: { pago: true } },
  { $group: { _id: "$cliente", gasto: { $sum: "$total" } } },
  { $sort: { gasto: -1 } },
]);` }],
      result: "[ { _id: 'Ana', gasto: 80 }, { _id: 'Rui', gasto: 40 } ]",
      explanation: "O pedido de 90 é descartado antes do agrupamento, por não ter sido pago.",
    },
    commonMistake: {
      title: "Filtrar no fim do pipeline",
      description: "Com `$match` depois de `$group`, o banco agrupa documentos que serão descartados e pode não aproveitar o índice. Filtre o quanto antes.",
    },
    related: ["agregacao-com-group-by", "modelagem-de-documentos", "indices"],
  },
  "replica-set": {
    slug: "replica-set",
    title: "Replica set",
    domain: "banco-de-dados",
    track: "mongodb",
    aliases: ["Conjunto de réplicas", "Replicação"],
    keywords: ["primário", "secundário", "eleição", "disponibilidade", "write concern"],
    summary: "Grupo de servidores MongoDB com cópias dos mesmos dados, que elege outro primário se o atual falhar.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Primário", detail: "Recebe todas as escritas." },
        { title: "Secundários", detail: "Copiam o registro de operações." },
        { title: "Falha", detail: "A maioria elege um novo primário." },
      ],
    },
    visualCaption: "Com três membros, o grupo continua funcionando se um deles cair.",
    whatItIs: ["Um replica set é um conjunto de processos MongoDB que mantêm os mesmos dados. Um deles é o primário e recebe as escritas. Os demais, secundários, aplicam as mesmas operações em seguida."],
    problem: ["Com um só servidor, uma falha tira o sistema do ar e pode perder dados. As réplicas mantêm cópias prontas para assumir."],
    howItWorks: [
      "O primário registra cada escrita em um log de operações, o oplog.",
      "Os secundários leem o oplog e repetem as operações.",
      "Os membros trocam sinais para saber quem está ativo.",
      "Se o primário some, um secundário é eleito pela maioria dos votantes.",
    ],
    whenToUse: ["Em produção, como configuração básica.", "Quando a aplicação usa transações ou change streams, que dependem dele."],
    limitations: ["Réplica não é backup: uma exclusão acidental também é copiada.", "Ler de secundários pode devolver dados atrasados.", "Durante a eleição, as escritas falham por alguns segundos. O cliente deve tentar de novo.", "Todas as escritas passam pelo primário. Para dividi-las, existe o sharding."],
    example: {
      intro: "Confirme uma escrita só quando a maioria dos membros a tiver recebido.",
      samples: [{ language: "JavaScript", external: true, code: `db.pagamentos.insertOne(
  { pedido: 42, valor: 150 },
  { writeConcern: { w: "majority", wtimeout: 5000 } },
);` }],
      result: "{ acknowledged: true, insertedId: ObjectId('...') }",
      explanation: "Uma escrita confirmada pela maioria não é desfeita quando outro primário assume. `wtimeout` limita a espera a cinco segundos.",
    },
    commonMistake: {
      title: "Usar um número par de votantes",
      description: "Quatro membros precisam de três votos e toleram só uma falha, o mesmo que um grupo de três. Prefira números ímpares.",
    },
    related: ["transacoes", "modelagem-de-documentos", "idempotencia"],
  },
} satisfies ConceptMap;
