> [!definicao]
>
> Um **portal** desenha uma parte do componente **em outro lugar do HTML**, como no fim do `<body>`. Para o React, ela continua sendo filha de quem a criou.

> [!analogia] O drone
>
> O piloto fica no chão, com o controle na mão. O drone está lá no alto, onde as árvores não atrapalham. Ele está **longe no espaço**, e mesmo assim cada comando chega. O portal separa o lugar onde a coisa **aparece** do lugar de onde ela é **comandada**.

```animacao
drone-react
```

## O problema: preso na caixa do pai

Um cartão com `overflow: hidden` corta tudo o que passa da borda. Se um aviso nasce dentro dele, sai cortado, e aumentar o `z-index` não adianta.

A solução é desenhar o aviso fora do cartão, sem mudar o código de lugar:

```tsx Cartao.tsx
import { useState } from "react";
import { createPortal } from "react-dom";

export function Cartao() {
  const [aviso, setAviso] = useState(false);

  return (
    <article style={{ overflow: "hidden", height: 60 }}>
      <button onClick={() => setAviso(true)}>Copiar link</button>

      {aviso &&
        createPortal(
          <p role="status" className="aviso">Link copiado!</p>,
          document.body, // onde aparece
        )}
    </article>
  );
}
```

O `createPortal` recebe **o que** mostrar e **onde**. O HTML fica assim:

```html
<body>
  <div id="root">
    <article>…</article>
  </div>
  <p role="status" class="aviso">Link copiado!</p>
</body>
```

O aviso saiu do `<article>`. O estado `aviso`, porém, continua no `Cartao`, onde faz sentido.

## O que continua igual

| | Com portal |
| --- | --- |
| Props e estado | Iguais |
| Contexto | O portal lê o contexto do lugar **onde foi escrito** |
| Eventos do React | Sobem para o pai **do código** |
| CSS herdado e posição | Mudam: valem os do novo lugar no HTML |

## O clique que sobe por onde você não espera

```tsx Propagacao.tsx
import { createPortal } from "react-dom";

export function Linha({ aoAbrir }: { aoAbrir: () => void }) {
  return (
    <div onClick={aoAbrir}>
      Pedido 42
      {createPortal(<button>Ajuda</button>, document.body)}
    </div>
  );
}
```

No HTML, o botão está bem longe da `<div>`. Mesmo assim, clicar em “Ajuda” chama `aoAbrir`, porque o evento sobe pela árvore **do React**. Se isso atrapalhar, chame `evento.stopPropagation()` no clique do botão. O assunto completo está em [propagação de eventos](/conceitos/propagacao-de-eventos).

## Quando usar

> [!sim] Bons casos
>
> Avisos no canto da tela, dicas e menus que precisam escapar de uma caixa com rolagem ou corte, e um pedaço de React dentro de uma página que não é React.

> [!nao] Uma janela modal
>
> O [`<dialog>`](/conceitos/elemento-dialog) já aparece acima de tudo, prende o foco e fecha com Esc. Veja como usá-lo no React em [foco e modais](/conceitos/foco-e-modais-no-react).

Bibliotecas de componentes já usam portals por dentro nos menus e nas dicas. Você vai encontrá-los mais como **explicação** para um HTML em lugar estranho do que como código seu.

> [!atencao] No servidor não existe document
>
> `document.body` só existe no navegador. Abra o portal **depois de um evento**, como no exemplo do cartão, ou espere a página estar no navegador. Direto na primeira renderização de uma aplicação com servidor, dá erro.
