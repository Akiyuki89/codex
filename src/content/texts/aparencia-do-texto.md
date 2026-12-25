> [!definicao]
>
> O HTML diz **o que** o texto é. O CSS diz **como** ele aparece: tamanho, cor, fonte, espaçamento e maiúsculas.

Nos anos 1990, a aparência ficava misturada ao conteúdo, e mudar a cor dos títulos exigia editar todas as páginas.

> [!nao] Obsoletos
>
> ```html
> <font color="red" size="5">Promoção</font>
> <center>Bem-vindo</center>
> ```

> [!sim] Hoje
>
> ```html
> <p class="promocao">Promoção</p>
> ```

## Tamanho e cor

```css-vivo
.promocao {
  font-size: 1.5rem;        /* 1,5 vez o tamanho base da página */
  color: #b3261e;
  font-weight: bold;
}
.detalhe { color: rgb(0 0 0 / 0.65); }   /* preto com transparência */
```

```html-vivo
<p class="promocao">Promoção de Natal</p>
<p class="detalhe">Só até domingo.</p>
```

Prefira `rem` a `px` no tamanho do texto. Assim ele acompanha a preferência de quem aumentou a letra no navegador.

## Fonte e espaçamento

```css-vivo
.receita {
  font-family: Georgia, serif;   /* a segunda é a reserva */
  line-height: 1.8;              /* espaço entre as linhas */
  letter-spacing: 0.02em;        /* espaço entre as letras */
}
```

```html-vivo
<p class="receita">Misture a farinha e o fermento. Junte a água aos poucos,
mexendo sempre, até a massa desgrudar das mãos.</p>
```

## Maiúsculas e linhas

```css-vivo
.selo { text-transform: uppercase; }
.antigo { text-decoration: line-through; }
.termo { text-decoration: underline dotted; }
```

```html-vivo
<p class="selo">novo</p>
<p class="antigo">R$ 50</p>
<p class="termo">fermentação natural</p>
```

- **`text-transform`:** `uppercase`, `lowercase` ou `capitalize`, que aumenta a primeira letra de cada palavra.
- **`text-decoration`:** `underline`, `overline`, `line-through` ou `none`.

> [!sim] Escreva normal e transforme no CSS
>
> Digitar TUDO EM MAIÚSCULAS no HTML atrapalha: alguns leitores de tela soletram a palavra como sigla. Com `text-transform`, o conteúdo continua sendo “novo”.
