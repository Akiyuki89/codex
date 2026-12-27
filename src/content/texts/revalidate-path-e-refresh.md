> [!definicao]
>
> **`revalidatePath`** renova tudo que uma página guardou, apontando pelo **endereço**. **`refresh`** só pede que a **tela atual** seja desenhada de novo, sem apagar o cache.

> [!analogia] Reformar um cômodo ou abrir a cortina
>
> Reformar a cozinha troca **tudo naquele cômodo**: piso, pia, armário. Se o mesmo piso existe na varanda, a varanda continua com o velho. Já **abrir a cortina** não troca nada: só deixa entrar a luz de agora. `revalidatePath` reforma um cômodo. `refresh` abre a cortina.

```animacao
reforma-ou-cortina-nextjs
```

## As formas de escrever o caminho

| Chamada | Alcança |
| --- | --- |
| `revalidatePath("/cardapio/7")` | Só essa página |
| `revalidatePath("/cardapio/[id]", "page")` | Todas as páginas de prato |
| `revalidatePath("/cardapio", "layout")` | O layout e tudo que está abaixo |
| `revalidatePath("/", "layout")` | O site inteiro |

Endereço **de verdade** vai sem o segundo argumento. Endereço com **colchetes** precisa dele, senão a chamada não faz nada, sem avisar.

> [!nao] Grupos de rotas
>
> Com o segundo argumento, o caminho é o das **pastas**. Se a página está em `app/(loja)/cardapio/[id]`, escreva `"/(loja)/cardapio/[id]"`.

## Dentro de uma ação

```tsx app/mural/page.tsx
import { cacheLife, refresh, revalidatePath } from "next/cache";
import { Suspense } from "react";
import { io } from "next/cache";

const hora = () => new Date().toISOString().slice(17, 23);

async function Guardado() {
  "use cache";
  cacheLife("max");
  return <p id="guardado">{`guardado: ${hora()}`}</p>;
}

async function NaHora() {
  await io();
  return <p id="na-hora">{`na hora: ${hora()}`}</p>;
}

async function reformar() {
  "use server";
  revalidatePath("/mural");
}

async function abrirCortina() {
  "use server";
  refresh();
}

export default function Page() {
  return (
    <main>
      <Guardado />
      <Suspense fallback={<p>…</p>}>
        <NaHora />
      </Suspense>
      <form>
        <button formAction={abrirCortina}>refresh</button>
        <button formAction={reformar}>revalidatePath</button>
      </form>
    </main>
  );
}
```

```text
ao abrir         guardado: 00.355    na hora: 00.877
refresh          guardado: 00.355    na hora: 01.535
revalidatePath   guardado: 02.161    na hora: 02.160
```

O `refresh` mudou só o que já era feito na hora. O `revalidatePath` mudou os dois.

## Caminho ou etiqueta?

| | `revalidatePath` | [Etiquetas](/conceitos/cache-tag) |
| --- | --- | --- |
| Você precisa saber | Em quais páginas o dado aparece | Só o nome do dado |
| O dado aparece em cinco páginas | Cinco chamadas, e uma esquecida | Uma chamada |
| Bom para | Página isolada, começo de projeto | Quase todo o resto |

O preço da moqueca está na lista, na página do prato, na busca e no carrinho. Com caminho, você precisa lembrar das quatro **para sempre**.

## refresh no servidor e no navegador

Há dois, para lugares diferentes:

| Onde você está | Use |
| --- | --- |
| Dentro de uma [Server Action](/conceitos/use-server) | `refresh()` de `next/cache` |
| Num Client Component | `router.refresh()` de [`useRouter`](/conceitos/hooks-de-navegacao-no-nextjs) |

Nos dois, o que a pessoa digitou e o estado dos componentes **ficam**. É diferente de recarregar com F5.

## Erro comum: esperar a troca no mesmo instante, em outra aba

`revalidatePath` numa ação atualiza a tela **de quem clicou**. Quem está com a página aberta em outro lugar só vê a mudança na próxima navegação. Para telas que se atualizam sozinhas, veja [tempo real](/conceitos/tempo-real-no-nextjs).

> [!atencao] Combine os dois sem medo
>
> Uma ação pode chamar `updateTag("pratos")` para o dado e `revalidatePath("/admin/resumo")` para uma página que não tem etiqueta. As chamadas se somam.
