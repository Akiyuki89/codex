> [!definicao]
>
> Um índice **geoespacial** organiza **lugares no mapa**. O tipo mais usado, o `2dsphere`, considera que a Terra é redonda.

> [!analogia] Alfinetes no mapa
>
> Com os endereços em uma lista, achar a farmácia mais perto exige medir **todas**. Com alfinetes em um mapa quadriculado, você olha só os **quadrados em volta** de onde está.

```animacao
alfinetes-no-mapa-mongodb
```

## Guardar um ponto

```js mongosh
const ponto = (lng, lat) => ({ type: "Point", coordinates: [lng, lat] })
db.lugares.insertMany([
  { nome: "Praça da Sé", tipo: "praça", local: ponto(-46.6339, -23.5503) },
  { nome: "MASP", tipo: "museu", local: ponto(-46.6559, -23.5614) },
  { nome: "Pinacoteca", tipo: "museu", local: ponto(-46.6339, -23.5343) },
  { nome: "Museu do Amanhã", tipo: "museu", local: ponto(-43.1796, -22.8944) }
]).acknowledged
db.lugares.createIndex({ local: "2dsphere" })
```

O formato se chama **GeoJSON**. A ordem é **longitude, latitude**. O Google Maps mostra ao contrário.

## Perto daqui

```js mongosh
const aqui = ponto(-46.6388, -23.5489)
db.lugares.find({ tipo: "museu", local: { $near: { $geometry: aqui, $maxDistance: 5000 } } }, { _id: 0, nome: 1 })
```

O resultado:

```text resposta
[ { nome: 'Pinacoteca' }, { nome: 'MASP' } ]
```

Até 5.000 **metros**, do mais perto para o mais longe. O museu do Rio ficou de fora.

## Com a distância

```js mongosh
db.lugares.aggregate([
  { $geoNear: { near: aqui, distanceField: "metros", query: { tipo: "museu" }, spherical: true } },
  { $project: { _id: 0, nome: 1, km: { $round: [{ $divide: ["$metros", 1000] }, 1] } } }
])
```

O resultado:

```text resposta
[
  { nome: 'Pinacoteca', km: 1.7 },
  { nome: 'MASP', km: 2.2 },
  { nome: 'Museu do Amanhã', km: 361.3 }
]
```

O `$geoNear` precisa ser a **primeira** etapa. A distância é em linha reta, e não pela rua.

## Dentro de uma área

A loja entrega neste bairro?

```js mongosh
db.areas.insertOne({ nome: "Centro", area: { type: "Polygon", coordinates: [[
  [-46.65, -23.56], [-46.62, -23.56], [-46.62, -23.53], [-46.65, -23.53], [-46.65, -23.56]
]] } }).acknowledged
db.areas.createIndex({ area: "2dsphere" })
db.areas.findOne({ area: { $geoIntersects: { $geometry: aqui } } })?.nome
db.lugares.find({ local: { $geoWithin: { $geometry: db.areas.findOne().area } } }).toArray().map(l => l.nome)
```

O resultado:

```text resposta
Centro
[ 'Pinacoteca', 'Praça da Sé' ]
```

O desenho da área termina no **mesmo ponto** em que começou.

| Operador | Pergunta |
| --- | --- |
| `$near` | O que há perto, em ordem? |
| `$geoWithin` | O que está dentro da área? Sem ordem |
| `$geoIntersects` | Em que áreas este ponto cai? |

> [!nao] Latitude e longitude trocadas
>
> O ponto de São Paulo vira um lugar no oceano, perto da Antártida, e a busca devolve vazio sem erro. Se a primeira coordenada passar de 180 ou a segunda de 90, aí sim o banco recusa.

> [!atencao] Não guarde mais do que precisa
>
> A posição exata de uma pessoa é dado sensível. Para "lojas perto de você", muitas vezes o bairro já basta.
