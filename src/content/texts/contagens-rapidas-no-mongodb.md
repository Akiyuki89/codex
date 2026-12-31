> [!definicao]
>
> Contar com filtro obriga o MongoDB a **passar por cada ficha** que serve. Contar rápido é evitar essa passada: por uma estimativa, por um índice, por um limite, ou guardando o número pronto.

> [!analogia] Feijões no pote
>
> Quantos há? Contar um por um leva a tarde. A **etiqueta** da embalagem diz o total. Para saber "tem mais de cem?", você para no **centésimo**. E quem precisa do número sempre **anota** a cada punhado que tira.

```animacao
feijoes-no-pote-mongodb
```

## Quatro jeitos

```js contar.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pedidos = cliente.db().collection("pedidos");
for (let k = 0; k < 15; k++) {
  await pedidos.insertMany(Array.from({ length: 20000 }, (_, i) => ({ estado: i % 4 ? "pago" : "aberto", obs: "x".repeat(200) })));
}
async function medir(nome, f) {
  await f();
  const t = performance.now();
  let n; for (let i = 0; i < 3; i++) n = await f();
  console.log(nome.padEnd(30), String(n).padStart(7), `${((performance.now() - t) / 3).toFixed(1)} ms`);
}
const pagos = { estado: "pago" };

await medir("total, contando", () => pedidos.countDocuments());
await medir("total, estimado", () => pedidos.estimatedDocumentCount());
await medir("pagos, sem índice", () => pedidos.countDocuments(pagos));
await pedidos.createIndex({ estado: 1 });
await medir("pagos, com índice", () => pedidos.countDocuments(pagos));
await medir("pagos, parando em 1001", () => pedidos.countDocuments(pagos, { limit: 1001 }));
await cliente.close();
```

```bash
node contar.mjs
```

```text saída
total, contando                 300000 28.0 ms
total, estimado                 300000 0.5 ms
pagos, sem índice               225000 39.5 ms
pagos, com índice               225000 15.7 ms
pagos, parando em 1001            1001 0.7 ms
```

O índice ajuda, mas o banco ainda passa por 225 mil entradas. Os dois rápidos são o que **não conta** e o que **para cedo**.

## Qual usar na tela

| A tela mostra | Faça |
| --- | --- |
| "300 mil pedidos no sistema" | `estimatedDocumentCount()` |
| "1–20 de 1.000+" | `countDocuments(filtro, { limit: 1001 })` |
| "Há mais páginas?" | Peça **21** e mostre 20. Se veio a 21ª, há |
| "Você tem 3 mensagens não lidas" | `countDocuments` com índice: são poucas |
| Total exato, em todas as visitas | Um contador guardado |

## O contador guardado

```js trecho
await sessao.withTransaction(async () => {
  await pedidos.insertOne(pedido, { session: sessao });
  await lojas.updateOne({ _id: loja }, { $inc: { "totais.pedidos": 1 } }, { session: sessao });
});
```

Na mesma transação, os dois andam juntos. E, uma vez por noite, uma tarefa **reconta** e corrige alguma diferença.

```ramos
O contador vai ter muito movimento?
Alguns por segundo -> O $inc aguenta bem
Centenas por segundo na mesma ficha -> Divida em dez fichas e some ao ler
Não precisa ser agora -> Recalcule a cada minuto
```

> [!nao] Confiar demais na estimativa
>
> `estimatedDocumentCount` não aceita filtro. Em um cluster fragmentado, pode contar fichas que estão de mudança. E, depois de uma queda feia, pode ficar um pouco errada. Para dinheiro, conte de verdade.

> [!atencao] Pergunte se precisam do número
>
> Muita tela mostra "42.318 resultados" que ninguém lê. Tirar o total às vezes corta **metade** do tempo da página.
