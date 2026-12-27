> [!definicao]
>
> **Validar** é conferir se um dado tem o formato e o valor esperados antes de usá-lo. No Next.js, isso acontece **dentro da ação**, no servidor, e o recado volta para a tela.

> [!analogia] Raio X do aeroporto
>
> O site da companhia avisa: “nada de líquidos grandes na mala”. Esse aviso ajuda você a arrumar a bagagem. Mesmo assim, toda mala passa pelo **raio X**. Por quê? Porque há quem não leia o aviso, e há quem minta. O aviso é a validação do navegador. O raio X é a do servidor.

```animacao
raio-x-da-mala-nextjs
```

## Descrever o que é válido

O [Zod](/conceitos/validacao-de-formularios-com-zod) deixa você escrever o formato esperado uma vez só. Instale com `npm install zod` e escreva a ação:

```ts app/reserva/actions.ts
"use server";

import { z } from "zod";

const Reserva = z.object({
  nome: z.string().trim().min(2, "Escreva o seu nome"),
  email: z.email("Este e-mail não parece certo"),
  pessoas: z.coerce.number().int().min(1, "Pelo menos 1 pessoa").max(12, "No máximo 12 pessoas"),
});

export type Estado = {
  recado?: string;
  erros?: { nome?: string[]; email?: string[]; pessoas?: string[] };
  valores?: { nome: string; email: string; pessoas: string };
};

export async function reservar(anterior: Estado, formData: FormData): Promise<Estado> {
  const valores = {
    nome: String(formData.get("nome") ?? ""),
    email: String(formData.get("email") ?? ""),
    pessoas: String(formData.get("pessoas") ?? ""),
  };

  const conferido = Reserva.safeParse(valores);
  if (!conferido.success) {
    return { erros: z.flattenError(conferido.error).fieldErrors, valores };
  }

  // daqui para baixo, conferido.data está certo e com os tipos certos
  return { recado: `Mesa para ${conferido.data.pessoas} em nome de ${conferido.data.nome}` };
}
```

- `safeParse` não lança erro: ele devolve `success` e, conforme o caso, `data` ou `error`.
- `z.coerce.number()` transforma o texto `"4"` no número `4`.
- `z.flattenError` organiza os recados por campo.

## Mostrar o recado no campo certo

O [`useActionState`](/conceitos/use-action-state) guarda o que a ação devolveu. Ele precisa de um Client Component:

```tsx app/reserva/formulario.tsx
"use client";

import { useActionState } from "react";
import { reservar, type Estado } from "./actions";

export function Formulario() {
  const [estado, enviar, enviando] = useActionState<Estado, FormData>(reservar, {});
  const { erros, valores, recado } = estado;

  return (
    <form action={enviar} noValidate>
      <label htmlFor="nome">Nome</label>
      <input id="nome" name="nome" defaultValue={valores?.nome} aria-describedby="erro-nome" />
      <p id="erro-nome">{erros?.nome?.[0]}</p>

      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" defaultValue={valores?.email} aria-describedby="erro-email" />
      <p id="erro-email">{erros?.email?.[0]}</p>

      <label htmlFor="pessoas">Pessoas</label>
      <input id="pessoas" name="pessoas" type="number" defaultValue={valores?.pessoas} aria-describedby="erro-pessoas" />
      <p id="erro-pessoas">{erros?.pessoas?.[0]}</p>

      <button disabled={enviando}>Reservar</button>
      <p id="recado" aria-live="polite">{recado}</p>
    </form>
  );
}
```

```tsx app/reserva/page.tsx
import { Formulario } from "./formulario";

export default function Page() {
  return <Formulario />;
}
```

Enviamos o nome “A”, o e-mail “ana@” e 30 pessoas. Depois corrigimos:

```text
1º envio
  nome:    Escreva o seu nome
  e-mail:  Este e-mail não parece certo
  pessoas: No máximo 12 pessoas

2º envio
  Mesa para 4 em nome de Ana
```

`aria-describedby` faz o leitor de tela ler o recado junto do campo. `aria-live` anuncia o resultado sem a pessoa procurar.

## Por que devolver os valores

Quando a ação termina, o React **limpa** os campos. Sem o `valores`, a pessoa erra o e-mail e perde o formulário inteiro. Com ele, cada campo volta com o que estava escrito.

> [!atencao] Senha não volta
>
> Nunca devolva a **senha** em `valores`. Ela viajaria de volta e ficaria escrita na página. Num login, a pessoa digita a senha de novo.

## Os dois avisos juntos

> [!sim] Use os dois lados
>
> `required`, `type="email"` e `max` no HTML avisam na hora, sem ir ao servidor. O Zod confere de verdade. No exemplo, o `noValidate` desligou o aviso do navegador para você ver o do servidor. Em produção, tire-o.

> [!nao] Confiar só no navegador
>
> Qualquer pessoa manda o pedido por um programa, sem abrir a página. O `required` nem é consultado.

> [!atencao] Formato certo não é permissão
>
> O Zod diz que `pedido: 42` é um número. Ele não sabe se o pedido 42 é **seu**. São duas perguntas, e a segunda você responde consultando o banco com o usuário da sessão.
