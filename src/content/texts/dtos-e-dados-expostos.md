> [!definicao]
>
> Um **DTO** (*Data Transfer Object*, objeto de transferência) é uma versão **enxuta** de um dado, só com os campos que podem sair do servidor. Ele evita que o preço de custo ou o hash da senha vá junto “de carona”.

> [!analogia] A tarja preta
>
> Um órgão público precisa divulgar um documento. Antes, alguém passa uma **tarja preta** no CPF e no endereço. Mas repare: se o arquivo é digital e a tarja é só um desenho por cima, basta copiar o texto para ler tudo. O certo é entregar um documento **novo**, sem aquelas linhas. O DTO é esse documento novo.

```animacao
tarja-preta-nextjs
```

## O vazamento que ninguém vê

```tsx app/perfil/cartao.tsx
"use client";

type Props = { usuario: { nome: string; cidade: string } };

export function Cartao({ usuario }: Props) {
  return <p>{`${usuario.nome}, de ${usuario.cidade}`}</p>;
}
```

```tsx app/perfil/page.tsx
import { buscarUsuario } from "@/lib/banco";
import { Cartao } from "./cartao";

export default async function Page() {
  const usuario = await buscarUsuario("ana");
  return <Cartao usuario={usuario} />; // a linha inteira do banco vai junto
}
```

```ts lib/banco.ts
export async function buscarUsuario(id: string) {
  return { id, nome: "Ana", cidade: "Recife", cpf: "000.000.001-91", hashDaSenha: "9f2c41" };
}
```

A tela mostra só “Ana, de Recife”. O TypeScript não reclamou, porque um objeto com campos **a mais** é aceito. E o HTML?

```bash
curl -s http://localhost:3000/perfil | grep -oE 'cpf[^,]*,|hashDaSenha[^}]*'
```

```text
cpf\":\"000.000.001-91\",
hashDaSenha\":\"9f2c41\"
```

O React precisa das props no navegador para dar vida ao componente. Ele manda **tudo** o que recebeu.

## O conserto

Monte um objeto novo, campo por campo, na [camada de dados](/conceitos/data-access-layer):

```ts dados/usuario.ts
import "server-only";
import { buscarUsuario } from "@/lib/banco";

export type UsuarioPublico = { nome: string; cidade: string };

export async function perfilPublico(id: string): Promise<UsuarioPublico> {
  const usuario = await buscarUsuario(id);
  return { nome: usuario.nome, cidade: usuario.cidade };
}
```

```tsx app/perfil-certo/page.tsx
import { perfilPublico } from "@/dados/usuario";
import { Cartao } from "../perfil/cartao";

export default async function Page() {
  return <Cartao usuario={await perfilPublico("ana")} />;
}
```

```bash
curl -s http://localhost:3000/perfil-certo | grep -cE 'cpf|hashDaSenha'
```

```text
0
```

> [!nao] Apagar campos em vez de escolher
>
> `const { senha, ...resto } = usuario` parece prático. No mês que vem alguém cria a coluna `cpf` no banco, e ela sai junto. **Escolha** o que entra. Não tente lembrar do que sai.

## Onde mais os dados saem

- No **retorno** de uma Server Action.
- Na resposta de um Route Handler.
- No texto de um erro que você devolve à tela.
- Nas variáveis que começam com `NEXT_PUBLIC_`.

Já um **Server Component** que recebe a linha inteira e escreve só o nome não vaza: as props dele não viajam. Mesmo assim use o DTO. Amanhã alguém acrescenta `"use client"` naquele arquivo.

## Uma rede embaixo

O React tem uma marca experimental: “este objeto nunca pode ir para o navegador”. Se alguém tentar, dá erro. Ligue em `next.config.ts` com `experimental: { taint: true }`:

```ts exemplos/marcado.ts
import { experimental_taintObjectReference as proibir } from "react";

export async function buscarUsuario(id: string) {
  const usuario = await banco.usuario.buscar(id);
  proibir("Use perfilPublico() em vez da linha inteira", usuario);
  return usuario;
}
```

Ela segura o objeto, mas não uma cópia dele: `{ ...usuario }` passa. Por isso é uma rede, e não o chão.

> [!atencao] Como procurar vazamentos hoje
>
> Abra a página, veja o **código-fonte** no navegador e procure por nomes de colunas do seu banco: `senha`, `hash`, `cpf`, `custo`, `token`. São dois minutos, e costuma aparecer alguma surpresa.
