> [!definicao]
>
> Uma **árvore** é uma hierarquia: cada item tem um pai, menos o do topo. Pastas, categorias e organogramas são árvores.

> [!analogia] Sobrenomes
>
> Se cada pessoa soubesse só o nome do pai, para achar o bisavô você faria três visitas. Se cada uma carrega **a linhagem escrita**, basta olhar o papel.

```animacao
linhagem-no-papel-mongodb
```

## Guardar os antepassados

```js mongosh
db.categorias.insertMany([
  { _id: "casa", pai: null, antepassados: [] },
  { _id: "cozinha", pai: "casa", antepassados: ["casa"] },
  { _id: "panelas", pai: "cozinha", antepassados: ["casa", "cozinha"] },
  { _id: "pressao", pai: "panelas", antepassados: ["casa", "cozinha", "panelas"] },
  { _id: "banho", pai: "casa", antepassados: ["casa"] }
]).acknowledged
db.categorias.createIndex({ antepassados: 1 })
db.categorias.createIndex({ pai: 1 })
```

As três perguntas de sempre:

```js mongosh
const ids = c => c.toArray().map(x => x._id).join(", ")
db.categorias.findOne({ _id: "pressao" }).antepassados.join(" > ")
ids(db.categorias.find({ antepassados: "cozinha" }))
ids(db.categorias.find({ pai: "casa" }))
```

O resultado:

```text resposta
casa > cozinha > panelas
panelas, pressao
cozinha, banho
```

1. O caminho de volta, para a trilha no alto da página.
2. **Tudo** o que está embaixo de cozinha, em qualquer profundidade.
3. Só os filhos diretos.

## Os jeitos, lado a lado

| Guarda | Subir | Descer tudo | Mover um galho |
| --- | --- | --- | --- |
| Só o pai | Uma busca por nível, ou [`$graphLookup`](/conceitos/graphlookup) | `$graphLookup` | Muda uma ficha |
| Lista de antepassados | Já está na ficha | Uma busca | Muda os descendentes |
| Caminho em texto: `casa/cozinha/panelas` | Já está na ficha | `/^casa\/cozinha\//` | Muda os descendentes |
| A árvore inteira em uma ficha | Na memória | Na memória | Muda uma ficha |

A última é ótima para o menu do site: 80 categorias que mudam uma vez por mês.

## Mover um galho

`panelas` vai para fora da cozinha, direto em `casa`:

```js mongosh
const mover = (id, novoPai) => {
  const no = db.categorias.findOne({ _id: id }), pai = db.categorias.findOne({ _id: novoPai })
  const novos = [...pai.antepassados, pai._id]
  db.categorias.updateOne({ _id: id }, { $set: { pai: novoPai, antepassados: novos } })
  db.categorias.updateMany({ antepassados: id }, [
    { $set: { antepassados: { $concatArrays: [novos, { $slice: ["$antepassados", no.antepassados.length, 100] }] } } }
  ])
}
mover("panelas", "casa")
db.categorias.findOne({ _id: "pressao" }).antepassados.join(" > ")
```

O resultado:

```text resposta
casa > panelas
```

Os descendentes trocaram o começo da linhagem e mantiveram o resto.

> [!nao] Mover para dentro de si mesmo
>
> "Casa" dentro de "panelas", que está dentro de "casa": um círculo sem fim. Antes de mover, confira se o novo pai não tem você entre os antepassados.

> [!atencao] Categoria do produto
>
> Guarde no produto a categoria **e** os antepassados dela: `categorias: ["casa", "cozinha", "panelas"]`. Assim, "tudo de cozinha" vira uma busca simples nos produtos.
