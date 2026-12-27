> [!definicao]
>
> **Autenticação** é confirmar **quem** está do outro lado. No caminho mais comum, a pessoa cria uma conta com e-mail e senha, e depois prova que sabe a senha. Este artigo faz isso à mão, para você entender cada peça.

> [!analogia] A fruta no liquidificador
>
> Você bate uma manga e obtém suco. Ninguém transforma o suco de volta em manga. Mas, se eu bater **a mesma manga do mesmo jeito**, sai o mesmo suco. É assim que se guarda senha: o banco tem só o suco. No login, você bate o que a pessoa digitou e compara os copos. Quem roubar o banco leva suco.

```animacao
manga-no-liquidificador-nextjs
```

## As três partes

**Do cadastro ao acesso**

```fluxo
Cadastro: bater a senha e guardar o resultado
Login: bater de novo e comparar
Sessão: lembrar quem entrou, nas próximas visitas
```

As duas primeiras estão aqui. A terceira tem [um artigo só para ela](/conceitos/sessoes-no-nextjs).

## Bater a senha

O resultado se chama ***hash***. O Node.js traz o `scrypt`, um algoritmo **lento de propósito**: conferir uma senha leva um instante, mas testar um bilhão delas sai caro.

```ts lib/senha.ts
import "server-only";
import { randomBytes, scrypt as scryptComRetorno, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptComRetorno) as (senha: string, sal: string, tamanho: number) => Promise<Buffer>;

export async function criarHash(senha: string) {
  const sal = randomBytes(16).toString("hex");
  const hash = await scrypt(senha, sal, 64);
  return `${sal}:${hash.toString("hex")}`;
}

export async function conferirSenha(senha: string, guardado: string) {
  const [sal, hash] = guardado.split(":");
  const tentativa = await scrypt(senha, sal, 64);
  return timingSafeEqual(tentativa, Buffer.from(hash, "hex"));
}
```

O **sal** é um texto sorteado para cada pessoa e misturado à senha. Por causa dele, duas pessoas com a senha `123456` têm hashes diferentes. Ele não é segredo: fica guardado junto.

## Cadastro e login

```ts app/entrar/actions.ts
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { conferirSenha, criarHash } from "@/lib/senha";
import { criarUsuario, buscarPorEmail } from "@/lib/usuarios";

export type Estado = { erro?: string };

const Dados = z.object({
  email: z.email().toLowerCase(),
  senha: z.string().min(12, "Use pelo menos 12 letras").max(200),
});

export async function cadastrar(_: Estado, formData: FormData): Promise<Estado> {
  const dados = Dados.safeParse(Object.fromEntries(formData));
  if (!dados.success) return { erro: "Confira o e-mail e use uma senha de 12 letras ou mais" };

  const criado = await criarUsuario(dados.data.email, await criarHash(dados.data.senha));
  if (!criado) return { erro: "Não foi possível criar esta conta" };
  redirect("/entrar");
}

// um hash qualquer, para o login demorar igual quando o e-mail não existe
const HASH_FALSO = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function entrar(_: Estado, formData: FormData): Promise<Estado> {
  const dados = Dados.safeParse(Object.fromEntries(formData));
  if (!dados.success) return { erro: "E-mail ou senha incorretos" };

  const usuario = await buscarPorEmail(dados.data.email);
  const confere = await conferirSenha(dados.data.senha, usuario?.hash ?? HASH_FALSO);
  if (!usuario || !confere) return { erro: "E-mail ou senha incorretos" };

  // aqui nasce a sessão
  redirect("/conta");
}
```

```ts lib/usuarios.ts
import "server-only";

type Usuario = { id: string; email: string; hash: string };
const usuarios = new Map<string, Usuario>(); // faz de conta que é o banco

export async function buscarPorEmail(email: string) {
  return usuarios.get(email) ?? null;
}

export async function criarUsuario(email: string, hash: string) {
  if (usuarios.has(email)) return null; // no banco, use uma coluna única
  const usuario = { id: crypto.randomUUID(), email, hash };
  usuarios.set(email, usuario);
  return usuario;
}
```

O formulário é o mesmo da [validação](/conceitos/validacao-no-nextjs). Use `autoComplete`, para o gerenciador de senhas ajudar a pessoa:

```tsx app/entrar/formulario.tsx
"use client";

import { useActionState } from "react";
import { cadastrar, entrar, type Estado } from "./actions";

export function Formulario({ modo }: { modo: "entrar" | "cadastrar" }) {
  const [estado, enviar, enviando] = useActionState<Estado, FormData>(
    modo === "entrar" ? entrar : cadastrar,
    {},
  );
  return (
    <form action={enviar}>
      <input name="email" type="email" autoComplete="email" aria-label="E-mail" />
      <input
        name="senha"
        type="password"
        autoComplete={modo === "entrar" ? "current-password" : "new-password"}
        aria-label="Senha"
      />
      <button disabled={enviando}>{modo === "entrar" ? "Entrar" : "Criar conta"}</button>
      <p id="erro" role="alert">{estado.erro}</p>
    </form>
  );
}
```

Criamos a conta de Ana e tentamos três logins:

```text
cadastro               status 303  vai para /entrar
senha certa            status 303  vai para /conta
senha errada           status 200  E-mail ou senha incorretos
e-mail que não existe  status 200  E-mail ou senha incorretos
```

## Por que a mesma mensagem

“Este e-mail não existe” parece gentil. Para um invasor, é uma máquina de descobrir quem tem conta. A mensagem é a mesma, e o `HASH_FALSO` faz o **tempo** ser parecido também.

## Erros que custam caro

> [!nao] Usar SHA-256 ou MD5 para senha
>
> Eles foram feitos para ser **rápidos**. Uma placa de vídeo testa bilhões por segundo. Senha pede argon2id, scrypt ou bcrypt.

> [!nao] Exigir símbolo, número e maiúscula
>
> A pessoa escreve `Senha@123` e acha que está segura. Tamanho protege mais. Peça 12 letras ou mais e aceite espaços.

> [!nao] Deixar tentar à vontade
>
> Sem um [limite de tentativas](/conceitos/limite-de-requisicoes-no-nextjs), um robô testa senhas a noite inteira.

> [!atencao] O que ficou de fora
>
> Falta confirmar o e-mail, recuperar a senha, segundo fator e entrar com Google. Cada um tem as suas armadilhas. É por isso que quase todo projeto usa uma [biblioteca](/conceitos/bibliotecas-de-autenticacao-no-nextjs).
