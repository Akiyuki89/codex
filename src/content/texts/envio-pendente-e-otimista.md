> [!definicao]
>
> Entre o clique e a resposta existe uma espera. O estado **pendente** mostra essa espera. A atualização **otimista** a esconde: a tela muda na hora, apostando que vai dar certo.

> [!analogia] O botão do elevador e a mensagem no celular
>
> Você aperta o botão do elevador e ele **acende**. O elevador não chegou, mas você sabe que foi ouvido. Isso é o pendente. Já a mensagem no celular aparece na conversa **na hora**, com um reloginho do lado. Se a rede falhar, ela ganha um aviso vermelho. Isso é o otimista.

```animacao
botao-do-elevador-nextjs
```

## Pendente: o botão que acende

O [`useFormStatus`](/conceitos/use-form-status) sabe se o formulário **em volta** está enviando:

```tsx app/botao-enviar.tsx
"use client";

import { useFormStatus } from "react-dom";

export function BotaoEnviar({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Enviando…" : children}</button>;
}
```

```tsx app/page.tsx
import { connection } from "next/server";
import { Suspense } from "react";
import { comentar } from "./actions";
import { BotaoEnviar } from "./botao-enviar";
import { Comentarios } from "./comentarios";
import { lerComentarios } from "@/lib/comentarios";

async function Mural() {
  await connection();
  return <Comentarios lista={lerComentarios()} />;
}

export default function Page() {
  return (
    <main>
      <form action={comentar}>
        <input name="texto" aria-label="Comentário" required />
        <BotaoEnviar>Comentar</BotaoEnviar>
      </form>
      <Suspense fallback={<p>Lendo…</p>}>
        <Mural />
      </Suspense>
    </main>
  );
}
```

A página continua sendo um Server Component. Só o botão foi para o navegador, e você pode usá-lo em todos os formulários.

> [!nao] useFormStatus no mesmo componente do form
>
> Ele olha para o formulário **acima** dele. Se você chamá-lo no componente que desenha o `<form>`, `pending` será sempre `false`.

## Otimista: já aparece na lista

O [`useOptimistic`](/conceitos/use-optimistic) recebe o valor real e uma função que diz como fica a tela enquanto a resposta não vem:

```tsx app/comentarios.tsx
"use client";

import { useOptimistic } from "react";
import { comentar } from "./actions";

type Item = { id: string; texto: string; enviando?: boolean };

export function Comentarios({ lista }: { lista: Item[] }) {
  const [visiveis, mostrarJa] = useOptimistic(lista, (atual, texto: string) => [
    ...atual,
    { id: "provisorio", texto, enviando: true },
  ]);

  async function enviar(formData: FormData) {
    mostrarJa(String(formData.get("texto"))); // aparece agora
    await comentar(formData); // a confirmação vem depois
  }

  return (
    <>
      <ul>
        {visiveis.map((item) => (
          <li key={item.id} style={{ opacity: item.enviando ? 0.5 : 1 }}>
            {item.texto}
          </li>
        ))}
      </ul>
      <form action={enviar}>
        <input name="texto" aria-label="Comentário rápido" required />
        <button>Comentar sem esperar</button>
      </form>
    </>
  );
}
```

```ts app/actions.ts
"use server";

import { refresh } from "next/cache";
import { gravarComentario } from "@/lib/comentarios";

export async function comentar(formData: FormData) {
  await gravarComentario(String(formData.get("texto")));
  refresh(); // traz a lista verdadeira junto com a resposta
}
```

**O que acontece no envio otimista**

```fluxo
mostrarJa: o item aparece, meio apagado
comentar: o servidor grava
refresh: a lista verdadeira chega
A lista verdadeira substitui a provisória
```

O `refresh` fecha a conta. Sem ele, a ação terminaria, o provisório sumiria e o comentário só voltaria na próxima visita.

## E se der errado?

Quando a ação termina, com sucesso ou não, o React **descarta** o provisório. Se nada foi gravado, o item some. Sumir em silêncio confunde, então devolva um recado de erro e mostre-o perto do campo.

## Qual usar

| Situação | Escolha |
| --- | --- |
| Curtir, marcar como feito, comentar | Otimista |
| Cadastro, reserva | Pendente |
| Pagamento, exclusão definitiva | Pendente, com confirmação clara |
| Salvar uma preferência | Otimista |

A pergunta é: se eu mostrar que deu certo e depois não der, qual o tamanho do problema?

> [!atencao] A trava do botão não é garantia
>
> `disabled` evita o clique duplo de quem está na tela. Ele não impede dois pedidos iguais vindos de duas abas. Regras como “só uma reserva por mesa” ficam no banco, com uma chave única.
