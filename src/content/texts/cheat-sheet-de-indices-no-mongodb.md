> [!definicao]
>
> Uma **cola** com os comandos de índice e as regras para escolher.

> [!analogia] Etiquetas de gaveta
>
> Cada tipo de coisa pede uma etiqueta: por nome, por data, por tamanho. Etiqueta demais, e ninguém acha a **gaveta**.

## Criar

```js mongosh
db.p.createIndex({ email: 1 }, { unique: true });
db.p.createIndex({ cliente: 1, em: -1 });
db.p.createIndex({ "endereco.cidade": 1 });
db.p.createIndex({ tags: 1 });
db.p.createIndex({ em: 1 }, { expireAfterSeconds: 86400 });
db.p.createIndex({ estado: 1 }, { partialFilterExpression: { estado: "aberto" }, name: "so_abertos" });
db.p.createIndex({ nome: 1 }, { collation: { locale: "pt", strength: 1 }, name: "nome_sem_acento" });
db.p.createIndex({ local: "2dsphere" });
db.p.createIndex({ titulo: "text", corpo: "text" }, { weights: { titulo: 5 }, default_language: "portuguese" });
db.p.createIndex({ "extras.$**": 1 });
db.p.createIndex({ chave: "hashed" });
```

| Tipo | Para |
| --- | --- |
| Simples | Um campo |
| Composto | Filtro e ordenação juntos |
| Multikey | Listas. É automático |
| Único | Não repetir |
| TTL | Apagar sozinho, depois de um tempo |
| Parcial | Só as fichas que importam |
| Com collation | Ignorar maiúsculas e acentos |
| 2dsphere | "Perto de mim" |
| Texto | Busca básica de palavras |
| Curinga (`$**`) | Campos que você não conhece |
| Hashed | Espalhar, na fragmentação |

## A ordem dos campos

**ESR**

```fluxo
Igualdade: cliente = 7 -> Ordenação: em, do mais novo -> Faixa: total maior que 50
```

`{ cliente: 1, em: -1, total: 1 }` serve também para filtrar **só** por `cliente`, ou por `cliente` e `em`. Não serve para filtrar só por `em`.

## Conferir

```js mongosh
const e = db.p.find({ cliente: 7 }).sort({ em: -1 }).explain("executionStats");
({ plano: e.queryPlanner.winningPlan.inputStage?.indexName, olhou: e.executionStats.totalDocsExamined, devolveu: e.executionStats.nReturned })
```

O resultado:

```text resposta
{ plano: 'cliente_1_em_-1', olhou: 0, devolveu: 0 }
```

| No explain | Quer dizer |
| --- | --- |
| `COLLSCAN` | Sem índice |
| `IXSCAN` + `FETCH` | Com índice |
| `IXSCAN` sem `FETCH` | Consulta coberta: a mais rápida |
| `EXPRESS` | Busca direta por `_id` ou por chave única |
| `SORT` | Ordenou na memória |

## Cuidar

```js mongosh
db.p.getIndexes().length;
db.p.aggregate([{ $indexStats: {} }]).toArray().map((x) => [x.name, Number(x.accesses.ops)]).length;
db.p.hideIndex("so_abertos");
db.p.unhideIndex("so_abertos");
db.p.dropIndex("so_abertos");
db.p.totalIndexSize() > 0
```

```ramos
Crio este índice?
Consulta frequente, com COLLSCAN -> Sim
Já existe um que começa com os mesmos campos -> Aumente o que existe
Campo com dois valores: ativo ou não -> Sozinho, ajuda pouco. Pense no parcial
A coleção tem 200 fichas -> Não precisa
Grava muito e lê pouco -> O mínimo possível
```

> [!nao] `{ a: 1 }` e `{ a: 1, b: 1 }`
>
> O segundo já faz o trabalho do primeiro. O repetido só ocupa memória e atrasa as gravações.

> [!atencao] Esconda antes de apagar
>
> `hideIndex` tira o índice de uso na hora, sem destruí-lo. Uma semana sem reclamações, e aí sim, `dropIndex`.
