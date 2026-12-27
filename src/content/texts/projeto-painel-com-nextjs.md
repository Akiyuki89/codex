> [!definicao]
>
> Neste projeto você faz o **painel de um restaurante**: a pessoa entra com e-mail e senha, vê os pedidos do dia, filtra e, se for gerente, marca um pedido como entregue. O banco é o SQLite que já vem no Node.js, então não há nada para instalar além do Next.js.

## O caminho de um pedido

**Quem confere o quê**

```fluxo
O navegador manda o cookie da sessão
A página chama uma função da pasta dados
A função pergunta ao exigirUsuario quem é
Sem sessão, a pessoa vai para /entrar
Com sessão, a função busca só o que ela pode ver
```

```arvore
painel/
├── lib/
│   ├── banco.ts
│   ├── senha.ts  # do artigo de login
│   └── sessao.ts
├── dados/
│   └── pedidos.ts
└── app/
    ├── entrar/
    │   ├── actions.ts
    │   ├── formulario.tsx
    │   └── page.tsx
    └── painel/
        ├── layout.tsx
        ├── actions.ts
        └── page.tsx
```

O arquivo `lib/senha.ts` é o mesmo do artigo de [cadastro e login](/conceitos/cadastro-e-login-no-nextjs), com `criarHash` e `conferirSenha`.

## 1. O banco

```ts lib/banco.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const banco = new DatabaseSync("painel.db", { timeout: 5000 });

banco.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, hash TEXT NOT NULL,
    cargo TEXT NOT NULL CHECK (cargo IN ('gerente', 'garcom'))
  );
  CREATE TABLE IF NOT EXISTS sessoes (
    codigo TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, expira_em INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY, prato TEXT NOT NULL, valor INTEGER NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('aberto', 'entregue'))
  );
  INSERT OR IGNORE INTO pedidos VALUES
    (1, 'Moqueca', 6200, 'aberto'), (2, 'Tapioca', 1800, 'entregue'), (3, 'Feijoada', 4800, 'aberto');
`);
```

O valor está em **centavos**, num número inteiro. Dinheiro com vírgula acumula erros de arredondamento.

As contas dos funcionários nascem num script, porque ninguém se cadastra sozinho num painel interno:

```ts scripts/criar-usuario.mts
import { randomBytes, scryptSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const [email, senha, cargo] = process.argv.slice(2);
const sal = randomBytes(16).toString("hex");
const hash = `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`;

new DatabaseSync("painel.db")
  .prepare("INSERT INTO usuarios (email, hash, cargo) VALUES (?, ?, ?)")
  .run(email, hash, cargo);
console.log(`Conta criada: ${email} (${cargo})`);
```

## 2. A sessão

O cookie leva um código sorteado. O banco guarda o código **embaralhado**, para que um vazamento da tabela não entregue as sessões:

```ts lib/sessao.ts
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { banco } from "./banco";

export type Usuario = { id: number; email: string; cargo: "gerente" | "garcom" };

const OITO_HORAS = 8 * 60 * 60;
const embaralhar = (codigo: string) => createHash("sha256").update(codigo).digest("hex");

export async function abrirSessao(usuarioId: number) {
  const codigo = randomBytes(32).toString("base64url");
  banco
    .prepare("INSERT INTO sessoes VALUES (?, ?, ?)")
    .run(embaralhar(codigo), usuarioId, Date.now() + OITO_HORAS * 1000);
  (await cookies()).set("sessao", codigo, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: OITO_HORAS,
  });
}

export async function fecharSessao() {
  const pote = await cookies();
  const codigo = pote.get("sessao")?.value;
  if (codigo) banco.prepare("DELETE FROM sessoes WHERE codigo = ?").run(embaralhar(codigo));
  pote.delete("sessao");
}

