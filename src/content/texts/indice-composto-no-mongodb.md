> [!definicao]
>
> O **índice composto** guarda **dois ou mais campos** juntos. A lista é ordenada pelo primeiro; dentro de cada valor, pelo segundo; e assim por diante.

> [!analogia] Lista telefônica
>
> Ela vem por **cidade**, e dentro da cidade por **sobrenome**. "Lima, em Santos" é rápido. "Todos de Santos" também. Mas "todos os Lima do Brasil" obriga a abrir cidade por cidade.

```animacao
lista-por-cidade-mongodb
```

## Criar

```js mongosh
db.pessoas.insertMany(Array.from({ length: 20000 }, (_, i) => ({
  cidade: ["Santos", "Recife", "Natal", "Belém"][i % 4],
  sobrenome: "S" + (i % 500), idade: 18 + (i % 60)
}))).acknowledged
db.pessoas.createIndex({ cidade: 1, sobrenome: 1 })
```

## O que ele atende

```js mongosh
const medir = filtro => {
  const e = db.pessoas.find(filtro).explain("executionStats").executionStats
  return `devolveu ${e.nReturned}, leu ${e.totalKeysExamined} chaves e ${e.totalDocsExamined} fichas`
}
medir({ cidade: "Santos", sobrenome: "S12" })
medir({ cidade: "Santos" })
medir({ sobrenome: "S12" })
```

O resultado:

```text resposta
devolveu 40, leu 40 chaves e 40 fichas
devolveu 5000, leu 5000 chaves e 5000 fichas
devolveu 40, leu 0 chaves e 20000 fichas
```

- Os dois campos: leu só o que devolveu.
- Só o primeiro: também.
- Só o segundo: o índice **não serviu**, e o banco leu tudo.

## A regra do começo

Um índice `{ a: 1, b: 1, c: 1 }` atende às buscas por:

| Busca por | Usa o índice? |
| --- | --- |
| `a` | Sim |
| `a` e `b` | Sim |
| `a`, `b` e `c` | Sim |
| `a` e `c` | Em parte: `a` corta, `c` só é conferido |
| `b`, ou `c`, ou os dois | Não |

Esses começos são chamados de **prefixos**. Por causa deles, com `{ cidade: 1, sobrenome: 1 }`, o índice `{ cidade: 1 }` fica sobrando. Pode apagar.

A ordem dos campos **no filtro** não importa. Só a ordem no índice.

## Direção

Para ordenar por dois campos, o índice precisa bater, ou ser o espelho exato:

```js mongosh
const temSort = o => JSON.stringify(db.pessoas.find().sort(o).explain().queryPlanner.winningPlan).includes('"SORT"')
temSort({ cidade: 1, sobrenome: 1 })
temSort({ cidade: -1, sobrenome: -1 })
temSort({ cidade: 1, sobrenome: -1 })
```

O resultado:

```text resposta
false
false
true
```

`false` quer dizer que não precisou ordenar. O último misturou os sentidos, e o banco teve de ordenar na memória. Se a sua tela pede isso, crie `{ cidade: 1, sobrenome: -1 }`.

> [!nao] "O campo mais variado vem primeiro"
>
> Essa dica antiga engana. O que decide a ordem é **como** cada campo é usado: igualdade, ordenação ou faixa. É a [regra ESR](/conceitos/regra-esr).

> [!atencao] Até 32 campos
>
> Esse é o limite, e quase ninguém precisa de mais de quatro ou cinco. Cada campo a mais engorda a lista inteira.
