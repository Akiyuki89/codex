Com media queries, o título **salta** de um tamanho para outro. Com `clamp()`, ele cresce **aos poucos**.

```css-vivo
h2 {
  font-size: clamp(1.5rem, 1rem + 3vw, 3rem);
  line-height: 1.15;
  margin: 0 0 8px;
}
p  { font-size: clamp(1rem, 0.95rem + 0.25vw, 1.125rem); margin: 0; }
```

```html-vivo redimensionar
<h2>Entenda a programação</h2>
<p>O título muda bastante. O texto, quase nada.</p>
```

## Como escolher os números

Digamos que o título deve ter 24 px em uma tela de 320 px e 48 px em uma de 1120 px.

1. **Quanto cresce:** (48 − 24) ÷ (1120 − 320) = 0,03. Isso é `3vw`.
2. **De onde parte:** 24 − 0,03 × 320 = 14,4 px. Em `rem`, dividido por 16, dá `0.9rem`.
3. **Junte:** `clamp(1.5rem, 0.9rem + 3vw, 3rem)`.

> [!nao] Só com vw
>
> `font-size: 4vw` ignora o zoom e a fonte escolhida pela pessoa: a janela não muda, então o texto também não. A parte em `rem` corrige isso.

> [!atencao] Teste o zoom de 200%
>
> O texto precisa conseguir dobrar de tamanho. Se o máximo do `clamp()` for maior que 2,5 vezes o mínimo, a chance de falhar cresce.

## Uma escala no projeto

```css
:root {
  --texto:  clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --titulo: clamp(1.5rem, 0.9rem + 3vw, 3rem);
  --espaco: clamp(1rem, 0.5rem + 2vw, 2.5rem);   /* serve para espaços também */
}
```
