> [!definicao]
>
> Ler a sessão exige esperar o pedido, então esse pedaço **não pode** sair pronto do build. O segredo é deixar esse pedaço **pequeno**. O resto da página continua instantâneo.

> [!analogia] A agenda da escola
>
> A gráfica imprime mil agendas **iguais**: calendário, regras, mapa. Na primeira folha há uma linha em branco: “Nome”. Cada aluno escreve o seu. Ninguém imprime mil agendas diferentes por causa de uma linha. A página é a agenda. O nome é o `Suspense`.

```animacao
agenda-da-escola-nextjs
```

## O erro mais comum

Ler a sessão no topo de um layout parece natural:

```tsx exemplos/layout-lento.tsx
export default async function Layout({ children }: { children: React.ReactNode }) {
  const usuario = await lerUsuario(); // tudo abaixo espera por isto
  return (
    <>
      <header>{usuario?.nome}</header>
      {children}
    </>
  );
}
```

Com [Cache Components](/conceitos/cache-components), isto nem compila: o build aponta [dado fora do Suspense](/conceitos/dados-fora-do-suspense). Ele está certo. Uma linha de texto estava segurando o site inteiro.

## O jeito certo

Desça a leitura até o componente que usa o nome:

```tsx app/layout.tsx
import { Suspense } from "react";
import { lerUsuario } from "@/dados/usuario";

async function Saudacao() {
  const usuario = await lerUsuario();
  return <span id="nome">{usuario ? `Olá, ${usuario.nome}` : "Entrar"}</span>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <header>
          Restaurante
          <Suspense fallback={<span>…</span>}>
            <Saudacao />
          </Suspense>
        </header>
        {children}
      </body>
    </html>
  );
}
```

```ts dados/usuario.ts
import "server-only";
import { cookies } from "next/headers";

const nomes: Record<string, string> = { "1": "Ana", "2": "Rui" };

export async function lerUsuario() {
  const id = (await cookies()).get("sessao")?.value; // no seu projeto, confira a assinatura
  return id && nomes[id] ? { id, nome: nomes[id] } : null;
}
```

## Guardar o que é de uma pessoa

A lista de favoritos demora para vir do banco e muda pouco. Uma função com `"use cache"` não pode ler cookies. Separe em duas: uma descobre **quem**, a outra guarda **por id**.

```ts dados/favoritos.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { consultarFavoritos } from "@/lib/banco";
import { lerUsuario } from "./usuario";

export async function meusFavoritos() {
  const usuario = await lerUsuario();
  return usuario ? favoritosDe(usuario.id) : [];
}

async function favoritosDe(usuarioId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`favoritos-${usuarioId}`);
  return consultarFavoritos(usuarioId);
}
```

O id entra na [chave](/conceitos/chaves-do-use-cache), então cada pessoa tem o seu pote. E `favoritosDe` **não é exportada**: ninguém de fora consegue pedir os favoritos de outro id.

```tsx app/page.tsx
import { Suspense } from "react";
import { meusFavoritos } from "@/dados/favoritos";
import { favoritar } from "./actions";

async function Favoritos() {
  return <p id="favoritos">{(await meusFavoritos()).join(", ") || "Nenhum ainda"}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Seus favoritos</h1>
      <Suspense fallback={<p>Buscando…</p>}>
        <Favoritos />
      </Suspense>
      <form action={favoritar}>
        <button>Favoritar tapioca</button>
      </form>
    </main>
  );
}
```

Ao gravar, troque só a etiqueta daquela pessoa:

```ts app/actions.ts
"use server";

import { updateTag } from "next/cache";
import { lerUsuario } from "@/dados/usuario";
import { gravarFavorito } from "@/lib/banco";

export async function favoritar() {
  const usuario = await lerUsuario(); // a ação confere por conta própria
  if (!usuario) return;
  await gravarFavorito(usuario.id, "Tapioca");
  updateTag(`favoritos-${usuario.id}`);
}
```

Abrimos com Ana e com Rui, e Ana clica no botão:

```text
Ana            Olá, Ana   Moqueca            856 ms
Rui            Olá, Rui   Feijoada           816 ms
Ana de novo    Olá, Ana   Moqueca             12 ms
Ana clica                 Moqueca, Tapioca
Ana            Olá, Ana   Moqueca, Tapioca    13 ms
Rui            Olá, Rui   Feijoada            12 ms
```

## Três lugares para guardar

| O dado é | Guarde com |
| --- | --- |
| De todos | `"use cache"` |
| De uma pessoa, e pode ficar no servidor | `"use cache"` com o id como argumento |
| De uma pessoa, e não pode ficar no servidor | [`"use cache: private"`](/conceitos/use-cache-private-e-remote) |

> [!nao] Passar o token como argumento
>
> Argumentos viram parte da chave, e a chave é guardada **em texto puro**. O mesmo vale para as etiquetas. Use o id.

> [!atencao] Todo mundo vê o piscar do nome?
>
> Só na primeira abertura. Nas navegações dentro do site, o layout permanece e o nome fica parado. Dê ao `fallback` a mesma largura do nome, e ninguém percebe a troca.
