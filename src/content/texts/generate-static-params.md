> [!definicao]
>
> A função **`generateStaticParams`** entrega ao build uma **lista de endereços** de uma rota dinâmica. Para cada item, o Next.js deixa a página pronta antes da primeira visita.

> [!analogia] Os crachás do evento
>
> Na véspera, a organização imprime o crachá de **quem se inscreveu**. No dia, a pessoa chega, pega o dela e entra. Quem não estava na lista também entra: imprimem o crachá **na hora**, e ele fica pronto para a próxima vez. A lista serve para ninguém esperar à toa.

```animacao
crachas-do-evento-nextjs
```

## A lista

O build não adivinha que existem `/cardapio/1` e `/cardapio/2`. A pasta se chama `[id]`, e só. Você conta:

```tsx app/cardapio/[id]/page.tsx
import { Suspense } from "react";
import { buscarPrato } from "@/lib/cardapio";

export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }]; // os mais pedidos
}

async function Prato({ id }: { id: string }) {
  "use cache";
  const prato = await buscarPrato(id); // demora um segundo
  return <h1>{prato?.nome ?? "Prato não encontrado"}</h1>;
}

export default function Page({ params }: PageProps<"/cardapio/[id]">) {
  return (
    <Suspense fallback={<p>Abrindo o prato…</p>}>
      {params.then(({ id }) => (
        <Prato id={id} />
      ))}
    </Suspense>
  );
}
```

Cada objeto da lista tem **o nome da pasta** como chave: `[id]` pede `{ id }`. O valor é sempre texto.

O build mostra as que preparou:

```text
Route (app)
├   /cardapio/[id]
│ ├ ◐ /cardapio/[id]
│ ├ ○ /cardapio/1
│ └ ○ /cardapio/2
```

## Dentro e fora da lista

Medimos o tempo total de um prato da lista e de um de fora, este duas vezes:

```bash
for p in 1 3 3; do curl -s -o /dev/null -w "/cardapio/$p  %{time_total}s\n" http://localhost:3000/cardapio/$p; done
```

```text
/cardapio/1  0.007206s
/cardapio/3  1.069919s
/cardapio/3  0.008712s
```

O prato 1 estava pronto. O 3 esperou o banco **uma vez**, e a segunda visita já saiu rápido. Quem abre o 3 pela primeira vez vê logo a casca da página, com “Abrindo o prato…”, enquanto o resto chega.

## A lista pode vir do banco

```tsx app/produtos/[id]/page.tsx
import { Suspense } from "react";
import { buscarPratos } from "@/lib/cardapio";

export async function generateStaticParams() {
  const pratos = await buscarPratos();
  return pratos.slice(0, 100).map((prato) => ({ id: prato.id }));
}

export default function Page({ params }: PageProps<"/produtos/[id]">) {
  return <Suspense>{params.then(({ id }) => <h1>Produto {id}</h1>)}</Suspense>;
}
```

> [!sim] Liste os campeões
>
> Cem mil produtos na lista fazem o build durar horas. Ponha os cem mais visitados. O resto nasce na primeira visita e fica guardado.

## Dois colchetes no caminho

| Pasta | Cada item da lista |
| --- | --- |
| `produtos/[id]` | `{ id: "1" }` |
| `[categoria]/[id]` | `{ categoria: "peixes", id: "1" }` |
| `docs/[...caminho]` | `{ caminho: ["guia", "inicio"] }` |

Se a pasta de cima já tem a sua lista, a de baixo recebe cada item dela em `params` e devolve só a própria parte.

## Erro comum: devolver lista vazia

O banco de testes está vazio e a função devolve `[]`. O build para:

```text
Error: When using Cache Components, all `generateStaticParams` functions must return
at least one result. This is to ensure that we can perform build-time validation that
there is no other dynamic accesses that would cause a runtime error.
```

O Next.js precisa de **pelo menos um** exemplo para conferir se a página não lê cookies no lugar errado. Garanta um item, ou não exporte a função.

> [!nao] Quando não usar
>
> Páginas que dependem do login, como `/pedidos/[id]`. Elas são diferentes para cada pessoa, e não há o que deixar pronto.

> [!atencao] E o dynamicParams = false?
>
> Ele fazia endereços fora da lista darem 404. Só existe **sem** Cache Components. Hoje, confira no componente e chame [`notFound()`](/conceitos/pagina-nao-encontrada-no-nextjs).
