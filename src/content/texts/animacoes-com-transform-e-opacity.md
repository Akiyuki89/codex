> [!definicao]
>
> Animar **`transform`** e **`opacity`** não exige calcular o layout nem pintar de novo: a placa de vídeo **move uma camada já pronta**. Por isso continuam suaves mesmo com o JavaScript ocupado.

> [!analogia] O desenho no acetato
>
> No desenho animado antigo, o personagem era pintado em uma **folha transparente** sobre o cenário. Para ele andar, bastava **deslizar a folha**. Ninguém pintava o cenário outra vez. Animar `left` é pintar tudo de novo a cada passo.

```animacao
desenho-no-acetato-js
```

## Trocas

| Em vez de animar | Anime |
| --- | --- |
| `left`, `top`, `margin` | `transform: translate()` |
| `width`, `height` | `transform: scale()`, com cuidado: o texto estica junto |
| `display`, `visibility` | `opacity`, e tire do caminho no fim |
| `box-shadow` | A `opacity` de um pseudo-elemento que já tem a sombra |

## Contar o trabalho

Duas caixas fazem o mesmo caminho, uma com `transform` e a outra com `margin-left`:

```html corrida.html
<style>
  div { width: 40px; height: 40px; background: teal }
  .acetato { animation: desliza 1s linear }
  .pintura { animation: empurra 1s linear }
  @keyframes desliza { to { transform: translateX(300px) } }
  @keyframes empurra { to { margin-left: 300px } }
</style>
<div class="acetato"></div>
<div class="pintura"></div>
```

```text durante a animação
com transform    nenhum cálculo de layout
com margin-left  um cálculo de layout a cada quadro
```

E, como a primeira não depende da linha principal, ela segue andando mesmo que um cálculo trave o resto da página.

## will-change

```css
.menu:hover .painel { will-change: transform }
```

Ele avisa: "isto vai se mover, separe uma camada". Útil se o **começo** da animação engasga. Cada camada ocupa memória de vídeo: pôr em tudo deixa o celular **mais lento**.

## Respeitar quem enjoa

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important }
}
```

> [!nao] E animar a altura de um bloco que abre?
>
> Não há atalho perfeito. `grid-template-rows: 0fr` para `1fr` funciona e calcula layout. Os navegadores mais novos animam `height: auto` com `interpolate-size`. Em um bloco pequeno, o custo não se nota.

> [!atencao] O transform cria um novo mundo
>
> Um elemento com `transform` vira a referência para os filhos com `position: fixed`, e muda a ordem de `z-index`. O menu que ficava preso à janela passa a andar com o pai.
