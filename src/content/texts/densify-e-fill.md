> [!definicao]
>
> `$densify` **cria fichas** para os valores que faltam em uma sequência. `$fill` **preenche** os campos vazios.

> [!analogia] Álbum de figurinhas
>
> Colar só as que você tem, uma ao lado da outra, engana: parece completo. O álbum tem o **espaço vazio** da 7: é o `$densify`. Escrever "não tenho" no espaço é o `$fill`.

```animacao
album-de-figurinhas-mongodb
```

## Dias sem venda

```js mongosh
db.vendas.insertMany([
  { dia: new Date("2026-08-01"), total: 50 },
  { dia: new Date("2026-08-04"), total: 80 }
]).acknowledged
db.vendas.aggregate([
  { $project: { _id: 0 } },
  { $densify: { field: "dia", range: { step: 1, unit: "day", bounds: "full" } } },
  { $fill: { output: { total: { value: 0 } } } }
])
```

O resultado:

```text resposta
[
  { dia: ISODate('2026-08-01T00:00:00.000Z'), total: 50 },
  { dia: ISODate('2026-08-02T00:00:00.000Z'), total: 0 },
  { dia: ISODate('2026-08-03T00:00:00.000Z'), total: 0 },
  { dia: ISODate('2026-08-04T00:00:00.000Z'), total: 80 }
]
```

Sem isso, o gráfico ligaria o dia 1 ao dia 4 com uma linha reta, como se tudo tivesse ido bem no meio.

## Que valor colocar

```js mongosh
db.temperaturas.insertMany([{ hora: 0, graus: 20 }, { hora: 1 }, { hora: 2 }, { hora: 3, graus: 26 }]).acknowledged
const preencher = method => db.temperaturas.aggregate([
  { $fill: { sortBy: { hora: 1 }, output: { graus: { method } } } }
]).toArray().map(t => t.graus)
preencher("locf")
preencher("linear")
```

O resultado:

```text resposta
[ 20, 20, 20, 26 ]
[ 20, 22, 24, 26 ]
```

| Escolha | Faz | Bom para |
| --- | --- | --- |
| `value: 0` | Um valor fixo | Vendas, visitas |
| `method: "locf"` | Repete o último conhecido | Preço, estoque, estado |
| `method: "linear"` | Uma linha entre os dois | Temperatura, nível de água |

## Um gráfico por loja

`partitionByFields: ["loja"]`, nas duas etapas, trata cada loja separada. Sem isso, a falta de uma é coberta pela outra.

Em `$densify`, `bounds: "partition"` vai do primeiro ao último dia **de cada loja**; `"full"`, do primeiro ao último de **todas**; e `[inicio, fim]` fixa as pontas, como o mês inteiro.

## Preencher é inventar

```ramos
O dado que falta quer dizer o quê?
Nada aconteceu, como nenhuma venda -> Zero
Continua como estava, como o preço -> Repetir o último
O sensor falhou -> Mostre o buraco, não invente
```

> [!nao] `step` pequeno demais
>
> Um ano de segundo em segundo são 31 milhões de fichas novas. O banco para com erro ao passar de 500 mil criadas. Escolha o passo do **gráfico**, e não o do sensor.

> [!atencao] Dá para fazer na tela?
>
> Dá, e para um gráfico pequeno é comum. No banco, o ganho é poder calcular média móvel e comparações **depois** de preencher.
