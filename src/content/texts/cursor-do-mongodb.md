> [!definicao]
>
> Um **cursor** é um marcador que o banco devolve no lugar do resultado inteiro. As fichas chegam em **lotes**, conforme você pede.

> [!analogia] Rodízio de pizza
>
> O garçom não põe as 40 pizzas na sua mesa de uma vez. Traz um pedaço, e quando o prato esvazia, volta com outro. Se você **parar**, ele não traz mais.

```animacao
rodizio-de-pizza-mongodb
```

## Ler aos poucos

```js percorre.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, { monitorCommands: true });
const itens = cliente.db().collection("itens");
await itens.insertMany(Array.from({ length: 1000 }, (_, i) => ({ _id: i, valor: i })));

let viagens = 0;
cliente.on("commandStarted", ({ commandName }) => {
  if (commandName === "find" || commandName === "getMore") viagens += 1;
});

let total = 0;
for await (const item of itens.find().batchSize(200)) total += item.valor;

console.log("soma:", total, "| viagens ao banco:", viagens);
await cliente.close();
```

```bash
node percorre.mjs
```

```text saída
soma: 499500 | viagens ao banco: 6
```

O laço parece simples, e por trás há várias viagens. Só 200 fichas ficam na memória por vez.

## Lote por lote

| | Tamanho |
| --- | --- |
| Primeiro lote, se você não disser nada | 101 fichas |
| Lotes seguintes | Até 16 MB cada |
| Com `batchSize(200)` | 200 fichas |

Lote pequeno faz muitas viagens. Lote grande ocupa memória. O padrão serve para quase todo mundo.

## `toArray` ou `for await`?

```ramos
Quantas fichas podem vir?
Poucas, com limit -> toArray
Muitas, e processo uma a uma -> for await
Não sei -> for await, ou coloque um limit
```

`toArray` em uma coleção de milhões derruba o seu **programa** por falta de memória. O banco continua bem.

## Em paralelo, com freio

Se cada ficha pede um trabalho demorado, não dispare tudo de uma vez. Junte em blocos de 20, espere o bloco terminar e siga.

> [!nao] Trabalho lento dentro do laço
>
> O banco fecha cursores parados há mais de **10 minutos**. Se você leva 11 minutos com um lote, o próximo pedido dá `CursorNotFound`. Diminua o `batchSize`, ou anote o último `_id` e recomece de lá.

> [!atencao] Saiu no meio do laço?
>
> `break` em um `for await` fecha o cursor sozinho. Se você usa `next()` na mão, chame `await cursor.close()`. Cursor esquecido ocupa memória do banco.
