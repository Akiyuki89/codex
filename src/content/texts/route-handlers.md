> [!definicao]
>
> Um **Route Handler** é um arquivo `route.ts` que **responde a pedidos HTTP**. A `page.tsx` devolve uma tela. O `route.ts` devolve o que você quiser: JSON, texto, imagem.

> [!analogia] A janela do drive-thru
>
> O restaurante tem um salão, com mesa, luz e música. E tem uma **janela** do lado de fora. Quem para o carro ali não quer ver o salão: entrega o pedido e leva o pacote. A cozinha é a mesma. Muda só o jeito de entregar. A `page` é o salão. O `route` é a janela.

```animacao
janela-do-drive-thru-nextjs
```

## Uma API de pratos

A pasta vira o endereço, como nas páginas. Usar `api/` é um costume, não uma regra:

```ts app/api/pratos/route.ts
import { criarPrato, listarPratos } from "@/lib/pratos";

export async function GET() {
  return Response.json(await listarPratos());
}

export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);

  if (typeof corpo?.nome !== "string" || corpo.nome.trim() === "") {
    return Response.json({ erro: "Informe o nome do prato" }, { status: 400 });
  }

  const prato = await criarPrato(corpo.nome.trim());
  return Response.json(prato, { status: 201 });
}
```

```ts lib/pratos.ts
const pratos = [{ id: 1, nome: "Moqueca" }];

export const listarPratos = async () => pratos;
export const buscarPrato = async (id: number) => pratos.find((p) => p.id === id);

export async function criarPrato(nome: string) {
  const prato = { id: pratos.length + 1, nome };
  pratos.push(prato);
  return prato;
}
```

```bash
curl -s -w "\n" http://localhost:3000/api/pratos
curl -s -w "\n" -X POST -H "Content-Type: application/json" -d '{"nome":"Tapioca"}' http://localhost:3000/api/pratos
curl -s -w "\n" -X POST -d '{}' http://localhost:3000/api/pratos
curl -s -o /dev/null -w "%{http_code}\n" -X DELETE http://localhost:3000/api/pratos
```

```text
[{"id":1,"nome":"Moqueca"}]
{"id":2,"nome":"Tapioca"}
{"erro":"Informe o nome do prato"}
405
```

O último pedido usou um método que você não exportou. O Next.js respondeu **405**, “método não permitido”, sozinho.

## Endereço com parâmetro

O `[id]` funciona como nas [rotas dinâmicas](/conceitos/rotas-dinamicas-no-nextjs). O tipo `RouteContext` é gerado pelo Next.js e não precisa de `import`:

```ts app/api/pratos/[id]/route.ts
import { buscarPrato } from "@/lib/pratos";

export async function GET(_pedido: Request, { params }: RouteContext<"/api/pratos/[id]">) {
  const { id } = await params;
  const prato = await buscarPrato(Number(id));
  if (!prato) return Response.json({ erro: "Prato não encontrado" }, { status: 404 });
  return Response.json(prato);
}
```

```bash
curl -s -w "\n" http://localhost:3000/api/pratos/1
curl -s -w " %{http_code}\n" http://localhost:3000/api/pratos/99
```

```text
{"id":1,"nome":"Moqueca"}
{"erro":"Prato não encontrado"} 404
```

## Outros formatos

O nome da pasta pode parecer um arquivo. Assim se faz um `rss.xml` ou uma planilha:

```ts app/pratos.csv/route.ts
import { connection } from "next/server";
import { listarPratos } from "@/lib/pratos";

export async function GET() {
  await connection(); // monte a cada pedido, e não no build
  const linhas = (await listarPratos()).map((prato) => `${prato.id},${prato.nome}`);
  return new Response(["id,nome", ...linhas].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pratos.csv"',
    },
  });
}
```

## Guardar a resposta

Um `GET` que não lê o pedido pode sair **pronto do build**, como uma página, e ficar congelado. Foi por isso que a planilha acima chamou [`connection()`](/conceitos/connection-e-io). Quando você **quer** guardar os dados por um tempo, coloque o `"use cache"` numa função à parte. No corpo do próprio `GET`, a diretiva não é aceita:

```ts app/api/destaques/route.ts
import { cacheLife } from "next/cache";
import { listarPratos } from "@/lib/pratos";

async function destaques() {
  "use cache";
  cacheLife("hours");
  return (await listarPratos()).slice(0, 3);
}

export async function GET() {
  return Response.json(await destaques());
}
```

## Quando não usar

> [!nao] Chamar a sua API de um Server Component
>
> O servidor faria um pedido pela rede para ele mesmo. No build, ainda não há servidor para atender, e ele falha.
>
> Importe a função `listarPratos` e chame-a direto.

> [!nao] Salvar um formulário da sua própria tela
>
> Uma [Server Action](/conceitos/use-server) faz isso com menos código e já atualiza a página.

> [!atencao] page e route na mesma pasta
>
> `app/pratos/page.tsx` e `app/pratos/route.ts` brigam pelo mesmo endereço, e o Next.js recusa. Deixe a API em `app/api/pratos`.
