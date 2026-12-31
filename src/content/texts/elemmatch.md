> [!definicao]
>
> **`$elemMatch`** exige que **um mesmo item** da lista cumpra todas as condições.

> [!analogia] Chave que abre as duas portas
>
> No molho há uma chave da frente e outra do portão. "Alguém tem chave da frente? Tem. Do portão? Tem." Mas eu preciso de **uma chave só** que abra as duas. São perguntas diferentes.

```animacao
chave-das-duas-portas-mongodb
```

## O engano

```js mongosh
db.alunos.insertMany([
  { nome: "Ana", provas: [{ materia: "física", nota: 4 }, { materia: "história", nota: 9 }] },
  { nome: "Beto", provas: [{ materia: "física", nota: 9 }, { materia: "história", nota: 5 }] }
]).acknowledged
const nomes = f => db.alunos.find(f).toArray().map(a => a.nome).join(", ")
nomes({ "provas.materia": "física", "provas.nota": { $gte: 8 } })
nomes({ provas: { $elemMatch: { materia: "física", nota: { $gte: 8 } } } })
```

O resultado:

```text resposta
Ana, Beto
Beto
```

Quem foi bem em **física**?

- O primeiro trouxe a Ana. Ela tem uma prova de física (nota 4) e uma nota 9 (em história). Cada condição achou um item diferente.
- O segundo trouxe só o Beto: a mesma prova é de física **e** tem nota alta.

## Quando usar

```ramos
Quantas condições sobre os itens da lista?
Uma só -> Ponto basta: "provas.materia"
Duas ou mais, no mesmo item -> $elemMatch
Duas, em itens que podem ser diferentes -> Ponto, uma condição cada
```

## Trazer só o item

```js mongosh
db.alunos.find(
  { nome: "Beto" },
  { _id: 0, nome: 1, provas: { $elemMatch: { materia: "física" } } }
)
```

O resultado:

```text resposta
[ { nome: 'Beto', provas: [ { materia: 'física', nota: 9 } ] } ]
```

Na projeção, ele devolve o **primeiro** item que combina. Se quer todos os que combinam, use [`$filter`](/conceitos/arrays-na-agregacao) em uma agregação.

## Para mudar o item

O [`$` posicional](/conceitos/operador-posicional-no-mongodb) usa o item que o `$elemMatch` achou:

```js mongosh
db.alunos.updateOne(
  { nome: "Ana", provas: { $elemMatch: { materia: "física", nota: { $lt: 5 } } } },
  { $set: { "provas.$.recuperacao": true } }
).modifiedCount
db.alunos.findOne({ nome: "Ana" }).provas
```

O resultado:

```text resposta
1
[
  { materia: 'física', nota: 4, recuperacao: true },
  { materia: 'história', nota: 9 }
]
```

## Com números soltos

Também vale para listas sem fichas: `{ tempos: { $elemMatch: { $gt: 20, $lt: 30 } } }` pede um número só, dentro da faixa.

> [!nao] Achar que o erro vai aparecer
>
> A versão errada não dá erro. Ela traz fichas **a mais**, e os testes com poucos dados passam. Sempre que houver duas condições em uma lista, pare e pense no mesmo item.

> [!atencao] O índice composto ajuda
>
> Um índice em `{ "provas.materia": 1, "provas.nota": 1 }` só usa os dois campos juntos **com** o `$elemMatch`. Sem ele, o banco usa só o primeiro.
