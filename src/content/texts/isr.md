> [!definicao]
>
> **ISR** (*Incremental Static Regeneration*, “refazer aos poucos as páginas prontas”) mantém a página pronta em disco e a **substitui** de tempos em tempos, sem um novo deploy.

> [!analogia] A vitrine da padaria
>
> Na vitrine há pão pronto. Passada uma hora, o próximo freguês **leva o pão que está lá** e, ao ver isso, o padeiro põe outra fornada. O freguês seguinte pega o novo. Ninguém ficou esperando no balcão, e a vitrine nunca esteve vazia. Se a fornada queimar, o pão anterior continua ali.

```animacao
vitrine-da-padaria-nextjs
```

## O problema que ela resolve

Uma loja tem cinquenta mil produtos. Fazer cada página na hora custa servidor. Fazer todas no build leva horas, e corrigir uma vírgula exigiria publicar tudo de novo. ISR prepara **algumas**, faz as outras quando alguém pede, e renova só o que venceu.

## Como se escreve hoje

Junte três peças que você já conhece:

```tsx app/produtos/[id]/page.tsx
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { buscarPrato } from "@/lib/cardapio";

export function generateStaticParams() {
  return [{ id: "1" }]; // o campeão de vendas já nasce pronto
}

async function Produto({ id }: { id: string }) {
  "use cache";
  cacheLife("hours"); // refaz a cada hora
  cacheTag(`produto-${id}`); // ou quando você avisar
  const prato = await buscarPrato(id);
  return <h1>{prato?.nome ?? "Não encontrado"}</h1>;
}

export default function Page({ params }: PageProps<"/produtos/[id]">) {
  return (
    <Suspense fallback={<p>Abrindo o produto…</p>}>
      {params.then(({ id }) => (
        <Produto id={id} />
      ))}
    </Suspense>
  );
}
```

| Peça | Papel |
| --- | --- |
| [`generateStaticParams`](/conceitos/generate-static-params) | O que já nasce pronto |
| [`cacheLife`](/conceitos/cache-life) | De quanto em quanto tempo renovar |
| [`cacheTag`](/conceitos/cache-tag) | Renovar antes, quando algo mudar |

## O que acontece em cada visita

```bash
for i in 1 2 2; do
  curl -s -o /dev/null -w "produto $i: %{time_total}s\n" http://localhost:3000/produtos/$i
done
```

```text
produto 1: 0.005464s
produto 2: 1.056423s
produto 2: 0.007668s
```

| Visita | O que a pessoa recebe |
| --- | --- |
| Produto preparado no build | Página inteira, na hora |
| Produto novo, primeira visita | A casca na hora, e o produto em seguida |
| Mesmo produto, depois | Página inteira, na hora |
| Depois de vencer o prazo | A versão anterior, enquanto a nova é feita |

## Renovar na hora certa

Esperar uma hora pelo preço corrigido é ruim. Quando o painel de administração grava, ele avisa:

```ts app/acoes.ts
"use server";

import { updateTag } from "next/cache";

export async function corrigirPreco(id: string) {
  // …grava no banco…
  updateTag(`produto-${id}`);
}
```

Só essa página é refeita. As outras 49.999 ficam como estão.

> [!sim] Prazo longo com aviso
>
> É o arranjo mais econômico: `cacheLife("max")` e `cacheTag`. O servidor só trabalha quando algo **mudou de verdade**.

## Se a renovação falhar

O banco caiu na hora de refazer? O Next.js mantém a página anterior e tenta outra vez mais tarde. Quem visita não percebe. O erro fica no registro do servidor, e é ali que você precisa olhar.

## O jeito antigo

Você vai encontrar isto em muitos projetos:

```tsx
export const revalidate = 3600;
```

É a mesma ideia, no nível da **página inteira**. Continua valendo [sem Cache Components](/conceitos/cache-sem-cache-components).

## Erro comum: ISR para dado da pessoa

A página pronta é **a mesma para todos**. “Olá, Ana” ali dentro apareceria para o Rui. O que é da pessoa vai para um pedaço próprio, com `<Suspense>`, [fora do que é guardado](/conceitos/partial-prerendering).

> [!atencao] ISR precisa de um servidor
>
> Num site [exportado como arquivos](/conceitos/exportacao-estatica-no-nextjs), não há quem refaça a página. E com vários servidores, cada um tem a sua cópia em disco, até você configurar um [armazenamento comum](/conceitos/varias-instancias-do-nextjs).
