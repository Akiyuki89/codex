> [!definicao]
>
> O **pool** é um conjunto de conexões **já abertas**. Cada operação pega uma emprestada e devolve em seguida.

> [!analogia] Carrinhos do supermercado
>
> Os carrinhos ficam na porta. Você pega um, usa e **devolve**. Se cada cliente trouxesse um carrinho da fábrica e jogasse fora na saída, a fila daria a volta no quarteirão.

```animacao
carrinhos-do-supermercado-mongodb
```

## Medir a diferença

```js pool.mjs
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const vezes = 100;

let t = performance.now();
for (let i = 0; i < vezes; i++) {
  const c = new MongoClient(uri);
  await c.db().collection("x").findOne();
  await c.close();
}
const novo = performance.now() - t;

const cliente = new MongoClient(uri);
await cliente.db().collection("x").findOne();
t = performance.now();
for (let i = 0; i < vezes; i++) await cliente.db().collection("x").findOne();
const mesmo = performance.now() - t;
await cliente.close();

console.log(novo > mesmo * 4 ? "cliente novo a cada busca: mais de 4 vezes mais lento" : `${novo} ${mesmo}`);
```

```bash
node pool.mjs
```

```text saída
cliente novo a cada busca: mais de 4 vezes mais lento
```

E isso no mesmo computador, sem senha nem criptografia. Pela internet, com TLS, a distância é muito maior.

## Ver o pool trabalhar

```js eventos.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 });
let abertas = 0;
cliente.on("connectionCreated", () => abertas++);

const x = cliente.db().collection("x");
await Promise.all(Array.from({ length: 50 }, () => x.findOne()));
console.log("50 buscas ao mesmo tempo, conexões abertas:", abertas);
await cliente.close();
```

```bash
node eventos.mjs
```

```text saída
50 buscas ao mesmo tempo, conexões abertas: 5
```

Cinquenta buscas dividiram cinco conexões. As outras **esperaram** a vez.

## Onde criar o cliente

Em um arquivo só, importado por todos:

```js banco.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, {
  maxPoolSize: 20,
  serverSelectionTimeoutMS: 5000,
});

export const db = cliente.db();
export const fechar = () => cliente.close();
```

```js servidor
import { db, fechar } from "./banco.mjs";

process.on("SIGTERM", async () => {
  servidor.close();   // para de aceitar pedidos
  await fechar();     // devolve as conexões ao banco
});
```

## As opções

| Opção | Padrão | Para quê |
| --- | --- | --- |
| `maxPoolSize` | 100 | Máximo de conexões por servidor |
| `minPoolSize` | 0 | Quantas manter abertas mesmo sem uso |
| `maxIdleTimeMS` | Sem limite | Fechar as paradas |
| `waitQueueTimeoutMS` | Sem limite | Quanto esperar por uma livre |
| `serverSelectionTimeoutMS` | 30.000 | Quanto procurar um servidor que responda |

> [!nao] `cliente.close()` no fim de cada rota
>
> O primeiro pedido funciona. O segundo recebe um erro de cliente fechado, ou fica lento, porque tudo é aberto de novo.

> [!atencao] A conta que importa é a soma
>
> Dez cópias do seu servidor, com 100 conexões cada, são mil no banco. O Atlas gratuito aceita 500. Veja [o tamanho certo](/conceitos/tamanho-do-pool-do-mongodb).
