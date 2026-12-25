O CSS também arredonda e calcula restos. Isso é útil quando um valor fluido precisa cair em **passos certos**.

## round — cair no múltiplo mais próximo

```css
.a { width: round(down, 100%, 80px); }   /* 80, 160, 240… */
.b { padding: round(1.3rem, 4px); }      /* 20.8px vira 20px */
```

O primeiro argumento é opcional: `nearest` (o padrão), `up`, `down` ou `to-zero`.

No exemplo, a faixa só cresce de 80 em 80 px, então nenhum quadrado aparece cortado:

```css-vivo
.faixa {
  height: 40px;
  width: round(down, 100%, 80px);
  background: repeating-linear-gradient(90deg, #0f766e 0 40px, #99f6e4 40px 80px);
}
```

```html-vivo redimensionar
<div class="faixa"></div>
```

## mod e rem — o resto da divisão

`mod(18px, 5px)` e `rem(18px, 5px)` dão `3px`. A diferença aparece com sinais trocados:

| Conta | Resultado | Segue o sinal |
| --- | --- | --- |
| `mod(-18px, 5px)` | `2px` | Do divisor |
| `rem(-18px, 5px)` | `-3px` | Do dividendo |

> [!atencao] rem() não é a unidade rem
>
> `rem(18px, 5px)` é a função de resto. `2rem` é uma medida. Só o nome é igual.

## Pode usar?

Sim: as três funcionam em todos os navegadores principais desde maio de 2024. Também há funções como `sin()`, `cos()`, `pow()` e `sqrt()`, úteis para posicionar itens em círculo.
