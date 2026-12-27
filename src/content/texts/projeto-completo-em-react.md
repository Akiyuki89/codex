> [!definicao]
>
> Aqui você monta uma **aplicação inteira**: uma estante com os livros que quer ler. São seis arquivos, com o que um projeto de verdade tem: **rotas, dados, filtro, formulário, erro e teste**.

> [!analogia] A primeira bicicleta montada em casa
>
> Você já conhece a corrente, o freio e o guidão, um de cada vez. Montar a bicicleta inteira ensina o que nenhuma peça ensina sozinha: **onde uma encaixa na outra**. E, no fim, dá para andar.

## O que vamos montar

```arvore
src/
├── livros/
│   ├── api.ts # Busca e grava
│   ├── Estante.tsx # Lista com filtro
│   ├── Estante.test.tsx
│   └── NovoLivro.tsx # Formulário
├── App.tsx # Rotas e erro
└── main.tsx
```

| Dado | Onde mora | Por quê |
| --- | --- | --- |
| Livros | Cache do [TanStack Query](/conceitos/tanstack-query) | Vêm “do servidor” |
| Filtro | [URL](/conceitos/search-params) | Vai junto no link |
| Texto digitado | O próprio formulário | Morre ao salvar |

## 1. Criar

```bash
npm create vite@latest estante -- --template react-ts
cd estante
npm install react-router @tanstack/react-query zod react-error-boundary
npm install -D vitest jsdom @testing-library/react @testing-library/dom \
  @testing-library/user-event @testing-library/jest-dom
```

Prepare os testes como na [introdução aos testes](/conceitos/introducao-aos-testes-no-react).

## 2. Os dados

Não há servidor ainda. Este arquivo finge ser um, com o armazenamento do navegador:

```ts src/livros/api.ts
import { z } from "zod";

export const novoLivroSchema = z.object({
  titulo: z.string().trim().min(1, "Escreva o título."),
  autor: z.string().trim().min(1, "Escreva o autor."),
});

const livroSchema = novoLivroSchema.extend({ id: z.string(), lido: z.boolean() });

export type NovoLivro = z.infer<typeof novoLivroSchema>;
export type Livro = z.infer<typeof livroSchema>;

export async function buscarLivros(): Promise<Livro[]> {
  const texto = localStorage.getItem("livros") ?? "[]";
  return z.array(livroSchema).parse(JSON.parse(texto)); // confere o formato
}

async function gravar(livros: Livro[]) {
  localStorage.setItem("livros", JSON.stringify(livros));
}

export async function criarLivro(novo: NovoLivro) {
  const livro = { ...novo, id: crypto.randomUUID(), lido: false };
  await gravar([...(await buscarLivros()), livro]);
}

export async function alternarLido(id: string) {
  const livros = await buscarLivros();
  await gravar(livros.map((l) => (l.id === id ? { ...l, lido: !l.lido } : l)));
}
```

As funções são `async` de propósito. No dia em que houver uma API, só o corpo delas muda para `fetch`.

## 3. A lista

```tsx src/livros/Estante.tsx
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { alternarLido, buscarLivros } from "./api";

export function Estante() {
  const [parametros, setParametros] = useSearchParams();
  const soFaltam = parametros.get("faltam") === "sim";

  const cliente = useQueryClient();
  const { data: livros, isPending, isError } = useQuery({
    queryKey: ["livros"],
    queryFn: buscarLivros,
  });
  const alternar = useMutation({
    mutationFn: alternarLido,
    onSuccess: () => cliente.invalidateQueries({ queryKey: ["livros"] }),
  });

  if (isPending) return <p>Carregando…</p>;
  if (isError) return <p role="alert">Não foi possível abrir a estante.</p>;

  const visiveis = soFaltam ? livros.filter((l) => !l.lido) : livros; // calculado

  return (
    <>
      <h1>Minha estante</h1>
      <Link to="/novo">Adicionar livro</Link>
      <label>
        <input
          type="checkbox"
          checked={soFaltam}
          onChange={(e) => setParametros(e.target.checked ? { faltam: "sim" } : {})}
        />
        Só os que faltam ler
      </label>

      {visiveis.length === 0 && <p>Nenhum livro por aqui.</p>}
      <ul>
        {visiveis.map((livro) => (
          <li key={livro.id}>
            <label>
              <input
                type="checkbox"
                checked={livro.lido}
                onChange={() => alternar.mutate(livro.id)}
              />
              {livro.titulo}, de {livro.autor}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
```

São três situações além da lista: carregando, erro e **vazia**. A última é a primeira coisa que um usuário novo vê.

## 4. O formulário

