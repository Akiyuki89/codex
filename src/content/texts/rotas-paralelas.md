> [!definicao]
>
> **Rotas paralelas** mostram **mais de uma página ao mesmo tempo** no mesmo layout. Cada uma mora numa **vaga** (*slot*), uma pasta que começa com **arroba**, como `@pedidos`.

> [!analogia] A parede de TVs da portaria
>
> O porteiro vê quatro telas: garagem, elevador, rua, piscina. Cada uma tem a sua câmera. Se a da piscina sai do ar, só ela fica preta. As outras seguem. O layout é a parede, e cada vaga é uma TV.

```animacao
parede-de-tvs-nextjs
```

## Um painel com duas vagas

```arvore
app/
└── painel/
    ├── layout.tsx
    ├── page.tsx  # a vaga principal, children
    ├── @pedidos/
    │   ├── loading.tsx
    │   └── page.tsx
    └── @estoque/
        ├── error.tsx
        └── page.tsx
```

O layout recebe as vagas pelo nome, ao lado do `children`:

```tsx app/painel/layout.tsx
export default function Layout({ children, pedidos, estoque }: LayoutProps<"/painel">) {
  return (
    <>
      {children}
      <section aria-label="Pedidos">{pedidos}</section>
      <section aria-label="Estoque">{estoque}</section>
    </>
  );
}
```

```tsx app/painel/page.tsx
export default function Page() {
  return <h1>Painel</h1>;
}
```

```tsx app/painel/@pedidos/page.tsx
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  const pratos = await buscarPratos();

  return <p>{pratos.length} pratos à venda</p>;
}
```

```tsx app/painel/@pedidos/loading.tsx
export default function Loading() {
  return <p>Contando os pratos…</p>;
}
```

```tsx app/painel/@estoque/page.tsx
export default function Page() {
  return <p>Estoque em dia</p>;
}
```

O endereço é só `/painel`. O estoque aparece na hora, enquanto os pedidos ainda mostram “Contando…”.

## Por que não usar só componentes?

Para muitos painéis, componentes comuns com `<Suspense>` resolvem, e são mais fáceis de seguir. As rotas paralelas valem quando você quer:

- `loading.tsx` e `error.tsx` **por área**, como arquivos;
- que cada área **navegue por conta própria**, como abas com endereço;
- abrir uma janela por cima da página, com as [rotas interceptadas](/conceitos/rotas-interceptadas).

## Quando a vaga não tem página

Crie `/painel/equipe` só para a área principal:

```tsx app/painel/equipe/page.tsx
export default function Page() {
  return <h1>Equipe</h1>;
}
```

O que as vagas `@pedidos` e `@estoque` mostram nesse endereço?

- **Chegando por um link**, elas **continuam** com o que já tinham.
- **Recarregando** a página, o Next.js não tem como saber o que havia ali. Ele procura o `default.tsx`.

Sem o `default.tsx`, o build nem termina:

```text
Error: Parallel route slots cannot render the same URLs
The following layouts have parallel route slots that cannot render the same URLs:
app/painel/layout.tsx
- /painel/equipe is missing a matching page or default.tsx in @estoque, @pedidos
```

A solução é dizer o que mostrar. Devolver `null` significa “nada”:

```tsx app/painel/@pedidos/default.tsx
export default function Default() {
  return null;
}
```

```tsx app/painel/@estoque/default.tsx
export default function Default() {
  return null;
}
```

> [!sim] Crie o default junto com a vaga
>
> Toda pasta com `@` nasce com `page.tsx` **e** `default.tsx`. Assim, ninguém descobre a falta no dia da publicação.

> [!nao] Esconder uma área com if
>
> `return admin ? painelAdmin : painelComum` escolhe o que **aparece**. As duas vagas **rodam** no servidor, e o conteúdo das duas é enviado. Confira a permissão dentro da página da vaga, [junto do dado](/conceitos/data-access-layer).

> [!atencao] O children também é uma vaga
>
> `app/painel/page.tsx` é o mesmo que `app/painel/@children/page.tsx`. Se uma rota existe só numa vaga com arroba, a área principal também precisa de um `default.tsx`, ou recarregar dá 404.
