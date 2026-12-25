## O que é?

> [!definicao]
>
> O **`useActionState`** guarda o **resultado** de uma Action e diz se ela ainda está rodando.

```tsx
const [estado, enviar, pendente] = useActionState(acao, estadoInicial);
```

- **`estado`:** o último valor que a ação devolveu.
- **`enviar`:** vai na prop `action` do formulário.
- **`pendente`:** `true` enquanto a ação roda.

## Exemplo — cadastro com erro

```tsx
import { useActionState } from "react";

type Estado = { erro: string | null; email: string };

async function cadastrar(_anterior: Estado, dados: FormData): Promise<Estado> {
  const email = String(dados.get("email")).trim();

  if (!email.includes("@")) return { erro: "Digite um e-mail válido.", email };
  const jaExiste = await criarConta(email);
  if (jaExiste) return { erro: "Este e-mail já tem conta.", email };

  return { erro: null, email: "" };
}

export function Cadastro() {
  const [estado, enviar, pendente] = useActionState(cadastrar, {
    erro: null,
    email: "",
  });

  return (
    <form action={enviar}>
      <label>
        E-mail
        <input
          name="email"
          defaultValue={estado.email}
          aria-invalid={Boolean(estado.erro)}
          aria-describedby="erro-email"
        />
      </label>
      <p id="erro-email" role="alert">{estado.erro}</p>

      <button disabled={pendente}>{pendente ? "Enviando…" : "Criar conta"}</button>
    </form>
  );
}
```

> [!atencao] O primeiro parâmetro não é o formulário
>
> A ação recebe o **estado anterior** e, só depois, o `FormData`. Reaproveitar uma função que recebia só os dados é o erro mais comum aqui.

## Não perder o que foi digitado

O formulário se limpa quando a ação termina, mesmo que ela devolva um erro. Por isso, a ação devolve também o `email`, e o campo o recebe em `defaultValue`.

## Uma de cada vez

Se a pessoa envia três vezes, as ações entram em **fila** e rodam na ordem. Cada uma recebe o resultado da anterior. Isso evita que uma resposta atrasada apague a mais nova.

Se uma delas **lança** um erro, as que estavam na fila são canceladas, e o error boundary aparece.

## Fora de um formulário

```tsx
const [total, mudar, pendente] = useActionState(
  async (atual: number, passo: number) => salvarTotal(atual + passo),
  0,
);

<button onClick={() => startTransition(() => mudar(1))}>+1</button>
```

Sem a prop `action`, quem chama precisa estar dentro de um `startTransition`.
