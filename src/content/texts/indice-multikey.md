> [!definicao]
>
> Quando o campo é uma **lista**, o índice guarda **uma entrada para cada item**. Esse índice é chamado de **multikey**.

> [!analogia] Receita em várias gavetas
>
> A receita de moqueca está na letra P, de peixe, na C, de coco, e na D, de dendê. São **três fichinhas** que levam à mesma página. Achou por qualquer uma, achou a moqueca.

```animacao
receita-em-tres-gavetas-mongodb
```

## Criar

Não há opção especial:

```js mongosh
db.receitas.insertMany([
  { nome: "Moqueca", usa: ["peixe", "coco", "dendê"] },
  { nome: "Cocada", usa: ["coco", "açúcar"] },
  { nome: "Bolo", usa: ["farinha", "açúcar"] }
]).acknowledged
db.receitas.createIndex({ usa: 1 })
const plano = db.receitas.find({ usa: "coco" }).explain("executionStats")
plano.queryPlanner.winningPlan.inputStage.isMultiKey
plano.executionStats.totalDocsExamined
```

O resultado:

```text resposta
true
2
```

Leu só as duas receitas com coco.

## Listas de fichas

```js mongosh
db.pedidos.insertMany([
  { itens: [{ produto: 1, qtd: 2 }, { produto: 5, qtd: 1 }] },
  { itens: [{ produto: 5, qtd: 9 }] }
]).acknowledged
db.pedidos.createIndex({ "itens.produto": 1, "itens.qtd": 1 })
db.pedidos.countDocuments({ itens: { $elemMatch: { produto: 5, qtd: { $gt: 5 } } } })
```

O resultado:

```text resposta
1
```

Os dois campos vêm da **mesma** lista, então pode. O [`$elemMatch`](/conceitos/elemmatch) permite ao banco usar os dois juntos no índice.

## Duas listas, não

```js mongosh
db.livros.createIndex({ autores: 1, assuntos: 1 })
db.livros.insertOne({ autores: ["Ana"], assuntos: "mar" }).acknowledged
db.livros.insertOne({ autores: ["Ana", "Beto"], assuntos: ["mar", "sol"] })
```

O resultado:

```text resposta
true
cannot index parallel arrays [assuntos] [autores]
```

Com 2 autores e 2 assuntos, seriam 4 combinações. Com 100 e 100, dez mil. O banco se recusa. A saída é um índice para cada lista.

## O tamanho cresce rápido

| Fichas | Itens em cada | Entradas no índice |
| --- | --- | --- |
| 100 mil | 3 | 300 mil |
| 100 mil | 50 | 5 milhões |
| 100 mil | 1.000 | 100 milhões |

E cada item que entra ou sai mexe no índice.

## O que não funciona

- [Consulta coberta](/conceitos/consulta-coberta-no-mongodb) pelo campo que é lista.
- Usar o índice para achar listas **iguais por inteiro**: ele só ajuda com o primeiro item, e o resto é conferido na ficha.
- Índice por posição, como `usa.0`, até existe, mas só serve para aquela posição.

> [!nao] Faixa em lista sem `$elemMatch`
>
> `{ notas: { $gt: 7, $lt: 8 } }` pode aceitar uma ficha com 5 e 10, e o índice só usa **um** dos lados. Com `$elemMatch`, usa os dois e responde certo.

> [!atencao] Uma única ficha muda tudo
>
> Basta **uma** ficha ter lista naquele campo para o índice inteiro virar multikey. Se `email` às vezes vem como lista por engano, a [validação](/conceitos/validacao-com-json-schema-no-mongodb) evita a surpresa.
