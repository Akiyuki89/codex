## Instalação

```bash
npm install react-router
```

> [!atencao] É react-router, sem o -dom
>
> Até a versão 6, instalava-se o `react-router-dom`. A versão 8 **não tem mais esse pacote**: tudo vem de `react-router`.

## Organização dos arquivos

```arvore
src/
├── paginas/
│   ├── Inicio.tsx
│   ├── Sobre.tsx
│   └── Contato.tsx
├── App.tsx # As rotas
└── main.tsx # O BrowserRouter
```

## Passo a passo

### 1. Envolva a aplicação

O `BrowserRouter` acompanha o endereço e avisa os componentes quando ele muda.

```tsx src/main.tsx
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
```

### 2. Declare as rotas

```tsx src/App.tsx
import { Route, Routes } from "react-router";
import { Contato } from "./paginas/Contato";
import { Inicio } from "./paginas/Inicio";
import { Sobre } from "./paginas/Sobre";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/sobre" element={<Sobre />} />
      <Route path="/contato" element={<Contato />} />
    </Routes>
  );
}
```

O `Routes` escolhe **a rota mais específica** para o endereço atual. A ordem em que você as escreve não importa.

### 3. Crie os links

```tsx src/Menu.tsx
import { Link } from "react-router";

export function Menu() {
  return (
    <nav>
      <Link to="/">Início</Link>
      <Link to="/sobre">Sobre</Link>
      <Link to="/contato">Contato</Link>
    </nav>
  );
}
```

---

## Se o tutorial for antigo

Muito material na internet ainda usa a versão 5. Traduza assim:

| Versão 5 | Hoje |
| --- | --- |
| `<Switch>` | `<Routes>` |
| `component={Sobre}` | `element={<Sobre />}` |
| `exact` | Não existe: a correspondência já é exata |
| `<Redirect to="/login" />` | `<Navigate to="/login" replace />` |
| `useHistory()` | `useNavigate()` |
| `useRouteMatch()` | Rotas aninhadas com `<Outlet />` |

> [!atencao] Erro 404 só depois de publicar
>
> Em um SPA, abrir `/sobre` direto pede esse arquivo ao servidor, e ele não existe. Configure a hospedagem para devolver o `index.html` em qualquer endereço. O servidor do Vite já faz isso, e por isso o problema só aparece em produção.
