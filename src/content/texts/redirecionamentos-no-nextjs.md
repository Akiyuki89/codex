> [!definicao]
>
> **Redirecionar** é responder “não é aqui, é **ali**”. A pessoa pede um endereço, e o navegador vai sozinho para outro. Os conceitos gerais estão em [Redirecionamento de URL](/conceitos/redirecionamento-de-url).

> [!analogia] O aviso na porta da loja
>
> “**Hoje** atendemos na loja da esquina” é temporário: amanhã você volta aqui. “**Mudamos** para a Rua Nova, 10” é permanente: você risca o endereço antigo da agenda. O navegador e o Google também riscam.

```animacao
aviso-na-porta-nextjs
```

## redirect(), no meio do trabalho

Serve em Server Components, Server Actions e Route Handlers:

```tsx app/promocao/page.tsx
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/cardapio");
}
```

```tsx app/loja-antiga/page.tsx
import { permanentRedirect } from "next/navigation";

export default function Page() {
  permanentRedirect("/cardapio");
}
```

```bash
curl -sI http://localhost:3000/promocao | grep -iE "^(HTTP|location)"
curl -sI http://localhost:3000/loja-antiga | grep -iE "^(HTTP|location)"
```

```text
HTTP/1.1 307 Temporary Redirect
location: /cardapio
HTTP/1.1 308 Permanent Redirect
location: /cardapio
```

| Código | Função | Significa |
| --- | --- | --- |
| 307 | `redirect` | Temporário |
| 308 | `permanentRedirect` | Permanente, o navegador guarda |
| 303 | `redirect` numa ação de formulário, sem JavaScript | Vá para lá com um pedido novo |

Não precisa escrever `return`. A função interrompe tudo o que vem depois.

## Depois de salvar

O uso mais comum: criou, vai para a página do que foi criado.

```ts app/acoes.ts
"use server";

import { redirect } from "next/navigation";

export async function criarPrato(formulario: FormData) {
  let id: string;

  try {
    id = await salvarNoBanco(String(formulario.get("nome")));
  } catch {
    return { erro: "Não deu para salvar. Tente de novo." };
  }

  redirect(`/pratos/${id}`); // fora do try
}

async function salvarNoBanco(nome: string) {
  if (!nome) throw new Error("Nome vazio");
  return "42";
}
```

> [!nao] redirect dentro do try
>
> Ele funciona **lançando um erro especial**, que o Next.js apanha. Dentro do `try`, quem apanha é o seu `catch`, e a pessoa vê “não deu para salvar” quando deu certo.

## Endereço que mudou de nome

Você sabe a regra de antemão? Então ela não precisa de página nem de código. Vai no `next.config.ts`:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/menu/:id", destination: "/pratos/:id", permanent: true },
    ];
  },
};

export default nextConfig;
```

O `:id` é copiado de um lado para o outro. Mais padrões em [Regras de rota](/conceitos/regras-de-rota-no-next-config).

## Qual usar

| Situação | Use |
| --- | --- |
| A página descobre que a pessoa deve ir a outro lugar | `redirect` |
| Terminou uma Server Action | `redirect` |
| Clique ou evento no navegador | [`useRouter`](/conceitos/hooks-de-navegacao-no-nextjs) |
| Endereço antigo, regra fixa | `redirects` no `next.config.ts` |
| Depende de cookie ou país, antes de a página começar | [`proxy.ts`](/conceitos/redirecionar-e-reescrever-no-proxy) |

> [!atencao] Permanente é difícil de desfazer
>
> O navegador guarda o 308 e nem pergunta mais ao servidor. Se você errar o destino, quem já visitou continua indo para o lugar errado. Na dúvida, comece com o temporário.
