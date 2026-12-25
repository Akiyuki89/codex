O CSS aceita uma regra **dentro** da outra. O que pertence ao mesmo componente fica junto.

```css-vivo
.cartao {
  padding: 16px;
  border: 1px solid #cbd5e1;

  h3 { margin: 0; color: #0f766e; }   /* .cartao h3 */

  &:hover { background: #e6f7f2; }    /* .cartao:hover */

  &.destaque { border-width: 3px; }   /* .cartao.destaque */

  @media (width >= 500px) { padding: 28px; }
}
```

```html-vivo redimensionar
<div class="cartao destaque">
  <h3>Plano anual</h3>
  Passe o mouse e mude a largura.
</div>
```

## O que é o &

É o **seletor de fora**. Sem ele, o navegador põe um espaço entre os dois.

| Escrito dentro de `.cartao` | Vira |
| --- | --- |
| `h3` | `.cartao h3` |
| `&:hover` | `.cartao:hover` |
| `:hover` | `.cartao :hover`, ou seja, qualquer filho |
| `& + &` | `.cartao + .cartao` |
| `.escuro &` | `.escuro .cartao` |

> [!atencao] Diferente do Sass
>
> No Sass, `&__titulo` vira `.cartao__titulo`. No CSS nativo isso **não funciona**: o `&` é um seletor, e não um pedaço de texto.

> [!nao] Copiar a árvore do HTML
>
> `.pagina { .conteudo { .lista { .item { … } } } }` cria seletores longos, pesados e presos à estrutura. Dois ou três níveis bastam.

Funciona em todos os navegadores principais desde dezembro de 2023.
