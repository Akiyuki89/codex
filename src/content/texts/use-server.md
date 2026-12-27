> [!definicao]
>
> Uma **Server Action** é uma função que roda no **servidor** e pode ser chamada pela **tela**. Você a marca com `"use server"`. O Next.js cuida do pedido entre os dois lados.

> [!analogia] O ramal da cozinha
>
> No quarto do hotel, o telefone tem um botão: **“cozinha”**. Você aperta, pede um sanduíche e desliga. Você não sabe onde fica a cozinha nem como ela trabalha. No aparelho existe só um **número de ramal**. Agora um cuidado: quem descobrir o ramal liga de **qualquer** telefone do hotel. Por isso a cozinha sempre pergunta quem está falando.

```animacao
ramal-da-cozinha-nextjs
```

## A primeira ação

Crie um arquivo que começa com `"use server"`. Toda função exportada dele vira uma ação:

```ts app/actions.ts
"use server";

import { refresh } from "next/cache";
import { pedidos } from "@/lib/pedidos";

export async function anotarPedido(formData: FormData) {
  const prato = String(formData.get("prato"));
  pedidos.push(prato);
  refresh(); // desenha a página de novo, com o pedido novo
}
```

```ts lib/pedidos.ts
export const pedidos: string[] = ["Moqueca"]; // faz de conta que é o banco
```

E ligue a ação ao formulário, no lugar onde iria um endereço:

```tsx app/page.tsx
import { connection } from "next/server";
import { Suspense } from "react";
import { pedidos } from "@/lib/pedidos";
import { anotarPedido } from "./actions";

async function Lista() {
  await connection(); // lê a lista a cada visita
  return <p id="lista">{pedidos.join(", ")}</p>;
}

export default function Page() {
  return (
    <main>
      <Suspense fallback={<p>Lendo os pedidos…</p>}>
        <Lista />
      </Suspense>
      <form action={anotarPedido}>
        <input name="prato" aria-label="Prato" required />
        <button>Pedir</button>
      </form>
    </main>
  );
}
```

Escrevemos “Tapioca” e enviamos. A lista, antes e na resposta do envio:

```text
antes:  Moqueca
depois: Moqueca, Tapioca
```

Você não criou rota, não chamou `fetch` e não converteu JSON.

## O que vai para o navegador

O navegador nunca recebe o corpo da função. O formulário leva um campo escondido com o identificador dela:

```text Um trecho do HTML da página
<form action="" encType="multipart/form-data" method="POST">
  <input type="hidden" name="$ACTION_ID_40da028957517fda3168e7610528c5870e6513afc3"/>
  <input aria-label="Prato" required="" name="prato"/>
  <button>Pedir</button>
</form>
```

Esse código é o ramal. O envio é um pedido **POST** para o endereço da própria página.

> [!atencao] O ramal é público
>
> Quem tem o identificador pode chamar a função sem abrir a sua tela. Confira **dentro de cada ação** quem está chamando. Veja [segurança em Server Actions](/conceitos/seguranca-em-server-actions).

## Onde escrever a diretiva

| Lugar | Quando usar |
| --- | --- |
| No topo de um arquivo | O normal. Obrigatório para importar num Client Component |
| Na primeira linha de uma função | Ação curta, dentro de um Server Component |

Um arquivo com `"use server"` no topo só exporta funções `async`. Exportou outra coisa, como um texto ou um objeto, dá erro. Tipos do TypeScript podem.

## Chamar sem formulário

Num Client Component, a ação é uma função comum que devolve uma *promise*:

```tsx app/botao-curtir.tsx
"use client";

import { useState, useTransition } from "react";
import { curtir } from "./curtidas";

export function BotaoCurtir({ inicial }: { inicial: number }) {
  const [total, setTotal] = useState(inicial);
  const [enviando, iniciar] = useTransition();

  return (
    <button
      disabled={enviando}
      onClick={() => iniciar(async () => setTotal(await curtir()))}
    >
      Curtir ({total})
    </button>
  );
}
```

```ts app/curtidas.ts
"use server";

let total = 0;

export async function curtir() {
  total += 1;
  return total;
}
```

O que a ação recebe e devolve viaja pela rede. Vale a mesma regra das [props serializáveis](/conceitos/props-serializaveis).

## Quando não usar

> [!nao] Buscar dados com ações
>
> O navegador envia uma ação por vez: a segunda espera a primeira. Dez leituras viram uma fila.
>
> Leia num Server Component, ou use uma rota.

> [!nao] Atender outros sistemas
>
> Um aplicativo de celular não conhece o identificador, e ele muda entre builds. Crie um [Route Handler](/conceitos/route-handlers).

> [!atencao] Server Action ou Server Function?
>
> O nome geral é *Server Function*: qualquer função marcada com `"use server"`. Ela é chamada de *Server Action* quando é usada para enviar um formulário ou mudar algo. No dia a dia, os dois nomes se misturam.
