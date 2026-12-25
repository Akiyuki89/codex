Nem toda medida do CSS é de tamanho.

## Ângulo — para giros e gradientes

- **`deg`:** graus. Uma volta tem 360.
- **`turn`:** voltas. `0.5turn` é meia-volta.
- **`rad`:** radianos. Uma volta tem cerca de 6,283.

```css-vivo
.a { rotate: 45deg; }
.b { rotate: 0.125turn; }   /* o mesmo giro */
.c { rotate: -45deg; }      /* sentido contrário ao do relógio */
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<div style="display:flex;gap:26px;padding:24px 0"><span class="item a">45deg</span><span class="item b">⅛ turn</span><span class="item c">-45deg</span></div>
```

## Tempo — para transições e animações

- **`s`:** segundos.
- **`ms`:** milissegundos. `300ms` é igual a `0.3s`.

```css
.botao { transition: background-color 200ms; }
```

> [!atencao] Zero também precisa de unidade
>
> `transition-delay: 0` é inválido, e a declaração é ignorada. Escreva `0s`. Só os comprimentos aceitam o zero sozinho.

## Resolução — para telas densas

- **`dppx`:** pontos físicos por pixel do CSS. `2dppx` é uma tela “retina”. Pode ser escrito como `2x`.
- **`dpi`:** pontos por polegada do CSS. `1dppx` = `96dpi`.
- **`dpcm`:** pontos por centímetro.

```css
@media (min-resolution: 2dppx) {
  .logo { background-image: url("logo@2x.png"); }
}
```

Para imagens no HTML, o caminho é outro: veja [Imagens responsivas](/conceitos/imagens-responsivas).
