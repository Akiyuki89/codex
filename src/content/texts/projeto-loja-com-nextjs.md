> [!definicao]
>
> Neste projeto você faz uma **pequena loja**: vitrine, página do produto, sacola e compra. O desafio é misturar o que pode ficar guardado (nome, preço, descrição) com o que precisa ser da hora (estoque, sacola), sem deixar a página lenta.

## Decida antes de programar

| Dado | Muda quando? | Onde fica |
| --- | --- | --- |
| Nome, descrição e preço | quando a loja edita | em cache, com a etiqueta `produtos` |
| Estoque | a cada venda | lido na hora, dentro de `<Suspense>` |
| Sacola | é de cada pessoa | no cookie |
| Preço cobrado | na compra | lido do banco, na hora da compra |

Essa tabela é o projeto inteiro. O resto é escrever o que ela diz.

## 1. O banco

```ts lib/banco.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const banco = new DatabaseSync("loja.db", { timeout: 5000 });

banco.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY, nome TEXT NOT NULL, preco INTEGER NOT NULL,
    estoque INTEGER NOT NULL CHECK (estoque >= 0)
  );
  CREATE TABLE IF NOT EXISTS compras (
    id TEXT PRIMARY KEY, total INTEGER NOT NULL, itens TEXT NOT NULL
  );
  INSERT OR IGNORE INTO produtos VALUES
    (1, 'Panela de barro', 12000, 5), (2, 'Colher de pau', 1500, 1);
`);
```

O `CHECK (estoque >= 0)` é a última defesa: o próprio banco recusa estoque negativo.

## 2. O que fica guardado e o que não fica

```ts dados/produtos.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { banco } from "@/lib/banco";

export type Produto = { id: number; nome: string; preco: number };

export async function listarProdutos() {
  "use cache";
  cacheTag("produtos");
  cacheLife("days");
  return banco.prepare("SELECT id, nome, preco FROM produtos ORDER BY id").all().map((linha) => ({
    ...linha,
  })) as Produto[];
}

export async function estoqueDe(id: number) {
  await connection(); // sempre da hora
  const linha = banco.prepare("SELECT estoque FROM produtos WHERE id = ?").get(id);
  return Number(linha?.estoque ?? 0);
}

export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
```

O `{ ...linha }` copia cada linha para um objeto comum. O SQLite do Node devolve objetos sem protótipo, e o que sai de um `"use cache"` precisa ser [serializável](/conceitos/props-serializaveis).

## 3. A sacola no cookie

O cookie guarda só ids e quantidades, como `{"1":2}`. Quem visita pode editar o próprio cookie, então ele nunca leva preço, e tudo o que sai dele passa por conferência:

```ts dados/sacola.ts
import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { listarProdutos } from "./produtos";

const Sacola = z.record(z.string().regex(/^\d+$/), z.number().int().min(1).max(10));

export async function lerSacola() {
  const texto = (await cookies()).get("sacola")?.value ?? "{}";
  try {
    return Sacola.parse(JSON.parse(texto));
  } catch {
    return {}; // cookie estragado vale como sacola vazia
  }
}

