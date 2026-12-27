> [!definicao]
>
> **`cacheLife`** define a **validade** do que `"use cache"` guardou. Você escolhe um perfil com nome, como `"hours"`, ou escreve os três prazos.

> [!analogia] O leite do mercado
>
> O leite passa por três prazos. Em **casa**, você toma o que está na geladeira sem voltar ao mercado. Na prateleira, o **repositor** troca as caixas de tempos em tempos, e quem chega antes da troca ainda leva a anterior. E há a data de **vencimento**: passou dela, ninguém vende. Se a prateleira só tem leite vencido, você espera chegar o novo.

```animacao
leite-do-mercado-nextjs
```

## Os três prazos

| Nome | Quem usa | O que acontece no fim |
| --- | --- | --- |
| `stale` | O navegador | Ele volta a perguntar ao servidor |
| `revalidate` | O servidor | Entrega o antigo **e** refaz por trás |
| `expire` | O servidor | Não entrega mais o antigo: refaz e a pessoa espera |

O do meio é o que mantém tudo rápido. Quem chega depois do prazo **não espera**: leva o resultado anterior, e a troca acontece para o próximo.

## Use um perfil pronto

```ts lib/noticias.ts
import { cacheLife } from "next/cache";

export async function noticias() {
  "use cache";
  cacheLife("hours");
  return ["Festival do dendê começa sábado"];
}
```

| Perfil | `stale` | `revalidate` | `expire` | Bom para |
| --- | --- | --- | --- | --- |
| `seconds` | 30 s | 1 s | 1 min | Placar |
| `minutes` | 5 min | 1 min | 1 h | Notícias, fila |
| `hours` | 5 min | 1 h | 1 dia | Cardápio, estoque |
| `days` | 5 min | 1 dia | 1 semana | Artigos |
| `weeks` | 5 min | 1 semana | 30 dias | Boletim |
| `max` | 5 min | 30 dias | 1 ano | Termos de uso |
| `default` | 5 min | 15 min | nunca | Quando você não escolhe |

> [!sim] Escreva sempre
>
> Ponha `cacheLife` em toda função guardada. Daqui a seis meses, ninguém vai lembrar que o silêncio queria dizer quinze minutos.

## Vendo a troca acontecer

Um prazo curto, de propósito, para caber num teste:

```tsx app/page.tsx
import { cacheLife } from "next/cache";

export default async function Page() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 3, expire: 600 }); // em segundos
  return <p>{`feito às ${new Date().toISOString().slice(11, 19)}`}</p>;
}
```

Quatro visitas, com a hora do pedido à esquerda:

```text
17:15:20  feito às 17:15:18
17:15:21  feito às 17:15:18
17:15:25  feito às 17:15:18
17:15:26  feito às 17:15:25
```

Veja a linha seguinte à espera: a pessoa recebeu o resultado **antigo**, e o novo só apareceu na próxima visita. Não é defeito, é o `revalidate` trabalhando.

## Crie os seus nomes

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    cardapio: {
      stale: 60 * 5, // cinco minutos
      revalidate: 60 * 30, // meia hora
      expire: 60 * 60 * 24, // um dia
    },
  },
};

export default nextConfig;
```

```ts lib/precos.ts
import { cacheLife } from "next/cache";

export async function precos() {
  "use cache";
  cacheLife("cardapio"); // o editor completa o nome
  return { moqueca: 62 };
}
```

## Um guardado dentro de outro

Quando uma função guardada chama outra, vale o prazo **de fora**, se ele estiver escrito. Por isso uma página com `cacheLife("days")` mostra por um dia um preço que, sozinho, duraria um minuto. Se nada estiver escrito fora, o prazo mais curto de dentro encurta o de fora.

## Erro comum: curto demais para a casca

Um resultado com `expire` menor que cinco minutos, como o perfil `seconds`, nasceria vencido no build. O Next.js não o põe na [casca](/conceitos/partial-prerendering): ele vira um pedaço feito na visita, e pede `<Suspense>`. O erro “outside of Suspense” em algo que **está** em cache quase sempre é isso.

> [!atencao] Prazo não é a única saída
>
> Prazo curto “para garantir” gasta servidor à toa. Prefira um prazo **longo** e avise quando mudar, com [cacheTag](/conceitos/cache-tag). O cardápio pode valer um mês, desde que salvar um prato troque a versão na hora.
