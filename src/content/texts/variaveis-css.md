```css-vivo
:root {
  --cor: #0f766e;
  --espaco: 16px;
}

.cartao { padding: var(--espaco); border: 2px solid var(--cor); color: var(--cor); }

.promocao { --cor: #7c3aed; }   /* troca só aqui dentro */
```

```html-vivo
<div class="cartao">Cartão comum</div>
<div class="cartao promocao">Cartão em promoção</div>
```

```css-oculto
.cartao { border-radius: 10px; margin-bottom: 8px; }
```

- **Criar:** o nome começa com `--` e diferencia maiúsculas de minúsculas.
- **Usar:** `var(--cor)`.
- **Reserva:** `var(--cor, gray)` usa `gray` se a variável não existir.

## Escopo — onde ela vale

Uma variável é **herdada**. Definida em `:root`, vale na página inteira. Redefinida em um elemento, vale nele e nos filhos. É por isso que `.promocao` mudou a borda e o texto com uma linha só.

> [!sim] Um componente com opções
>
> ```css
> .botao { background: var(--fundo, teal); padding: var(--respiro, 8px 16px); }
> .botao.perigo { --fundo: crimson; }
> ```
>
> A variação muda a variável, e não a regra inteira.

## CSS ou Sass?

| | Variável CSS | Variável do Sass |
| --- | --- | --- |
| Existe no navegador | Sim | Não: vira valor fixo na compilação |
| Muda com a página aberta | Sim | Não |
| Pode mudar em media query | Sim | Não |
| Serve na condição do `@media` | Não | Sim |

> [!atencao] Erros silenciosos
>
> - `@media (width > var(--tablet))` não funciona: media queries não leem variáveis
> - `--tamanho: 20` com `var(--tamanho)px` não vira `20px`. Use `calc(var(--tamanho) * 1px)`
> - Um valor inválido dentro da variável não faz o navegador usar a regra anterior: a propriedade é redefinida para o valor herdado ou inicial
