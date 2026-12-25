## Um roteador, três modos

> [!definicao]
>
> O React Router tem três modos de uso: **Declarative**, **Data** e **Framework**. Cada um inclui tudo do anterior e decide mais coisas por você.

```ramos
React Router
Declarative: só as rotas
Data: rotas + dados
Framework: rotas + dados + servidor e build
```

## Declarative

As rotas são componentes no meio do JSX. É o modo mais simples e o mais parecido com as versões antigas.

```tsx
import { BrowserRouter, Route, Routes } from "react-router";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/sobre" element={<Sobre />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Data

As rotas saem do JSX e viram uma lista de objetos. Com isso, o roteador sabe o que carregar **antes** de mostrar a tela.

```tsx
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

const router = createBrowserRouter([
  {
    path: "/",
    loader: async () => ({ produtos: await listarProdutos() }),
    Component: Produtos,
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
```

## Framework

Um plugin do Vite acrescenta tipos gerados para cada rota, divisão automática do código e renderização no servidor. Cada tela é um arquivo.

```ts routes.ts
import { index, route } from "@react-router/dev/routes";

export default [
  index("./inicio.tsx"),
  route("produtos/:id", "./produto.tsx"),
];
```

## Qual escolher

| | Declarative | Data | Framework |
| --- | --- | --- | --- |
| Links, parâmetros e rotas aninhadas | Sim | Sim | Sim |
| `loader`, `action` e telas de erro por rota | Não | Sim | Sim |
| Renderização no servidor | Você monta | Você monta | Pronta |
| Tipos gerados por rota | Não | Não | Sim |
| Boa escolha para | Quem já busca dados com outra biblioteca | SPA que quer dados por rota | Projeto novo completo |

> [!sim] Na dúvida
>
> Para **aprender**, comece pelo Declarative. Em um **SPA de verdade**, o Data evita muitos `useEffect`. Se o projeto precisa aparecer bem no Google, vá de Framework.

Os exemplos deste módulo começam no modo Declarative e passam para o Data quando entram os dados.
