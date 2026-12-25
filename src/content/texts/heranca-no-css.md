> [!definicao]
>
> **Herança** é quando um elemento usa o valor do pai porque nenhuma regra definiu aquela propriedade para ele.

```css-vivo
.cartao {
  color: #0f766e;              /* os filhos herdam */
  border: 2px solid #0f766e;   /* os filhos não herdam */
  padding: 12px;
}
```

```html-vivo
<div class="cartao">
  <p>Herdei a cor, mas não a borda.</p>
  <a href="#">O link tem cor própria do navegador.</a>
</div>
```

O link não herda porque o navegador já tem uma regra **direta** para ele. E uma regra direta sempre vence um valor herdado.

## O que passa e o que não passa

| Herda | Não herda |
| --- | --- |
| `color` | `margin`, `padding` |
| `font-*` e `line-height` | `border` |
| `text-align` | `background` |
| `list-style` | `width`, `height` |
| `cursor` e `visibility` | `display`, `position` |
| Variáveis CSS | `opacity` |

A lógica: o que é de **texto** passa. O que é de **caixa** não passa, ou cada parágrafo teria a borda do pai.

## Controlar a herança

- **`inherit`:** usa o valor do pai, mesmo se a propriedade não for herdada.
- **`initial`:** usa o valor inicial da especificação.
- **`unset`:** herda, se for do tipo que herda. Se não, usa o inicial.
- **`revert`:** volta ao estilo do navegador.

O caso mais comum é o dos campos e botões, que não usam a fonte da página:

```css-vivo
body { font-family: Georgia, serif; }
.ajustado { font: inherit; color: inherit; }
```

```html-vivo
<p>A página usa Georgia.</p>
<button>Botão padrão</button>
<button class="ajustado">Botão com font: inherit</button>
```

> [!atencao] Opacidade não é herança
>
> Um pai com `opacity: 0.5` deixa os filhos transparentes porque o grupo inteiro é pintado assim. Por isso `opacity: 1` no filho não resolve.
