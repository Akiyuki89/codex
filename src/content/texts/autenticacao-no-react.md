> [!definicao]
>
> **Autenticar** é descobrir **quem** está usando. No React, o trabalho é **perguntar ao servidor**, guardar a resposta e mostrar a tela certa. Quem confere a senha e a sessão é sempre o servidor.

> [!analogia] A pulseira do parque aquático
>
> Na bilheteria, você mostra o documento **uma vez** e ganha uma pulseira. Em cada tobogã, o funcionário olha a pulseira, sem pedir o documento de novo. Ela não sai do pulso, e você não consegue emprestá-la. À noite, ela perde a validade.

```animacao
pulseira-do-parque-react
```

## Onde fica a pulseira

| Lugar | Um script malicioso lê? | Vai sozinha nos pedidos? |
| --- | --- | --- |
| `localStorage` | **Sim** | Não |
| Cookie comum | **Sim** | Sim |
| **Cookie `HttpOnly`** | Não | Sim |

Use o cookie `HttpOnly`, `Secure` e `SameSite=Lax`, criado **pelo servidor**. O seu código React nunca vê a pulseira, e isso é bom: o que ele não vê, um [XSS](/conceitos/seguranca-no-react) também não leva.

## Três situações, e não duas

O erro clássico é pensar em “logado” ou “não logado”. Ao abrir a página existe uma terceira: **ainda não sei**.

```ts sessao.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Usuario = { nome: string; papel: "cliente" | "admin" };

async function buscarSessao(): Promise<Usuario | null> {
  const resposta = await fetch("/api/sessao");
  if (resposta.status === 401) return null; // não é erro: é "ninguém"
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
  return resposta.json();
}

export function useSessao() {
  const { data, isPending } = useQuery({
    queryKey: ["sessao"],
    queryFn: buscarSessao,
    staleTime: 5 * 60_000,
  });
  return { usuario: data ?? null, verificando: isPending };
}

export function useEntrar() {
  const cliente = useQueryClient();

  return useMutation({
    mutationFn: async (dados: { email: string; senha: string }): Promise<Usuario> => {
      const resposta = await fetch("/api/sessao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      if (!resposta.ok) throw new Error("E-mail ou senha incorretos.");
      return resposta.json();
    },
    onSuccess: (usuario) => cliente.setQueryData(["sessao"], usuario),
  });
}

export function useSair() {
  const cliente = useQueryClient();

  return useMutation({
    mutationFn: () => fetch("/api/sessao", { method: "DELETE" }),
    onSuccess: () => {
      cliente.clear(); // nada do usuário anterior fica na memória
      window.location.assign("/entrar");
    },
  });
}
```

A sessão é **um dado do servidor** como qualquer outro. Por isso ela cabe no [TanStack Query](/conceitos/tanstack-query), sem contexto próprio nem efeito.

## A tela de entrada

```tsx Entrar.tsx
import { useEntrar, useSessao } from "./sessao";

export function Entrar() {
  const { usuario, verificando } = useSessao();
  const entrar = useEntrar();

  if (verificando) return <p>Verificando…</p>;
  if (usuario) return <p>Olá, {usuario.nome}!</p>;

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        entrar.mutate({
          email: String(dados.get("email")),
          senha: String(dados.get("senha")),
        });
      }}
    >
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" autoComplete="username" required />
      <label htmlFor="senha">Senha</label>
      <input id="senha" name="senha" type="password" autoComplete="current-password" required />
      <button disabled={entrar.isPending}>Entrar</button>
      {entrar.isError && <p role="alert">{entrar.error.message}</p>}
    </form>
  );
}
```

- **`autoComplete`** certo faz o gerenciador de senhas funcionar.
- **A mensagem não diz qual dos dois errou.** “E-mail não cadastrado” conta a um curioso quem é seu cliente.

Para trancar páginas inteiras, veja [protegendo rotas](/conceitos/protegendo-rotas).

## Quando a pulseira vence

A sessão pode acabar no meio do uso, e o primeiro sinal é um **401** em um pedido qualquer. Trate em um lugar só:

```ts cliente.ts
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

export class ErroHttp extends Error {
  status: number;
  constructor(status: number) {
    super(`Erro ${status}`);
    this.status = status;
  }
}

function aoFalhar(erro: Error) {
  if (erro instanceof ErroHttp && erro.status === 401) {
    cliente.setQueryData(["sessao"], null); // a tela volta para a entrada
  }
}

export const cliente = new QueryClient({
  queryCache: new QueryCache({ onError: aoFalhar }),
  mutationCache: new MutationCache({ onError: aoFalhar }),
});
```

Um **403** é diferente: a pessoa está logada e **não tem permissão**. Mandá-la para o login não resolve nada.

## Escrever ou contratar?

Senha esquecida, dois fatores, login com Google, bloqueio de tentativas: a lista cresce rápido e cada item tem as suas armadilhas. Um serviço ou uma biblioteca de autenticação no servidor costuma valer mais do que fazer do zero. O desenho no React continua sendo este: perguntar quem é, mostrar, reagir ao 401.

> [!nao] Ler o papel e confiar
>
> `usuario.papel === "admin"` decide **o que aparece**. Quem decide o que **acontece** é o servidor, a cada pedido.

> [!atencao] O botão Voltar depois de sair
>
> O `clear` esvazia a memória, mas o navegador pode guardar a página inteira para o botão Voltar. Quem evita isso é o servidor, com `Cache-Control: no-store` nas páginas e nas respostas com dados pessoais.
