> [!definicao]
>
> Uma **instância** é uma cópia do servidor rodando. Com duas ou mais, o site aguenta mais gente e continua no ar se uma cair. Um **balanceador** divide os pedidos entre elas. O cuidado: as cópias **não conversam** sozinhas.

> [!analogia] Os caixas do supermercado
>
> São dez caixas. O gerente baixou o preço do arroz e avisou **só o caixa 3**. Quem passar nos outros paga o preço velho, e a confusão começa. O supermercado resolve com um sistema central: muda lá, e todos os caixas leem do mesmo lugar.

```animacao
caixas-do-supermercado-nextjs
```

## O que muda com várias cópias

| Assunto | Problema | Solução |
| --- | --- | --- |
| Código | Dois builds geram nomes diferentes | Um build só, copiado para todas |
| Server Actions | “Failed to find Server Action” | A mesma chave de criptografia |
| `"use cache"` e `revalidateTag` | Cada cópia com um dado | Um cache handler comum |
| Troca de versão | Navegador velho, servidor novo | `deploymentId` |
| Contador na memória | [Limite de pedidos](/conceitos/limite-de-requisicoes-no-nextjs) furado | Contar no Redis |

## Um build, uma chave, um nome

Construa **uma vez**, no CI, e distribua a mesma pasta ou imagem. A chave que protege as [Server Actions](/conceitos/seguranca-em-server-actions) e o nome da versão entram nesse build:

```bash
export NEXT_SERVER_ACTIONS_ENCRYPTION_KEY="$(openssl rand -base64 32)"   # crie uma vez e guarde
export NEXT_DEPLOYMENT_ID="$(git rev-parse --short HEAD)"
npm run build
```

Com o nome da versão, o navegador percebe que o servidor mudou. Em vez de quebrar no meio de um clique, ele **recarrega a página** e pega tudo novo.

## O problema, medido

Esta página guarda um sorteio em cache:

```ts lib/sorteio.ts
import { cacheLife, cacheTag } from "next/cache";

export async function sortear() {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("sorteio");
  return Math.floor(Math.random() * 1_000_000);
}
```

```tsx app/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import { sortear } from "@/lib/sorteio";

async function Numero() {
  await connection(); // calculado na visita, e não no build
  return <p>{`número ${await sortear()}`}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>…</p>}>
      <Numero />
    </Suspense>
  );
}
```

```ts app/api/novo/route.ts
import { revalidateTag } from "next/cache";

export async function POST() {
  revalidateTag("sorteio", { expire: 0 });
  return new Response(null, { status: 204 });
}
```

Ligamos **duas cópias** do mesmo build. Sem configurar nada, cada uma sorteia o seu:

```text
cópia A: número 712503
cópia B: número 858916
(revalidateTag na cópia A)
cópia A: número 731637
cópia B: número 858916
```

## O lugar comum

O **cache handler** é um arquivo com cinco funções. O Next.js as chama para guardar e buscar resultados. Este guarda em uma **pasta** que as duas cópias enxergam:

```js cache/comum.js
const { createHash, randomUUID } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");

const pasta = process.env.PASTA_DO_CACHE;

function arquivo(nome) {
  return path.join(pasta, createHash("sha256").update(nome).digest("hex"));
}

async function ler(nome) {
  try {
    return JSON.parse(await fs.readFile(arquivo(nome), "utf8"));
  } catch {
    return undefined; // não existe, ou falhou: o Next.js calcula de novo
  }
}

async function gravar(nome, dados) {
  await fs.mkdir(pasta, { recursive: true });
  const rascunho = path.join(pasta, randomUUID());
  await fs.writeFile(rascunho, JSON.stringify(dados));
  await fs.rename(rascunho, arquivo(nome)); // ninguém lê um arquivo pela metade
}

module.exports = {
  // guarda um resultado
  async set(chave, promessa) {
    const entrada = await promessa;
    const bytes = await new Response(entrada.value).arrayBuffer();
    await gravar(chave, { ...entrada, value: Buffer.from(bytes).toString("base64") });
  },

  // devolve um resultado, se ele ainda vale
  async get(chave, etiquetasDaRota) {
    const entrada = await ler(chave);
    if (!entrada) return undefined;

    for (const etiqueta of [...entrada.tags, ...etiquetasDaRota]) {
      const mudouEm = await ler(`etiqueta:${etiqueta}`);
      if (mudouEm > entrada.timestamp) return undefined;
    }
    const bytes = Buffer.from(entrada.value, "base64");
    return { ...entrada, value: new Response(bytes).body };
  },

  // revalidateTag e updateTag chegam aqui
  async updateTags(etiquetas) {
    await Promise.all(etiquetas.map((e) => gravar(`etiqueta:${e}`, Date.now())));
  },

  async refreshTags() {}, // nada a copiar: sempre lemos do lugar comum
  async getExpiration() {
    return Infinity; // "confira as etiquetas no get"
  },
};
```

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheHandlers: {
    remote: require.resolve("./cache/comum.js"),
  },
};

export default nextConfig;
```

O mesmo teste, com o handler ligado:

```text
cópia A: número 859228
cópia B: número 859228
(revalidateTag na cópia A)
cópia A: número 923819
cópia B: número 923819
```

As duas cópias mostram o mesmo número. E quem pediu a mudança foi a A, mas a B também mudou.

## Da pasta para o Redis

Uma pasta só serve para cópias na mesma máquina. Com servidores separados, troque o miolo de `ler` e `gravar` por um [Redis](/conceitos/cache-de-queries-com-redis):

```js
const ler = async (nome) => JSON.parse((await redis.get(nome)) ?? "null") ?? undefined;
const gravar = (nome, dados, segundos) =>
  redis.set(nome, JSON.stringify(dados), { EX: segundos });
```

- Use o `expire` da entrada como prazo do Redis. O Next.js **nunca apaga** nada do seu armazenamento.
- Se o Redis cair, devolva `undefined`. O site fica mais lento, e continua no ar.
- Este exemplo trata toda mudança como imediata. O handler oficial também aceita “sirva o velho enquanto refaz”, pelo segundo argumento do `updateTags`.

Já existem pacotes da comunidade com isso pronto e testado. Leia o deste artigo para entender, e use um deles em produção.

## default ou remote?

Configurar `remote` muda só o `"use cache: remote"`. O `"use cache"` comum continua na memória de cada cópia, rápido e independente. Se o dado precisa ser igual em todas, use [`remote`](/conceitos/use-cache-private-e-remote). O [ISR](/conceitos/isr) tem outra opção, no singular: `cacheHandler`.

## Erro comum: guardar estado em uma variável

Um `const sessoes = new Map()` funciona com uma cópia. Com três, a pessoa entra na A, o próximo pedido cai na B, e ela está deslogada. Sessão, carrinho e contador moram no banco, no Redis ou em um [cookie assinado](/conceitos/sessoes-no-nextjs).

> [!atencao] Troque uma cópia por vez
>
> Na atualização, as versões velha e nova convivem por alguns minutos. Mudança no banco precisa funcionar com **as duas**: primeiro acrescente a coluna, publique, e só depois remova a antiga. Dê também uns 30 segundos para cada cópia terminar o que está fazendo antes de desligar.
