import type { ConceptMap } from "../types";

export const postgresql = {
  "tabelas-e-restricoes": {
    slug: "tabelas-e-restricoes",
    title: "Tabelas e restrições",
    domain: "banco-de-dados",
    track: "postgresql",
    aliases: ["CREATE TABLE", "Constraint", "Chave primária", "Chave estrangeira", "CHECK"],
    keywords: ["tipo de dado", "NOT NULL", "UNIQUE", "REFERENCES", "identity", "numeric", "começar"],
    summary: "A tabela define os campos e os tipos. As restrições impedem que dados inválidos sejam gravados.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "INSERT", detail: "Chega uma linha nova." },
        { title: "Restrições", detail: "O banco confere tipo e regras." },
        { title: "Resultado", detail: "Grava a linha ou devolve um erro." },
      ],
    },
    visualCaption: "A regra vale para qualquer programa que grave no banco.",
    whatItIs: ["`CREATE TABLE` declara colunas com nome e tipo. Uma restrição (constraint) é uma regra que o PostgreSQL verifica em toda gravação."],
    problem: ["Se só a aplicação confere os dados, um script, outro serviço ou um defeito pode gravar um preço negativo. No banco, a regra não tem como ser contornada por esquecimento."],
    howItWorks: [
      "`PRIMARY KEY` identifica cada linha, sem repetição nem nulos.",
      "`NOT NULL` exige um valor, e `UNIQUE` proíbe repetidos.",
      "`CHECK` testa uma condição.",
      "`REFERENCES` só aceita valores que existam na outra tabela.",
    ],
    whenToUse: ["Em toda tabela, desde a criação.", "Para regras que sempre valem, como preço positivo."],
    limitations: ["Incluir uma restrição em uma tabela grande exige verificar as linhas existentes.", "Regras que mudam com frequência ou dependem de outros sistemas ficam melhor na aplicação."],
    example: {
      intro: "Crie uma tabela de produtos e tente gravar um preço negativo. Envie um comando por vez, como faz o `psql`.",
      samples: [{ language: "SQL", code: `CREATE TABLE produtos (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome  text NOT NULL,
  preco numeric(10, 2) NOT NULL,
  CONSTRAINT preco_positivo CHECK (preco > 0)
);

INSERT INTO produtos (nome, preco) VALUES ('Caderno', 20);
INSERT INTO produtos (nome, preco) VALUES ('Caneta', -3);

SELECT id, nome, preco FROM produtos;` }],
      result: "ERROR: new row for relation \"produtos\" violates check constraint \"preco_positivo\"\n\nid | nome    | preco\n1  | Caderno | 20.00",
      explanation: "O segundo `INSERT` falha e nada dele é gravado. O `id` foi gerado pelo banco.",
    },
    commonMistake: {
      title: "Guardar dinheiro em ponto flutuante",
      description: "`real` e `double precision` são aproximados, e somas de centavos podem ficar erradas. Use `numeric` ou guarde os centavos em um inteiro.",
      sample: { language: "SQL", code: `SELECT 0.1::float8 + 0.2::float8;   -- 0.30000000000000004
SELECT 0.1::numeric + 0.2::numeric; -- 0.3` },
    },
    related: ["select-e-filtros", "transacoes", "normalizacao"],
  },
  transacoes: {
    slug: "transacoes",
    title: "Transações",
    domain: "banco-de-dados",
    track: "postgresql",
    aliases: ["ACID", "BEGIN", "COMMIT", "ROLLBACK", "Transação"],
    keywords: ["atomicidade", "isolamento", "consistência", "durabilidade", "concorrência"],
    summary: "Agrupam várias operações para que todas sejam aplicadas ou nenhuma seja.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "BEGIN", detail: "Inicia a transação." },
        { title: "Operações", detail: "Debita uma conta e credita a outra." },
        { title: "COMMIT", detail: "Confirma tudo. Com `ROLLBACK`, nada acontece." },
      ],
    },
    visualCaption: "Outras conexões não veem o estado intermediário da transferência.",
    whatItIs: ["Uma transação trata um conjunto de instruções como uma unidade. A sigla ACID resume suas garantias: atomicidade, consistência, isolamento e durabilidade."],
    problem: ["Em uma transferência, uma falha entre o débito e o crédito faria o dinheiro desaparecer. A transação garante que o banco nunca fique no meio do caminho."],
    howItWorks: [
      "`BEGIN` abre a transação.",
      "As instruções seguintes ficam visíveis só para a própria conexão.",
      "`COMMIT` torna as mudanças permanentes e visíveis.",
      "`ROLLBACK`, ou uma falha na conexão, desfaz tudo.",
    ],
    whenToUse: ["Mudanças em mais de uma linha que precisam concordar entre si.", "Ler e alterar um valor sem interferência, com o nível de isolamento ou bloqueio adequado."],
    limitations: ["O nível padrão do PostgreSQL, Read Committed, ainda permite algumas anomalias entre transações simultâneas.", "Transações longas mantêm bloqueios e atrapalham a limpeza de versões antigas.", "Não abrangem sistemas externos. Um e-mail enviado não volta com `ROLLBACK`."],
    example: {
      intro: "Uma transferência é desfeita antes da confirmação. Envie uma instrução por vez, como faz o `psql`: em algumas ferramentas, o script inteiro vai em um só envio, e o `ROLLBACK` desfaz também a criação da tabela.",
      samples: [{ language: "SQL", code: `CREATE TABLE contas (nome TEXT PRIMARY KEY, saldo INTEGER CHECK (saldo >= 0));
INSERT INTO contas VALUES ('Ana', 100), ('Rui', 0);

BEGIN;
UPDATE contas SET saldo = saldo - 30 WHERE nome = 'Ana';
UPDATE contas SET saldo = saldo + 30 WHERE nome = 'Rui';
ROLLBACK;

SELECT nome, saldo FROM contas ORDER BY nome;` }],
      result: "nome | saldo\nAna  | 100\nRui  | 0",
      explanation: "O `ROLLBACK` desfaz as duas alterações. Com `COMMIT`, os saldos seriam 70 e 30.",
    },
    commonMistake: {
      title: "Chamar um serviço externo com a transação aberta",
      description: "Enquanto a resposta não chega, os bloqueios continuam e outras operações esperam. Faça a chamada antes ou depois, e use idempotência para lidar com falhas entre as etapas.",
    },
    related: ["idempotencia", "normalizacao", "plano-de-execucao"],
  },
  "plano-de-execucao": {
    slug: "plano-de-execucao",
    title: "Plano de execução",
    domain: "banco-de-dados",
    track: "postgresql",
    aliases: ["EXPLAIN", "EXPLAIN ANALYZE", "Query plan"],
    keywords: ["otimizador", "Seq Scan", "Index Scan", "consulta lenta", "estatísticas"],
    summary: "Mostra os passos que o banco escolheu para responder a uma consulta.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Seq Scan", items: ["Lê a tabela inteira.", "Bom quando muitas linhas interessam."] },
        { title: "Index Scan", items: ["Localiza pelo índice.", "Bom quando poucas linhas interessam."] },
      ],
    },
    visualCaption: "O otimizador compara custos estimados. Seq Scan não é, por si só, um problema.",
    whatItIs: ["O plano de execução é a árvore de operações que o PostgreSQL usará em uma consulta. `EXPLAIN` mostra o plano com estimativas. `EXPLAIN ANALYZE` executa a consulta e mostra também os tempos e linhas reais."],
    problem: ["O SQL diz o que você quer, não como obter. Quando uma consulta fica lenta, o plano mostra em qual etapa o trabalho se concentra, sem precisar adivinhar."],
    howItWorks: [
      "O otimizador usa estatísticas da tabela para estimar linhas e custos.",
      "Ele compara formas de acesso e de junção e escolhe a de menor custo estimado.",
      "Na saída, as operações mais internas acontecem primeiro.",
      "Uma grande diferença entre linhas estimadas e reais indica estatísticas inadequadas.",
    ],
    whenToUse: ["Uma consulta ficou lenta.", "Confirmar se um índice novo é usado.", "Comparar duas formas de escrever a mesma consulta."],
    limitations: ["`EXPLAIN ANALYZE` executa de verdade. Em `UPDATE` ou `DELETE`, use dentro de uma transação com `ROLLBACK`.", "O plano muda conforme o volume. Teste com dados parecidos com os de produção.", "Os custos são unidades internas, não milissegundos."],
    example: {
      intro: "Com dez mil linhas e estatísticas atualizadas, a busca por chave usa o índice.",
      samples: [{ language: "SQL", code: `CREATE TABLE eventos (id INTEGER PRIMARY KEY, tipo TEXT);
INSERT INTO eventos
SELECT n, 'tipo ' || n % 5 FROM generate_series(1, 10000) AS n;
ANALYZE eventos;

EXPLAIN (COSTS OFF)
SELECT * FROM eventos WHERE id = 42;` }],
      result: "Index Scan using eventos_pkey on eventos\n  Index Cond: (id = 42)",
      explanation: "A chave primária cria o índice `eventos_pkey`. `COSTS OFF` oculta as estimativas, que variam entre ambientes.",
    },
    commonMistake: {
      title: "Criar índices antes de olhar o plano",
      description: "Cada índice encarece as escritas e pode nem ser usado. Descubra primeiro qual etapa pesa e depois confirme se o plano mudou.",
    },
    related: ["indices", "consultas-n-mais-1", "cte"],
  },
  jsonb: {
    slug: "jsonb",
    title: "JSONB",
    domain: "banco-de-dados",
    track: "postgresql",
    aliases: ["JSON no PostgreSQL"],
    keywords: ["documento", "GIN", "semiestruturado", "NoSQL", "operador"],
    summary: "Tipo do PostgreSQL que guarda documentos JSON em formato binário e permite consultá-los.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Colunas", items: ["`id`, `nome`, `preco`", "Presentes em todos os produtos."] },
        { title: "Coluna JSONB", items: ["`{\"voltagem\": 220}`", "`{\"tamanho\": \"M\"}`", "Variam por produto."] },
      ],
    },
    visualCaption: "O que é fixo vira coluna. O que varia pode ficar no documento.",
    whatItIs: ["`jsonb` guarda um valor JSON já interpretado. Permite acessar campos, verificar conteúdo e criar índices. O tipo `json` guarda o texto original e precisa interpretá-lo a cada uso."],
    problem: ["Produtos de categorias distintas têm atributos distintos. Criar uma coluna para cada um deixaria a tabela cheia de vazios. O documento acomoda a variação sem abandonar o banco relacional."],
    howItWorks: [
      "`->` devolve um campo como JSON, e `->>` devolve como texto.",
      "`@>` verifica se um documento contém outro.",
      "Um índice GIN acelera buscas de conteúdo, como as feitas com `@>`.",
      "Espaços e ordem das chaves não são preservados.",
    ],
    whenToUse: ["Atributos que variam entre registros.", "Dados recebidos de APIs externas.", "Configurações e metadados."],
    limitations: ["O banco não verifica o formato interno, a menos que você crie restrições.", "O otimizador tem poucas estatísticas sobre campos internos.", "Alterar um campo regrava o documento inteiro."],
    example: {
      intro: "Busque produtos de 220 V, atributo que nem todos têm.",
      samples: [{ language: "SQL", code: `CREATE TABLE produtos (
  id        INTEGER PRIMARY KEY,
  nome      TEXT NOT NULL,
  atributos JSONB NOT NULL
);

INSERT INTO produtos VALUES
  (1, 'Cafeteira', '{"voltagem": 220, "cor": "preta"}'),
  (2, 'Camiseta',  '{"tamanho": "M", "cor": "azul"}');

SELECT nome, atributos ->> 'cor' AS cor
FROM produtos
WHERE atributos @> '{"voltagem": 220}';` }],
      result: "nome      | cor\nCafeteira | preta",
      explanation: "A camiseta não tem `voltagem` e fica de fora sem causar erro.",
    },
    commonMistake: {
      title: "Colocar tudo em uma coluna JSONB",
      description: "Campos que existem em todos os registros perdem tipos, restrições e chaves estrangeiras. Se você filtra ou junta por ele o tempo todo, é uma coluna.",
    },
    related: ["modelagem-de-documentos", "indices", "normalizacao"],
  },
} satisfies ConceptMap;
