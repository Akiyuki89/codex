> [!definicao]
>
> **Collation** é a regra de comparar textos em um idioma: se maiúscula conta, se acento conta e onde o "é" entra na ordem. Um índice pode ser feito com ela.

> [!analogia] Chamada na escola
>
> Na lista, "Érica" vem depois de "Eduardo", e "ANA" é a mesma "Ana". Ninguém se confunde. O computador, sem instrução, põe **todas as maiúsculas antes** e joga o "É" lá no fim.

```animacao
chamada-na-escola-mongodb
```

## A diferença

```js mongosh
db.alunos.insertMany(["Zeca", "Érica", "ana", "Ana", "Eduardo"].map(nome => ({ nome }))).acknowledged
const nomes = c => c.toArray().map(a => a.nome).join(", ")
nomes(db.alunos.find().sort({ nome: 1 }))
nomes(db.alunos.find().sort({ nome: 1 }).collation({ locale: "pt" }))
nomes(db.alunos.find({ nome: "ERICA" }).collation({ locale: "pt", strength: 1 }))
```

O resultado:

```text resposta
Ana, Eduardo, Zeca, ana, Érica
ana, Ana, Eduardo, Érica, Zeca
Érica
```

| `strength` | "ana" e "Ana" | "Erica" e "Érica" |
| --- | --- | --- |
| 1 | Iguais | Iguais |
| 2 | Iguais | Diferentes |
| 3 (padrão) | Diferentes | Diferentes |

## O índice

```js mongosh
const regra = { locale: "pt", strength: 2 }
db.alunos.createIndex({ nome: 1 }, { collation: regra })
const etapa = c => { const p = c.explain().queryPlanner.winningPlan; return p.inputStage?.stage ?? p.stage }
etapa(db.alunos.find({ nome: "ANA" }).collation(regra))
etapa(db.alunos.find({ nome: "ANA" }))
```

O resultado:

```text resposta
nome_1
IXSCAN
COLLSCAN
```

Sem pedir a collation, o índice **não serve**, e a busca também não acharia nada.

## E-mail único, sem ligar para maiúsculas

```js mongosh
db.contas.createIndex({ email: 1 }, { unique: true, collation: { locale: "en", strength: 2 } })
db.contas.insertOne({ email: "bia@exemplo.com" }).acknowledged
try { db.contas.insertOne({ email: "BIA@exemplo.com" }) } catch (e) { e.code }
```

O resultado:

```text resposta
true
11000
```

## Na coleção inteira

```js mongosh
db.createCollection("clientes", { collation: { locale: "pt", strength: 2 } }).ok
db.clientes.insertOne({ nome: "Bia" }).acknowledged
db.clientes.countDocuments({ nome: "BIA" })
```

O resultado:

```text resposta
1
true
1
```

Todas as buscas e índices passam a usar a regra, sem pedir. Só dá para escolher **ao criar** a coleção. E vale para tudo, inclusive para o `_id` de texto: `"a1"` e `"A1"` passam a ser o mesmo.

## Alternativa

Guardar também o texto preparado: `nomeBusca: "erica"`, em minúsculas e sem acento. Dá mais trabalho na gravação, funciona com um índice comum e permite buscar pelo começo, com `/^eri/`.

> [!nao] Regex ignora a collation
>
> `{ nome: /^ana/ }` não segue a regra, e o índice com collation não ajuda. Regex e collation não combinam.

> [!atencao] Números dentro de textos
>
> Com `numericOrdering: true`, "Sala 9" vem antes de "Sala 10", como uma pessoa esperaria.
