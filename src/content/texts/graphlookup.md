> [!definicao]
>
> `$graphLookup` faz um `$lookup` que **se repete**: usa o que achou para procurar de novo, até não haver mais nada ou chegar ao limite.

> [!analogia] Quem contou a fofoca?
>
> Você ouviu do Beto. Pergunta ao Beto: ouviu da Ana. Pergunta à Ana: foi a Duda. Você segue **de pessoa em pessoa** até a origem, anotando a quantos passos cada uma está.

```animacao
quem-contou-a-fofoca-mongodb
```

## A chefia de cada um

```js mongosh
db.equipe.insertMany([
  { _id: "Duda", chefe: null }, { _id: "Ana", chefe: "Duda" },
  { _id: "Beto", chefe: "Ana" }, { _id: "Caio", chefe: "Ana" }, { _id: "Eva", chefe: "Beto" }
]).acknowledged
db.equipe.createIndex({ chefe: 1 })
db.equipe.aggregate([
  { $match: { _id: "Eva" } },
  { $graphLookup: {
    from: "equipe", startWith: "$chefe",
    connectFromField: "chefe", connectToField: "_id",
    as: "acima", depthField: "passos"
  } },
  { $project: { acima: { $sortArray: { input: "$acima", sortBy: { passos: 1 } } } } }
])
```

O resultado:

```text resposta
[
  {
    _id: 'Eva',
    acima: [
      { _id: 'Beto', chefe: 'Ana', passos: Long('0') },
      { _id: 'Ana', chefe: 'Duda', passos: Long('1') },
      { _id: 'Duda', chefe: null, passos: Long('2') }
    ]
  }
]
```

Leia assim: comece pelo **chefe** da Eva. Achou o Beto. Pegue o `chefe` do Beto, procure no `_id`. Achou a Ana. E assim até a Duda, que não tem chefe.

O primeiro achado tem `passos: 0`.

## No sentido contrário: toda a equipe

```js mongosh
db.equipe.aggregate([
  { $match: { _id: "Ana" } },
  { $graphLookup: { from: "equipe", startWith: "$_id", connectFromField: "_id", connectToField: "chefe", as: "abaixo" } },
  { $project: { abaixo: { $sortArray: { input: "$abaixo._id", sortBy: 1 } } } }
])
```

O resultado:

```text resposta
[ { _id: 'Ana', abaixo: [ 'Beto', 'Caio', 'Eva' ] } ]
```

Só trocamos os dois campos. É por isso que `chefe` precisa de um índice.

## Os campos

| Campo | Papel |
| --- | --- |
| `startWith` | O primeiro valor a procurar |
| `connectToField` | Onde procurar |
| `connectFromField` | De qual campo do achado sai a próxima busca |
| `maxDepth` | Máximo de passos; `0` é só a primeira busca |
| `depthField` | Onde anotar a distância |
| `restrictSearchWithMatch` | Um filtro a cada passo |

## Amigos de amigos

Com `maxDepth: 1`, dá para montar "pessoas que você talvez conheça". Cada passo a mais **multiplica** as buscas: com 200 amigos cada, dois passos já são 40 mil.

Se o seu sistema vive disso, com caminhos longos, um banco de [grafos](/conceitos/o-que-e-um-grafo), como o Neo4j, pode servir melhor.

> [!nao] Círculos não travam
>
> Se Ana é amiga de Beto e Beto de Ana, o `$graphLookup` não entra em laço: cada ficha aparece uma vez. O que derruba é o **tamanho** do resultado, que precisa caber em 100 MB de memória.

> [!atencao] Árvore muito lida
>
> Para um menu aberto o tempo todo, guardar os [antepassados na ficha](/conceitos/arvores-no-mongodb) é mais barato que recalcular a cada visita.
