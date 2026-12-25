## Primeiro, o aviso

> [!atencao] Proteger a rota no navegador não protege os dados
>
> Todo o código do SPA está no computador da pessoa. Ela pode ler e alterar qualquer verificação. A rota protegida é **conforto**: evita mostrar uma tela vazia. A segurança está na **API**, que confere a sessão e a permissão em cada requisição.

## Autenticação e autorização

| | Pergunta | Exemplo |
| --- | --- | --- |
| Autenticação | Quem é você? | Fez login? |
| Autorização | O que você pode fazer? | É administrador? |

## Protegendo várias rotas de uma vez

Uma **rota de layout** verifica a sessão, e tudo o que está dentro dela fica coberto.

```tsx RotaProtegida.tsx
import { Navigate, Outlet, useLocation } from "react-router";

export function RotaProtegida() {
  const { usuario, carregando } = useSessao();
  const local = useLocation();

  if (carregando) return <p>Verificando a sessão...</p>;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;

  return <Outlet />;
}
```

```tsx App.tsx
import { Route, Routes } from "react-router";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/login" element={<Login />} />

      <Route element={<RotaProtegida />}>
        <Route path="/painel" element={<Painel />} />
        <Route path="/pedidos" element={<Pedidos />} />
      </Route>
    </Routes>
  );
}
```

> [!nao] Não esqueça o carregando
>
> Ao atualizar a página, a sessão leva um instante para ser confirmada. Sem o `carregando`, quem está logado é mandado para o login por engano.

Depois do login, volte para onde a pessoa queria ir:

```tsx
const local = useLocation();
const destino = local.state?.de ?? "/painel";

navigate(destino, { replace: true });
```

## Por permissão

```tsx
function SomentePara({ papel }: { papel: "admin" | "editor" }) {
  const { usuario } = useSessao();
  if (usuario?.papel !== papel) return <p>Você não tem acesso a esta área.</p>;
  return <Outlet />;
}
```

Quem está logado, mas não tem permissão, **não** deve ir para o login. A tela de aviso explica melhor.

## No modo Data — com middleware

O `loader` do pai e o da filha rodam ao mesmo tempo. Se só o pai verifica a sessão, a busca da filha já começou. O **middleware** roda antes de todos:

```ts
import { redirect } from "react-router";

const rotas = [
  {
    path: "/painel",
    middleware: [
      async () => {
        const usuario = await buscarUsuario();
        if (!usuario) throw redirect("/login");
      },
    ],
    loader: carregarPainel,
    Component: Painel,
  },
];
```

## Onde guardar o token

Prefira um **cookie** `HttpOnly`, `Secure` e `SameSite`. O JavaScript não consegue lê-lo, e um ataque de **XSS** não o leva embora. No `localStorage`, qualquer script da página lê o token.
