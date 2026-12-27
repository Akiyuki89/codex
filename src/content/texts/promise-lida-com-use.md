> [!definicao]
>
> Um Server Component pode entregar uma **promise** (um resultado que ainda vai chegar) a um Client Component. Ele a lê com **`use`**, e o React espera só naquele ponto.

> [!analogia] O tíquete da lavanderia
>
> Você deixa o casaco e recebe um **tíquete**. O casaco ainda não está pronto, mas o tíquete já está na sua mão: pode guardá-lo ou dar a outra pessoa. Só quem for **retirar** espera no balcão. A promise é o tíquete, e `use` é ir ao balcão.

```animacao
tiquete-da-lavanderia-nextjs
```

## Por que não simplesmente await?

O gráfico precisa ser de cliente, pois reage ao mouse. Os dados estão no servidor. Com `await` na página, o título espera junto. Com a promise, a página segue:

```tsx app/page.tsx
import { Suspense } from "react";
import { Vendas } from "./vendas";

async function buscarVendas() {
  await new Promise((ok) => setTimeout(ok, 1000));
  return [
    { dia: "seg", total: 40 },
    { dia: "ter", total: 65 },
  ];
}

export default function Page() {
  const vendas = buscarVendas(); // sem await: começou, e seguimos

  return (
    <main>
      <h1>Vendas da semana</h1>
      <Suspense fallback={<p>Somando…</p>}>
        <Vendas dados={vendas} />
      </Suspense>
    </main>
  );
}
```

```tsx app/vendas.tsx
"use client";

import { use, useState } from "react";

type Venda = { dia: string; total: number };

export function Vendas({ dados }: { dados: Promise<Venda[]> }) {
  const vendas = use(dados); // espera aqui
  const [dia, setDia] = useState(vendas[0].dia);
  const atual = vendas.find((venda) => venda.dia === dia);

  return (
    <section>
      {vendas.map((venda) => (
        <button key={venda.dia} onClick={() => setDia(venda.dia)}>
          {venda.dia}
        </button>
      ))}
      <p>Total: {atual?.total}</p>
    </section>
  );
}
```

O valor chega na **mesma resposta** da página. O navegador não faz um segundo pedido, e não há `useEffect`. O HTML já vem com o total:

```bash
curl -s http://localhost:3000 | grep -oE "Somando…|Total: (<!-- -->)?[0-9]+" | uniq
```

```text
Somando…
Total: <!-- -->40
```

## As três formas, lado a lado

| Forma | A página espera? | Bom para |
| --- | --- | --- |
| `await` na página e passar o valor | Sim | Dado que chega em milésimos |
| Passar a promise e ler com `use` | Só o pedaço | Dado lento em parte interativa |
| Buscar no navegador | Não, mas começa tarde | Dado que muda com a interação |

> [!sim] Um dado, muitos leitores
>
> Ponha a promise num [contexto](/conceitos/provedores-de-contexto-no-nextjs) e leia-a em vários componentes. Todos usam o mesmo tíquete, e a busca acontece uma vez.

## E se a busca falhar?

A promise rejeitada vira erro no componente que chamou `use`, e o [`error.tsx`](/conceitos/erros-no-nextjs) mais próximo o mostra. Para uma parte opcional, trate antes de entregar:

```ts
const vendas = buscarVendas().catch(() => []);
```

Assim o componente recebe uma lista vazia, e a página continua de pé.

## Erro comum: criar a promise no componente de cliente

```tsx
"use client";
export function Vendas() {
  const vendas = use(fetch("/api/vendas").then((r) => r.json())); // errado
}
```

Cada desenho cria uma promise **nova**, o React espera de novo, desenha de novo, e não sai do lugar. A promise precisa vir **de fora**: do servidor, ou de uma biblioteca que a guarde.

> [!atencao] Só o que atravessa
>
> O valor dentro da promise segue as regras de [props do servidor](/conceitos/props-serializaveis): dados, sim; funções e objetos de classe, não. E tudo que estiver nele fica visível no navegador.
