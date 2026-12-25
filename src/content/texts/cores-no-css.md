```css-vivo
.a { background: teal; }
.b { background: #0f766e; }
.c { background: rgb(15 118 110); }
.d { background: hsl(175 77% 26%); }
```

```html-oculto
<style>.f{display:flex;flex-wrap:wrap;gap:8px}.f div{color:#fff;padding:16px 12px;border-radius:8px}</style>
<div class="f"><div class="a">nome</div><div class="b">hexadecimal</div><div class="c">rgb</div><div class="d">hsl</div></div>
```

As três últimas são **a mesma cor**, escrita de três jeitos.

- **Nome:** `teal`, `white`, `tomato`. Bom para testes.
- **Hexadecimal:** dois dígitos para vermelho, dois para verde e dois para azul, de `00` a `ff`.
- **`rgb()`:** os mesmos três canais, de 0 a 255.
- **`hsl()`:** matiz (0 a 360), saturação e luminosidade. Mais fácil de ajustar a olho.

## Transparência

```css-vivo
.cor     { background: rgb(15 118 110 / 40%); }  /* só o fundo */
.tudo    { background: rgb(15 118 110); opacity: 0.4; }  /* o texto também */
```

```html-oculto
<style>div{padding:14px;margin-bottom:8px;font-weight:bold}</style><div class="cor">Fundo com 40%</div><div class="tudo">Elemento com 40%</div>
```

Em hexadecimal, a transparência vira mais dois dígitos: `#0f766e66`.

> [!atencao] O jeito antigo ainda funciona
>
> Você vai encontrar `rgba(15, 118, 110, 0.4)`, com vírgulas. É equivalente. Hoje, o `rgb()` já aceita a transparência.

## currentColor — a cor do texto

```css-vivo
.botao { color: #7c3aed; border: 2px solid currentColor; padding: 8px 14px; }
.botao:hover { color: #0f766e; }   /* a borda acompanha */
```

```html-vivo
<span class="botao">Passe o mouse</span>
```

É muito usado em ícones SVG, com `fill: currentColor`.

> [!sim] Cor não pode ser o único sinal
>
> Quem não distingue vermelho de verde precisa também de um texto ou ícone. E o texto comum pede contraste de pelo menos 4,5 para 1 com o fundo. Veja [Acessibilidade visual](/conceitos/acessibilidade-visual).
