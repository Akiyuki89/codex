> [!definicao]
>
> O **MSW** (*Mock Service Worker*) finge ser a sua API. Ele **intercepta os pedidos na rede** e devolve as respostas que você escreveu.

> [!analogia] O dublê
>
> Na cena do salto, a câmera, o cenário e o diretor são os mesmos. Só quem cai do telhado é outro. O resto do filme **não muda** por causa disso. O MSW é o dublê da API: entra na hora perigosa, e o seu componente nem nota.

```animacao
duble-da-api-react
```

## Por que não trocar o fetch?

Substituir o `fetch` por uma função de mentira parece mais curto. Só que aí o teste não confere o endereço, o método, o corpo nem o tratamento de status, que é onde os erros moram. E no dia em que você trocar `fetch` por Axios, todos os testes quebram sem que nada tenha quebrado.

## As respostas

```bash
npm install -D msw
```

```ts respostas.ts
import { http, HttpResponse } from "msw/http";

export const respostas = [
  http.get("*/api/tarefas", () =>
    HttpResponse.json([{ id: "1", texto: "Regar as plantas" }]),
  ),

  http.post("*/api/tarefas", async ({ request }) => {
    const { texto } = (await request.json()) as { texto: string };
    return HttpResponse.json({ id: "2", texto }, { status: 201 });
  }),
];
```

Cada item é um *handler*: método, endereço e o que responder. O `*` do começo vale para qualquer servidor.

## Nos testes

```ts preparar-testes.ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";
import { respostas } from "./respostas";

export const servidor = setupServer(...respostas);

beforeAll(() => servidor.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  cleanup();
  servidor.resetHandlers(); // cada teste começa com as respostas originais
});
afterAll(() => servidor.close());
```

Com `onUnhandledFrame: "error"`, um pedido sem resposta combinada **falha**, e o console diz qual endereço foi chamado. É assim que se descobre um `/api/tarefa` sem o “s”.

## O componente e os três testes

```tsx Tarefas.tsx
import { useQuery } from "@tanstack/react-query";

type Tarefa = { id: string; texto: string };

async function buscarTarefas(): Promise<Tarefa[]> {
  const resposta = await fetch("/api/tarefas");
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
  return resposta.json();
}

export function Tarefas() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["tarefas"],
    queryFn: buscarTarefas,
  });

  if (isPending) return <p>Carregando…</p>;
  if (isError) return <p role="alert">Não foi possível carregar.</p>;
  if (data.length === 0) return <p>Nenhuma tarefa.</p>;
  return <ul>{data.map((t) => <li key={t.id}>{t.texto}</li>)}</ul>;
}
```

```tsx Tarefas.test.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { servidor } from "./preparar-testes";
import { Tarefas } from "./Tarefas";

function abrir() {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={cliente}><Tarefas /></QueryClientProvider>);
}

test("mostra as tarefas", async () => {
  abrir();
  expect(await screen.findByText("Regar as plantas")).toBeInTheDocument();
});

test("avisa quando a API falha", async () => {
  servidor.use(http.get("*/api/tarefas", () => new HttpResponse(null, { status: 500 })));
  abrir();
  expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar.");
});

test("mostra a lista vazia", async () => {
  servidor.use(http.get("*/api/tarefas", () => HttpResponse.json([])));
  abrir();
  expect(await screen.findByText("Nenhuma tarefa.")).toBeInTheDocument();
});
```

O `servidor.use` troca a resposta **só para aquele teste**. O erro 500, que na vida real aparece uma vez por mês, agora aparece quando você quiser.

## No navegador, sem backend

As mesmas `respostas` servem para trabalhar na tela enquanto a API não existe:

```bash
npx msw init public --save
```

```ts navegador.ts
import { setupWorker } from "msw/browser";
import { respostas } from "./respostas";

export const duble = setupWorker(...respostas);
```

```tsx main.tsx
import { createRoot } from "react-dom/client";
import { App } from "./App";

if (import.meta.env.DEV) {
  const { duble } = await import("./navegador");
  await duble.start();
}

createRoot(document.getElementById("root")!).render(<App />);
```

Com o `if` e o `import()`, nada disso vai para o build de produção.

> [!nao] Um dublê que nunca erra
>
> Se todas as respostas são 200 e instantâneas, você só testou o dia bom. Inclua erro, lista vazia e demora, com `await delay(500)`, de `msw/utils`.

> [!atencao] O dublê não sabe que a API mudou
>
> Se o backend renomear `texto` para `titulo`, os seus testes continuam verdes, e a tela, quebrada. Gere os tipos a partir do contrato da API quando houver um, e mantenha alguns [testes de ponta a ponta](/conceitos/testes-de-ponta-a-ponta-no-react) contra o servidor de verdade.
