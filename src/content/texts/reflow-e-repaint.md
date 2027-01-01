> [!definicao]
>
> **Reflow** (ou *layout*) é recalcular **onde** tudo fica. **Repaint** é pintar de novo **sem** mudar posições. O primeiro custa mais, porque um elemento empurra os outros.

> [!analogia] A estante de livros
>
> Trocar a **capa** de um livro não mexe nos vizinhos: repaint. Trocar por um livro **mais grosso** empurra todos os da direita, e talvez o último caia para a prateleira de baixo: reflow. **Levantar** um livro no ar, sem tirar o lugar dele, não mexe em nada: `transform`.

```animacao
estante-de-livros-js
```

## Contar

O navegador sabe quantas vezes calculou o layout:

```html contar.html
<style>
  #a { width: 100px; height: 50px; background: teal; transform: translateX(0) }
</style>
<div id="a"></div><p>texto ao lado</p>
```

```text mudar cada propriedade
width       recalculou o layout
background  sem layout
transform   sem layout
```

## O preço de cada mudança

| Mudou | Layout | Pintura | Composição |
| --- | --- | --- | --- |
| `width`, `height`, `margin`, `font-size`, texto | ✓ | ✓ | ✓ |
| `color`, `background`, `box-shadow` | | ✓ | ✓ |
| `transform`, `opacity` | | | ✓ |

As da última linha dispensam a pintura quando o elemento está em sua **própria camada**, o que o navegador faz durante animações.

## Diminuir o estrago

- Mude a **classe** uma vez, em vez de oito propriedades.
- Monte o conteúdo novo fora da página e ponha de uma vez, com `append(...itens)`.
- `contain: layout` em um bloco avisa: o que muda aqui **não afeta** lá fora.
- Para animar, `transform` no lugar de `top` e `left`.

> [!nao] Devo ter medo de reflow?
>
> Não. Ele acontece o tempo todo e costuma levar menos de um milésimo. Só vira problema em páginas com milhares de elementos, em animações, ou quando você força vários seguidos.

> [!atencao] A fonte que chega depois
>
> Texto com a fonte de reserva, depois com a definitiva, mais larga: as linhas quebram em outro lugar e a página inteira pula. `size-adjust` e `font-display: optional` diminuem o salto.
