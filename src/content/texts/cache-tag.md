> [!definicao]
>
> **`cacheTag`** cola uma **etiqueta** no resultado guardado. Mais tarde, você diz “troque tudo que tem esta etiqueta”, sem saber em quais páginas ele aparece.

> [!analogia] A fita vermelha nas malas
>
> Quarenta malas de uma excursão levam uma **fita vermelha**. Na esteira, elas se misturam com as dos outros passageiros. O guia não decora quarenta malas: diz ao carregador “**todas de fita vermelha**, para cá”. A etiqueta agrupa o que está espalhado.

```animacao
fita-vermelha-nas-malas-nextjs
```

## Colar

```ts lib/pratos.ts
import { cacheLife, cacheTag } from "next/cache";
import { buscarPrato, buscarPratos } from "@/lib/cardapio";

export async function listarPratos() {
  "use cache";
  cacheLife("max"); // prazo longo: quem avisa a troca é a etiqueta
  cacheTag("pratos");
  return buscarPratos();
}

export async function verPrato(id: string) {
  "use cache";
  cacheLife("max");
  cacheTag("pratos", `prato-${id}`); // duas etiquetas
  return buscarPrato(id);
}
```

## Duas etiquetas: o assunto e o item

| Etiqueta | Está em | Trocar quando |
| --- | --- | --- |
| `pratos` | Lista, busca, página de cada prato | Mudou algo que afeta todos |
| `prato-7` | Só o que mostra o prato 7 | Mudou só o 7 |

Mudou o preço da moqueca? Troque `prato-1`, e as outras páginas continuam guardadas. Mas a **lista** também mostra o preço, e ela não tem `prato-1`. Você pode colar as etiquetas dos itens **depois** de conhecê-los:

```ts lib/lista.ts
import { cacheLife, cacheTag } from "next/cache";
import { buscarPratos } from "@/lib/cardapio";

export async function listaEtiquetada() {
  "use cache";
  cacheLife("max");
  const pratos = await buscarPratos();
  cacheTag("pratos", ...pratos.map((prato) => `prato-${prato.id}`));
  return pratos;
}
```

Agora, trocar `prato-1` alcança a página do prato **e** a lista.

## Descolar: um botão que troca

```tsx app/page.tsx
import { cacheLife, cacheTag, updateTag } from "next/cache";

async function Placa() {
  "use cache";
  cacheLife("max");
  cacheTag("placa");
  return <p id="placa">{`pintada às ${new Date().toISOString().slice(11, 23)}`}</p>;
}

async function repintar() {
  "use server";
  updateTag("placa");
}

export default function Page() {
  return (
    <form action={repintar}>
      <Placa />
      <button>Repintar</button>
    </form>
  );
}
```

Lendo a placa duas vezes, clicando no botão e lendo de novo:

```text
leitura 1  pintada às 17:16:47.669
leitura 2  pintada às 17:16:47.669
clique     pintada às 17:16:48.579
leitura 3  pintada às 17:16:48.579
```

Sem clique, a placa valeria por um mês. A diferença entre `updateTag` e `revalidateTag` tem [um artigo próprio](/conceitos/update-tag-e-revalidate-tag).

## Num fetch, sem use cache

O `fetch` também aceita etiqueta, para quem usa o [modelo antigo](/conceitos/cache-sem-cache-components):

```ts
await fetch("https://api.exemplo.com/pratos", { next: { tags: ["pratos"] } });
```

## Um lugar só para os nomes

Etiqueta é texto. Se você colar `"pratos"` e trocar `"prato"`, **nada** acontece, e nenhum erro aparece. Crie os nomes numa função:

```ts lib/etiquetas.ts
export const etiquetas = {
  pratos: "pratos",
  prato: (id: string) => `prato-${id}`,
} as const;
```

## Limites

Cada etiqueta tem até 256 letras, e cada chamada aceita até 128. O que passar disso é ignorado, com um aviso no terminal.

## Erro comum: etiqueta com o dado da pessoa

`cacheTag("carrinho-" + usuarioId)` cria uma etiqueta por pessoa. Funciona, e costuma ser sinal de que aquele dado **não devia** estar num cache comum. Carrinho é da pessoa: busque na hora.

> [!atencao] Maiúscula conta
>
> `Pratos` e `pratos` são etiquetas diferentes. Combine com o time: tudo minúsculo, no plural para o assunto, e com o número no fim para o item.
