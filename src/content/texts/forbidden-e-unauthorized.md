> [!definicao]
>
> Há duas negativas diferentes. **401** é “não sei quem você é, entre primeiro”. **403** é “sei quem você é, e você não pode”. O Next.js tem uma função para cada uma.

> [!analogia] Na porta do cinema
>
> Sem **ingresso**, o funcionário diz: “compre ali na bilheteria”. Isso se resolve. Com um ingresso da **sala 2**, ele não deixa você entrar na sala 5. Não adianta mostrar o ingresso de novo: o problema não é saber quem você é. O primeiro caso é 401, o segundo é 403.

```animacao
ingresso-do-cinema-nextjs
```

## Ligar

O recurso ainda é **experimental**: pode mudar numa próxima versão.

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { authInterrupts: true },
};

export default nextConfig;
```

## As duas telas

```tsx app/unauthorized.tsx
import Link from "next/link";

export default function NaoEntrou() {
  return (
    <main>
      <h1>Entre para continuar</h1>
      <Link href="/entrar">Entrar</Link>
    </main>
  );
}
```

```tsx app/forbidden.tsx
import Link from "next/link";

export default function SemPermissao() {
  return (
    <main>
      <h1>Esta área é da gerência</h1>
      <Link href="/">Voltar ao início</Link>
    </main>
  );
}
```

Elas funcionam como o [`not-found.tsx`](/conceitos/pagina-nao-encontrada-no-nextjs): valem para a pasta em que estão e para as de dentro.

## Chamar

```tsx app/gerencia/page.tsx
import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { lerSessao } from "@/lib/sessao";

async function Faturamento() {
  const sessao = await lerSessao();
  if (!sessao) unauthorized();
  if (sessao.papel !== "gerente") forbidden();
  return <p id="ok">Faturamento de hoje</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Conferindo…</p>}>
      <Faturamento />
    </Suspense>
  );
}
```

As duas funções **interrompem** o componente, como o `redirect`. Não precisa de `return`, e não coloque dentro de um `try`.

Pedimos a página sem sessão, com um garçom e com a gerente. A mesma regra numa rota de API:

```ts app/api/faturamento/route.ts
import { forbidden, unauthorized } from "next/navigation";
import { lerSessao } from "@/lib/sessao";

export async function GET() {
  const sessao = await lerSessao();
  if (!sessao) unauthorized();
  if (sessao.papel !== "gerente") forbidden();
  return Response.json({ total: 4120 });
}
```

```text
/api/faturamento   sem sessão  401
/api/faturamento   garçom      403
/api/faturamento   gerente     200  {"total":4120}
/gerencia          sem sessão  200
/gerencia          garçom      200
/gerencia          gerente     200  Faturamento de hoje
```

A **rota** devolveu 401 e 403. A **página** devolveu 200 nos três casos: ela já tinha começado a ser enviada quando a conferência terminou, e o status viaja [no começo da resposta](/conceitos/status-durante-o-streaming). A tela certa aparece, e o Next.js inclui um aviso para os buscadores não guardarem a página.

## Qual usar

| Situação | Use |
| --- | --- |
| Não entrou, e a página é comum | `redirect("/entrar")`: leva direto ao formulário |
| Não entrou, e você quer manter o endereço | `unauthorized()` |
| Entrou, mas falta permissão | `forbidden()` |
| Nem deve saber que existe | `notFound()` |

O último caso é importante. Se `/pedidos/2` responde 403 e `/pedidos/999` responde 404, um curioso descobre quais números existem. Para dados de **outras pessoas**, responda 404 nos dois.

> [!nao] Usar as funções no layout raiz
>
> Elas não funcionam ali: não há nada acima para desenhar a tela de erro.

> [!atencao] Sem o recurso experimental
>
> Você consegue o mesmo devolvendo um componente: `if (sessao.papel !== "gerente") return <SemPermissao />`. Fica um pouco mais repetido e não depende de nada que possa mudar.
