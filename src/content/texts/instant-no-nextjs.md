> [!definicao]
>
> Uma **navegação instantânea** troca a tela logo depois do clique, nem que seja por um esqueleto da próxima página. O **`instant`** é a configuração que diz se o Next.js deve **conferir** isso naquela rota.

> [!analogia] A vistoria antes da viagem
>
> Antes de pegar a estrada, o mecânico olha pneu, freio e óleo. A vistoria não faz o carro andar mais rápido. Ela **aponta o que vai deixar você parado**, enquanto ainda dá para consertar na oficina. Aqui, a oficina é o `next dev`.

```animacao
vistoria-do-carro-nextjs
```

## Uma página que trava

```tsx app/pedidos/page.tsx
import { cookies } from "next/headers";

export default async function Page() {
  const mesa = (await cookies()).get("mesa")?.value;
  const pedidos = await buscarPedidos(mesa); // leva 1 segundo
  return <Lista pedidos={pedidos} />;
}
```

A pessoa clica e **nada acontece** por um segundo. Ela clica de novo, achando que falhou. O `next dev` avisa na tela de erros, com o nome do componente culpado.

## As duas saídas

```tsx app/pedidos/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { buscarPratos } from "@/lib/cardapio";

async function MeusPedidos() {
  const mesa = (await cookies()).get("mesa")?.value ?? "?";
  const pratos = await buscarPratos();
  return <p>{`Mesa ${mesa}: ${pratos[0].nome}`}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Meus pedidos</h1>
      <Suspense fallback={<p>Buscando na cozinha…</p>}>
        <MeusPedidos />
      </Suspense>
    </main>
  );
}
```

- **O dado muda por pessoa ou por pedido?** Cerque com `<Suspense>`, como acima.
- **O dado é igual para muita gente?** Guarde com [`"use cache"`](/conceitos/use-cache).

## Por que a visita direta engana

Abrir o endereço na barra e clicar em um link são caminhos diferentes. Na visita direta, o servidor manda a página inteira, com todos os layouts. No clique, o layout que as duas páginas dividem **já está na tela**, e só o que vem abaixo dele é trocado.

| | Visita direta | Clique no link |
| --- | --- | --- |
| Partes novas | Do layout raiz para baixo | Só abaixo do layout em comum |
| Um Suspense no layout raiz ajuda? | Sim | Não: ele já ficou para trás |

Por isso uma página pode abrir bem pelo endereço e travar pelo link. A conferência olha os dois casos.

## Quando esperar é aceitável

Uma tela de recibo, por exemplo, só faz sentido completa. Declare a decisão:

```tsx app/recibo/page.tsx
import { cookies } from "next/headers";

export const instant = false; // pode esperar

export default async function Page() {
  const pedido = (await cookies()).get("pedido")?.value ?? "nenhum";
  return <h1>{`Recibo do pedido ${pedido}`}</h1>;
}
```

O `false` num layout não desliga a conferência das páginas dentro dele: cada uma responde por si.

> [!nao] false para calar o aviso
>
> O aviso some, e a espera continua lá para quem usa o site. Reserve para páginas em que você **decidiu** esperar.

## Congele a tela e olhe

As [DevTools do Next.js](/conceitos/nextjs-devtools) têm o **Navigation Inspector**. Ligue *Pause on navigations* e clique em um link. A tela para exatamente no que a pessoa vê primeiro. Depois, clique em *Resume*.

> [!atencao] Avisos só onde você pediu
>
> Em um projeto antigo, conferir tudo pode gerar uma avalanche de avisos. Com `experimental: { instantInsights: { validationLevel: "manual-warning" } }` no `next.config.ts`, só as páginas com `export const instant = true` são conferidas. Vá ligando uma por uma.
