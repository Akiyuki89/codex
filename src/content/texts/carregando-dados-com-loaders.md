## O caminho comum — buscar no componente

```tsx
import { useEffect, useState } from "react";

export function ListaDePosts() {
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    let ativo = true;
    buscarPosts().then((dados) => {
      if (ativo) setPosts(dados);
    });
    return () => {
      ativo = false;
    };
  }, []);

  if (!posts) return <p>Carregando...</p>;
  return <ul>{posts.map((post) => <li key={post.id}>{post.titulo}</li>)}</ul>;
}
```

Funciona, mas a busca só começa **depois** que o componente aparece. Com componentes aninhados, cada um espera o de cima terminar: é a **cascata** de requisições.

```animacao
loader-busca-antes-da-tela
```

## O caminho do roteador — loader

> [!definicao]
>
> Um **`loader`** é uma função da rota que busca os dados **antes de a tela ser mostrada**. Existe nos modos Data e Framework.

```tsx
import { createBrowserRouter, useLoaderData } from "react-router";
import { RouterProvider } from "react-router/dom";

async function carregarPosts({ request }: { request: Request }) {
  const resposta = await fetch("/api/posts", { signal: request.signal });
  if (!resposta.ok) throw new Response("Falha ao buscar", { status: resposta.status });

  return { posts: (await resposta.json()) as Post[] };
}

function ListaDePosts() {
  const { posts } = useLoaderData<typeof carregarPosts>();
  return <ul>{posts.map((post) => <li key={post.id}>{post.titulo}</li>)}</ul>;
}

const router = createBrowserRouter([
  {
    path: "/posts",
    loader: carregarPosts,
    Component: ListaDePosts,
    ErrorBoundary: () => <p role="alert">Não foi possível carregar os posts.</p>,
    HydrateFallback: () => <p>Carregando...</p>,
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
```

O componente ficou sem estado de carregamento e sem efeito. Quando ele aparece, os dados já chegaram.

- **`request.signal`** cancela a busca se a pessoa sair antes.
- **`ErrorBoundary`** aparece no lugar da tela quando o `loader` falha.
- **`HydrateFallback`** aparece no primeiro carregamento da página.

Em rotas aninhadas, os loaders do pai e da filha rodam **ao mesmo tempo**.

## Mostrar que está carregando

Durante a navegação, a tela **antiga** continua visível até os dados chegarem. Avise que algo está acontecendo:

```tsx
import { Outlet, useNavigation } from "react-router";

export function Layout() {
  const navegacao = useNavigation();

  return (
    <main aria-busy={navegacao.state !== "idle"}>
      {navegacao.state === "loading" && <p role="status">Carregando...</p>}
      <Outlet />
    </main>
  );
}
```

## Enviar dados — action

Com o `<Form>` do roteador, o envio chama a `action` da rota. Depois dela, os loaders da página **rodam de novo**, e a lista se atualiza sozinha.

```tsx
import { Form, redirect } from "react-router";

async function criarPost({ request }: { request: Request }) {
  const dados = await request.formData();
  await salvarPost(String(dados.get("titulo")));
  return redirect("/posts");
}

function NovoPost() {
  return (
    <Form method="post">
      <input name="titulo" aria-label="Título" required />
      <button>Publicar</button>
    </Form>
  );
}
```

> [!atencao] O loader não tem cache
>
> Voltar para a mesma tela busca tudo de novo. Se isso pesar, combine com o **TanStack Query**: o `loader` começa a busca, e a biblioteca guarda o resultado.
