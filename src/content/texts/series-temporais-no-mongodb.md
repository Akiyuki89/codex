> [!definicao]
>
> Uma **coleção de séries temporais** guarda medidas feitas ao longo do tempo: temperatura, preço de ação, batimento cardíaco. Por dentro, o MongoDB **junta** as medidas do mesmo sensor em pacotes comprimidos.

> [!analogia] Ovos na caixa
>
> Levar trinta ovos **um por um**, cada um com a sua etiqueta, dá trinta viagens. Na **caixa**, há uma etiqueta só: "granja do Zé, segunda". Os ovos são os mesmos; o que sumiu foi a papelada repetida.

```animacao
caixa-de-ovos-mongodb
```

## Criar

```js mongosh
db.createCollection("medidas", {
  timeseries: { timeField: "em", metaField: "sensor", granularity: "minutes" },
  expireAfterSeconds: 60 * 60 * 24 * 90
})
```

O resultado:

```text resposta
{ ok: 1 }
```

- **`timeField`**: o campo com a data. É obrigatório em cada medida.
- **`metaField`**: de quem é a medida. Tudo o que tem o mesmo valor aqui fica junto.
- **`granularity`**: de quanto em quanto tempo, mais ou menos, cada sensor mede: `seconds`, `minutes` ou `hours`.
- **`expireAfterSeconds`**: apaga o que tem mais de 90 dias.

## Gravar

Como em qualquer coleção:

```js mongosh
db.medidas.insertOne({ em: ISODate("2026-08-01T10:00:00Z"), sensor: { id: "sala", andar: 1 }, graus: 23.5 }).acknowledged
```

O resultado:

```text resposta
true
```

## Quanto economiza

A mesma medida, 100 mil vezes, em uma coleção comum e em uma de série temporal:

```js mongosh
const muitas = Array.from({ length: 100000 }, (_, i) => ({ em: new Date(Date.UTC(2026, 7, 1) + Math.floor(i / 10) * 60000), sensor: "s" + (i % 10), graus: 20 + (i % 7) / 2 }));
db.createCollection("serie", { timeseries: { timeField: "em", metaField: "sensor", granularity: "minutes" } }).ok
for (let i = 0; i < 100000; i += 10000) { db.comum.insertMany(muitas.slice(i, i + 10000).map((m) => ({ ...m }))); db.serie.insertMany(muitas.slice(i, i + 10000).map((m) => ({ ...m }))) }; 0
db.adminCommand({ fsync: 1 }).ok
const kb = (c) => Math.round(c.stats().storageSize / 1024) + " KB";
kb(db.comum) + " na comum, " + kb(db.serie) + " na série"
```

O resultado:

```text resposta
1948 KB na comum, 52 KB na série
```

O tamanho exato depende dos dados. Medidas que variam pouco comprimem mais.

## Escolher o `metaField`

É a decisão mais importante. Ele deve ser algo que **identifica a fonte** e **quase não muda**.

| `metaField` | Resultado |
| --- | --- |
| `sensorId` | Bom: pacotes cheios |
| `{ id, cidade }` | Bom: os dois são fixos |
| `{ id, graus }` | Ruim: a cada valor novo, um pacote novo |
| Nenhum | Ruim: mistura todos os sensores |

```ramos
É uma série temporal?
Medidas de sensores, métricas, cotações -> Sim
Pedidos, que mudam de estado -> Não. Coleção comum
Registros de acesso que só crescem -> Sim
Preciso de índice único -> Não. Séries não aceitam
```

> [!nao] Mudar medidas antigas
>
> Em séries, o `updateMany` só mexe no **`metaField`**. Corrigir um valor errado é apagar e gravar de novo. Se as suas fichas mudam, é a coleção errada.

> [!atencao] Antes era à mão
>
> O [padrão balde](/conceitos/padrao-balde) faz o mesmo empacotamento no seu código. Ele ainda serve para outros casos. Para medidas no tempo, deixe com o banco.
