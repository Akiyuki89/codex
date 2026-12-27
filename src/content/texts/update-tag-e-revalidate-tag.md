> [!definicao]
>
> Os dois dizem “o que tem esta etiqueta mudou”. **`updateTag`** descarta o antigo **agora**, e quem pedir espera o novo. **`revalidateTag`** deixa o antigo no lugar até o novo ficar pronto.

> [!analogia] O cartaz do cinema
>
> Com o filme trocado, há dois jeitos de mudar o cartaz. O primeiro: **deixar o velho na parede** até o novo chegar da gráfica. Ninguém vê parede vazia, e alguns leem o filme antigo. O segundo: **arrancar já**. Quem passar espera um pouco, mas ninguém lê informação errada.

```animacao
cartaz-do-cinema-nextjs
```

## Quem precisa ver a mudança?

| Situação | Use | Por quê |
| --- | --- | --- |
| Você editou o seu perfil | `updateTag` | Ver o nome antigo parece defeito |
| Um artigo foi corrigido | `revalidateTag(tag, "max")` | Um minuto de atraso não incomoda |
| Outro sistema avisou por [webhook](/conceitos/webhooks-no-nextjs) | `revalidateTag(tag, "max")` | `updateTag` nem funciona ali |
| Preço errado no ar, por webhook | `revalidateTag(tag, { expire: 0 })` | Não pode mais aparecer |

## Lado a lado

```tsx app/page.tsx
import { cacheLife, cacheTag, revalidateTag, updateTag } from "next/cache";

async function Cartaz({ sala }: { sala: string }) {
  "use cache";
  cacheLife("max");
  cacheTag(`sala-${sala}`);
  return <p id={sala}>{`sala ${sala}: ${new Date().toISOString().slice(17, 23)}`}</p>;
}

async function arrancar() {
  "use server";
  updateTag("sala-a");
}

async function encomendar() {
  "use server";
  revalidateTag("sala-b", "max");
}

export default function Page() {
  return (
    <main>
      <Cartaz sala="a" />
      <Cartaz sala="b" />
      <form>
        <button formAction={arrancar}>Arrancar A</button>
        <button formAction={encomendar}>Encomendar B</button>
      </form>
    </main>
  );
}
```

Com o servidor já aquecido, acionamos cada botão e depois recarregamos duas vezes:

```text
ao abrir            sala a: 19.968    sala b: 19.969
arrancar A          sala a: 21.853    sala b: 19.969
encomendar B        (a tela não muda)
recarregou          sala a: 21.853    sala b: 19.969
recarregou de novo  sala a: 21.853    sala b: 23.083
```

A sala A mudou **na resposta do clique**, e a B ficou quieta. Depois, o botão da B não mexeu na tela, e a primeira recarga ainda trouxe a versão antiga: foi essa visita que disparou a troca. A seguinte já viu o novo.

## O segundo argumento

`revalidateTag` pede **por quanto tempo** o antigo ainda pode ser servido:

| Valor | Efeito |
| --- | --- |
| `"max"` | O antigo serve até o novo ficar pronto. É o recomendado |
| `"hours"`, `"days"` | O antigo serve, desde que não passe desse limite |
| `{ expire: 0 }` | Não serve mais o antigo |

A forma antiga, com um argumento só, está em desuso, e o TypeScript reclama.

## Salvar e mostrar: a receita completa

```ts app/acoes.ts
"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

export async function salvarPrato(id: string, formData: FormData) {
  const nome = String(formData.get("nome"));
  console.log("gravando", id, nome); // aqui entra o banco

  updateTag(`prato-${id}`); // primeiro grava, depois troca
  redirect(`/cardapio/${id}`); // por último, porque interrompe a função
}
```

A **ordem** importa. Trocar antes de gravar pode guardar o valor velho outra vez.

## Erro comum: updateTag numa rota

Num [Route Handler](/conceitos/route-handlers), `updateTag` falha:

```text
Error: updateTag can only be called from within a Server Action. To invalidate cache
tags in Route Handlers or other contexts, use revalidateTag instead.
```

Ali não há uma pessoa olhando a tela à espera do resultado. Use `revalidateTag`.

> [!nao] Não troque tudo a cada gravação
>
> `updateTag("tudo")` funciona e esvazia o cache inteiro. A próxima leva de visitas refaz todas as consultas ao mesmo tempo. Use a etiqueta do item.

> [!atencao] A troca espera uma visita
>
> Chamar `revalidateTag` não refaz nada na hora. Só marca como velho. Quem refaz é a **próxima visita**. Por isso marcar mil páginas de uma vez não sobrecarrega o servidor.
