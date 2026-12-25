## O que é?

> [!definicao]
>
> A **página 404** é a que aparece quando o endereço não corresponde a nenhuma rota. No React Router, ela é uma rota com `path="*"`.

## Como fazer

```tsx NaoEncontrada.tsx
import { Link } from "react-router";

export function NaoEncontrada() {
  return (
    <main>
      <title>Página não encontrada</title>
      <h1>Página não encontrada</h1>
      <p>O endereço pode ter mudado ou foi digitado errado.</p>
      <Link to="/">Voltar ao início</Link>
    </main>
  );
}
```

```tsx App.tsx
import { Route, Routes } from "react-router";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/sobre" element={<Sobre />} />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}
```

O `*` combina com qualquer coisa, mas tem a **menor prioridade**. Você pode escrevê-lo em qualquer posição. Na versão 5, a ordem importava, e ele precisava ser o último.

## Uma por área

Coloque um `*` também dentro de uma rota aninhada. O menu daquela área continua na tela:

```tsx
<Route path="/painel" element={<LayoutDoPainel />}>
  <Route index element={<Resumo />} />
  <Route path="*" element={<p>Esta tela não existe no painel.</p>} />
</Route>
```

## A rota existe, mas o item não

Em `/posts/99999`, a rota foi encontrada, e o post não. O `*` não pega esse caso. No modo Data, o `loader` avisa:

```tsx
import { data, isRouteErrorResponse, useRouteError } from "react-router";

const rotaDoPost = {
  path: "/posts/:postId",
  loader: async ({ params }: { params: { postId?: string } }) => {
    const post = await buscarPost(params.postId);
    if (!post) throw data("Post não encontrado", { status: 404 });
    return { post };
  },
  Component: Post,
  ErrorBoundary: ErroDoPost,
};

function ErroDoPost() {
  const erro = useRouteError();

  if (isRouteErrorResponse(erro) && erro.status === 404) return <NaoEncontrada />;
  return <p role="alert">Algo deu errado.</p>;
}
```

> [!atencao] Para o buscador, a página existe
>
> Em um SPA, o servidor responde **200** com o `index.html` e só depois a tela mostra “não encontrada”. É o chamado **soft 404**. Para devolver o status 404 de verdade, a página precisa ser renderizada no servidor.

> [!nao] Não mande todo mundo para o início
>
> Redirecionar um endereço errado para a página inicial esconde o problema. A pessoa não entende por que foi parar ali.
