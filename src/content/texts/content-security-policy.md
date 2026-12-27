> [!definicao]
>
> ***Content Security Policy*** (CSP) é um cabeçalho com regras: “scripts, só do meu site; imagens, só daqui e dali”. O navegador obedece e **bloqueia** o resto. Ela é a segunda barreira, para quando a primeira falhou.

> [!analogia] A senha do dia
>
> Num quartel, só entra quem sabe a **senha do dia**. Ela muda toda manhã. Um impostor com uniforme perfeito chega ao portão, e a sentinela pergunta. Ele não sabe. A senha de ontem também não serve. Na CSP rígida, cada script traz a senha daquela visita. O nome dela é ***nonce***.

```animacao
senha-do-dia-nextjs
```

## Dois níveis

| | Sem nonce | Com nonce |
| --- | --- | --- |
| Onde se escreve | `next.config.ts` | `proxy.ts` |
| Páginas prontas no build | Continuam | **Não**: todas são feitas na hora |
| Script injetado por invasor | Pode rodar | É bloqueado |
| Para quem | A maioria dos sites | Banco, saúde, exigência de norma |

O Next.js escreve pequenos scripts na própria página. Sem o nonce, é preciso liberar esse tipo de script com `'unsafe-inline'`, e isso libera também o do invasor. Ainda assim vale a pena: as outras regras continuam protegendo.

## Sem nonce

```ts next.config.ts
import type { NextConfig } from "next";

const emDesenvolvimento = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${emDesenvolvimento ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:caminho*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

| Regra | Quer dizer |
| --- | --- |
| `default-src 'self'` | Na dúvida, só do meu site |
| `form-action 'self'` | Formulários só enviam para mim |
| `frame-ancestors 'none'` | Ninguém coloca o meu site dentro de outro |
| `Strict-Transport-Security` | Abra sempre com HTTPS |
| `Permissions-Policy` | Esta página não usa câmera nem microfone |

O React usa `eval` em desenvolvimento para mostrar erros melhores. Por isso o `'unsafe-eval'` aparece **só** nesse modo.

## Com nonce

O [proxy](/conceitos/proxy-no-nextjs) sorteia a senha e a coloca nas regras. O Next.js a encontra ali e carimba os próprios scripts:

```ts exemplos/proxy-com-nonce.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const pedido = new Headers(request.headers);
  pedido.set("x-nonce", nonce);
  pedido.set("Content-Security-Policy", csp);

  const resposta = NextResponse.next({ request: { headers: pedido } });
  resposta.headers.set("Content-Security-Policy", csp);
  return resposta;
}
```

Uma página pronta do build foi feita **antes** de a senha existir, e os scripts dela seriam bloqueados. Por isso o nonce não combina com a [casca estática](/conceitos/partial-prerendering): toda página passa a ser desenhada na hora. Com Cache Components, diga isso em cada uma:

```tsx exemplos/pagina-com-nonce.tsx
import { connection } from "next/server";

export const instant = false; // aceito esperar o servidor

export default async function Page() {
  await connection(); // nada desta página sai do build
  return <h1>Extrato</h1>;
}
```

Testamos assim: na tabela do build a página aparece como `ƒ`, e todas as etiquetas `<script>` com arquivo vêm com o `nonce`. Escolha este caminho sabendo o preço.

## Estrear sem quebrar nada

Troque o nome do cabeçalho por `Content-Security-Policy-Report-Only`. O navegador **avisa** no console o que bloquearia e não bloqueia. Navegue pelo site, libere o que é legítimo e só então use o nome definitivo.

> [!nao] Liberar tudo para o erro sumir
>
> `script-src *` devolve o problema inteiro. Leia a mensagem: ela diz qual endereço faltou. Libere **só ele**.

> [!atencao] CSP não conserta o buraco
>
> Ela limita o estrago depois que alguém injetou código. O buraco se fecha antes: valide a entrada e tome cuidado com `dangerouslySetInnerHTML`. Todo o resto o React já escreve de forma segura.
