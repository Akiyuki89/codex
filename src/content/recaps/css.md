## seletores-e-cascata
- O seletor escolhe os elementos. A cascata decide qual regra vale quando há conflito.
- Prefira classes simples: seletores longos ficam presos à estrutura do HTML.
- `!important` esconde o problema e atrapalha a próxima mudança.

## box-model
- Toda caixa tem conteúdo, `padding` (dentro), `border` e `margin` (fora).
- Para aumentar a área de clique, use `padding`, e não margem.
- Prefira `min-height` a uma altura fixa, que corta o texto quando a fonte aumenta.

## flexbox-e-grid
- Flex distribui itens em um eixo. Grid trabalha com linhas e colunas.
- Os dois são ligados no elemento pai e afetam só os filhos diretos.
- Item flex não encolhe abaixo do conteúdo sem `min-width: 0`, e `order` não muda a ordem do teclado.

## design-responsivo
- A mesma página se adapta ao espaço, com medidas flexíveis e media queries.
- Prefira layouts que se ajustam sozinhos a muitos pontos de quebra.
- Nunca impeça o zoom, e teste em um celular de verdade.
