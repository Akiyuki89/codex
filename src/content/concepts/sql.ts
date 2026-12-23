import type { ConceptMap } from "../types";

export const sql = {
  "select-e-filtros": {
    slug: "select-e-filtros",
    title: "SELECT e filtros",
    domain: "banco-de-dados",
    track: "sql",
    aliases: ["SELECT", "WHERE", "ORDER BY", "LIMIT"],
    keywords: ["consulta", "coluna", "linha", "filtro", "ordenar", "NULL", "começar"],
    summary: "A consulta básica: escolher colunas, filtrar linhas e ordenar o resultado.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "FROM", detail: "De qual tabela vêm os dados." },
        { title: "WHERE", detail: "Quais linhas ficam." },
        { title: "SELECT e ORDER BY", detail: "Quais colunas aparecem e em que ordem." },
      ],
    },
    visualCaption: "O banco filtra antes de montar as colunas, embora o SELECT seja escrito primeiro.",
    whatItIs: ["Uma tabela tem colunas, que definem os campos, e linhas, que são os registros. `SELECT` lê esses dados e devolve um resultado também em forma de tabela, sem alterar nada."],
    problem: ["Trazer a tabela inteira para procurar no programa desperdiça tempo e memória. Com filtros, o banco devolve só o que interessa."],
    howItWorks: [
      "`SELECT nome, preco` escolhe as colunas.",
      "`WHERE preco < 50` mantém as linhas em que a condição é verdadeira.",
      "`AND`, `OR` e `IN` combinam condições.",
      "`ORDER BY preco DESC` ordena do maior para o menor, e `LIMIT` restringe a quantidade.",
    ],
    whenToUse: ["Toda leitura de dados começa por aqui.", "Para conferir quais linhas serão atingidas antes de um `UPDATE` ou `DELETE`."],
    limitations: ["Sem `ORDER BY`, a ordem das linhas não é garantida.", "`LIMIT` não existe em todos os bancos. O SQL Server, por exemplo, usa `TOP`.", "Filtrar uma tabela grande sem índice obriga o banco a ler todas as linhas."],
    example: {
      intro: "Liste os produtos disponíveis que custam menos de 50, do mais caro para o mais barato.",
      samples: [{ language: "SQL", code: `CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome VARCHAR(80), preco INTEGER, estoque INTEGER);

INSERT INTO produtos VALUES
  (1, 'Caderno', 20, 12),
  (2, 'Mochila', 150, 3),
  (3, 'Caneta', 3, 0),
  (4, 'Estojo', 35, 7);

SELECT nome, preco
FROM produtos
WHERE preco < 50 AND estoque > 0
ORDER BY preco DESC;` }],
      result: "nome    | preco\nEstojo  | 35\nCaderno | 20",
      explanation: "A mochila sai pelo preço, e a caneta, pelo estoque.",
    },
    commonMistake: {
      title: "Comparar com NULL usando =",
      description: "`NULL` significa valor desconhecido, e qualquer comparação com ele também é desconhecida. A condição nunca é verdadeira. Use `IS NULL`.",
      sample: { language: "SQL", code: `SELECT * FROM clientes WHERE telefone = NULL;  -- não devolve nada
SELECT * FROM clientes WHERE telefone IS NULL; -- sem telefone` },
    },
    related: ["join", "agregacao-com-group-by", "indices"],
  },
  join: {
    slug: "join",
    title: "JOIN",
    domain: "banco-de-dados",
    track: "sql",
    aliases: ["INNER JOIN", "LEFT JOIN", "Junção"],
    keywords: ["tabelas", "chave estrangeira", "relacionamento", "consulta"],
    summary: "Combina linhas de duas tabelas a partir de uma condição, em geral uma chave em comum.",
    visual: "tabelas",
    visualCaption: "O número do cliente no pedido 42 leva à linha da cliente Bia.",
    whatItIs: ["`JOIN` une linhas de tabelas diferentes em um só resultado. `INNER JOIN` mantém apenas as que têm par. `LEFT JOIN` mantém todas as da esquerda e preenche com `NULL` quando não há par."],
    problem: ["Em um banco relacional, clientes e pedidos ficam em tabelas separadas para não repetir dados. A junção reúne as informações na hora da consulta."],
    howItWorks: [
      "`FROM` indica a primeira tabela, e `JOIN` indica a segunda.",
      "`ON` define a condição que liga as linhas.",
      "Uma linha com vários pares aparece uma vez para cada par.",
      "O banco escolhe o algoritmo de junção conforme o tamanho das tabelas e os índices.",
    ],
    whenToUse: ["Mostrar dados relacionados, como pedidos com o nome do cliente.", "Encontrar ausências, como clientes sem pedidos, com `LEFT JOIN`."],
    limitations: ["Junções grandes sem índice adequado podem ser lentas.", "Juntar duas relações de muitos itens multiplica linhas e distorce somas.", "Sem condição de ligação, o resultado combina todas as linhas com todas."],
    example: {
      intro: "Liste todos os clientes com seus pedidos, inclusive quem não comprou.",
      samples: [{ language: "SQL", code: `CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome VARCHAR(80));
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total INTEGER);

INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Rui');
INSERT INTO pedidos VALUES (41, 1, 50), (42, 1, 30);

SELECT c.nome, p.id AS pedido
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
ORDER BY c.nome, p.id;` }],
      result: "nome | pedido\nAna  | 41\nAna  | 42\nRui  | NULL",
      explanation: "Ana aparece duas vezes porque tem dois pedidos. Com `INNER JOIN`, Rui não apareceria.",
    },
    commonMistake: {
      title: "Filtrar a tabela da direita no WHERE",
      description: "Para quem não tem pedido, `p.total` é `NULL`, e a comparação descarta a linha. O `LEFT JOIN` acaba se comportando como `INNER JOIN`. Coloque o filtro no `ON`.",
      sample: { language: "SQL", code: `-- Rui desaparece do resultado
SELECT c.nome, p.id
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.total > 40;` },
    },
    related: ["normalizacao", "indices", "agregacao-com-group-by"],
  },
  "agregacao-com-group-by": {
    slug: "agregacao-com-group-by",
    title: "Agregação com GROUP BY",
    domain: "banco-de-dados",
    track: "sql",
    aliases: ["GROUP BY", "HAVING", "Agregação"],
    keywords: ["COUNT", "SUM", "AVG", "relatório", "total"],
    summary: "Agrupa linhas com o mesmo valor e calcula totais, contagens e médias de cada grupo.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "WHERE", detail: "Filtra as linhas." },
        { title: "GROUP BY", detail: "Forma um grupo por cliente." },
        { title: "HAVING", detail: "Filtra os grupos já calculados." },
      ],
    },
    visualCaption: "WHERE age antes do agrupamento. HAVING age depois.",
    whatItIs: ["`GROUP BY` reúne linhas que têm os mesmos valores nas colunas indicadas. Funções como `COUNT`, `SUM` e `AVG` produzem um resultado por grupo."],
    problem: ["Perguntas como “quanto cada cliente gastou” resumem muitas linhas em poucas. Fazer isso na aplicação exigiria transferir todas elas pela rede."],
    howItWorks: [
      "`WHERE` descarta linhas antes do agrupamento.",
      "`GROUP BY` forma os grupos.",
      "As funções de agregação são calculadas em cada grupo.",
      "`HAVING` descarta grupos, e `ORDER BY` ordena o resultado.",
    ],
    whenToUse: ["Relatórios por período, categoria ou cliente.", "Encontrar duplicatas, com `HAVING COUNT(*) > 1`."],
    limitations: ["O detalhe de cada linha se perde. Para mantê-lo ao lado do total, use funções de janela.", "`COUNT(coluna)` ignora valores nulos. `COUNT(*)` conta todas as linhas.", "Agregar tabelas enormes a cada acesso pode exigir resultados pré-calculados."],
    example: {
      intro: "Mostre clientes que gastaram mais de 60 no total.",
      samples: [{ language: "SQL", code: `CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente VARCHAR(80), total INTEGER);

INSERT INTO pedidos VALUES
  (1, 'Ana', 50), (2, 'Ana', 30), (3, 'Rui', 40), (4, 'Bia', 90);

SELECT cliente, COUNT(*) AS pedidos, SUM(total) AS gasto
FROM pedidos
GROUP BY cliente
HAVING SUM(total) > 60
ORDER BY gasto DESC;` }],
      result: "cliente | pedidos | gasto\nBia     | 1       | 90\nAna     | 2       | 80",
      explanation: "Rui forma um grupo com total 40, descartado pelo `HAVING`.",
    },
    commonMistake: {
      title: "Selecionar uma coluna fora do agrupamento",
      description: "Um grupo pode ter vários valores de `id`, e o banco não sabe qual mostrar. O PostgreSQL recusa a consulta. Outros bancos podem devolver um valor qualquer.",
      sample: { language: "SQL", code: `SELECT cliente, id, SUM(total)
FROM pedidos
GROUP BY cliente;` },
    },
    related: ["join", "cte", "pipeline-de-agregacao"],
  },
  cte: {
    slug: "cte",
    title: "Expressões de tabela comuns (CTE)",
    domain: "banco-de-dados",
    track: "sql",
    aliases: ["CTE", "WITH", "Common Table Expression", "Consulta recursiva"],
    keywords: ["subconsulta", "recursão", "hierarquia", "legibilidade"],
    summary: "Dão nome a uma consulta intermediária para usá-la logo em seguida.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "WITH gastos", detail: "Soma os pedidos por cliente." },
        { title: "Consulta principal", detail: "Lê `gastos` como se fosse uma tabela." },
        { title: "Resultado", detail: "Clientes acima da média." },
      ],
    },
    visualCaption: "Cada etapa ganha um nome, e a consulta pode ser lida de cima para baixo.",
    whatItIs: ["Uma CTE, criada com `WITH`, é um resultado nomeado que existe apenas durante uma instrução. A versão recursiva pode se referir a si mesma e percorrer hierarquias."],
    problem: ["Subconsultas aninhadas obrigam a ler de dentro para fora, e um mesmo cálculo pode se repetir. A CTE separa as etapas e permite reutilizá-las."],
    howItWorks: [
      "`WITH nome AS (...)` define a etapa.",
      "A consulta seguinte usa o nome no `FROM` ou no `JOIN`.",
      "É possível declarar várias, separadas por vírgula, e uma pode usar a anterior.",
      "`WITH RECURSIVE` combina um ponto de partida com um passo repetido até não haver linhas novas.",
    ],
    whenToUse: ["Consultas com várias etapas.", "Um mesmo resultado intermediário usado mais de uma vez.", "Hierarquias, como categorias dentro de categorias."],
    limitations: ["Não é, por si só, uma otimização. Dependendo do banco e da versão, o resultado pode ser guardado ou incorporado à consulta.", "Não persiste entre instruções. Para isso, use uma visão ou tabela temporária.", "Uma recursão sem condição de parada pode não terminar."],
    example: {
      intro: "Encontre quem gastou acima da média dos clientes.",
      samples: [{ language: "SQL", code: `CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente VARCHAR(80), total INTEGER);

INSERT INTO pedidos VALUES
  (1, 'Ana', 50), (2, 'Ana', 30), (3, 'Rui', 40), (4, 'Bia', 90);

WITH gastos AS (
  SELECT cliente, SUM(total) AS gasto
  FROM pedidos
  GROUP BY cliente
)
SELECT cliente, gasto
FROM gastos
WHERE gasto > (SELECT AVG(gasto) FROM gastos)
ORDER BY gasto DESC;` }],
      result: "cliente | gasto\nBia     | 90\nAna     | 80",
      explanation: "A média de 80, 40 e 90 é 70. `gastos` é usada duas vezes sem repetir o cálculo no texto da consulta.",
    },
    commonMistake: {
      title: "Criar uma etapa para cada detalhe",
      description: "Dez CTEs de uma linha cansam tanto quanto subconsultas aninhadas. Nomeie etapas que tenham significado próprio.",
    },
    related: ["agregacao-com-group-by", "join", "plano-de-execucao"],
  },
  normalizacao: {
    slug: "normalizacao",
    title: "Normalização",
    domain: "banco-de-dados",
    track: "sql",
    aliases: ["Formas normais", "3FN", "1FN"],
    keywords: ["modelagem", "redundância", "chave primária", "chave estrangeira", "desnormalização"],
    summary: "Organiza as tabelas para que cada informação seja guardada em um só lugar.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Antes", items: ["`pedido 1 | Ana | Recife`", "`pedido 2 | Ana | Recife`", "A cidade se repete."] },
        { title: "Depois", items: ["`cliente 1 | Ana | Recife`", "`pedido 1 | cliente 1`", "`pedido 2 | cliente 1`"] },
      ],
    },
    visualCaption: "Se Ana mudar de cidade, a versão normalizada altera uma única linha.",
    whatItIs: ["Normalizar é dividir os dados em tabelas de modo que cada coluna dependa da chave da sua tabela, e só dela. As formas normais são regras progressivas para chegar a isso."],
    problem: ["Quando o mesmo dado aparece em várias linhas, uma alteração incompleta deixa versões contraditórias. Excluir o último pedido também poderia apagar o único registro do cliente."],
    howItWorks: [
      "Primeira forma: cada campo guarda um valor, sem listas nem colunas repetidas.",
      "Segunda forma: nenhuma coluna depende de apenas parte de uma chave composta.",
      "Terceira forma: colunas comuns não dependem de outras colunas comuns.",
      "Chaves estrangeiras ligam as tabelas e impedem referências inexistentes.",
    ],
    whenToUse: ["Ponto de partida para sistemas que gravam e alteram dados o tempo todo.", "Dados compartilhados por várias partes da aplicação."],
    limitations: ["Mais tabelas significam mais junções nas leituras.", "Relatórios podem se beneficiar de cópias desnormalizadas, desde que haja uma forma de mantê-las atualizadas.", "Nem toda repetição é redundância. O preço no momento da compra deve ficar no pedido."],
    example: {
      intro: "Com clientes em tabela própria, uma atualização vale para todos os pedidos.",
      samples: [{ language: "SQL", code: `CREATE TABLE clientes (
  id     INTEGER PRIMARY KEY,
  nome   VARCHAR(80) NOT NULL,
  cidade VARCHAR(80) NOT NULL
);
CREATE TABLE pedidos (
  id         INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes (id)
);

INSERT INTO clientes VALUES (1, 'Ana', 'Recife');
INSERT INTO pedidos VALUES (1, 1), (2, 1);

UPDATE clientes SET cidade = 'Olinda' WHERE id = 1;

SELECT p.id, c.nome, c.cidade
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
ORDER BY p.id;` }],
      result: "id | nome | cidade\n1  | Ana  | Olinda\n2  | Ana  | Olinda",
      explanation: "Uma linha alterada, dois pedidos corretos. Não há como um deles ficar com a cidade antiga.",
    },
    commonMistake: {
      title: "Guardar uma lista em uma coluna de texto",
      description: "Com `'1,5,9'` em uma coluna, o banco não consegue garantir que os itens existam nem buscar com eficiência. Crie uma tabela de ligação com uma linha por item.",
    },
    related: ["join", "modelagem-de-documentos", "transacoes"],
  },
} satisfies ConceptMap;