export async function gravarSacola(sacola: Record<string, number>) {
  (await cookies()).set("sacola", JSON.stringify(sacola), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function itensDaSacola() {
  const [sacola, produtos] = await Promise.all([lerSacola(), listarProdutos()]);
  return produtos
    .filter((produto) => sacola[produto.id])
    .map((produto) => ({ ...produto, quantidade: sacola[produto.id] }));
}
```

## 4. As ações

```ts app/actions.ts
"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { gravarSacola, lerSacola } from "@/dados/sacola";
import { banco } from "@/lib/banco";

export async function adicionar(formData: FormData) {
  const id = String(formData.get("id"));
  if (!banco.prepare("SELECT 1 FROM produtos WHERE id = ?").get(id)) return;
  const sacola = await lerSacola();
  await gravarSacola({ ...sacola, [id]: Math.min((sacola[id] ?? 0) + 1, 10) });
  refresh();
}

export async function comprar(_: string): Promise<string> {
  const itens = Object.entries(await lerSacola());
  if (itens.length === 0) return "A sacola está vazia";

  const compra = randomUUID();
  let total = 0;
  banco.exec("BEGIN IMMEDIATE");
  try {
    for (const [id, quantidade] of itens) {
      const linha = banco
        .prepare(
          `UPDATE produtos SET estoque = estoque - ?
           WHERE id = ? AND estoque >= ? RETURNING preco`,
        )
        .get(quantidade, id, quantidade);
      if (!linha) throw new Error("sem estoque");
      total += Number(linha.preco) * quantidade;
    }
    banco
      .prepare("INSERT INTO compras VALUES (?, ?, ?)")
      .run(compra, total, JSON.stringify(itens));
    banco.exec("COMMIT");
  } catch {
    banco.exec("ROLLBACK");
    return "Um dos produtos acabou. Nada foi cobrado.";
  }

  await gravarSacola({});
  redirect(`/obrigado/${compra}`);
}
```

Leia a compra com calma, porque ela resolve três problemas:

- **Duas pessoas, um produto.** O `UPDATE` só acontece se ainda houver estoque. Conferir antes e baixar depois deixaria uma brecha entre as duas coisas.
- **Tudo ou nada.** Se o segundo item acabou, o `ROLLBACK` devolve o estoque do primeiro.
- **Preço certo.** O valor vem do banco naquele instante, e não da tela nem do cookie.

Repare que o `redirect` está **fora** do `try`. Ele funciona lançando um erro especial, e o `catch` o engoliria.

## 5. As telas

```tsx app/sacola.tsx
import { itensDaSacola } from "@/dados/sacola";

export async function Contador() {
  const itens = await itensDaSacola();
  return <b id="contador">{itens.reduce((soma, item) => soma + item.quantidade, 0)}</b>;
}
```

```tsx app/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { estoqueDe, listarProdutos, reais } from "@/dados/produtos";
import { adicionar } from "./actions";
import { Contador } from "./sacola";

async function Estoque({ id }: { id: number }) {
  const estoque = await estoqueDe(id);
  return <small>{estoque > 0 ? `${estoque} em estoque` : "Esgotado"}</small>;
}

export default async function Page() {
  const produtos = await listarProdutos();
  return (
    <main>
      <Link href="/sacola">
        Sacola:{" "}
        <Suspense fallback={<b>…</b>}>
          <Contador />
        </Suspense>
      </Link>
      {produtos.map((produto) => (
        <section key={produto.id}>
          <h2>{produto.nome}</h2>
          <p>{reais(produto.preco)}</p>
          <Suspense fallback={<small>Vendo o estoque…</small>}>
            <Estoque id={produto.id} />
          </Suspense>
          <form action={adicionar}>
            <button name="id" value={produto.id}>
              Pôr na sacola
            </button>
          </form>
        </section>
      ))}
    </main>
  );
}
```

```tsx app/sacola/page.tsx
import { Suspense } from "react";
import { reais } from "@/dados/produtos";
import { itensDaSacola } from "@/dados/sacola";
import { Comprar } from "./comprar";

async function Itens() {
  const itens = await itensDaSacola();
  const total = itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  return (
    <>
      <ul>
        {itens.map((item) => (
          <li key={item.id}>{`${item.quantidade} x ${item.nome}`}</li>
        ))}
      </ul>
      <p id="total">{reais(total)}</p>
      <Comprar />
    </>
  );
}

export default function Page() {
  return (
    <main>
      <h1>Sua sacola</h1>
      <Suspense fallback={<p>Abrindo a sacola…</p>}>
        <Itens />
      </Suspense>
    </main>
  );
}
```

```tsx app/sacola/comprar.tsx
"use client";

import { useActionState } from "react";
import { comprar } from "../actions";

export function Comprar() {
  const [aviso, enviar, enviando] = useActionState(comprar, "");
  return (
    <form action={enviar}>
      <button disabled={enviando}>{enviando ? "Comprando…" : "Comprar"}</button>
      <p role="alert">{aviso}</p>
    </form>
  );
}
```

```tsx app/obrigado/[compra]/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { reais } from "@/dados/produtos";
import { banco } from "@/lib/banco";

async function Recibo({ params }: { params: Promise<{ compra: string }> }) {
  const { compra } = await params;
  await connection();
  const linha = banco.prepare("SELECT total FROM compras WHERE id = ?").get(compra);
  if (!linha) notFound();
  return <p id="recibo">{`Compra feita: ${reais(Number(linha.total))}`}</p>;
}

export default function Page({ params }: PageProps<"/obrigado/[compra]">) {
  return (
    <Suspense fallback={<p>Procurando o recibo…</p>}>
      <Recibo params={params} />
    </Suspense>
  );
}
```

## 6. Quando o preço muda

Esta ação fica num arquivo da equipe e usa o `exigirUsuario` do [projeto do painel](/conceitos/projeto-painel-com-nextjs). Sem essa conferência, qualquer visitante poderia chamá-la:

```ts app/equipe/actions.ts
"use server";

import { updateTag } from "next/cache";
import { banco } from "@/lib/banco";
import { exigirUsuario } from "@/lib/sessao";

export async function mudarPreco(formData: FormData) {
  const usuario = await exigirUsuario();
  if (usuario.cargo !== "gerente") throw new Error("Sem permissão");

  const id = Number(formData.get("id"));
  const preco = Number(formData.get("centavos"));
  if (!Number.isInteger(id) || !Number.isInteger(preco) || preco <= 0) return;
  banco.prepare("UPDATE produtos SET preco = ? WHERE id = ?").run(preco, id);
  updateTag("produtos");
}
```

O `updateTag` joga fora tudo o que tem a etiqueta `produtos`. A próxima visita à vitrine já mostra o preço novo, sem build nem espera.

## Confira

```text next build
Route (app)               Revalidate  Expire
┌ ◐ /                             1d      1w
├ ○ /_not-found
├   /obrigado/[compra]
│ └ ◐ /obrigado/[compra]
└ ◐ /sacola                       1d      1w
```

A vitrine sai como `◐`: nomes e preços prontos, estoque e contador preenchidos na visita. Depois, um script faz os pedidos do navegador. Ana e Beto põem a última colher de pau na sacola e compram **ao mesmo tempo**:

```text
Vitrine:
  Panela de barro, R$ 120,00, 5 em estoque
  Colher de pau, R$ 15,00, 1 em estoque
Sacola da Ana: 1 x Panela de barro, 1 x Colher de pau = R$ 135,00
Ana: Um dos produtos acabou. Nada foi cobrado.
Beto: Compra feita: R$ 135,00
Vitrine:
  Panela de barro, R$ 120,00, 4 em estoque
  Colher de pau, R$ 15,00, Esgotado
Depois de mudar o preço:
  Panela de barro, R$ 130,00, 4 em estoque
  Colher de pau, R$ 15,00, Esgotado
```

Só uma compra passou. A panela que estava na sacola do outro voltou ao estoque, porque a compra inteira foi desfeita.

## Para ir além

- [ ] Botões de tirar item e mudar a quantidade.
- [ ] Página de cada produto, com [generateStaticParams](/conceitos/generate-static-params) e [JSON-LD](/conceitos/json-ld).
- [ ] O e-mail de confirmação com [after](/conceitos/after-no-nextjs), depois da resposta.
- [ ] Pagamento de verdade: o serviço de pagamento avisa o resultado por [webhook](/conceitos/webhooks-no-nextjs), e só então a compra vale.

> [!atencao] Sacola no cookie tem limite
>
> O navegador aceita cerca de 4 KB por cookie. Para uma sacola comum, sobra. Se a pessoa entra na conta e quer a mesma sacola no celular, guarde no banco e deixe no cookie só o código dela.
