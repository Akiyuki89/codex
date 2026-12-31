> [!definicao]
>
> **`$geoWithin`** devolve as fichas que estão **inteiras dentro** de uma área. **`$geoIntersects`** devolve as que **encostam** nela.

> [!analogia] Bambolê no chão
>
> Jogue um bambolê no pátio. Quem está com os **dois pés dentro**? É o `$geoWithin`. Em quem o bambolê **encostou**? É o `$geoIntersects`. Quem está com um pé só aparece apenas na segunda.

```animacao
bambole-no-patio-mongodb
```

## Pergunta 1: que lojas estão neste retângulo?

É o que um mapa na tela faz: ele mostra um pedaço da cidade e pede as lojas daquele pedaço.

```js mongosh
const p = (nome, lon, lat) => ({ nome, local: { type: "Point", coordinates: [lon, lat] } });
db.lojas.insertMany([p("Paulista", -46.6559, -23.5614), p("Sé", -46.6339, -23.5503), p("Santos", -46.3336, -23.9608)]).acknowledged
const area = (o, s, l, n) => ({ type: "Polygon", coordinates: [[[o, s], [l, s], [l, n], [o, n], [o, s]]] });
db.lojas.find({ local: { $geoWithin: { $geometry: area(-46.70, -23.60, -46.60, -23.50) } } }, { _id: 0, nome: 1 })
```

O resultado:

```text resposta
true
[ { nome: 'Paulista' }, { nome: 'Sé' } ]
```

A função `area` recebe oeste, sul, leste e norte.

## Pergunta 2: vocês entregam aqui?

Agora as **áreas** é que estão guardadas, e você tem um ponto:

```js mongosh
db.zonas.insertMany([
  { _id: "centro", frete: 5, forma: area(-46.65, -23.56, -46.62, -23.53) },
  { _id: "zona sul", frete: 12, forma: area(-46.70, -23.65, -46.62, -23.57) }
]).acknowledged
db.zonas.createIndex({ forma: "2dsphere" })
const entrega = (lon, lat) => db.zonas.findOne({ forma: { $geoIntersects: { $geometry: { type: "Point", coordinates: [lon, lat] } } } }, { frete: 1 });
entrega(-46.6339, -23.5503)
entrega(-46.3336, -23.9608)
```

O resultado:

```text resposta
{ _id: 'centro', frete: 5 }
null
```

A Sé cai no centro: frete 5. Santos não cai em nenhuma zona: `null`.

## Qual usar

| Pergunta | Guardado | Operador |
| --- | --- | --- |
| Que lojas estão no mapa da tela? | Pontos | `$geoWithin` |
| Em que zona está este endereço? | Áreas | `$geoIntersects` |
| Que estradas cruzam o parque? | Linhas | `$geoIntersects` |
| Quais estão a até 2 km, sem ordem? | Pontos | `$geoWithin` com `$centerSphere` |

No `$centerSphere`, o raio é em **radianos**: divida os quilômetros por 6378,1.

## Mais leve que o `$near`

O `$geoWithin` não ordena, e por isso trabalha menos. Ele até funciona **sem índice**, olhando tudo. Com o `2dsphere`, olha só a vizinhança.

```ramos
A borda do mapa
Loja em cima da linha -> Conta como dentro ou não? Teste e decida
Duas zonas se encostam -> Ponha uma prioridade e use sort
Zona com um buraco no meio -> Use uma segunda lista no polígono
```

> [!nao] Áreas que dão a volta
>
> Um polígono com mais da metade do globo pode ser entendido **ao contrário**: o banco escolhe o lado menor. Isso aparece quando os pontos estão com latitude e longitude trocadas.

> [!atencao] Desenhar as zonas
>
> Não digite coordenadas. Sites como o geojson.io deixam você desenhar no mapa e copiar o GeoJSON pronto.
