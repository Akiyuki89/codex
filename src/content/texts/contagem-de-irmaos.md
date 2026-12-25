Para os itens entrarem **um depois do outro**, era preciso escrever um `:nth-child()` para cada um ou numerá-los no HTML. Agora o CSS sabe contar.

```css-vivo
.item {
  animation: subir 1.8s ease-out infinite alternate both;
  animation-delay: calc((sibling-index() - 1) * 120ms);
}
@keyframes subir {
  from    { opacity: 0.15; translate: 0 24px; }
  60%, to { opacity: 1; }
}
```

```css-oculto
ul { display: flex; gap: 8px; list-style: none; margin: 0; padding: 0 0 26px; } .item { background: #0f766e; color: #fff; padding: 14px 16px; border-radius: 8px; font-weight: 700; }
```

```html-vivo
<ul>
  <li class="item">1</li> <li class="item">2</li> <li class="item">3</li>
  <li class="item">4</li> <li class="item">5</li>
</ul>
```

- **`sibling-index()`:** a posição, a partir de **1**.
- **`sibling-count()`:** quantos irmãos existem, contando o próprio.

## Cores e posições calculadas

```css-vivo
.cor {
  background: oklch(0.65 0.15 calc(360deg * sibling-index() / sibling-count()));
}
```

```html-oculto
<style>.f{display:flex;gap:4px}.cor{flex:1;height:60px;border-radius:8px}</style><div class="f"><div class="cor"></div><div class="cor"></div><div class="cor"></div><div class="cor"></div><div class="cor"></div><div class="cor"></div><div class="cor"></div><div class="cor"></div></div>
```

Acrescente um item, e as cores se redistribuem sozinhas.

> [!atencao] Listas longas
>
> Com 100 itens, o último esperaria 12 segundos. Ponha um teto: `min(sibling-index() * 80ms, 600ms)`.

Em navegadores antigos, a declaração é ignorada. Aqui, todos os itens entrariam juntos, o que não atrapalha.
