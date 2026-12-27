> [!definicao]
>
> ***Data Access Layer*** é a “camada de acesso a dados”: uma pasta com **todas** as funções que leem e gravam. Cada função confere a permissão **antes** de responder. Nenhuma tela fala direto com o banco.

> [!analogia] O balcão da farmácia
>
> Você não entra no estoque da farmácia e pega o remédio. Pede no **balcão**. O farmacêutico confere a receita e traz só o que está escrito nela. Não importa se você entrou pela porta da frente, pela lateral ou telefonou: tudo passa pelo mesmo balcão. Se cada porta tivesse o seu próprio fiscal, um dia alguém esqueceria uma porta.

```animacao
balcao-da-farmacia-nextjs
```

## A primeira função: quem está aqui?

```ts dados/usuario.ts
import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { lerSessao } from "@/lib/sessao";

export const exigirUsuario = cache(async () => {
  const sessao = await lerSessao();
  if (!sessao) redirect("/entrar");
  return { id: sessao.usuarioId, papel: sessao.papel };
});
```

O [`cache` do React](/conceitos/react-cache) evita refazer a conferência quando vários componentes a chamam no mesmo desenho.

## As funções de dados

```ts dados/pedidos.ts
import "server-only";
import { tabelaPedidos } from "@/lib/banco";
import { exigirUsuario } from "./usuario";

export async function listarMeusPedidos() {
  const usuario = await exigirUsuario();
  return tabelaPedidos
    .filter((pedido) => pedido.usuarioId === usuario.id)
    .map(({ id, prato }) => ({ id, prato })); // só o que a tela usa
}

export async function buscarMeuPedido(id: number) {
  const usuario = await exigirUsuario();
  const pedido = tabelaPedidos.find((p) => p.id === id && p.usuarioId === usuario.id);
  return pedido ? { id: pedido.id, prato: pedido.prato } : null;
}
```

```ts lib/banco.ts
export const tabelaPedidos = [
  { id: 1, usuarioId: "ana", prato: "Moqueca", custoInterno: 31 },
  { id: 2, usuarioId: "rui", prato: "Tapioca", custoInterno: 6 },
];
```

Repare no `buscarMeuPedido`: a busca usa o número **e** o dono. Se o pedido é de outra pessoa, a resposta é a mesma de um pedido que não existe.

## Usar na página

```tsx app/pedidos/[id]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buscarMeuPedido } from "@/dados/pedidos";

async function Pedido({ params }: { params: Promise<{ id: string }> }) {
  const pedido = await buscarMeuPedido(Number((await params).id));
  if (!pedido) notFound();
  return <h1 id="pedido">{pedido.prato}</h1>;
}

export default function Page({ params }: PageProps<"/pedidos/[id]">) {
  return (
    <Suspense fallback={<p>Buscando…</p>}>
      <Pedido params={params} />
    </Suspense>
  );
}
```

Ana abre o pedido 1, que é dela, e o 2, que é de Rui. Depois alguém sem sessão tenta o 1:

```text
Ana, pedido 1    Moqueca
Ana, pedido 2    página não encontrada
sem sessão, 1    vai para /entrar
```

O nome “Tapioca” não aparece em nenhuma parte da segunda resposta. A página não precisou lembrar de conferir nada.

## Por que não no layout, nem no proxy

| Lugar | Serve para | Não basta porque |
| --- | --- | --- |
| [Proxy](/conceitos/proxy-no-nextjs) | Mandar para o login quem nem tem cookie | Não sabe de quem é o pedido 2 |
| Layout | Mostrar o menu certo | Não roda de novo a cada navegação entre as páginas de dentro |
| Página | Decidir o que mostrar | Ações e rotas são outras entradas |
| **Camada de dados** | Garantir | |

Use os primeiros para dar conforto. Conte com o último para proteger.

> [!nao] Esconder o botão e considerar protegido
>
> Tirar “Apagar” da tela ajuda quem é honesto. A [ação](/conceitos/seguranca-em-server-actions) continua aceitando pedidos. Ela também precisa chamar a camada de dados.

> [!nao] Exportar uma função que recebe o id do usuário
>
> `listarPedidosDe(usuarioId)` deixa quem chama escolher de quem é. Descubra o usuário **dentro** da função, pela sessão.

> [!atencao] Como saber que ninguém furou o balcão
>
> Deixe o cliente do banco ser importado só na pasta `dados/`. Uma regra do ESLint, a `no-restricted-imports`, reclama quando outro arquivo tenta.
