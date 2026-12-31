> [!definicao]
>
> `$bucket` agrupa por **faixas** de um valor. `$bucketAuto` faz o mesmo, mas **ele escolhe** onde cortar.

> [!analogia] Turmas da natação
>
> "De 4 a 6 anos", "de 7 a 9"… a escola decidiu as **idades de corte**: é o `$bucket`. Outra escola diz: "dividam em **três turmas** do mesmo tamanho". Aí o corte depende de quem se inscreveu: é o `$bucketAuto`.

```animacao
turmas-da-natacao-mongodb
```

## Você escolhe os cortes

```js mongosh
db.produtos.insertMany([12, 25, 30, 49, 50, 60, 180, 900].map((preco, i) => ({ _id: i, preco }))).acknowledged
db.produtos.aggregate([
  { $bucket: {
    groupBy: "$preco",
    boundaries: [0, 50, 100, 500],
    default: "500 ou mais",
    output: { quantos: { $sum: 1 }, maior: { $max: "$preco" } }
  } }
])
```

O resultado:

```text resposta
[
  { _id: 0, quantos: 4, maior: 49 },
  { _id: 50, quantos: 2, maior: 60 },
  { _id: 100, quantos: 1, maior: 180 },
  { _id: '500 ou mais', quantos: 1, maior: 900 }
]
```

O `_id` de cada faixa é o corte de **baixo**. O produto de 50 caiu na faixa que **começa** em 50: o limite de cima não entra.

## O banco escolhe

```js mongosh
db.produtos.aggregate([{ $bucketAuto: { groupBy: "$preco", buckets: 3 } }])
```

O resultado:

```text resposta
[
  { _id: { min: 12, max: 49 }, count: 3 },
  { _id: { min: 49, max: 180 }, count: 3 },
  { _id: { min: 180, max: 900 }, count: 2 }
]
```

As faixas têm larguras diferentes para que cada uma tenha **mais ou menos a mesma quantidade**.

Com `granularity: "1-2-5"`, os cortes ficam em números redondos, como 10, 20, 50 e 100.

## Qual usar

| Situação | Etapa |
| --- | --- |
| Faixas com sentido: idade, frete, imposto | `$bucket` |
| Primeira olhada nos dados | `$bucketAuto` |
| Uma faixa por dia ou mês | [`$group` com `$dateTrunc`](/conceitos/datas-na-agregacao) |
| Faixas iguais de 10 em 10 | `$group` com `$floor` |

```js mongosh
db.produtos.aggregate([
  { $match: { preco: { $lt: 100 } } },
  { $group: { _id: { $multiply: [{ $floor: { $divide: ["$preco", 20] } }, 20] }, n: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])
```

O resultado:

```text resposta
[
  { _id: 0, n: 1 },
  { _id: 20, n: 2 },
  { _id: 40, n: 2 },
  { _id: 60, n: 1 }
]
```

Repare que uma faixa sem nenhum produto **não aparece**. Para o gráfico não ficar com buracos, veja [`$densify`](/conceitos/densify-e-fill).

> [!nao] Esquecer o `default`
>
> Um único produto de 900 fora dos cortes faz a consulta inteira falhar. O `default` recolhe quem não coube.

> [!atencao] Compare faixas com sentido
>
> "Clientes de 18 a 24" responde a uma pergunta. "Faixa de 17,3 a 23,8" não responde a nenhuma. Descubra com o automático e depois arredonde.
