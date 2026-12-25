Uma media query é uma **condição**. O bloco dentro dela só vale quando a condição é verdadeira.

```css-vivo
.caixa { background: #ffedd5; padding: 16px; }
.caixa::before { content: "Menos de 400 px"; }

@media (400px <= width < 600px) {
  .caixa { background: #ede9fe; }
  .caixa::before { content: "Entre 400 e 600 px"; }
}

@media (width >= 600px) {
  .caixa { background: #ccfbf1; }
  .caixa::before { content: "600 px ou mais"; }
}
```

```html-vivo redimensionar
<div class="caixa"></div>
```

## A sintaxe atual e a antiga

| Hoje | Antes |
| --- | --- |
| `(width >= 600px)` | `(min-width: 600px)` |
| `(width < 600px)` | `(max-width: 599.98px)` |
| `(400px <= width < 800px)` | `(min-width: 400px) and (max-width: 799.98px)` |

A nova funciona em todos os navegadores principais desde março de 2023. A antiga continua valendo.

Junte condições com `and`, `or` e `not`: `@media (width >= 600px) and (orientation: landscape)`.

## Além da largura

| Condição | Verdadeira quando |
| --- | --- |
| `(hover: hover)` | O aparelho tem mouse ou algo parecido |
| `(pointer: coarse)` | O toque é com o dedo |
| `(orientation: portrait)` | A janela é mais alta que larga |
| `(prefers-color-scheme: dark)` | O sistema está no tema escuro |
| `(prefers-reduced-motion: reduce)` | A pessoa pediu menos movimento |
| `(prefers-contrast: more)` | A pessoa pediu mais contraste |
| `print` | A página está sendo impressa |

```css
/* o efeito do mouse só onde existe mouse */
@media (hover: hover) {
  .cartao:hover { translate: 0 -4px; }
}

/* botões maiores para o dedo */
@media (pointer: coarse) {
  .botao { min-height: 48px; }
}

@media print {
  nav, .anuncio { display: none; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
}
```

> [!atencao] Variáveis não funcionam na condição
>
> `@media (width >= var(--tablet))` é inválido. Repita o número ou use um pré-processador.
