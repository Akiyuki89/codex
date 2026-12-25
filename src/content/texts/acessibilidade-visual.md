## Contraste

| O que | Mínimo |
| --- | --- |
| Texto comum | 4,5 para 1 |
| Texto grande: 24 px, ou 18,7 px em negrito | 3 para 1 |
| Ícones, bordas de campos e foco | 3 para 1 |

```css-vivo
.fraco { color: #9ca3af; }    /* 2,5 para 1: reprovado */
.bom   { color: #4b5563; }    /* 7,6 para 1: aprovado */
```

```html-vivo
<p class="fraco">Texto cinza-claro no branco cansa a vista.</p>
<p class="bom">Texto cinza-escuro no branco é confortável.</p>
```

O DevTools mostra o contraste ao clicar no quadradinho da cor.

## Foco visível

Quem usa teclado precisa ver onde está. Use a tecla Tab:

```css-vivo
:focus-visible {
  outline: 3px solid #7c3aed;
  outline-offset: 3px;
}
```

```css-oculto
:where(.cartao) { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; background: #fff; }
:where(.cartao) :where(h3, p) { margin: 0 0 6px; }
:where(button) { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; cursor: pointer; }
```

```html-oculto
<div style="padding:6px"><button>Anterior</button> <button>Próximo</button> <a href="#">Ajuda</a></div>
```

Com `:focus-visible`, o contorno aparece no teclado e não incomoda quem clica com o mouse.

## Menos movimento

Algumas pessoas sentem tontura com animações e ativam uma opção no sistema. Uma regra de segurança para o projeto todo:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Melhor ainda é trocar um deslizamento por um esmaecimento curto, em vez de só cortar.

## Só para leitores de tela

Um botão que só tem ícone precisa de um nome. Esta classe esconde da tela, mas mantém na leitura:

```css
.so-leitor {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

`display: none` esconderia dos dois.

## Alto contraste do sistema

No modo de alto contraste, o Windows troca as suas cores pelas da pessoa. Fundos e sombras somem. Se um botão só se destaca pelo fundo, dê a ele uma borda transparente, que passa a aparecer nesse modo:

```css
.botao { border: 2px solid transparent; }
```

> [!sim] Conferência rápida
>
> - Navegue só com o Tab: o foco sempre aparece?
> - Amplie para 200%: algo some ou se sobrepõe?
> - Veja em tons de cinza: ainda dá para entender?
> - As áreas de toque têm pelo menos 24 × 24 px, e de preferência 44 × 44?
