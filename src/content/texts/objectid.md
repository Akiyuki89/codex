> [!definicao]
>
> **ObjectId** é o tipo de identificador que o MongoDB usa quando você não escolhe um `_id`. São 12 bytes, mostrados como 24 caracteres.

> [!analogia] Senha da padaria
>
> Cada máquina de senhas imprime a hora, o número da máquina e um contador. Duas máquinas funcionam **sem conversar**, e mesmo assim nenhuma senha se repete.

```animacao
senha-da-padaria-mongodb
```

## Por dentro

```text exemplo
6a4f2c10  8b3e5d71aa  04c9f2
   │          │          └── contador, soma 1 a cada ficha
   │          └───────────── número sorteado por programa
   └──────────────────────── segundos desde 1970
```

Como a hora vem primeiro, os ObjectIds nascem quase em ordem de criação. E dá para ler a data:

```js mongosh
ObjectId("6a4f2c108b3e5d71aa04c9f2").getTimestamp()
```

O resultado:

```text resposta
ISODate('2026-07-09T05:05:20.000Z')
```

## Quem cria é o seu programa

O driver cria o ObjectId **antes** de enviar. Ele não precisa perguntar ao banco "qual é o próximo número?". Mil programas podem inserir ao mesmo tempo, sem fila.

## Texto não é ObjectId

Este é o tropeço mais comum de quem começa:

```js mongosh
db.produtos.insertOne({ _id: ObjectId("6a4f2c108b3e5d71aa04c9f2"), nome: "Caneca" }).acknowledged
db.produtos.findOne({ _id: "6a4f2c108b3e5d71aa04c9f2" })
db.produtos.findOne({ _id: ObjectId("6a4f2c108b3e5d71aa04c9f2") })
```

O resultado:

```text resposta
null
{ _id: ObjectId('6a4f2c108b3e5d71aa04c9f2'), nome: 'Caneca' }
```

A primeira busca procurou um **texto** e não achou. O endereço da página manda texto, então converta no seu código:

```js busca.mjs
import { ObjectId } from "mongodb";

const vindoDaUrl = "6a4f2c108b3e5d71aa04c9f2";

if (!ObjectId.isValid(vindoDaUrl)) {
  console.log("endereço inválido: responda 404");
} else {
  console.log("buscar por", new ObjectId(vindoDaUrl));
}
```

```bash
node busca.mjs
```

```text saída
buscar por new ObjectId('6a4f2c108b3e5d71aa04c9f2')
```

Confira **antes** de converter. Um texto qualquer dentro de `new ObjectId(…)` dá erro.

> [!nao] Usar o `_id` como segredo
>
> Ele tem a hora e um contador, então dá para adivinhar vizinhos. Um link como `/pedido/6a4f…` só está protegido se o servidor conferir **quem** está pedindo.

> [!atencao] `isValid` é generoso
>
> Ele também aceita qualquer texto de 12 letras, como `"abcdefghijkl"`. Para ser rigoroso, confira se são 24 caracteres de `0` a `9` e de `a` a `f`.
