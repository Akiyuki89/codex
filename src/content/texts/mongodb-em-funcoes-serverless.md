> [!definicao]
>
> Uma função **serverless** é um pedaço de código que a nuvem liga quando chega um pedido. Várias **cópias** rodam ao mesmo tempo, e cada uma tem as suas conexões.

> [!analogia] Barraca de feira que abre e fecha
>
> Se, a cada freguês, você montar a barraca, pedir uma linha telefônica e desmontar, a companhia telefônica enlouquece. Deixe a barraca **montada** enquanto houver movimento. E peça **uma** linha, e não cem.

```animacao
barraca-de-feira-mongodb
```

## O arquivo da conexão

```ts lib/mongodb.ts
import { MongoClient } from "mongodb";

const guardado = globalThis as unknown as { _mongo?: MongoClient };

export const cliente = guardado._mongo ?? new MongoClient(process.env.MONGODB_URI!, {
  maxPoolSize: 5,
  maxIdleTimeMS: 60_000,
  serverSelectionTimeoutMS: 5_000,
});

if (process.env.NODE_ENV !== "production") guardado._mongo = cliente;

export const db = cliente.db();
```

Três decisões:

1. O cliente nasce **fora** da função. Enquanto a cópia estiver viva, os próximos pedidos o reaproveitam.
2. O `globalThis` é para o desenvolvimento: a cada arquivo salvo, o Next.js recarrega tudo, e sem isso sobraria um cliente antigo a cada vez.
3. O pool é **pequeno**. Uma cópia atende poucos pedidos ao mesmo tempo.

## Usar em uma rota

```ts app/api/produtos/route.ts
import { db } from "@/lib/mongodb";

export async function GET() {
  const produtos = await db.collection("produtos")
    .find({}, { projection: { _id: 0, nome: 1, preco: 1 } })
    .limit(20)
    .toArray();
  return Response.json(produtos);
}
```

Sem `close()`. A rota precisa do ambiente **Node.js**: o ambiente *edge* não abre as conexões que o driver usa.

## Provar o reaproveitamento

Uma imitação de 30 pedidos na mesma cópia, com o cliente fora e dentro da função:

```js prova.mjs
import { MongoClient } from "mongodb";

const abertas = { fora: 0, dentro: 0 };
const criar = (onde) => {
  const c = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 });
  c.on("connectionCreated", () => abertas[onde]++);
  return c;
};

const cliente = criar("fora");
const certo = () => cliente.db().collection("x").findOne();
const errado = () => criar("dentro").db().collection("x").findOne();

for (let i = 0; i < 30; i++) { await certo(); await errado(); }
console.log("conexões abertas:", abertas);
process.exit();
```

```bash
node prova.mjs
```

```text saída
conexões abertas: { fora: 1, dentro: 30 }
```

## A conta das conexões

| Cópias ativas | Pool de 100 (padrão) | Pool de 5 |
| --- | --- | --- |
| 10 | Até 1.000 | Até 50 |
| 100 | Até 10.000 | Até 500 |

O Atlas gratuito aceita **500**. Com o padrão, um pico de visitas derruba o banco antes de o site ficar lento.

## Banco e função perto

A função roda em uma região, e o banco, em outra? Cada busca atravessa o caminho. Escolha a **mesma região** nos dois.

```ramos
Ainda faltam conexões?
Pool grande demais -> Baixe maxPoolSize
Muitas cópias ao mesmo tempo -> Limite as cópias no provedor
Páginas iguais para todos -> Guarde a página em cache
Tráfego constante -> Um servidor comum pode sair mais barato
```

> [!nao] Liberar o Atlas para `0.0.0.0/0`
>
> Funções não têm IP fixo, então muita gente abre o banco para o mundo. Se não houver saída, use uma senha longa e um usuário com poucas permissões. O melhor é uma [ligação privada](/conceitos/rede-do-mongodb), quando o plano permitir.

> [!atencao] A "Data API" acabou
>
> Textos antigos sugerem falar com o Atlas por HTTP. Esse serviço foi desligado em setembro de 2025. O caminho é o driver.