export const exigirUsuario = cache(async (): Promise<Usuario> => {
  const codigo = (await cookies()).get("sessao")?.value;
  await io(); // o relógio e o banco são consultados a cada visita
  const linha =
    codigo &&
    banco
      .prepare(
        `SELECT u.id, u.email, u.cargo FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.codigo = ? AND s.expira_em > ?`,
      )
      .get(embaralhar(codigo), Date.now());
  if (!linha) redirect("/entrar");
  return { ...linha } as Usuario;
});
```

O `cache` do React faz a pergunta ao banco uma vez só, mesmo que o layout, a tabela e o resumo chamem a função. O [io()](/conceitos/connection-e-io) avisa que dali em diante a resposta depende do momento. Sem ele, o Next.js reclama do `Date.now()` ao preparar a página.

## 3. Entrar

```ts app/entrar/actions.ts
"use server";

import { redirect } from "next/navigation";
import { banco } from "@/lib/banco";
import { conferirSenha } from "@/lib/senha";
import { abrirSessao, fecharSessao } from "@/lib/sessao";

const HASH_FALSO = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function entrar(_: string, formData: FormData): Promise<string> {
  const email = String(formData.get("email")).toLowerCase();
  const senha = String(formData.get("senha")).slice(0, 200);

  const conta = banco.prepare("SELECT id, hash FROM usuarios WHERE email = ?").get(email);
  const confere = await conferirSenha(senha, String(conta?.hash ?? HASH_FALSO));
  if (!conta || !confere) return "E-mail ou senha incorretos";

  await abrirSessao(Number(conta.id));
  redirect("/painel");
}

export async function sair() {
  await fecharSessao();
  redirect("/entrar");
}
```

```tsx app/entrar/formulario.tsx
"use client";

import { useActionState } from "react";
import { entrar } from "./actions";

export function Formulario() {
  const [erro, enviar, enviando] = useActionState(entrar, "");
  return (
    <form action={enviar}>
      <input name="email" type="email" autoComplete="email" aria-label="E-mail" required />
      <input
        name="senha"
        type="password"
        autoComplete="current-password"
        aria-label="Senha"
        required
      />
      <button disabled={enviando}>Entrar</button>
      <p role="alert">{erro}</p>
    </form>
  );
}
```

```tsx app/entrar/page.tsx
import { Formulario } from "./formulario";

export default function Page() {
  return (
    <main>
      <h1>Entrar</h1>
      <Formulario />
    </main>
  );
}
```

## 4. Os dados, com a porta trancada

Nenhuma tela conversa direto com o banco. Quem conversa é esta pasta, e toda função começa pelo `exigirUsuario`:

```ts dados/pedidos.ts
import "server-only";
import { banco } from "@/lib/banco";
import { exigirUsuario } from "@/lib/sessao";

export type Pedido = { id: number; prato: string; valor: number; status: string };

export async function listarPedidos(status: string) {
  await exigirUsuario();
  return banco
    .prepare("SELECT id, prato, valor, status FROM pedidos WHERE ? IN ('todos', status) ORDER BY id")
    .all(status) as Pedido[];
}

export async function resumoDoDia() {
  await exigirUsuario();
  const linha = banco
    .prepare("SELECT count(*) AS total, sum(valor) AS centavos FROM pedidos")
    .get() as { total: number; centavos: number };
  return linha;
}

export async function entregarPedido(id: number) {
  const usuario = await exigirUsuario();
  if (usuario.cargo !== "gerente") throw new Error("Sem permissão");
  banco.prepare("UPDATE pedidos SET status = 'entregue' WHERE id = ?").run(id);
}
```

## 5. O painel

```ts app/painel/actions.ts
"use server";

import { refresh } from "next/cache";
import { entregarPedido } from "@/dados/pedidos";

export async function entregar(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  await entregarPedido(id);
  refresh();
}
```

```tsx app/painel/layout.tsx
import { Suspense } from "react";
import { exigirUsuario } from "@/lib/sessao";
import { sair } from "../entrar/actions";

async function Conta() {
  const usuario = await exigirUsuario();
  return <span>{`${usuario.email} (${usuario.cargo})`}</span>;
}

