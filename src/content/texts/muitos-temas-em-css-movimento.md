> [!definicao]
>
> Uma boa animação **explica o que mudou**: a barra encheu, a janela veio de baixo. Ela dura pouco, não faz a página tremer e some para quem pediu menos movimento.

> [!analogia] O garçom na festa
>
> O garçom bom atravessa o salão com a bandeja **por cima das cabeças**. Ninguém precisa se levantar. O outro passa empurrando cadeiras, e a cada passo a mesa inteira se rearruma. Animar `width` é passar empurrando cadeiras. Animar `transform` é levantar a bandeja.

```animacao
garcom-e-a-bandeja-css
```

## Três preços

A cada quadro, o navegador pode ter de fazer três coisas:

| O que muda | Trabalho por quadro |
| --- | --- |
| `width`, `margin`, `top` | Calcular posições, pintar e juntar |
| `background`, `color` | Pintar e juntar |
| `transform`, `opacity` | Só juntar as partes já pintadas |

O medidor enche com `transform: scaleX(…)`. A barra tem sempre o tamanho cheio, e o que muda é a **escala** da imagem dela. `transform-origin` prende a ponta esquerda, para ela crescer para o lado certo.

Na medição com vinte barras, a versão com `width` fez sete cálculos de posição. A nossa, nenhum.

## A janela

```css estilos/componentes/janela.css
.janela {
  inline-size: min(100% - 2rem, 30rem);
  margin: auto;
  padding: 1.5rem;
  border: var(--traco) solid var(--borda);
  border-radius: var(--raio);
  background: var(--superficie);
  color: var(--texto);
  opacity: 0;
  transform: translateY(1rem);
  transition: opacity var(--calmo), transform var(--calmo), overlay var(--calmo) allow-discrete, display var(--calmo) allow-discrete;

  &[open] {
    opacity: 1;
    transform: none;

    /* De onde a janela vem na primeira vez que aparece. */
    @starting-style { opacity: 0; transform: translateY(1rem); }
  }

  &::backdrop { background: rgb(0 0 0 / 0.5); }
}
```

Por muito tempo, animar a entrada de um `<dialog>` pedia script, porque ele sai de `display: none` direto para visível. Três recursos resolvem:

- **`@starting-style`** diz de onde partir na primeira vez que o elemento aparece.
- **`allow-discrete`** permite que `display` espere a animação acabar antes de mudar.
- **`overlay`** mantém a janela por cima de tudo durante a saída.

O navegador que não conhece algum deles abre a janela sem animar. Nada quebra.

## Um interruptor para tudo

As durações são decisões, `--rapido` e `--calmo`, e estão em `temas.css`:

```css
@media (prefers-reduced-motion: reduce) {
  :root { --rapido: 0.01ms; --calmo: 0.01ms; }
}
```

Para algumas pessoas, movimento na tela causa **tontura e enjoo**. Elas avisam o aparelho, e o aparelho avisa o CSS. Como todas as peças usam essas duas decisões, nenhuma escapa.

Por que `0.01ms`, e não zero? Com zero, o navegador não dispara o evento `transitionend`, e um script que esperasse por ele ficaria parado.

## Quando mover

| Situação | Movimento |
| --- | --- |
| Algo apareceu | Curto, vindo de onde nasceu |
| Um valor mudou | A barra anda até o novo ponto |
| A pessoa apertou | Resposta em menos de 0,2 s |
| Nada aconteceu | **Nenhum** |

> [!nao] `transition: all`
>
> Parece prático e anima até o que você esqueceu: borda, fundo, contorno do foco. Na troca de tema, cada elemento da página inicia as suas transições ao mesmo tempo. Foi a causa dos 8 segundos da versão comum: sem essa linha, ela caiu para 0,65. Diga **quais** propriedades se movem.

> [!atencao] `will-change` não é tempero
>
> Ele pede ao navegador que prepare uma camada só para aquele elemento. Em três mil barras, seriam três mil camadas na memória. Use em um ou dois elementos, quando medir e notar engasgo no começo do movimento.
