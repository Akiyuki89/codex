> [!definicao]
>
> Uma ação pode falhar de dois jeitos. O **erro esperado** faz parte do trabalho: a mesa já foi reservada. O **inesperado** é um defeito: o banco caiu. Cada um tem o seu caminho.

> [!analogia] Caixa eletrônico
>
> Você pede 200 reais e a tela mostra: **“saldo insuficiente”**. A máquina está ótima, e você ainda pode pedir 50. Outro dia, a tela inteira diz: **“fora de serviço”**. Não há valor que resolva, e ela não conta qual peça quebrou. O primeiro é uma resposta. O segundo é um defeito.

```animacao
caixa-eletronico-nextjs
```

## Os dois caminhos numa ação só

```ts app/actions.ts
"use server";

import { redirect } from "next/navigation";
import { gravarReserva } from "@/lib/reservas";

export type Estado = { erro?: string };

export async function reservar(anterior: Estado, formData: FormData): Promise<Estado> {
  const mesa = Number(formData.get("mesa"));

  const resultado = await gravarReserva(mesa); // se o banco cair, isto lança

  if (resultado === "ocupada") {
    return { erro: `A mesa ${mesa} já está reservada. Escolha outra.` };
  }

  redirect(`/obrigado?mesa=${mesa}`);
}
```

```ts lib/reservas.ts
const ocupadas = new Set([5]);

export async function gravarReserva(mesa: number) {
  if (mesa === 0) throw new Error("conexão recusada em db.interno:5432");
  if (ocupadas.has(mesa)) return "ocupada" as const;
  ocupadas.add(mesa);
  return "ok" as const;
}
```

A tela mostra o erro devolvido:

```tsx app/formulario.tsx
"use client";

import { useActionState } from "react";
import { reservar, type Estado } from "./actions";

export function Formulario() {
  const [estado, enviar] = useActionState<Estado, FormData>(reservar, {});
  return (
    <form action={enviar}>
      <input name="mesa" type="number" aria-label="Mesa" />
      <button>Reservar</button>
      <p id="erro" role="alert">{estado.erro}</p>
    </form>
  );
}
```

Enviamos três vezes: a mesa 5, a 3 e a 0, que simula o banco fora do ar.

```text
mesa 5  status 200  A mesa 5 já está reservada. Escolha outra.
mesa 3  status 303  vai para /obrigado?mesa=3
mesa 0  status 500
```

- **Mesa 5**: resposta normal, com o recado no formulário.
- **Mesa 3**: deu certo e a pessoa muda de página.
- **Mesa 0**: a resposta é um erro 500, e o [`error.tsx`](/conceitos/erros-no-nextjs) mais próximo assume a tela.

## O texto do erro não vai para a tela

No terminal do servidor, o erro aparece inteiro:

```text
⨯ Error: conexão recusada em db.interno:5432
  digest: '2166637746'
```

Para o navegador, em produção, vai uma mensagem genérica com o mesmo código `digest`. O endereço do banco poderia ajudar um invasor. Use o `digest` para achar o erro certo no registro do servidor.

> [!nao] Lançar para mostrar um recado
>
> `throw new Error("Mesa ocupada")` funciona no seu computador e vira uma mensagem genérica em produção. Recado para a pessoa se manda com `return`.

## redirect dentro do try

O `redirect` interrompe a função **lançando** um erro especial, que o Next.js reconhece. Se ele estiver num `try`, o seu `catch` o segura no meio do caminho:

```ts
export async function reservar(formData: FormData) {
  try {
    await gravarReserva(Number(formData.get("mesa")));
    redirect("/obrigado"); // errado: o catch pega isto
  } catch {
    return { erro: "Não deu certo" }; // e a pessoa vê erro numa reserva feita
  }
}
```

Deixe o `redirect` **depois** do bloco. O mesmo vale para `notFound`.

## Resumo da escolha

| Aconteceu | Faça |
| --- | --- |
| Campo inválido, item esgotado, senha errada | `return { erro }` |
| Sem permissão | Devolva um recado, ou `throw` se só um ataque chegaria ali |
| Banco ou serviço caiu | Deixe lançar |
| Deu certo e muda de página | `redirect`, fora do `try` |

> [!atencao] A pessoa clicou duas vezes?
>
> Uma ação que falhou no meio pode ter gravado metade. Guarde tudo numa transação do banco: ou grava tudo, ou nada. E, se for cobrança, mande um código único por tentativa, para a segunda não cobrar de novo.
