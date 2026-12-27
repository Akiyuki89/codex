> [!definicao]
>
> Um **Server Component** (componente de servidor) é um componente React que roda **só no servidor**. O navegador recebe o **resultado** pronto, e nunca o código que o produziu.

> [!analogia] O bolo da confeitaria
>
> Você encomenda um bolo e leva o bolo. O forno, a batedeira e a receita secreta **ficam na confeitaria**. Sua cozinha não precisa de nada disso para você comer. Um Client Component é o contrário: você compra os ingredientes e a batedeira, porque quer mexer na massa em casa.

```animacao
bolo-da-confeitaria-nextjs
```

## Você já está usando um

No App Router, todo componente começa como Server Component. Não há nada para ligar:

```tsx app/cardapio/page.tsx
import { Suspense } from "react";
import { buscarPratos } from "@/lib/cardapio";

async function Lista() {
  const pratos = await buscarPratos(); // direto no banco, sem fetch nem API

  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>
          {prato.nome}: R$ {prato.preco}
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <main>
      <h1>Cardápio</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Lista />
      </Suspense>
    </main>
  );
}
```

Repare no `async function Lista`. O componente **espera** o dado com `await` e devolve a tela já preenchida. Não há `useEffect`, nem estado de “carregando”.

## A prova: o código não vai para o navegador

Este componente tem um segredo escrito dentro:

```tsx app/page.tsx
function calcularDesconto(preco: number) {
  const regra = "REGRA-SECRETA: dez por cento de desconto";
  console.log(regra); // aparece no terminal, nunca no navegador
  return preco * 0.9;
}

export default function Page() {
  return <p>Moqueca hoje: R$ {calcularDesconto(60)}</p>;
}
```

Depois do `next build`, procuramos o segredo nos arquivos que o navegador baixa e nos que ficam no servidor:

```bash
echo "navegador: $(grep -rl REGRA-SECRETA .next/static | wc -l) arquivo(s)"
echo "servidor:  $(grep -rl REGRA-SECRETA .next/server --include=*.js | wc -l) arquivo(s)"
```

```text
navegador: 0 arquivo(s)
servidor:  1 arquivo(s)
```

No navegador, **nada**. A pessoa vê “R$ 54” e não tem como descobrir a regra.

## O que cada tipo sabe fazer

| Preciso de… | Server | Client |
| --- | --- | --- |
| Buscar no banco com `await` | Sim | Não |
| Usar senha ou chave de API | Sim | Nunca |
| Responder a clique e digitação | Não | Sim |
| `useState`, `useEffect` e parecidos | Não | Sim |
| `localStorage`, `window` | Não | Sim |
| Usar biblioteca pesada sem pesar a página | Sim | Não |

Se tentar um [`useState`](/conceitos/use-state) num Server Component, o build para:

```text
./app/page.tsx:1:10
Error: You're importing a module that depends on `useState` into a React Server
Component module. This API is only available in Client Components. To fix, mark
the file (or its parent) with the `"use client"` directive.
```

A mensagem já diz a saída: [`"use client"`](/conceitos/use-client).

## Os dois trabalham juntos

Pense na página como um prato pronto com **um** ingrediente vivo. O texto, a foto e o preço são de servidor. Só o botão é de cliente:

```ramos
Página do prato (servidor)
Foto e descrição (servidor)
Preço (servidor)
Botão de curtir (cliente)
```

> [!sim] Comece pelo servidor
>
> Deixe tudo no servidor e mude para cliente só o pedaço que **reage** à pessoa. Assim o navegador baixa pouco e a página fica pronta antes.

> [!nao] Quando não serve
>
> Um editor de fotos, um jogo ou um mapa que se arrasta vivem de interação. Ali quase tudo é cliente mesmo, e tudo bem.

## Erro comum: criar uma API só para si mesmo

Muita gente escreve uma rota `/api/pratos` e chama `fetch("/api/pratos")` de dentro do Server Component. O servidor passa a telefonar para **ele mesmo**. Chame a função do banco direto, como no primeiro exemplo.

> [!atencao] “Servidor” inclui o build
>
> Um Server Component pode rodar durante o `next build`, antes de existir qualquer visita. Por isso `new Date()` nele pode mostrar o dia do **deploy**. O Next.js avisa quando isso acontece, e as saídas estão em [connection() e io()](/conceitos/connection-e-io).
