> [!definicao]
>
> Uma **cola** só de cache, para o Next.js 16 com `cacheComponents: true`. A regra que organiza tudo: **nada é guardado até você pedir** com `"use cache"`.

## Que cache usar

| O resultado é… | Use |
| --- | --- |
| igual para todos | [`"use cache"`](/conceitos/use-cache) |
| igual para todos, com vários servidores | [`"use cache: remote"`](/conceitos/use-cache-private-e-remote) |
| de cada pessoa, e pode ficar no navegador dela | [`"use cache: private"`](/conceitos/use-cache-private-e-remote) |
| de cada visita, da hora | nenhum, dentro de `<Suspense>` |
| repetido no mesmo desenho | [`cache` do React](/conceitos/react-cache) |
| data ou sorteio a cada visita | [`await io()`](/conceitos/connection-e-io) antes |

## O modelo pronto

```ts lib/pratos.ts
import { cacheLife, cacheTag } from "next/cache";
import { buscarPrato } from "./cardapio";

export async function pratoGuardado(id: string) {
  "use cache"; // o id faz parte da chave
  cacheTag("pratos", `prato-${id}`);
  cacheLife("hours");
  return buscarPrato(id);
}
```

```ts app/actions.ts
"use server";

import { updateTag } from "next/cache";

export async function salvarPrato(id: string) {
  // grave no banco primeiro, renove depois
  updateTag(`prato-${id}`);
}
```

## Prazos prontos do cacheLife

| Perfil | Navegador usa sem perguntar | Refaz por trás depois de | Vence de vez em |
| --- | --- | --- | --- |
| `"seconds"` | 30 s | 1 s | 1 min |
| `"minutes"` | 5 min | 1 min | 1 h |
| `"hours"` | 5 min | 1 h | 1 dia |
| `"days"` | 5 min | 1 dia | 1 semana |
| `"weeks"` | 5 min | 1 semana | 30 dias |
| `"max"` | 5 min | 30 dias | 1 ano |
| sem `cacheLife` | 5 min | 15 min | nunca |

As três colunas se chamam `stale`, `revalidate` e `expire`. Sob medida, em segundos: `cacheLife({ stale: 60, revalidate: 300, expire: 3600 })`.

## Como renovar

| Função | Efeito | Onde pode |
| --- | --- | --- |
| [`updateTag("x")`](/conceitos/update-tag-e-revalidate-tag) | Troca já; quem agiu vê o novo | Server Action |
| `revalidateTag("x", "max")` | Entrega o velho e refaz por trás | Server Action e Route Handler |
| `revalidateTag("x", { expire: 0 })` | Vence na hora | Route Handler, como em [webhooks](/conceitos/webhooks-no-nextjs) |
| [`revalidatePath("/pratos")`](/conceitos/revalidate-path-e-refresh) | Renova a página pelo endereço | Server Action e Route Handler |
| `refresh()` | Redesenha a tela, sem tocar no cache | Server Action |

**Qual escolher**

```fluxo
A pessoa acabou de salvar e vai olhar? updateTag
O aviso veio de outro sistema? revalidateTag
Não há etiqueta e sei o endereço? revalidatePath
O dado nem está em cache? refresh
```

## O que não pode dentro do use cache

| Não pode | Faça |
| --- | --- |
| `cookies()` e `headers()` | Leia fora e passe o valor como argumento |
| `await searchParams` | Passe só o valor de que precisa |
| Devolver função ou instância de classe | Devolva [objetos comuns](/conceitos/props-serializaveis) |
| Guardar dado de uma pessoa sem o id dela na chave | Passe o id como argumento |

## Está velho. Onde procuro?

**Do navegador ao banco**

```fluxo
F5 resolveu? Era a memória do navegador
O curl no servidor vem certo? É a CDN
x-nextjs-cache diz HIT? Página pronta: falta renovar
O componente de fora também tem use cache? Vale o dele
São vários servidores? Cada um tem a sua cópia
```

Teste sempre com `next build` e `next start`. O `next dev` se comporta diferente.

## Do modelo antigo para o novo

| Antes | Agora |
| --- | --- |
| `export const revalidate = 60` | `"use cache"` com `cacheLife` |
| `export const dynamic = "force-dynamic"` | nada: já é o padrão |
| `export const dynamic = "force-static"` | `"use cache"` |
| `unstable_cache(fn, chaves, { tags })` | `"use cache"` com `cacheTag` |
| `fetch(url, { next: { revalidate: 60 } })` | `"use cache"` em volta do `fetch` |
| `revalidateTag("x")` | `revalidateTag("x", "max")` ou `updateTag("x")` |

> [!atencao] Comece sem cache
>
> Escreva a página com os dados da hora, dentro de `<Suspense>`. Ela já abre rápido, porque a casca sai antes. Depois guarde o que é lento **e** igual para todos. Cache colocado por hábito é o que mais produz dado velho.
