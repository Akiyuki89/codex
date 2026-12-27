> [!definicao]
>
> **Virtualizar** uma lista é colocar no HTML **só as linhas que aparecem na tela**, e trocá-las conforme a pessoa rola.

> [!analogia] A janela do trem
>
> A paisagem tem trezentos quilômetros. Pela janela, você vê uns cem metros por vez. Ninguém precisa pintar a paisagem inteira para você apreciar a viagem: basta que o pedaço certo esteja na janela **na hora em que você olha**.

```animacao
janela-do-trem-react
```

## Por que listas grandes travam

Dez mil linhas são dez mil elementos, ou mais. O React precisa criar todos, e o navegador, calcular a posição e guardar tudo na memória. A tela mostra vinte.

## Com o TanStack Virtual

```bash
npm install @tanstack/react-virtual
```

```tsx Contatos.tsx
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";

export function Contatos({ nomes }: { nomes: string[] }) {
  const janela = useRef<HTMLDivElement>(null);

  const virtual = useVirtualizer({
    count: nomes.length, // quantas existem
    getScrollElement: () => janela.current, // quem rola
    estimateSize: () => 40, // altura de cada linha
    overscan: 5, // linhas de folga
  });

  return (
    <div ref={janela} style={{ height: 400, overflow: "auto" }}>
      <ul style={{ height: virtual.getTotalSize(), position: "relative", margin: 0, padding: 0 }}>
        {virtual.getVirtualItems().map((linha) => (
          <li
            key={linha.key}
            aria-setsize={nomes.length}
            aria-posinset={linha.index + 1}
            style={{
              position: "absolute",
              top: 0,
              width: "100%",
              height: linha.size,
              translate: `0 ${linha.start}px`,
            }}
          >
            {nomes[linha.index]}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

São três peças:

1. **A janela:** uma caixa de altura fixa que rola.
2. **A paisagem:** uma caixa vazia com a altura **total**. Com 10.000 linhas de 40 px, ela tem 400.000 px. É ela que faz a barra de rolagem ter o tamanho certo.
3. **As linhas visíveis**, cada uma empurrada para o seu lugar com `translate`.

Com 10.000 nomes nessa caixa de 400 px, o HTML tem **de 15 a 20 linhas**: as 10 visíveis e as de folga. No topo da lista são 15, porque só há folga embaixo.

## Os ajustes mais comuns

- **Altura que varia:** ponha `ref={virtual.measureElement}` e `data-index={linha.index}` em cada linha, e tire a altura fixa. O `estimateSize` vira só um palpite inicial.
- **Ir até um item:** `virtual.scrollToIndex(500)`.
- **Buscar mais:** quando a última linha visível chega perto do fim, chame o `fetchNextPage` do [scroll infinito](/conceitos/paginacao-e-scroll-infinito-no-react).

## O preço

| O que se perde | O que fazer |
| --- | --- |
| O Ctrl+F do navegador não acha o que está fora | Ofereça um campo de busca |
| O leitor de tela não sabe o tamanho da lista | `aria-setsize` e `aria-posinset`, como no exemplo |
| O estado de uma linha some quando ela sai da janela | Guarde-o no pai |
| Imprimir sai incompleto | Uma versão sem virtualização |

## Precisa mesmo?

```fluxo
Dá para mostrar menos?: pagine ou filtre
São algumas centenas?: não faça nada, meça
Só o desenho pesa?: content-visibility no CSS
Milhares, tudo rolando?: virtualize
```

O [`content-visibility: auto`](/conceitos/desempenho-de-renderizacao) mantém tudo no HTML e faz o navegador pular o desenho do que está fora. A busca continua funcionando, e é uma linha de CSS.

> [!sim] Bons casos
>
> Planilha, registro de eventos, lista de músicas, conversa longa.

> [!nao] Uma lista de cinquenta produtos
>
> Aqui a virtualização só traz os preços da tabela, sem nenhum ganho.

> [!atencao] A janela sem altura
>
> O defeito mais comum é a caixa que rola não ter altura definida. Ela cresce até caber tudo, nada rola, e a biblioteca entende que **todas** as linhas estão visíveis. Se a página travou depois de virtualizar, comece por aí.