```tsx src/livros/NovoLivro.tsx
import { useQueryClient } from "@tanstack/react-query";
import { useActionState } from "react";
import { Link, useNavigate } from "react-router";
import { z } from "zod";
import { criarLivro, novoLivroSchema } from "./api";

type Estado = {
  valores: { titulo: string; autor: string };
  erros: { titulo?: string[]; autor?: string[] };
};

export function NovoLivro() {
  const navegar = useNavigate();
  const cliente = useQueryClient();

  async function salvar(_anterior: Estado, dados: FormData): Promise<Estado> {
    const valores = {
      titulo: String(dados.get("titulo")),
      autor: String(dados.get("autor")),
    };
    const resultado = novoLivroSchema.safeParse(valores);
    if (!resultado.success) {
      return { valores, erros: z.flattenError(resultado.error).fieldErrors };
    }

    await criarLivro(resultado.data);
    await cliente.invalidateQueries({ queryKey: ["livros"] });
    await navegar("/");
    return { valores, erros: {} };
  }

  const [estado, acao, salvando] = useActionState(salvar, {
    valores: { titulo: "", autor: "" },
    erros: {},
  });

  return (
    <form action={acao} noValidate>
      <h1>Novo livro</h1>
      <label htmlFor="titulo">Título</label>
      <input
        id="titulo"
        name="titulo"
        defaultValue={estado.valores.titulo}
        aria-describedby="titulo-erro"
      />
      <p id="titulo-erro" role="alert">{estado.erros.titulo?.[0]}</p>

      <label htmlFor="autor">Autor</label>
      <input
        id="autor"
        name="autor"
        defaultValue={estado.valores.autor}
        aria-describedby="autor-erro"
      />
      <p id="autor-erro" role="alert">{estado.erros.autor?.[0]}</p>

      <button disabled={salvando}>Salvar</button>
      <Link to="/">Cancelar</Link>
    </form>
  );
}
```

O estado da action guarda também os `valores`. Depois de uma action, o React limpa o formulário, e sem isso a pessoa perderia o que já estava certo.

## 5. As rotas e a rede de proteção

```tsx src/App.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Link, Route, Routes } from "react-router";
import { Estante } from "./livros/Estante";
import { NovoLivro } from "./livros/NovoLivro";

export function App({ cliente }: { cliente: QueryClient }) {
  return (
    <QueryClientProvider client={cliente}>
      <main>
        <ErrorBoundary fallback={<p role="alert">Algo deu errado. Recarregue a página.</p>}>
          <Routes>
            <Route path="/" element={<Estante />} />
            <Route path="/novo" element={<NovoLivro />} />
            <Route path="*" element={<p>Página não encontrada. <Link to="/">Voltar</Link></p>} />
          </Routes>
        </ErrorBoundary>
      </main>
    </QueryClientProvider>
  );
}
```

```tsx src/main.tsx
import { QueryClient } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App cliente={new QueryClient()} />
    </BrowserRouter>
  </StrictMode>,
);
```

O roteador fica fora do `App` para o teste poder usar outro.

## 6. O teste do caminho principal

```tsx src/livros/Estante.test.tsx
import { QueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test } from "vitest";
import { App } from "../App";

beforeEach(() => localStorage.clear());

test("adiciona um livro, marca como lido e filtra", async () => {
  const pessoa = userEvent.setup();
  render(<MemoryRouter><App cliente={new QueryClient()} /></MemoryRouter>);

  await pessoa.click(await screen.findByRole("link", { name: "Adicionar livro" }));
  await pessoa.type(screen.getByLabelText("Título"), "Dom Casmurro");
  await pessoa.click(screen.getByRole("button", { name: "Salvar" }));
  expect(await screen.findByText("Escreva o autor.")).toBeInTheDocument();
  expect(screen.getByLabelText("Título")).toHaveValue("Dom Casmurro"); // não perdeu

  await pessoa.type(screen.getByLabelText("Autor"), "Machado de Assis");
  await pessoa.click(screen.getByRole("button", { name: "Salvar" }));

  const livro = await screen.findByLabelText("Dom Casmurro, de Machado de Assis");
  await pessoa.click(livro);
  await pessoa.click(screen.getByLabelText("Só os que faltam ler"));
  expect(await screen.findByText("Nenhum livro por aqui.")).toBeInTheDocument();
});
```

```bash
npx vitest run
npm run build
```

## Para ir além

- [ ] Um botão de remover, com [o foco no lugar certo](/conceitos/foco-e-modais-no-react).
- [ ] Busca por título, com o termo na URL.
- [ ] Uma API de verdade, com [MSW](/conceitos/simular-api-com-msw) nos testes.
- [ ] A página do formulário carregada com [`lazy`](/conceitos/suspense-e-lazy-loading).
- [ ] No ar, com o [F5 funcionando](/conceitos/publicar-uma-aplicacao-react).

> [!atencao] Termine pequeno
>
> O projeto que ensina é o que **fica pronto**. Publique esta versão feia, mostre para alguém e só então acrescente a próxima linha da lista.
