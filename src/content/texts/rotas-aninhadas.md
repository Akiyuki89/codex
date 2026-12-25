## O que são?

> [!definicao]
>
> **Rotas aninhadas** (nested routes) são rotas dentro de outras. O componente pai fica na tela, e só uma parte dele muda.

Pense em uma área de produtos: o título e a lista ficam parados, e o detalhe ao lado troca.

```animacao
outlet-recebe-a-rota-filha
```

## Como fazer

```tsx App.tsx
import { Route, Routes } from "react-router";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />

      <Route path="/produtos" element={<Produtos />}>
        <Route index element={<p>Selecione um produto.</p>} />
        <Route path=":produtoId" element={<Detalhe />} />
      </Route>
    </Routes>
  );
}
```

```tsx Produtos.tsx
import { Link, Outlet } from "react-router";

export function Produtos() {
  return (
    <div>
      <h1>Produtos</h1>
      <ul>
        <li><Link to="1">Caderno</Link></li>
        <li><Link to="2">Caneta</Link></li>
      </ul>

      <Outlet /> {/* a rota filha aparece aqui */}
    </div>
  );
}
```

```tsx Detalhe.tsx
import { useParams } from "react-router";

export function Detalhe() {
  const { produtoId } = useParams();
  return <h2>Produto {produtoId}</h2>;
}
```

- **`<Outlet />`** é o espaço reservado para a rota filha.
- **`index`** é a filha padrão, mostrada quando o endereço é só `/produtos`.
- **`path=":produtoId"`** não começa com barra. Ele se soma ao do pai e vira `/produtos/:produtoId`.

> [!nao] Esqueceu o Outlet?
>
> A rota filha é encontrada, o endereço muda, e nada aparece. Nenhum erro é mostrado. É a primeira coisa a conferir.

## Layout sem endereço

Uma rota sem `path` serve só para dar uma moldura às de dentro:

```tsx
<Route element={<LayoutComMenu />}>
  <Route path="/" element={<Inicio />} />
  <Route path="/produtos" element={<Produtos />} />
</Route>
<Route path="/login" element={<Login />} />
```

O login fica fora do layout e aparece sem o menu.

## Passar dados do pai para a filha

```tsx Pai
<Outlet context={{ moeda: "BRL" }} />
```

```tsx Filha
const { moeda } = useOutletContext<{ moeda: string }>();
```

> [!sim] Quando aninhar
>
> Aninhe quando as telas **dividem o mesmo entorno**. Se `/produtos/42` deve ocupar a página inteira, sem a lista, deixe as duas rotas lado a lado.
