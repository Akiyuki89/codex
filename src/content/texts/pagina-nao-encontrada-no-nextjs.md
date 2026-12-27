> [!definicao]
>
> O arquivo **`not-found.tsx`** é a tela de “não existe”. Ela aparece em dois casos: o **endereço** não corresponde a nenhuma pasta, ou o seu código chamou **`notFound()`** porque o item não foi achado.

> [!analogia] O carteiro
>
> Dois envelopes voltam. No primeiro, a **rua** não existe. No segundo, a rua existe, a casa também, mas **ninguém com esse nome** mora lá. O primeiro o correio percebe sozinho. O segundo, só quem bate na porta. O `notFound()` é o morador dizendo “não é aqui”.

```animacao
carteiro-e-endereco-nextjs
```

## A página 404 do site

```tsx app/not-found.tsx
import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main>
      <h1>Esta página saiu do cardápio.</h1>
      <Link href="/cardapio">Ver o que temos hoje</Link>
    </main>
  );
}
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/nao-existe
```

```text
404
```

Ela aparece **dentro** do seu layout da raiz, com menu e rodapé. Uma boa 404 oferece uma saída. Mais ideias em [Página 404](/conceitos/pagina-404).

## O item que não existe

O endereço `/pratos/999` tem o formato certo. Só você sabe que o prato 999 não existe:

```tsx app/pratos/[id]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buscarPrato } from "@/lib/cardapio";

export default function Page({ params }: PageProps<"/pratos/[id]">) {
  return (
    <Suspense fallback={<p>Buscando…</p>}>
      {params.then(({ id }) => (
        <Prato id={id} />
      ))}
    </Suspense>
  );
}

async function Prato({ id }: { id: string }) {
  const prato = await buscarPrato(id);
  if (!prato) notFound();

  return <h1>{prato.nome}</h1>;
}
```

```tsx app/pratos/[id]/not-found.tsx
export default function PratoNaoEncontrado() {
  return <p>Esse prato não existe mais. Que tal ver os outros?</p>;
}
```

- `notFound()` **interrompe** a função. Depois da linha do `if`, o TypeScript já sabe que `prato` existe.
- Vale o `not-found.tsx` **mais próximo**, subindo as pastas.

## A surpresa do código 200

Peça o prato 999 e olhe o código da resposta:

```bash
curl -s -o pagina.html -w "%{http_code}\n" http://localhost:3000/pratos/999
grep -o '<meta name="robots"[^>]*>' pagina.html
```

```text
200
<meta name="robots" content="noindex"/>
```

Por que não 404? Porque a resposta **já tinha começado**: o Next.js mandou a casca com “Buscando…” antes de perguntar ao banco, e o código vai na primeira linha. Não dá para voltar atrás.

Em troca, ele inclui a etiqueta `noindex`, que diz ao Google para **não guardar** a página. Para a maioria dos sites, basta. Se você precisa do 404 de verdade, veja [Códigos de status durante o streaming](/conceitos/status-durante-o-streaming).

## Vazio não é inexistente

| Situação | Resposta certa |
| --- | --- |
| Prato 999 não existe | `notFound()` |
| Busca por “xyz” sem resultado | Página normal: “nada encontrado” |
| Prato existe, a pessoa não pode ver | [Sem permissão](/conceitos/forbidden-e-unauthorized), ou 404 para não revelar que existe |

> [!nao] Redirecionar tudo para a página inicial
>
> Quem clicou num link quebrado fica perdido sem saber por quê, e o buscador passa a tratar os endereços errados como cópias da sua página inicial.

> [!atencao] Deixe a 404 leve
>
> O `not-found.tsx` é enviado junto com **todas** as rotas abaixo dele, mesmo quando nada falta. Evite componentes de cliente pesados ali. Texto e um `<Link>` bastam.
