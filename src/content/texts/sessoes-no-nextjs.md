> [!definicao]
>
> O servidor não se lembra de ninguém: cada pedido chega como se fosse o primeiro. A **sessão** resolve isso. Depois do login, o servidor entrega um **cookie**, e o navegador o devolve em toda visita.

> [!analogia] A pulseira do parque
>
> Na bilheteria do parque aquático, você mostra o documento **uma vez** e ganha uma **pulseira**. Em cada brinquedo, basta mostrar o pulso. A pulseira tem lacre: se tentar trocar, rasga. Tem data: amanhã não vale. E há dois tipos. Numa está escrito tudo. Na outra há só um número, e o funcionário consulta a lista.

```animacao
pulseira-do-parque-nextjs
```

## Os dois tipos

| | Assinada (*stateless*) | No banco |
| --- | --- | --- |
| O que vai no cookie | Os dados e uma assinatura | Um código sorteado |
| Consulta ao banco | Não | Sim, a cada conferência |
| Cancelar na hora | Difícil | Apague a linha |
| Boa para | Site pequeno, conferência rápida no proxy | Quem precisa de “sair de todos os aparelhos” |

## Sessão assinada

Crie uma senha longa para a assinatura e guarde numa [variável de ambiente](/conceitos/variaveis-de-ambiente-no-nextjs):

```bash
openssl rand -base64 32
```

O pacote `jose` cria e confere o **JWT**, um texto com dados e assinatura. Instale com `npm install jose`:

```ts lib/sessao.ts
import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const chave = new TextEncoder().encode(process.env.SESSAO_SEGREDO);
const UMA_SEMANA = 60 * 60 * 24 * 7;

export type Sessao = { usuarioId: string };

export async function lerToken(token: string | undefined): Promise<Sessao | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, chave, { algorithms: ["HS256"] });
    return { usuarioId: String(payload.usuarioId) };
  } catch {
    return null; // assinatura errada ou prazo vencido
  }
}

export async function criarSessao(usuarioId: string) {
  const token = await new SignJWT({ usuarioId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(chave);

  (await cookies()).set("sessao", token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: UMA_SEMANA,
  });
}

export async function lerSessao() {
  return lerToken((await cookies()).get("sessao")?.value);
}

export async function encerrarSessao() {
  (await cookies()).delete("sessao");
}
```

E use nas ações:

```ts app/actions.ts
"use server";

import { redirect } from "next/navigation";
import { criarSessao, encerrarSessao } from "@/lib/sessao";

export async function entrarComoAna() {
  // no seu projeto, isto vem depois de conferir a senha
  await criarSessao("ana");
  redirect("/conta");
}

export async function sair() {
  await encerrarSessao();
  redirect("/");
}
```

```tsx app/conta/page.tsx
import { Suspense } from "react";
import { lerSessao } from "@/lib/sessao";

async function Saudacao() {
  const sessao = await lerSessao();
  return <p id="quem">{sessao ? `Olá, ${sessao.usuarioId}` : "Você não entrou"}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Conferindo…</p>}>
      <Saudacao />
    </Suspense>
  );
}
```

Entramos, abrimos a conta e depois trocamos **uma letra** do cookie:

```text
cookie certo   Olá, ana
uma letra      Você não entrou
sem cookie     Você não entrou
```

## O que cada opção do cookie faz

| Opção | Protege contra |
| --- | --- |
| `httpOnly` | JavaScript lendo o cookie, inclusive o de um invasor |
| `secure` | O cookie viajar sem criptografia |
| `sameSite: "lax"` | Outro site enviar um formulário em nome da pessoa |
| `maxAge` | Uma sessão que nunca acaba |

> [!atencao] Assinado não é escondido
>
> Qualquer pessoa abre um JWT e **lê** o que está nele. A assinatura só impede que ela **mude**. Coloque o id e nada de pessoal.

## Sessão no banco

O cookie leva só um código impossível de adivinhar. No banco, guarde o hash dele e o prazo:

```ts lib/sessao-no-banco.ts
import "server-only";
import { createHash, randomBytes } from "node:crypto";

type Linha = { usuarioId: string; expiraEm: number };
const sessoes = new Map<string, Linha>(); // faz de conta que é a tabela

const embaralhar = (codigo: string) => createHash("sha256").update(codigo).digest("hex");

export async function abrir(usuarioId: string) {
  const codigo = randomBytes(32).toString("base64url"); // vai no cookie
  sessoes.set(embaralhar(codigo), { usuarioId, expiraEm: Date.now() + 7 * 86_400_000 });
  return codigo;
}

export async function conferir(codigo: string) {
  const linha = sessoes.get(embaralhar(codigo));
  return linha && linha.expiraEm > Date.now() ? linha.usuarioId : null;
}

export async function sairDeTodos(usuarioId: string) {
  for (const [id, linha] of sessoes) if (linha.usuarioId === usuarioId) sessoes.delete(id);
}
```

Aqui o SHA-256 serve, e na senha não servia. O código já é um sorteio de 32 bytes: não há como testar todos.

> [!nao] Guardar o token em localStorage
>
> Todo script da página o lê, inclusive o de terceiros. O cookie `httpOnly` não é lido por nenhum.

> [!atencao] Onde renovar o prazo
>
> Um Server Component **lê** cookies, mas não grava. Renove a sessão numa Server Action, numa rota ou no [proxy](/conceitos/proxy-no-nextjs).
