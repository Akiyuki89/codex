**SVG** é um desenho descrito em código, com formas em vez de pixels. Ele não perde nitidez em nenhum tamanho.

## Dentro do HTML ou em arquivo?

| | No HTML, com `<svg>` | Em arquivo, com `<img>` |
| --- | --- | --- |
| O CSS da página muda as cores | Sim | Não |
| Fica em cache | Não | Sim |
| Melhor para | Ícones e animações | Ilustrações grandes |

## Cor do ícone

```css-vivo
.icone {
  width: 1.5em;
  height: 1.5em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}
.botao { color: #0f766e; }
.botao:hover { color: #7c3aed; }     /* texto e ícone mudam juntos */
```

```html-vivo
<span class="botao">
  <svg class="icone" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1
             C21 12 19 15 12 21z" />
  </svg>
  Favoritar
</span>
```

```css-oculto
.botao { display: inline-flex; align-items: center; gap: 8px; font-size: 1.25rem; font-weight: 600; cursor: pointer; }
```

- **`fill`:** a cor de dentro.
- **`stroke`:** a cor do contorno.
- **`viewBox`:** a área do desenho. É ela que permite mudar o tamanho sem cortar.

> [!atencao] Não mudou de cor?
>
> Procure `fill="#000"` nas formas. Esse atributo perde para uma regra do CSS **na própria forma**, mas ganha do valor herdado do `<svg>`. Apague-o ou troque por `currentColor`.

## Um traço que se desenha

Transforme o traço em um tracejado do tamanho do caminho e anime o deslocamento. Com `pathLength="1"`, o comprimento vale 1, e não é preciso medir.

```css-vivo
.traco {
  fill: none; stroke: #0f766e; stroke-width: 4; stroke-linecap: round;
  stroke-dasharray: 1;
  animation: desenhar 2.5s ease-in-out infinite alternate;
}
@keyframes desenhar { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
```

```html-vivo
<svg viewBox="0 0 100 60" width="200" role="img" aria-label="Confirmado">
  <path class="traco" pathLength="1" d="M20 32 L42 50 L80 12" />
</svg>
```

> [!nao] before e after no SVG
>
> Pseudo-elementos não funcionam em formas do SVG. Coloque-os em um elemento HTML em volta.

Dê nome ao desenho que informa algo, com `role="img"` e `aria-label`. Esconda o decorativo com `aria-hidden="true"`.
