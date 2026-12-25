> [!analogia] Caligrafia, e não idioma
>
> SCSS e Sass são como letra de forma e letra cursiva: o texto diz a mesma coisa. Escolha uma para o projeto e siga com ela.

## Lado a lado

```scss
// botao.scss
.botao {
  padding: 8px 16px;

  &:hover {
    opacity: 0.9;
  }
}
```

```text
// botao.sass
.botao
  padding: 8px 16px

  &:hover
    opacity: 0.9
```

| | SCSS | Sass (indentada) |
| --- | --- | --- |
| Extensão | `.scss` | `.sass` |
| Blocos | Chaves `{ }` | Recuo da linha |
| Fim da declaração | Ponto e vírgula | Quebra de linha |
| CSS comum funciona? | Sim | Não, precisa adaptar |
| Uso no mercado | A mais comum | Rara em projetos novos |

> [!sim] Use SCSS
>
> Você pode renomear um `.css` para `.scss` e continuar dali. Esta trilha inteira usa SCSS.

## Comentários

```scss
// Este some na compilação.
/* Este vai para o CSS. */
/*! Este continua no CSS minificado. */
.cartao { color: teal; }
```
```css
/* Este vai para o CSS. */
/*! Este continua no CSS minificado. */
.cartao {
  color: teal;
}
```

> [!atencao] "Todo CSS é SCSS válido?"
>
> Quase todo. As exceções são raras: um caso é a função `if()` antiga do Sass, que cedeu o nome para a do CSS. Na dúvida, compile e leia o resultado.
