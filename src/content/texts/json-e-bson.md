> [!definicao]
>
> **BSON** (*Binary JSON*) é o formato em que o MongoDB guarda e transporta as fichas. A ideia é a do JSON, com mais tipos de valor e pronto para a máquina ler depressa.

> [!analogia] Lista escrita e código de barras
>
> Na lista à mão, "5" pode ser cinco reais, cinco quilos ou dia cinco. O código de barras diz **exatamente** o que é, e a máquina lê de uma vez. Você continua escrevendo a lista. A loja cola o código.

```animacao
codigo-de-barras-mongodb
```

## O que falta no JSON

O JSON conhece texto, número, verdadeiro/falso, lista, ficha e nulo. Falta data. Falta saber se o número é inteiro ou decimal. O BSON tem tudo isso:

```js mongosh
db.t.insertOne({
  texto: "oi",
  inteiro: Int32(7),
  grande: Long("9007199254740993"),
  comVirgula: 1.5,
  dinheiro: Decimal128("19.90"),
  quando: new Date("2026-12-31"),
  ativo: true,
  lista: [1, 2]
}).acknowledged
db.t.aggregate([{ $project: { _id: 0, tipos: { $map: {
  input: { $objectToArray: "$$ROOT" }, in: { $concat: ["$$this.k", ": ", { $type: "$$this.v" }] }
} } } }]).toArray()[0].tipos
```

O resultado:

```text resposta
[
  '_id: objectId',
  'texto: string',
  'inteiro: int',
  'grande: long',
  'comVirgula: double',
  'dinheiro: decimal',
  'quando: date',
  'ativo: bool',
  'lista: array'
]
```

Cada valor carrega o seu tipo junto. Por isso `7` e `"7"` são coisas diferentes para o banco.

## Quem converte?

**Do seu código ao disco**

```fluxo
Você escreve um objeto da sua linguagem
O driver transforma em BSON
O BSON viaja pela rede
O banco guarda em BSON
Na volta, o driver devolve um objeto da sua linguagem
```

Você quase nunca vê o BSON. Só precisa lembrar que ele existe quando um tipo importa.

## Quando o BSON vira texto

Arquivos exportados precisam ser texto. Para não perder o tipo, existe o **Extended JSON**, com etiquetas que começam com `$`:

```js mongosh
EJSON.stringify(db.t.findOne({}, { _id: 0, quando: 1, dinheiro: 1, grande: 1 }), null, 2, { relaxed: false })
```

O resultado:

```text resposta
{
  "grande": {
    "$numberLong": "9007199254740993"
  },
  "dinheiro": {
    "$numberDecimal": "19.90"
  },
  "quando": {
    "$date": {
      "$numberLong": "1798675200000"
    }
  }
}
```

Viu um `{"$date": …}` em um arquivo? É isso. O [mongoimport](/conceitos/mongoimport-e-mongoexport) entende e devolve uma data de verdade.

O `relaxed: false` pede as etiquetas completas. Sem ele, números saem "pelados", mais bonitos de ler, mas um `long` gigante perde a precisão ao virar número do JavaScript.

> [!nao] Usar `JSON.stringify` para guardar e trazer de volta
>
> A data vira um texto comum, e o decimal vira um objeto esquisito. Na volta, ninguém sabe que eram data e dinheiro. Para ida e volta, use `EJSON`.

> [!atencao] O nome do campo também ocupa espaço
>
> O BSON guarda o nome do campo em **cada** ficha. Em milhões de fichas pequenas, `temperaturaMedidaEmCelsius` pesa. A [compressão do disco](/conceitos/compressao-no-mongodb) ajuda bastante, então só se preocupe com isso em coleções enormes.
