> [!definicao]
>
> Contar dá certo até muita gente contar ao mesmo tempo. Dois leem 10, os dois escrevem 11, e um pedido sumiu. Num Durable Object isso não acontece, porque só ele escreve. Com um objeto **por pessoa**, o mesmo contador vira um **limite de uso**.

> [!analogia] As fichas do fliperama
>
> Você entra com cinco fichas, e o caixa lhe dá uma nova a cada dez minutos, até o máximo de cinco. Pode jogar cinco seguidas, se quiser. Depois, **espera pingar**. Ninguém precisa de um fiscal contando partidas por hora: as fichas contam por ele.

```animacao
fichas-do-fliperama-cloudflare
```

## O erro e o acerto

O primeiro contador lê e grava no KV. O segundo usa um objeto:

```js index.js
import { DurableObject } from "cloudflare:workers";

export class Contador extends DurableObject {
  somar(quanto = 1) {
    this.ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS c (id INTEGER PRIMARY KEY, n INTEGER)");
    return this.ctx.storage.sql.exec(
      "INSERT INTO c VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET n = n + excluded.n RETURNING n", quanto).one().n;
  }
}

export class Fichas extends DurableObject {
  static MAXIMO = 3;
  static POR_SEGUNDO = 1;
  async pedir() {
    const agora = Date.now();
    const { fichas, quando } = (await this.ctx.storage.get("b")) ?? { fichas: Fichas.MAXIMO, quando: agora };
    const cheias = Math.min(Fichas.MAXIMO, fichas + ((agora - quando) / 1000) * Fichas.POR_SEGUNDO);
    const pode = cheias >= 1;
    await this.ctx.storage.put("b", { fichas: pode ? cheias - 1 : cheias, quando: agora });
    return { pode, espere: pode ? 0 : Math.ceil((1 - cheias) / Fichas.POR_SEGUNDO) };
  }
}

export default {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === "/kv") {
      const n = Number(await env.KV.get("n")) + 1;
      await env.KV.put("n", String(n));
      return new Response(`${n}\n`);
    }
    if (pathname === "/objeto") return new Response(`${await env.CONTADOR.getByName("visitas").somar()}\n`);

    const { pode, espere } = await env.FICHAS.getByName(searchParams.get("quem")).pedir();
    if (!pode) return new Response("devagar\n", { status: 429, headers: { "Retry-After": String(espere) } });
    return new Response("feito\n");
  },
};
```

```json wrangler.jsonc
{
  "name": "contas-certas",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "KV", "id": "local" }],
  "durable_objects": {
    "bindings": [
      { "name": "CONTADOR", "class_name": "Contador" },
      { "name": "FICHAS", "class_name": "Fichas" }
    ]
  },
  "exports": {
    "Contador": { "type": "durable-object", "storage": "sqlite" },
    "Fichas": { "type": "durable-object", "storage": "sqlite" }
  }
}
```

```js visitas.mjs
for (const rota of ["kv", "objeto"]) {
  const vistos = await Promise.all(Array.from({ length: 50 }, async () => Number(await (await fetch(`${process.env.U}/${rota}`)).text())));
  const total = Math.max(...vistos);
  console.log(rota.padEnd(7), "50 visitas juntas |", total === 50 ? "contou 50, certo" : "contou menos de 50: perdeu visitas");
}
```

```text 50 visitas ao mesmo tempo
kv      50 visitas juntas | contou menos de 50: perdeu visitas
objeto  50 visitas juntas | contou 50, certo
```

O KV de verdade erra ainda mais, porque a leitura pode vir de uma cópia antiga.

## O balde de fichas

```text ana pede cinco vezes seguidas, bia pede uma, e ana espera
ana: feito
ana: feito
ana: feito
ana: devagar | Retry-After: 1
ana: devagar | Retry-After: 1
bia: feito
... 2 segundos
ana: feito
```

As três primeiras gastaram as fichas guardadas. As seguintes ouviram "devagar", com o tempo de espera no cabeçalho `Retry-After`. A Bia tem o próprio balde.

## Quando um objeto é pouco

Em dezembro de 2026, a documentação fala em **mil pedidos por segundo** por objeto, e em menos se cada um der trabalho. Um "curtir" num vídeo famoso passa disso. A saída é dividir:

```js trecho: contador em pedaços
const PEDACOS = 16;
const pedaco = Math.floor(Math.random() * PEDACOS);
await env.CONTADOR.getByName(`curtidas:${video}:${pedaco}`).somar();

// para ler: soma os 16, e guarda o resultado no cache por alguns segundos
```

Você ganha 16 vezes mais folga e perde a leitura instantânea. Serve para curtida. **Não serve para vaga**, em que cada unidade importa.

## O limite certo no lugar certo

| Quer | Use |
| --- | --- |
| Segurar robô e ataque | [Rate limiting do WAF](/conceitos/limite-de-pedidos-na-cloudflare): nem chega ao Worker |
| Teto aproximado, por minuto | Rate Limiting API, um binding do Workers |
| Cota exata, por cliente que paga | Durable Object |
| Só saber quantos foram | [Analytics Engine](/conceitos/analytics-engine) |

> [!nao] Cada pergunta é uma viagem
>
> O Worker está perto da pessoa, e o objeto pode estar em outro continente. Em cota diária, dá para o Worker pedir **um lote** de 50 fichas e gastar sem perguntar. O limite fica um pouco folgado, e o site, rápido.

> [!atencao] Decida o que fazer se o objeto falhar
>
> Um erro no contador não pode derrubar o site inteiro. Em limite de cortesia, deixe passar. Em **tentativa de senha**, bloqueie. Escreva essa escolha no código, num `catch` que alguém consiga ler.
