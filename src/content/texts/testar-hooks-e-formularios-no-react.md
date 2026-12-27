> [!definicao]
>
> Estas são **receitas** para testar o que **depende de algo em volta**: um hook, um formulário, um contexto ou o relógio.

> [!analogia] O boneco de teste
>
> O cinto de segurança não é testado sozinho, em cima da mesa. Ele é posto em um **boneco**, dentro de um carro, e o carro bate a uma velocidade escolhida. O `renderHook` é o boneco. E você também escolhe a batida: campo vazio, e-mail torto, tempo esgotado.

```animacao
boneco-de-teste-react
```

## Um hook

```ts useContador.ts
import { useState } from "react";

export function useContador(limite: number) {
  const [total, setTotal] = useState(0);
  return { total, somar: () => setTotal((t) => Math.min(t + 1, limite)) };
}
```

```ts useContador.test.ts
import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useContador } from "./useContador";

test("não passa do limite", () => {
  const { result } = renderHook(() => useContador(2));

  act(() => result.current.somar());
  act(() => result.current.somar());
  act(() => result.current.somar());

  expect(result.current.total).toBe(2);
});
```

- **`result.current`** é o que o hook devolveu **na última renderização**. Leia sempre por ele. Se você guardar `const { total } = result.current`, fica com uma foto velha.
- **`act`** avisa o React para terminar as atualizações antes de seguir. Com o `userEvent`, isso é automático. Aqui, você chama a função direto.

Se o hook só serve a um componente, teste **o componente**. O `renderHook` é para hooks usados em vários lugares.

## Um formulário

```tsx Login.tsx
import { useState } from "react";

type Props = { entrar: (email: string) => Promise<void> };

export function Login({ entrar }: Props) {
  const [erro, setErro] = useState("");

  async function aoEnviar(dados: FormData) {
    const email = String(dados.get("email"));
    if (!email.includes("@")) return setErro("Digite um e-mail válido.");
    setErro("");
    try {
      await entrar(email);
    } catch {
      setErro("Não foi possível entrar.");
    }
  }

  return (
    <form action={aoEnviar}>
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" />
      <button>Entrar</button>
      {erro && <p role="alert">{erro}</p>}
    </form>
  );
}
```

São três batidas: dado errado, dado certo e servidor fora do ar.

```tsx Login.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Login } from "./Login";

async function preencher(email: string) {
  await userEvent.type(screen.getByLabelText("E-mail"), email);
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

test("recusa e-mail sem arroba", async () => {
  const entrar = vi.fn();
  render(<Login entrar={entrar} />);
  await preencher("ana");
  expect(await screen.findByRole("alert")).toHaveTextContent("Digite um e-mail válido.");
  expect(entrar).not.toHaveBeenCalled();
});

test("envia o e-mail digitado", async () => {
  const entrar = vi.fn(async () => {});
  render(<Login entrar={entrar} />);
  await preencher("ana@exemplo.com");
  expect(entrar).toHaveBeenCalledWith("ana@exemplo.com");
});

test("avisa quando o servidor falha", async () => {
  render(<Login entrar={() => Promise.reject(new Error("fora do ar"))} />);
  await preencher("ana@exemplo.com");
  expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível entrar.");
});
```

A função `preencher` deixa cada teste com três linhas, e a diferença entre eles salta aos olhos.

## Componentes que precisam de provider

Sem o provider, `useQuery` ou o seu `useTema` lançam erro. Monte um `render` do projeto, com tudo em volta:

```tsx renderizar.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";

export function renderizar(tela: ReactElement, rota = "/") {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={cliente}>
      <MemoryRouter initialEntries={[rota]}>{tela}</MemoryRouter>
    </QueryClientProvider>,
  );
}
```

- **Um `QueryClient` novo por teste**, para o cache de um não vazar para o outro.
- **`retry: false`**, para o erro aparecer logo, e não depois de três tentativas.
- **`MemoryRouter`** guarda a rota na memória, sem mexer no endereço de verdade.

## O tempo

Esperar 300 milissegundos de verdade em cada teste soma minutos. Use o relógio falso:

```ts useDebounce.test.ts
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useDebounce } from "./useDebounce";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("só muda depois da pausa", () => {
  const { result, rerender } = renderHook(({ texto }) => useDebounce(texto, 300), {
    initialProps: { texto: "ca" },
  });

  rerender({ texto: "café" });
  expect(result.current).toBe("ca");

  act(() => vi.advanceTimersByTime(300));
  expect(result.current).toBe("café");
});
```

O `useDebounce` é o da página de [receitas de hooks](/conceitos/receitas-de-hooks-no-react).

> [!nao] Testar o hook lendo o estado interno
>
> Você não consegue, e é proposital. Confira o que ele **devolve** e o que ele **causa**.

> [!atencao] Relógio falso com user-event trava
>
> O `userEvent` faz pequenas pausas entre as teclas, e com o relógio parado elas nunca terminam: o teste estoura o tempo. Deixe o relógio falso andar sozinho, com `vi.useFakeTimers({ shouldAdvanceTime: true })`.
