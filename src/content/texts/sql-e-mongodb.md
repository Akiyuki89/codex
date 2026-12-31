> [!definicao]
>
> Uma **tabela de tradução** entre SQL e MongoDB, com a mesma pergunta dos dois lados.

> [!analogia] Dicionário de viagem
>
> "Onde fica a estação?" tem tradução exata. "Saudade", não. Para os comandos, o dicionário resolve. Para o **jeito de organizar** os dados, é preciso conhecer o lugar.

## Palavras

| SQL | MongoDB |
| --- | --- |
| Banco | Banco |
| Tabela | Coleção |
| Linha | Documento |
| Coluna | Campo |
| Chave primária | `_id` |
| JOIN | Embutir, ou `$lookup` |
| GROUP BY | `$group` |
| HAVING | `$match` depois do `$group` |
| View | View |
| Trigger | Change stream, ou trigger do Atlas |
| EXPLAIN | `.explain("executionStats")` |

## Criar e gravar

```sql exemplo
INSERT INTO pessoas (nome, idade, cidade) VALUES ('Ana', 31, 'Recife');
UPDATE pessoas SET cidade = 'Natal' WHERE nome = 'Ana';
UPDATE pessoas SET idade = idade + 1;
DELETE FROM pessoas WHERE idade < 18;
CREATE INDEX ON pessoas (cidade, idade DESC);
```

```js mongosh
db.pessoas.insertOne({ nome: "Ana", idade: 31, cidade: "Recife" });
db.pessoas.updateMany({ nome: "Ana" }, { $set: { cidade: "Natal" } });
db.pessoas.updateMany({}, { $inc: { idade: 1 } });
db.pessoas.deleteMany({ idade: { $lt: 18 } });
db.pessoas.createIndex({ cidade: 1, idade: -1 });
```

O `UPDATE` do SQL muda **todas** as que servem. O parecido é `updateMany`: o `updateOne` para na primeira.

## Perguntar

| SQL | MongoDB |
| --- | --- |
| `SELECT * FROM p` | `db.p.find()` |
| `SELECT nome FROM p` | `db.p.find({}, { nome: 1, _id: 0 })` |
| `WHERE idade > 30` | `{ idade: { $gt: 30 } }` |
| `WHERE a = 1 AND b = 2` | `{ a: 1, b: 2 }` |
| `WHERE a = 1 OR b = 2` | `{ $or: [{ a: 1 }, { b: 2 }] }` |
| `WHERE cidade IN ('A', 'B')` | `{ cidade: { $in: ["A", "B"] } }` |
| `WHERE nome LIKE 'An%'` | `{ nome: /^An/ }` |
| `WHERE x IS NULL` | `{ x: null }` (também pega quem não tem o campo) |
| `ORDER BY idade DESC` | `.sort({ idade: -1 })` |
| `LIMIT 10 OFFSET 20` | `.skip(20).limit(10)` |
| `SELECT DISTINCT cidade` | `db.p.distinct("cidade")` |
| `SELECT COUNT(*)` | `db.p.countDocuments()` |

## Agrupar e juntar

```sql exemplo
SELECT c.nome, SUM(v.total) AS soma
FROM vendas v JOIN clientes c ON c.id = v.cliente
WHERE v.estado = 'pago'
GROUP BY c.nome
HAVING SUM(v.total) > 100
ORDER BY soma DESC;
```

```js mongosh
db.clientes.insertMany([{ _id: 1, nome: "Ana" }, { _id: 2, nome: "Beto" }]).acknowledged;
db.vendas.insertMany([
  { cliente: 1, total: 90, estado: "pago" }, { cliente: 1, total: 60, estado: "pago" },
  { cliente: 2, total: 40, estado: "pago" }, { cliente: 2, total: 500, estado: "aberto" },
]).acknowledged
```

```js mongosh
db.vendas.aggregate([
  { $match: { estado: "pago" } },
  { $group: { _id: "$cliente", soma: { $sum: "$total" } } },
  { $match: { soma: { $gt: 100 } } },
  { $lookup: { from: "clientes", localField: "_id", foreignField: "_id", as: "c" } },
  { $project: { _id: 0, nome: { $first: "$c.nome" }, soma: 1 } },
  { $sort: { soma: -1 } },
])
```

O resultado:

```text resposta
[ { soma: 150, nome: 'Ana' } ]
```

Repare na ordem: **agrupar primeiro** e juntar depois faz um `$lookup` por cliente, e não um por venda.

## Transação

```sql exemplo
BEGIN; UPDATE contas SET saldo = saldo - 10 WHERE id = 1; UPDATE contas SET saldo = saldo + 10 WHERE id = 2; COMMIT;
```

```js exemplo
const s = db.getMongo().startSession();
s.withTransaction(() => {
  const contas = s.getDatabase("loja").contas;
  contas.updateOne({ _id: 1 }, { $inc: { saldo: -10 } });
  contas.updateOne({ _id: 2 }, { $inc: { saldo: 10 } });
});
```

```ramos
A tradução ficou cheia de $lookup?
Um em relatório, à noite -> Normal
Um em cada tela -> As fichas foram desenhadas como tabelas. Embuta o que se lê junto
Quase tudo é $lookup -> Talvez um banco relacional sirva melhor
```

> [!nao] Uma coleção por tabela
>
> É o erro número um de quem chega do SQL. Sete tabelas de um pedido viram **uma** ficha de pedido. Comece por [Do SQL para documentos](/conceitos/do-sql-para-documentos).

> [!atencao] Um tradutor à mão
>
> O Compass exporta a consulta para a sua linguagem, e o Relational Migrator converte consultas SQL. Confira sempre o resultado.
