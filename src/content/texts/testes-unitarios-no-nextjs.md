> [!definicao]
>
> Um **teste unitário** confere uma peça pequena **sozinha**: uma função, um botão, uma rota. O **Vitest** é o programa que acha esses testes, roda todos e diz quais falharam.

> [!analogia] O pisca-pisca de Natal
>
> Antes de pendurar na árvore, você testa **lâmpada por lâmpada**. Uma queimada aparece na hora, na sua mão. Depois de tudo enrolado no topo da árvore, achar a culpada levaria a noite inteira.

```animacao
pisca-pisca-nextjs
```

## Instale

```bash
npm install -D vitest @vitejs/plugin-react jsdom \
  @testing-library/react @testing-library/dom @testing-library/user-event
```

```ts vitest.config.mts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true }, // entende o atalho "@/"
  test: { environment: "jsdom" }, // um navegador de mentira
});
```

O Vitest 5 pede um Node.js recente: 24.15 ou mais novo, na linha 24.

## 1. Uma função

A mais barata de todas. Por isso, tire as contas de dentro dos componentes:

```ts lib/conta.ts
export function totalComServico(itens: number[]) {
  const soma = itens.reduce((a, b) => a + b, 0);
  return Math.round(soma * 1.1 * 100) / 100;
}
```

```ts testes/conta.test.ts
import { expect, test } from "vitest";
import { totalComServico } from "@/lib/conta";

test("soma 10% de serviço", () => {
  expect(totalComServico([62, 18])).toBe(88);
});

test("mesa sem pedido não paga nada", () => {
  expect(totalComServico([])).toBe(0);
});
```

## 2. Um Client Component

A Testing Library desenha o componente e mexe nele como uma pessoa faria:

```tsx components/quantidade.tsx
"use client";

import { useState } from "react";

export function Quantidade() {
  const [total, setTotal] = useState(1);
  return (
    <div>
      <p>{`${total} no pedido`}</p>
      <button onClick={() => setTotal(total + 1)}>Mais um</button>
    </div>
  );
}
```

```tsx testes/quantidade.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Quantidade } from "@/components/quantidade";

test("aumenta a quantidade", async () => {
  render(<Quantidade />);
  await userEvent.click(screen.getByRole("button", { name: "Mais um" }));
  expect(screen.getByText("2 no pedido")).toBeDefined();
});
```

## 3. Uma Server Action

Fora do Next.js, uma action é só uma função. O que ela usa do framework, você troca por uma imitação, o *mock*:

```ts app/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { salvarReserva } from "@/lib/reservas";

export async function reservar(formData: FormData) {
  const pessoas = Number(formData.get("pessoas"));
  if (!(pessoas >= 1 && pessoas <= 12)) return { erro: "De 1 a 12 pessoas" };
  await salvarReserva(pessoas);
  revalidatePath("/reservas");
  return { erro: null };
}
```

```ts testes/reservar.test.ts
import { beforeEach, expect, test, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { reservar } from "@/app/actions";
import { salvarReserva } from "@/lib/reservas";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/reservas", () => ({ salvarReserva: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

function formulario(pessoas: string) {
  const dados = new FormData();
  dados.set("pessoas", pessoas);
  return dados;
}

test("recusa mesa para 40 e não grava", async () => {
  expect(await reservar(formulario("40"))).toEqual({ erro: "De 1 a 12 pessoas" });
  expect(salvarReserva).not.toHaveBeenCalled();
});

test("grava e atualiza a página", async () => {
  expect(await reservar(formulario("4"))).toEqual({ erro: null });
  expect(salvarReserva).toHaveBeenCalledWith(4);
  expect(revalidatePath).toHaveBeenCalledWith("/reservas");
});
```

## 4. Uma rota e o proxy

Uma rota recebe `Request` e devolve `Response`. Os dois existem no Node.js:

```ts app/api/mesas/route.ts
export async function GET(request: Request) {
  const salao = new URL(request.url).searchParams.get("salao");
  if (!salao) return Response.json({ erro: "Qual salão?" }, { status: 400 });
  return Response.json({ salao, livres: 3 });
}
```

```ts testes/mesas.test.ts
// @vitest-environment node
import { expect, test } from "vitest";
import { unstable_doesMiddlewareMatch as passaPeloProxy } from "next/experimental/testing/server";
import { GET } from "@/app/api/mesas/route";
import { config } from "@/proxy";

test("pede o salão", async () => {
  const resposta = await GET(new Request("http://x/api/mesas"));
  expect(resposta.status).toBe(400);
});

test("o proxy guarda só o painel", () => {
  const nextConfig = {};
  expect(passaPeloProxy({ config, nextConfig, url: "/painel/pedidos" })).toBe(true);
  expect(passaPeloProxy({ config, nextConfig, url: "/cardapio" })).toBe(false);
});
```

A primeira linha troca o navegador de mentira pelo Node.js puro, só neste arquivo.

## Rode

```bash
npx vitest run
```

```text
 Test Files  4 passed (4)
      Tests  7 passed (7)
```

Sem o `run`, o Vitest fica de olho e repete os testes a cada mudança.

## O que não cabe aqui

O Vitest **não desenha** [Server Components](/conceitos/server-components) `async`. Navegação, cache e redirecionamento também dependem do Next.js de verdade. Para isso, use os [testes no navegador](/conceitos/testes-e2e-no-nextjs).

> [!nao] Testar o mock
>
> Se quase tudo no teste é imitação, ele confere as imitações. Mantenha a regra em uma função comum, como a `totalComServico`, e teste essa.

> [!atencao] O erro do server-only
>
> Um arquivo com `import "server-only"` quebra no Vitest, porque o pacote existe para reclamar fora do servidor. Troque-o por nada, no começo do teste: `vi.mock("server-only", () => ({}))`.
