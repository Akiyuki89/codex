> [!definicao]
>
> **`$near`** acha as fichas mais próximas de um ponto, **em ordem**. O **`$geoNear`** faz o mesmo dentro de uma agregação e ainda diz **a quantos metros** está cada uma.

> [!analogia] Pedra no lago
>
> A pedra cai, e a onda cresce em círculos. A primeira folha que ela toca é a **mais perto**. O banco faz isso: abre o círculo até achar o bastante, sem olhar o lago inteiro.

```animacao
pedra-no-lago-mongodb
```

```js mongosh
const p = (nome, tipo, lon, lat) => ({ nome, tipo, local: { type: "Point", coordinates: [lon, lat] } });
db.lojas.insertMany([
  p("Paulista", "café", -46.6559, -23.5614),
  p("Consolação", "café", -46.6606, -23.5577),
  p("Sé", "livraria", -46.6339, -23.5503),
  p("Pinheiros", "café", -46.6917, -23.5673),
  p("Santos", "café", -46.3336, -23.9608)
]).acknowledged
db.lojas.createIndex({ local: "2dsphere" })
const aqui = { type: "Point", coordinates: [-46.6580, -23.5600] };
```

O resultado:

```text resposta
true
local_2dsphere
```

## Com `$near`

```js mongosh
db.lojas.find(
  { local: { $near: { $geometry: aqui, $maxDistance: 4000 } } },
  { _id: 0, nome: 1 }
)
```

O resultado:

```text resposta
[
  { nome: 'Paulista' },
  { nome: 'Consolação' },
  { nome: 'Sé' },
  { nome: 'Pinheiros' }
]
```

Até 4 km, em ordem. Santos ficou de fora.

## Com a distância

```js mongosh
db.lojas.aggregate([
  { $geoNear: { near: aqui, key: "local", distanceField: "metros", maxDistance: 100000, query: { tipo: "café" } } },
  { $limit: 3 },
  { $project: { _id: 0, nome: 1, metros: { $round: ["$metros", 0] } } }
])
```

O resultado:

```text resposta
[
  { nome: 'Paulista', metros: 265 },
  { nome: 'Consolação', metros: 369 },
  { nome: 'Pinheiros', metros: 3533 }
]
```

O `$geoNear` precisa ser a **primeira etapa**. O filtro extra vai em `query`, dentro dele.

| | `$near` | `$geoNear` |
| --- | --- | --- |
| Onde | No `find` | Na agregação |
| Diz a distância | Não | Sim |
| Junta com outras etapas | Não | Sim |

## Linha reta não é caminho

A conta é "como o passarinho voa". Entre as lojas pode haver um rio. Use o banco para escolher as **dez candidatas** e, se precisar do tempo de carro, pergunte a um serviço de rotas só sobre elas.

```ramos
O que a tela precisa?
As 10 mais perto -> $near com limit e distância máxima
Mostrar "a 350 m" -> $geoNear
Todas em um círculo, sem ordem -> $geoWithin, que é mais leve
Tempo de carro -> Candidatas pelo banco, tempo por um serviço de rotas
```

> [!nao] Sem `maxDistance`
>
> Quem está em um lugar sem lojas faz o banco abrir o círculo até **o outro lado do país**. Ponha um limite e mostre "nenhuma loja por perto".

> [!atencao] Próxima página
>
> Pular com `skip` refaz a busca toda. No `$geoNear`, use `minDistance` com a distância da última loja mostrada, e tire as que já apareceram.