export default function Layout({ children }: LayoutProps<"/painel">) {
  return (
    <>
      <header>
        <Suspense fallback={<span>…</span>}>
          <Conta />
        </Suspense>
        <form action={sair}>
          <button>Sair</button>
        </form>
      </header>
      <main>{children}</main>
    </>
  );
}
```

```tsx app/painel/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { listarPedidos, resumoDoDia } from "@/dados/pedidos";
import { exigirUsuario } from "@/lib/sessao";
import { entregar } from "./actions";

const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function Resumo() {
  const { total, centavos } = await resumoDoDia();
  return <p id="resumo">{`${total} pedidos, ${reais(centavos)}`}</p>;
}

async function Tabela({ busca }: { busca: PageProps<"/painel">["searchParams"] }) {
  const { status } = await busca;
  const usuario = await exigirUsuario();
  const pedidos = await listarPedidos(typeof status === "string" ? status : "todos");
  return (
    <ul>
      {pedidos.map((pedido) => (
        <li key={pedido.id}>
          {`${pedido.prato}, ${reais(pedido.valor)}, ${pedido.status}`}
          {usuario.cargo === "gerente" && pedido.status === "aberto" && (
            <form action={entregar}>
              <button name="id" value={pedido.id}>
                Entregue
              </button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Page({ searchParams }: PageProps<"/painel">) {
  return (
    <>
      <h1>Pedidos de hoje</h1>
      <Suspense fallback={<p>Somando…</p>}>
        <Resumo />
      </Suspense>
      <nav>
        <Link href="/painel">Todos</Link> <Link href="/painel?status=aberto">Abertos</Link>
      </nav>
      <Suspense fallback={<p>Buscando pedidos…</p>}>
        <Tabela busca={searchParams} />
      </Suspense>
    </>
  );
}
```

O título e o menu chegam na hora. O resumo e a tabela entram cada um quando fica pronto.

## Confira

Crie as duas contas com o próprio Node.js, que lê TypeScript, e abra `/entrar`:

```bash
npm run build
node scripts/criar-usuario.mts ana@exemplo.com "uma senha bem longa" gerente
node scripts/criar-usuario.mts beto@exemplo.com "outra senha bem longa" garcom
npm start
```

Percorremos o painel com um script que faz os mesmos pedidos do navegador:

```text
Sem entrar, /painel leva para: /entrar
Senha errada: E-mail ou senha incorretos
Ana entrou: 303 /painel
Topo: ana@exemplo.com (gerente)
Resumo: 3 pedidos, R$ 128,00
  Moqueca, R$ 62,00, aberto [botão Entregue]
  Tapioca, R$ 18,00, entregue
  Feijoada, R$ 48,00, aberto [botão Entregue]
Com ?status=aberto: 2 pedidos
Beto vê:
  Moqueca, R$ 62,00, aberto
  Tapioca, R$ 18,00, entregue
  Feijoada, R$ 48,00, aberto
Ana entrega a Feijoada: 200
  Feijoada, R$ 48,00, entregue
Cookie velho da Ana ainda entra? não
Beto tenta entregar a Moqueca: 500
  Moqueca, R$ 62,00, aberto
```

O fim é a parte mais importante. O Beto não vê o botão, mas mandou o pedido mesmo assim, copiado da tela da Ana. O servidor recusou com um erro 500, porque a conferência do cargo está em `dados/`, e não na tela.

## Para ir além

- [ ] Paginação, com `?pagina=2` no endereço.
- [ ] Limite de tentativas no login, como em [limite de requisições](/conceitos/limite-de-requisicoes-no-nextjs).
- [ ] O botão responder na hora, com [useOptimistic](/conceitos/envio-pendente-e-otimista).
- [ ] Trocar o SQLite pelo PostgreSQL. Só `lib/` e `dados/` mudam.

> [!atencao] Por que o layout não basta para proteger
>
> O `layout.tsx` não roda de novo quando a pessoa navega entre páginas irmãs, e uma Server Action nem passa por ele. O layout serve para mostrar o nome no topo. Quem protege é a função que toca nos dados.
