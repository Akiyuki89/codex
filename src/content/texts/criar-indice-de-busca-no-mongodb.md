> [!definicao]
>
> Um **índice de busca** é uma cópia organizada dos textos, feita para procurar palavras. Você diz quais **campos** entram e como tratar cada um. Isso se chama **mapeamento**.

> [!analogia] Fichário da videoteca
>
> Dá para fazer uma ficha com **tudo** de cada filme: até o código de barras. Ou só com título, elenco e sinopse. O fichário menor cabe na gaveta, e achar é mais rápido.

```animacao
fichario-da-videoteca-mongodb
```

```js mongosh
db.filmes.insertMany([
  { titulo: "O Mar Azul", ano: 2020, sinopse: "Um pescador perde o barco", interno: "lote 7" },
  { titulo: "Noite Fria", ano: 2023, sinopse: "Um crime na montanha", interno: "lote mar 9" }
]).acknowledged
```

## Dinâmico, para começar

```js mongosh
db.filmes.createSearchIndex("tudo", { mappings: { dynamic: true } })
```

O resultado:

```text resposta
tudo
```

Todo campo de texto, número ou data entra sozinho. É ótimo para experimentar.

## Estático, para valer

```js mongosh
db.filmes.createSearchIndex("filmes", {
  mappings: {
    dynamic: false,
    fields: {
      titulo: { type: "string", analyzer: "lucene.portuguese" },
      sinopse: { type: "string", analyzer: "lucene.portuguese" },
      ano: { type: "number" }
    }
  }
})
```

O resultado:

```text resposta
filmes
```

## Esperar

O comando volta na hora, mas o índice ainda está sendo feito:

```js mongosh
db.filmes.getSearchIndexes().map((i) => ({ nome: i.name, status: i.status, pronto: i.queryable }))
```

O resultado:

```text resposta
[
  { nome: 'tudo', status: 'READY', pronto: true },
  { nome: 'filmes', status: 'READY', pronto: true }
]
```

`queryable: true` quer dizer que já responde. Em uma coleção grande, isso leva de minutos a horas.

## A diferença

A palavra "mar" está no título de um filme e em um campo **interno** do outro:

```js mongosh
const buscar = (indice) => db.filmes.aggregate([{ $search: { index: indice, text: { query: "mar", path: { wildcard: "*" } } } }]).toArray().map((f) => f.titulo);
buscar("tudo")
buscar("filmes")
buscar("fimles")
```

O resultado:

```text resposta
[ 'Noite Fria', 'O Mar Azul' ]
[ 'O Mar Azul' ]
[]
```

O dinâmico trouxe um filme pelo número do lote. O estático, não. E, na última linha, o nome do índice está **errado**: lista vazia, sem nenhum erro.

| | Dinâmico | Estático |
| --- | --- | --- |
| Tamanho | Maior | Menor |
| Campo novo | Entra sozinho | Você acrescenta |
| Controle | Pouco | Por campo |
| Bom para | Testar | Produção |

## Mudar e apagar

```js exemplo
db.filmes.updateSearchIndex("filmes", { mappings: { dynamic: false, fields: { /* … */ } } })
db.filmes.dropSearchIndex("tudo")
```

Na mudança, o índice é **refeito ao lado**, e o antigo responde enquanto isso. Não há parada.

> [!nao] Busca vazia sem erro
>
> As três causas de sempre: nome do índice errado, índice que ainda não está `queryable`, ou campo que não está no mapeamento. Confira nessa ordem.

> [!atencao] Chame de `default`
>
> Se o índice se chamar `default`, dá para omitir o `index` no `$search`. Para mais de um, dê nomes com sentido e escreva sempre.
