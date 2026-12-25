Para o navegador, `--angulo: 0deg` é só um **texto**. Ele não sabe que é um ângulo, então não consegue passar por 1, 2, 3 graus. O valor salta.

```css-vivo
@property --angulo {
  syntax: "<angle>";        /* o tipo */
  inherits: false;          /* não passa para os filhos */
  initial-value: 0deg;
}

.borda {
  background: conic-gradient(from var(--angulo), teal, purple, orange, teal);
  animation: girar 3s linear infinite;
}
@keyframes girar { to { --angulo: 360deg; } }
```

```html-oculto
<style>.borda{padding:5px;border-radius:16px;width:220px}.borda div{background:#fff;border-radius:12px;padding:24px;text-align:center;font-weight:600}</style>
<div class="borda"><div>Borda que gira</div></div>
```

Tire o `@property`, e o gradiente fica parado, dando um salto a cada volta.

## Os três campos

- **`syntax`:** o tipo: `<color>`, `<length>`, `<percentage>`, `<number>`, `<integer>`, `<angle>`… O `*` aceita qualquer coisa.
- **`inherits`:** `true` para passar aos filhos, como uma variável comum.
- **`initial-value`:** o valor quando ninguém definiu. Obrigatório, exceto com `*`.

## Um contador

```css-vivo
@property --total { syntax: "<integer>"; inherits: false; initial-value: 0; }

.numero {
  counter-reset: total var(--total);
  animation: contar 3s ease-out infinite alternate;
}
.numero::after { content: counter(total) "%"; }
@keyframes contar { to { --total: 100; } }
```

```html-oculto
<style>.numero{font-size:2.5rem;font-weight:800;color:#0f766e;font-variant-numeric:tabular-nums}</style><div class="numero"></div>
```

> [!sim] Também serve de proteção
>
> Com tipo definido, um valor errado, como `--cor: 12px`, é descartado, e vale o herdado ou o inicial. Uma variável comum aceitaria, e o erro apareceria longe dali.
