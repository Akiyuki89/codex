> [!definicao]
>
> **Depurar** é descobrir por que o programa faz o que faz. No Next.js, há uma pergunta antes de todas: esse código roda no **servidor** ou no **navegador**?

> [!analogia] O detetive e as pegadas
>
> Um bom detetive não acusa ninguém ao chegar. Ele olha **onde** estão as pegadas: na sala ou no jardim? Procurar no jardim uma pegada que está na sala é perder a tarde. O terminal é a sala. O console do navegador é o jardim.

```animacao
detetive-e-pegadas-nextjs
```

## Onde olhar

| Código | Onde o log aparece |
| --- | --- |
| Server Component, action, rota, proxy | Terminal do `next dev` |
| Client Component, depois de carregar | Console do navegador |
| Client Component, no primeiro desenho | Terminal **e** navegador |

A última linha confunde muita gente: o Client Component também é [desenhado no servidor](/conceitos/use-client) na primeira visita.

Para juntar tudo no terminal, ligue:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  logging: {
    browserToTerminal: true, // traz os logs do navegador
    fetches: { fullUrl: true }, // mostra cada fetch do servidor
  },
  experimental: { requestInsights: true },
};

export default nextConfig;
```

## Pausar o código

Às vezes, dez `console.log` não bastam. Com um **ponto de parada**, o programa congela em uma linha e deixa você olhar as variáveis.

**No servidor**, ligue o inspetor:

```bash
npm run dev -- --inspect
```

Abra `chrome://inspect` no Chrome e clique em *inspect*. **No VS Code**, é mais direto. Crie este arquivo e aperte F5:

```json .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: servidor",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev -- --inspect"
    },
    {
      "name": "Next.js: navegador",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    }
  ]
}
```

Clique ao lado do número de uma linha para marcar a parada. Escrever `debugger;` no código faz o mesmo.

## Descobrir o que demora

O `requestInsights: true`, ainda experimental, grava uma linha do tempo de cada pedido em desenvolvimento. Ela aparece nas [DevTools](/conceitos/nextjs-devtools) e no terminal. Esta página espera um segundo pela cozinha:

```tsx app/pratos/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import { buscarPratos } from "@/lib/cardapio";

async function Lista() {
  await connection();
  const pratos = await buscarPratos();
  return <p>{pratos.map((p) => p.nome).join(", ")}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Buscando…</p>}>
      <Lista />
    </Suspense>
  );
}
```

```bash
npx next experimental-request-insights list --route /pratos
```

```text
/pratos 1.06 s ok
  kind request id 532rd8zsheHapHJauyw9x page 532rd8zs
```

Copie o `id` e peça os detalhes: compilação, buscas e desenho, cada um com o seu tempo.

```bash
npx next experimental-request-insights get <id>
```

## Roteiro por sintoma

| Sintoma | Comece por |
| --- | --- |
| Dado velho na tela | [Camadas de cache](/conceitos/camadas-de-cache-no-nextjs) |
| Aviso de hidratação | [Erros de hidratação](/conceitos/erros-de-hidratacao) |
| Erro só em produção | `next build` e `next start` no seu computador |
| Erro no build, sem dizer onde | `next build --debug-prerender` |
| Tudo estranho depois de atualizar pacotes | Apague a pasta `.next` e tente de novo |

O `--debug-prerender` mostra os nomes e as linhas originais. Ele é só para investigar: não publique esse build.

## Build sem memória

A mensagem `JavaScript heap out of memory` diz que o Node.js passou do limite. Dê mais espaço, se a máquina tiver:

```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

Se continuar, veja se há [pacotes pesados](/conceitos/analise-dos-pacotes) entrando à toa.

## Erro comum: a mensagem escondida em produção

Em produção, o erro do servidor chega ao navegador sem detalhes, só com um código, o **digest**. É proteção: a mensagem poderia ter senha ou nome de tabela. Procure o mesmo código no log do servidor. Lá está a mensagem inteira.

> [!atencao] Mude uma coisa por vez
>
> Ao mudar três coisas, você não sabe qual resolveu, nem se duas pioraram. E, ao achar a causa, escreva um [teste](/conceitos/testes-unitarios-no-nextjs) que falhe por ela. O defeito não volta calado.
