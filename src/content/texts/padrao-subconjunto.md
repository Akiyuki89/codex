> [!definicao]
>
> No padrão **subconjunto**, a ficha principal guarda só a **parte mais usada** de algo grande. A lista completa fica em outra coleção.

> [!analogia] Vitrine e estoque
>
> Na vitrine cabem dez sapatos, os mais procurados. No estoque há dois mil. Quem passa na rua vê a vitrine. Quem quer outro **pede** ao vendedor.

```animacao
vitrine-e-estoque-mongodb
```

## Vitrine de avaliações

```js mongosh
db.produtos.insertOne({ _id: 1, nome: "Caneca", totalAvaliacoes: 0, ultimas: [] }).acknowledged
const avaliar = (produto, quem, nota) => {
  const a = { quem, nota, em: new Date() }
  db.avaliacoes.insertOne({ produto, ...a })
  db.produtos.updateOne({ _id: produto }, {
    $push: { ultimas: { $each: [{ quem, nota }], $slice: -2 } },
    $inc: { totalAvaliacoes: 1 }
  })
}
["Ana", "Beto", "Caio", "Duda"].forEach((quem, i) => avaliar(1, quem, 5 - i % 2))
db.produtos.findOne()
db.avaliacoes.countDocuments({ produto: 1 })
```

O resultado:

```text resposta
{
  _id: 1,
  nome: 'Caneca',
  totalAvaliacoes: 4,
  ultimas: [ { quem: 'Caio', nota: 5 }, { quem: 'Duda', nota: 4 } ]
}
4
```

A página abre com **uma leitura**: nome, total e as duas últimas. "Ver todas" busca na outra coleção.

## Por que a ficha menor importa

O banco lê fichas **inteiras** para a memória. Compare:

| | Tudo dentro | Subconjunto |
| --- | --- | --- |
| Ficha com 500 avaliações | 150 KB | 3 KB |
| Produtos em 1 GB de memória | Uns 7 mil | Uns 350 mil |

O que não cabe na memória vem do disco, que é muito mais lento. A isso se chama [working set](/conceitos/working-set).

## Também para textos

O filme guarda uma sinopse curta e os 10 atores principais. O roteiro e os 300 nomes da equipe ficam à parte.

## Escolher a vitrine

```ramos
Quais itens a primeira tela mostra?
Os mais novos -> $push com $slice negativo
Os de maior nota -> $push com $sort e $slice
Os escolhidos à mão -> Uma lista editada pela equipe
```

> [!nao] A vitrine desatualizada
>
> Alguém apaga uma avaliação ofensiva na coleção, e ela continua **na vitrine**. Ao editar ou apagar, mexa nos dois lugares, ou refaça a vitrine a partir da coleção.

> [!atencao] Meça antes
>
> Se as fichas têm 5 KB e tudo cabe na memória, o padrão só acrescenta trabalho. Use [`$bsonSize`](/conceitos/limite-de-16-mb) para saber o tamanho delas.
