> [!definicao]
>
> **SWR** e **TanStack Query** são bibliotecas que buscam dados **pelo navegador** e cuidam do resto: guardar, atualizar de tempos em tempos, tentar de novo se falhar.

> [!analogia] O placar do estádio
>
> O jornal impresso traz o resultado de ontem, certo e parado. O **placar** muda enquanto você olha. Ninguém imprime um jornal a cada gol. Uma página comum é o jornal, feito no servidor. Uma busca no navegador é o placar.

```animacao
placar-do-estadio-nextjs
```

## Preciso disso?

| Situação | Ferramenta |
| --- | --- |
| Cardápio, artigo, perfil | [Server Component](/conceitos/busca-em-server-components) |
| Mesas livres, atualizadas a cada cinco segundos | SWR ou TanStack Query |
| Lista infinita ao rolar | SWR ou TanStack Query |
| Sugestões enquanto a pessoa digita | SWR ou TanStack Query |
| Enviar um formulário | [Server Action](/conceitos/use-server) |

## Um placar com SWR

Uma [rota](/conceitos/route-handlers) devolve o número atual:

```ts app/api/mesas/route.ts
export async function GET() {
  const livres = 3 + (Math.floor(Date.now() / 1000) % 5);
  return Response.json({ livres });
}
```

O componente busca e repete a cada dois segundos:

```tsx app/mesas-livres.tsx
"use client";

import useSWR from "swr";

type Mesas = { livres: number };

const buscar = (url: string): Promise<Mesas> => fetch(url).then((r) => r.json());

export function MesasLivres({ inicio }: { inicio: Mesas }) {
  const { data, error } = useSWR("/api/mesas", buscar, {
    fallbackData: inicio, // vem do servidor
    refreshInterval: 2000,
  });

  if (error) return <p>Sem conexão com o salão.</p>;
  return <p>Mesas livres: {data?.livres}</p>;
}
```

A página entrega o **primeiro** valor. Quem abre já vê um número, e não um “carregando”:

```tsx app/page.tsx
import { Suspense } from "react";
import { io } from "next/cache";
import { MesasLivres } from "./mesas-livres";

async function Salao() {
  await io();
  const livres = 3 + (Math.floor(Date.now() / 1000) % 5); // o mesmo cálculo da rota
  return <MesasLivres inicio={{ livres }} />;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Contando mesas…</p>}>
      <Salao />
    </Suspense>
  );
}
```

O HTML já chega com o número, antes de qualquer JavaScript:

```bash
curl -s http://localhost:3000 | grep -oE "Mesas livres: (<!-- -->)?[0-9]" | head -1
```

```text
Mesas livres: <!-- -->7
```

Com a página aberta, o texto muda sozinho a cada dois segundos, conforme a rota responde.

O nome SWR vem de *stale-while-revalidate*: mostrar o valor guardado e, enquanto isso, buscar o novo.

## O mesmo com TanStack Query

Ela pede um [provedor](/conceitos/provedores-de-contexto-no-nextjs) e, em troca, traz mais recursos para telas com muita edição:

```tsx app/com-query/provedor.tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function ProvedorDeBusca({ children }: { children: React.ReactNode }) {
  const [cliente] = useState(() => new QueryClient());
  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
```

O `useState` importa: ele garante **um** cliente por pessoa. Uma constante no topo do arquivo seria dividida por todos os visitantes no servidor, e o dado de um apareceria para outro.

```tsx app/com-query/mesas.tsx
"use client";

import { useQuery } from "@tanstack/react-query";

export function Mesas() {
  const { data, isPending } = useQuery({
    queryKey: ["mesas"],
    queryFn: async (): Promise<{ livres: number }> => (await fetch("/api/mesas")).json(),
    refetchInterval: 2000,
  });

  return <p>{isPending ? "Contando…" : `Mesas livres: ${data?.livres}`}</p>;
}
```

```tsx app/com-query/page.tsx
import { Mesas } from "./mesas";
import { ProvedorDeBusca } from "./provedor";

export default function Page() {
  return (
    <ProvedorDeBusca>
      <Mesas />
    </ProvedorDeBusca>
  );
}
```

A trilha de React ensina [TanStack Query](/conceitos/tanstack-query) desde o começo.

| | SWR | TanStack Query |
| --- | --- | --- |
| Tamanho e conceitos | Menor | Maior |
| Alterar dados e desfazer | Básico | Completo |
| Painel de depuração | Não vem junto | Sim |

## Erro comum: usar para tudo

Quem vem de uma aplicação React pura leva a biblioteca para cada página. O resultado abre vazio, baixa JavaScript e **depois** busca. Comece no servidor, e traga a biblioteca só para o placar.

> [!atencao] Volta à aba, dado fresco
>
> As duas bibliotecas buscam de novo quando a pessoa **volta** para a aba. Em telas de painel isso costuma bastar, sem repetir a cada poucos segundos e gastar servidor à toa.
