> [!definicao]
>
> **Decimal128** é o tipo de número do MongoDB que guarda as casas decimais **exatamente**, com até 34 dígitos.

> [!analogia] Régua de madeira e balança de ouro
>
> Para medir uma cortina, a régua de madeira serve: um milímetro não importa. Para pesar ouro, não. O joalheiro usa a balança **fina**, porque a diferença sai do bolso de alguém.

```animacao
balanca-de-ouro-mongodb
```

## O problema

```js mongosh
0.1 + 0.2
db.caixa.insertOne({ _id: 1, saldo: 0 }).acknowledged
for (let i = 1; i <= 3; i++) db.caixa.updateOne({ _id: 1 }, { $inc: { saldo: 0.1 } })
db.caixa.findOne({ _id: 1 }).saldo
db.caixa.countDocuments({ saldo: 0.3 })
```

O resultado:

```text resposta
0.30000000000000004
0.30000000000000004
0
```

Três depósitos de 10 centavos, e o saldo não é 0,3. Pior: quem procura por `saldo: 0.3` não acha **ninguém**. O computador guarda em base 2, e 0,1 não tem forma exata nessa base, do mesmo jeito que 1/3 não tem fim em 0,333…

## Saída 1: decimal

```js mongosh
db.caixa.insertOne({ _id: 2, saldo: Decimal128("0") }).acknowledged
for (let i = 1; i <= 3; i++) db.caixa.updateOne({ _id: 2 }, { $inc: { saldo: Decimal128("0.10") } })
db.caixa.findOne({ _id: 2 }).saldo
db.caixa.countDocuments({ saldo: Decimal128("0.3") })
```

O resultado:

```text resposta
Decimal128('0.30')
1
```

Exato, com as duas casas. Repare nas **aspas**: `Decimal128("0.10")`. Sem elas, o valor já chegaria arredondado.

## Saída 2: centavos

Guarde `1990` em vez de `19,90`. Inteiro não arredonda.

```js mongosh
db.itens.insertMany([{ centavos: 1990 }, { centavos: 510 }]).acknowledged
const t = db.itens.aggregate([{ $group: { _id: null, total: { $sum: "$centavos" } } }]).toArray()[0].total
`R$ ${(t / 100).toFixed(2)}`
```

O resultado:

```text resposta
R$ 25.00
```

## Qual escolher?

| | Decimal128 | Centavos |
| --- | --- | --- |
| No banco | Lê-se direto | Precisa dividir por 100 |
| No JavaScript | Chega como objeto, e a conta precisa de biblioteca | Número comum |
| Juros e câmbio, com muitas casas | Bom | Precisa de cuidado |
| Várias moedas | Bom | Guarde também quantas casas a moeda tem |

Em Node.js, muita gente prefere centavos. Em Java, C# e Python, o decimal casa com o tipo decimal da linguagem.

## No Node.js

```js le.mjs
import { Decimal128 } from "mongodb";

const preco = Decimal128.fromString("19.90");

console.log(preco.toString());
console.log(preco + 1);
```

```bash
node le.mjs
```

```text saída
19.90
19.901
```

A segunda linha **juntou textos** em vez de somar. Conta com decimal pede uma biblioteca própria.

> [!atencao] O `$sum` disfarça
>
> Ao somar muitas fichas, o `$sum` do banco compensa o arredondamento e costuma acertar. Isso engana: o relatório bate, e o saldo guardado com `$inc` não.

> [!nao] Misturar os dois jeitos
>
> Um pedaço do sistema grava `19.90` e outro grava `1990`. Um dia, alguém compra uma caneca por mil novecentos e noventa reais. Coloque o jeito no nome: `precoCentavos`.

> [!atencao] Porcentagem também arredonda
>
> Dividir R$ 10,00 em três dá R$ 3,33 três vezes, e sobra um centavo. Nenhum tipo resolve isso. Decida para quem vai o centavo e escreva a regra.
