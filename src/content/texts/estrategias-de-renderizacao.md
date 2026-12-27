> [!definicao]
>
> **Renderizar** é transformar componentes em tela. A **estratégia** responde a uma pergunta: **quando** isso acontece? Antes da visita, na hora da visita ou já no navegador da pessoa.

> [!analogia] Roupa pronta, sob medida ou kit de costura
>
> A **roupa pronta** foi feita meses atrás: você entra na loja, pega e sai. A **sob medida** é cortada depois que você chega, porque depende do seu corpo. No **kit de costura**, a loja entrega o tecido e você termina em casa. Um bom traje mistura os três: calça pronta, bainha ajustada na hora, botão trocado em casa.

```animacao
roupa-pronta-ou-sob-medida-nextjs
```

## Os três momentos

| Momento | Quando roda | Bom para | Sigla antiga |
| --- | --- | --- | --- |
| Antes | No `next build` | Texto, menu, cardápio | SSG |
| Antes, com validade | No build, e refeito de tempos em tempos | Preço que muda pouco | ISR |
| Na hora | A cada pedido | “Olá, Ana”, estoque agora | SSR |
| No navegador | Depois que a página abriu | Rascunho, mapa, filtro ao vivo | CSR |

As siglas vêm do inglês: *static site generation*, *incremental static regeneration*, *server-side rendering* e *client-side rendering*. Você vai encontrá-las em todo lugar.

## A mudança: por pedaço, não por página

Antes, cada **página** escolhia uma sigla. Um único “Olá, Ana” no topo obrigava a página toda a ser feita na hora. Hoje cada **componente** escolhe:

```tsx app/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { buscarPratos } from "@/lib/cardapio";

// Antes, com validade: feito uma vez e guardado
async function Cardapio() {
  "use cache";
  const pratos = await buscarPratos();
  const nomes = pratos.map((prato) => prato.nome).join(", ");
  return <p>{`Hoje temos ${nomes}.`}</p>;
}

// Na hora: depende de quem está pedindo
async function Saudacao() {
  const nome = (await cookies()).get("nome")?.value ?? "visitante";
  return <p>{`Olá, ${nome}!`}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Restaurante</h1> {/* antes: é texto fixo */}
      <Suspense fallback={<p>Olá!</p>}>
        <Saudacao />
      </Suspense>
      <Cardapio />
    </main>
  );
}
```

O build conta o que decidiu:

```text
Route (app)      Revalidate  Expire
┌ ◐ /                   15m      1y
├ ○ /_not-found
└ ○ /termos

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
```

O círculo pela metade, `◐`, quer dizer **parte pronta, parte na hora**. Um círculo vazio, `○`, é uma página inteira pronta.

## O pedido, medido

```bash
curl -s -b "nome=Ana" -w "\nprimeiro byte: %{time_starttransfer}s\n" http://localhost:3000 \
  | grep -oE "Olá, .{0,20}!|Hoje temos [^.]*|primeiro byte.*" | sort -u
```

```text
Hoje temos Moqueca, Feijoada, Tapioca
Olá, Ana!
primeiro byte: 0.016226s
```

O cardápio demora um segundo no banco. Aqui não demorou nada, porque já estava pronto. E o nome da Ana veio certo.

## Como decidir

**Pergunte nesta ordem**

```fluxo
O texto é igual para todo mundo? Deixe pronto
Muda, mas pode atrasar uns minutos? Guarde com use cache
Depende da pessoa ou precisa ser de agora? Faça na hora, dentro de Suspense
Depende do aparelho ou reage a cada tecla? Faça no navegador
```

> [!sim] Comece pelo mais pronto
>
> Escreva tudo como fixo e suba um degrau só quando o conteúdo exigir. Cada degrau custa tempo de servidor a cada visita.

## Travar uma página no modo pronto

Numa página de termos de uso, você quer **garantia** de que ninguém vai, sem perceber, torná-la dinâmica:

```tsx app/termos/page.tsx
export const ensureStatic = "navigation";

export default function Page() {
  return <h1>Termos de uso</h1>;
}
```

Se alguém ler um cookie ali amanhã, o build falha em vez de deixar passar.

## Erro comum: achar que o desenvolvimento mostra a verdade

No `next dev`, as páginas são refeitas a cada visita, para você ver suas mudanças. A decisão só aparece no `next build`. Antes de concluir que algo “não está em cache”, rode `next build` e `next start`.

> [!atencao] Tutoriais com export const dynamic
>
> Linhas como `export const dynamic = "force-dynamic"` e `revalidate = 60` são do modelo **por página**. Com `cacheComponents` ligado, elas são recusadas. A tradução de cada uma está em [migrar para Cache Components](/conceitos/migrar-para-cache-components).
