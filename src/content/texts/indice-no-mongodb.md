> [!definicao]
>
> Um **índice** é uma lista à parte, **em ordem**, com o valor de um campo e o endereço da ficha. O banco procura na lista e vai direto à ficha.

> [!analogia] Índice no fim do livro
>
> Onde fala de "vulcão"? Sem o índice, você folheia 600 páginas. Com ele: "vulcão, página 312". O preço são as páginas a mais, e alguém precisa **refazer o índice** quando o livro muda.

```animacao
indice-do-livro-mongodb
```

## Medir a diferença

```js mongosh
db.pessoas.insertMany(Array.from({ length: 50000 }, (_, i) => ({ _id: i, email: `p${i}@exemplo.com`, idade: i % 80 }))).acknowledged
const medir = filtro => {
  const e = db.pessoas.find(filtro).explain("executionStats").executionStats
  return `devolveu ${e.nReturned}, leu ${e.totalDocsExamined} fichas`
}
medir({ email: "p41234@exemplo.com" })
db.pessoas.createIndex({ email: 1 })
medir({ email: "p41234@exemplo.com" })
```

O resultado:

```text resposta
devolveu 1, leu 50000 fichas
email_1
devolveu 1, leu 1 fichas
```

De 50 mil fichas para **uma**. O [`explain`](/conceitos/explain-no-mongodb) é o que conta quantas foram lidas.

## Por que é tão rápido

A lista está em ordem e é guardada em forma de árvore, chamada **B-tree**. A cada passo, o banco descarta quase tudo. Achar um item entre 50 mil leva uns poucos passos; entre 50 milhões, um ou dois a mais.

## O preço

| Custo | Tamanho |
| --- | --- |
| Gravação | Cada ficha nova escreve também em **todos** os índices |
| Memória | O índice precisa caber nela para ser rápido |
| Disco | Costuma ir de 5% a 30% dos dados, para cada um |

```js mongosh
db.pessoas.getIndexes().map(i => i.name)
const t = db.pessoas.stats()
Object.entries(t.indexSizes).map(([nome, bytes]) => `${nome}: ${bytes > 0 ? "ocupa espaço" : "vazio"}`)
```

O resultado:

```text resposta
[ '_id_', 'email_1' ]
[ '_id_: ocupa espaço', 'email_1: ocupa espaço' ]
```

O `_id_` nasce com a coleção e não pode ser apagado.

## Quando criar

```ramos
Este campo merece um índice?
Aparece no filtro de uma tela muito usada -> Sim
É usado para ordenar uma lista grande -> Sim
A coleção tem 200 fichas -> Não faz diferença
Só um relatório por mês usa -> Provavelmente não
O campo muda a cada segundo -> Pense duas vezes
```

> [!nao] O índice existe e não é usado
>
> Filtros como `/lima$/` ou `$ne` não aproveitam a ordem da lista. Antes de comemorar, confira com o `explain`.

> [!atencao] Pouca variedade ajuda pouco
>
> Um índice em `ativo`, que é `true` em 95% das fichas, manda o banco ler quase tudo de qualquer jeito. Junte com outro campo, ou use um [índice parcial](/conceitos/indice-parcial-e-esparso).
