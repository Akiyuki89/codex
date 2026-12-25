> [!definicao]
>
> **Colapso de margens** é quando duas margens verticais que se encostam viram **uma só**, do tamanho da maior.

```animacao
margens-que-colapsam
```

## Entre irmãos

```css-vivo
.a { margin-bottom: 40px; }
.b { margin-top: 20px; }     /* o espaço é 40px, e não 60px */
```

```html-oculto
<style>.a,.b{background:#0f766e;color:#fff;padding:8px 12px}</style>
<div class="a">margin-bottom: 40px</div><div class="b">margin-top: 20px</div>
```

Isso é proposital: em um texto, evita que o espaço entre parágrafos dobre.

## Entre pai e filho

A margem do primeiro filho pode **sair pelo topo do pai**, se não houver nada entre os dois.

```css-vivo
.pai      { background: #fde68a; }
.filho    { margin-top: 30px; }
.contido  { display: flow-root; }   /* segura a margem dentro */
```

```html-vivo
<div class="pai"><p class="filho">A margem escapou para fora.</p></div>
<div class="pai contido"><p class="filho">A margem ficou dentro.</p></div>
```

```css-oculto
.filho { margin-bottom: 0; } body { background: #f1f5f9; } .pai { margin-bottom: 14px; padding-inline: 10px; }
```

## Como evitar

- **No pai:** `display: flow-root`, ou um `padding`, ou uma borda.
- **Entre itens:** use Flexbox ou Grid com `gap`. Nesses layouts, margens não colapsam.
- **No projeto:** use margem em uma direção só, sempre embaixo ou sempre em cima.

> [!atencao] Só na vertical
>
> As margens laterais nunca colapsam. As de elementos flutuantes e com `position: absolute` também não.
