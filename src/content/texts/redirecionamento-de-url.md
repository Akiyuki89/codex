## Três formas de redirecionar

| Quando | Use |
| --- | --- |
| Em um **evento**, como depois de salvar | `useNavigate` |
| Durante a **renderização** | `<Navigate />` |
| **Antes** de a tela aparecer, no modo Data | `redirect`, no `loader` ou na `action` |

## useNavigate — em resposta a um evento

> [!definicao]
>
> O **`useNavigate`** devolve uma função que leva a outra tela pelo código. Ele substituiu o antigo `useHistory` na versão 6.

```tsx
import { useNavigate } from "react-router";

export function NovoPedido() {
  const navigate = useNavigate();

  async function aoSalvar(dados: FormData) {
    const pedido = await criarPedido(dados);
    navigate(`/pedidos/${pedido.id}`, { replace: true });
  }

  return (
    <form action={aoSalvar}>
      <input name="produto" aria-label="Produto" />
      <button>Salvar</button>
    </form>
  );
}
```

| Chamada | O que faz |
| --- | --- |
| `navigate("/painel")` | Vai para a tela |
| `navigate("/painel", { replace: true })` | Vai e tira a tela atual do histórico |
| `navigate("/painel", { state: { origem: "menu" } })` | Leva dados, lidos com `useLocation().state` |
| `navigate(-1)` | Volta uma tela, como o botão Voltar |

O `replace` depois de salvar evita que o Voltar leve a um formulário já enviado.

> [!nao] Chamar navigate na renderização
>
> `if (!logado) navigate("/login")` solto no corpo do componente é um efeito colateral. O React Router avisa e ignora a primeira chamada. Use o `<Navigate />`.

## Navigate — durante a renderização

```tsx
import { Navigate } from "react-router";

export function Painel({ logado }: { logado: boolean }) {
  if (!logado) return <Navigate to="/login" replace />;

  return <h1>Painel</h1>;
}
```

Serve também para um endereço que mudou de nome:

```tsx
<Route path="/sobre-nos" element={<Navigate to="/sobre" replace />} />
```

## redirect — antes de a tela aparecer

No modo Data, o `loader` roda antes do componente. A pessoa nem chega a ver a tela proibida.

```ts
import { redirect } from "react-router";

export async function loaderDoPainel() {
  const usuario = await buscarUsuario();
  if (!usuario) throw redirect("/login");

  return { usuario };
}
```

> [!atencao] Cuidado com o destino que vem de fora
>
> Em `/login?voltar=/pedidos`, alguém pode trocar o valor por um site falso. É o **open redirect**. Aceite só caminhos internos: que comecem com uma `/` e não com `//`.
