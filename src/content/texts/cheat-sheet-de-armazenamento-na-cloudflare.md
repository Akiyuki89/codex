> [!definicao]
>
> Os cinco lugares de guardar coisas dos Workers, com o **código mínimo** de cada um. O programa inteiro desta página rodou no simulador local.

## Qual eu uso?

```ramos
O que você quer guardar?
Arquivo: foto, PDF, backup -> R2
Tabela, com busca e ordem -> D1
Um valor lido o tempo todo -> KV
Uma disputa: assento, saldo, sala -> Durable Object
Um trabalho para fazer depois -> Queues
Já tenho Postgres ou MySQL -> Hyperdrive
Contar eventos, sem guardar cada um -> Analytics Engine
```

## Tudo num arquivo

```js index.js
import { DurableObject } from "cloudflare:workers";

export class Contador extends DurableObject {
  async soma(n) {
    const total = ((await this.ctx.storage.get("total")) ?? 0) + n;
    await this.ctx.storage.put("total", total);
    return total;
  }
}

export default {
  async fetch(pedido, env) {
    const saida = {};

    // KV: chave e valor, com validade em segundos
    await env.AVISOS.put("faixa", JSON.stringify({ texto: "frete grátis" }), { expirationTtl: 3600 });
    saida.kv = await env.AVISOS.get("faixa", "json");

    // D1: sempre com ? e bind
    await env.DB.prepare("INSERT INTO bolo (nome, preco) VALUES (?, ?)").bind("cenoura", 4500).run();
    saida.d1_um = await env.DB.prepare("SELECT nome FROM bolo WHERE preco < ?").bind(5000).first();

    // D1: várias ordens, tudo ou nada
    const lote = await env.DB.batch([
      env.DB.prepare("UPDATE bolo SET preco = preco + 100"),
      env.DB.prepare("SELECT nome, preco FROM bolo"),
    ]);
    saida.d1_lote = lote[1].results;

    // R2: arquivos
    await env.FOTOS.put("notas/1.txt", "nota fiscal", { httpMetadata: { contentType: "text/plain" } });
    const arquivo = await env.FOTOS.get("notas/1.txt");
    saida.r2 = [arquivo.httpMetadata.contentType, await arquivo.text()];
    saida.r2_lista = (await env.FOTOS.list({ prefix: "notas/" })).objects.map((o) => o.key);

    // Durable Object: um por nome, um pedido por vez
    const contador = env.CONTADOR.getByName("visitas");
    await contador.soma(1);
    saida.objeto = await contador.soma(4);

    // Queues: deixa para depois
    await env.FILA.send({ pedido: 7 });
    return Response.json(saida);
  },

  async queue(lote) {
    for (const m of lote.messages) {
      console.log("da fila:", JSON.stringify(m.body));
      m.ack();
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "armazem",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "kv_namespaces": [{ "binding": "AVISOS", "id": "avisos" }],
  "d1_databases": [
    { "binding": "DB", "database_name": "armazem", "database_id": "armazem", "migrations_dir": "migrations" }
  ],
  "r2_buckets": [{ "binding": "FOTOS", "bucket_name": "fotos" }],
  "exports": { "Contador": { "type": "durable-object", "storage": "sqlite" } },
  "durable_objects": { "bindings": [{ "name": "CONTADOR", "class_name": "Contador" }] },
  "queues": {
    "producers": [{ "binding": "FILA", "queue": "tarefas" }],
    "consumers": [{ "queue": "tarefas", "max_batch_timeout": 1 }]
  }
}
```

```text simulação local
kv        {"texto":"frete grátis"}
d1_um     {"nome":"cenoura"}
d1_lote   [{"nome":"cenoura","preco":4600}]
r2        ["text/plain","nota fiscal"]
r2_lista  ["notas/1.txt"]
objeto    5
da fila: {"pedido":7}
```

## Cuidados de cada um

| | A pegadinha |
| --- | --- |
| **KV** | A mudança demora até 60 segundos ou mais para aparecer em todo lugar |
| **KV** | Uma gravação por segundo na mesma chave |
| **D1** | Ler sem índice conta **a tabela inteira** como linhas lidas |
| **D1** | Juntar texto na consulta abre a porta à [injeção de SQL](/conceitos/sql-injection); use `bind` |
| **R2** | `get` devolve `null` se não existe. Confira antes de usar |
| **Durable Object** | O que está só em `this.algo` some quando ele dorme |
| **Durable Object** | Um objeto só para o site todo vira gargalo |
| **Queues** | A mesma mensagem pode chegar duas vezes |

## Limites, em dezembro de 2026

| | Tamanho máximo | No plano grátis |
| --- | --- | --- |
| KV | 25 MiB por valor | 100 mil leituras e 1.000 gravações por dia |
| D1 | 10 GB por banco (500 MB no grátis) | 5 milhões de linhas lidas por dia |
| R2 | 5 TiB por arquivo | 10 GB guardados |
| Durable Object | 10 GB por objeto | 100 mil pedidos por dia |
| Queues | 128 KB por mensagem | 10 mil operações por dia |
| Vectorize | 1.536 números por vetor | 5 milhões de números guardados |

> [!nao] O local não é o de verdade
>
> O simulador guarda tudo numa pasta do computador, e nele a gravação do KV aparece na hora. No mundo real, demora. Teste a sua tela pensando nesse atraso.

> [!atencao] Misture sem medo
>
> O mesmo Worker usa todos. O comum é: arquivo no R2, o nome dele no D1, a lista pronta no KV e a disputa no Durable Object.
