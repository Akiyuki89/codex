> [!definicao]
>
> No padrão **atributo**, características que mudam de ficha para ficha vão para uma **lista de pares**: nome e valor.

> [!analogia] Etiqueta de loja de tudo
>
> A TV tem polegadas. O tênis tem número. O vinho tem safra. Em vez de um formulário com 300 espaços, quase todos em branco, cada produto leva uma **etiqueta com linhas**: "polegadas: 50".

```animacao
etiqueta-de-loja-mongodb
```

## O problema

Com um campo para cada característica, seria preciso um índice para cada uma: `polegadas`, `numero`, `safra`, `voltagem`… O limite é de 64 índices por coleção, e cada um deixa a escrita mais lenta.

## A lista

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "TV", atributos: [{ n: "polegadas", v: 50 }, { n: "voltagem", v: "bivolt" }] },
  { _id: 2, nome: "Tênis", atributos: [{ n: "numero", v: 40 }, { n: "cor", v: "preto" }] },
  { _id: 3, nome: "Monitor", atributos: [{ n: "polegadas", v: 27 }, { n: "cor", v: "preto" }] }
]).acknowledged
db.produtos.createIndex({ "atributos.n": 1, "atributos.v": 1 })
```

Um índice só. Agora qualquer filtro usa ele:

```js mongosh
const ache = (n, v) => db.produtos.find({ atributos: { $elemMatch: { n, v } } }, { nome: 1 })
ache("cor", "preto")
ache("polegadas", { $gte: 40 })
ache("polegadas", { $gte: 40 }).explain().queryPlanner.winningPlan.inputStage.inputStage.stage
```

O resultado:

```text resposta
[ { _id: 2, nome: 'Tênis' }, { _id: 3, nome: 'Monitor' } ]
[ { _id: 1, nome: 'TV' } ]
IXSCAN
```

`IXSCAN` confirma o uso do índice. O [`$elemMatch`](/conceitos/elemmatch) é obrigatório: sem ele, "cor" e "50" poderiam vir de itens diferentes.

## Dois filtros

```js mongosh
db.produtos.find({ $and: [
  { atributos: { $elemMatch: { n: "cor", v: "preto" } } },
  { atributos: { $elemMatch: { n: "polegadas", v: { $lt: 30 } } } }
] }, { nome: 1 })
```

O resultado:

```text resposta
[ { _id: 3, nome: 'Monitor' } ]
```

## E o índice curinga?

O [índice curinga](/conceitos/indice-curinga) deixa as características como campos normais: `{ detalhes: { polegadas: 50 } }`, com um índice em `detalhes.$**`.

| | Lista de atributos | Índice curinga |
| --- | --- | --- |
| Ler a ficha | Precisa procurar na lista | `detalhes.polegadas` direto |
| Unidade e ordem de exibição | Cabem no item | Não cabem |
| Dois filtros juntos no índice | Um por vez | Um por vez |

> [!nao] Colocar tudo na lista
>
> Nome, preço e categoria existem em **todos** os produtos. Eles continuam como campos comuns, com os seus índices. Só o que varia vai para a lista.

> [!atencao] Combine com um campo fixo
>
> Quase sempre a pessoa já escolheu a categoria. Um índice `{ categoria: 1, "atributos.n": 1, "atributos.v": 1 }` corta a busca logo no começo.
