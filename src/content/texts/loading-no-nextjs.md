> [!definicao]
>
> O arquivo **`loading.tsx`** guarda o que a pessoa vê **enquanto a página não fica pronta**. O Next.js o mostra e o retira sozinho.

> [!analogia] O painel da pizzaria
>
> Você faz o pedido e recebe uma senha. No painel, aparece “**em preparo**”. A pizza não chegou, mas você sabe que o pedido entrou, e fica tranquilo. Sem painel, em dois minutos você volta ao balcão e pede de novo. Quem clica três vezes no mesmo botão está sem painel.

```animacao
painel-da-pizzaria-nextjs
```

## Crie o arquivo ao lado da página

```arvore
app/
└── cardapio/
    ├── loading.tsx
    └── page.tsx
```

```tsx app/cardapio/loading.tsx
export default function Loading() {
  return <p role="status">Preparando o cardápio…</p>;
}
```

```tsx app/cardapio/page.tsx
import { buscarPratos } from "@/lib/cardapio";

export default async function Page() {
  const pratos = await buscarPratos(); // demora um segundo

  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>{prato.nome}</li>
      ))}
    </ul>
  );
}
```

Só isso. Não há estado, nem `if (carregando)`. O `role="status"` faz o leitor de tela anunciar a mensagem.

## O que acontece por baixo

O Next.js embrulha a página num [`<Suspense>`](/conceitos/suspense-e-lazy-loading) do React:

```text
<Layout>
  <Suspense fallback={<Loading />}>
    <Page />
  </Suspense>
</Layout>
```

Medindo os dois momentos da resposta, com um segundo de banco:

```bash
curl -s -o /dev/null -w "primeiro byte: %{time_starttransfer}s\nfim: %{time_total}s\n" \
  http://localhost:3000/cardapio
```

```text
primeiro byte: 0.016867s
fim: 1.029366s
```

O aviso sai **na hora**. A lista chega depois, na mesma resposta. Isso se chama [streaming](/conceitos/streaming-no-nextjs).

## Um bom aviso tem a forma do conteúdo

Um **esqueleto** (*skeleton*) são blocos cinza no lugar onde o conteúdo vai entrar. Ele é melhor que um círculo girando porque a tela **não pula** quando o dado chega:

```tsx app/pedidos/loading.tsx
export default function Loading() {
  return (
    <ul aria-busy="true" aria-label="Carregando pedidos">
      {[1, 2, 3].map((linha) => (
        <li key={linha} style={{ height: 48, background: "#e5e5e5", marginBottom: 8 }} />
      ))}
    </ul>
  );
}
```

Use a mesma altura das linhas reais.

## loading.tsx ou Suspense?

| | `loading.tsx` | `<Suspense>` na mão |
| --- | --- | --- |
| Cobre | A página inteira e as pastas de dentro | O pedaço que você escolher |
| Título e texto fixo | Esperam junto | Aparecem na hora |
| Bom para | Começar, páginas que são um dado só | Página com partes rápidas e lentas |

> [!sim] Comece largo, depois aperte
>
> Ponha um `loading.tsx` e veja a página funcionar. Se o título não depende do banco, mova o `<Suspense>` para baixo, em volta **só** da lista. A pessoa vê mais coisa, mais cedo.

## Erro comum: o layout lento

O `loading.tsx` fica **dentro** do layout da mesma pasta. Se é o layout que espera pelo banco, o aviso não o cobre. Mova a busca para a página ou embrulhe aquele pedaço do layout em `<Suspense>`.

> [!atencao] No seu computador ele nem aparece
>
> O banco local responde em 5 ms, e você acha que não funciona. Use o Navigation Inspector das [DevTools do Next.js](/conceitos/nextjs-devtools) para congelar a tela nesse estado, ou simule rede lenta no navegador.
