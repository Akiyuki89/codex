```css-vivo
.linear { background: linear-gradient(135deg, #0f766e, #7c3aed); }
.radial { background: radial-gradient(circle, #fde047, #ea580c); }
.conico { background: conic-gradient(#0f766e, #7c3aed, #0f766e); }
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.f div{height:120px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:700}</style>
<div class="f"><div class="linear">linear</div><div class="radial" style="color:#111">radial</div><div class="conico">cônico</div></div>
```

- **Linear:** em linha reta. O ângulo ou `to right` dá a direção.
- **Radial:** do centro para fora.
- **Cônico:** gira em volta do centro, como um relógio.

O gradiente é uma **imagem**: vai em `background` ou `background-image`, nunca em `background-color`.

## Controlar onde cada cor fica

```css-vivo
.suave   { background: linear-gradient(90deg, #0f766e 20%, #fde047 80%); }
.corte   { background: linear-gradient(90deg, #0f766e 50%, #fde047 50%); }
.listras {
  background: repeating-linear-gradient(45deg, #0f766e 0 10px, #ccfbf1 10px 20px);
}
```

```html-oculto
<style>div{height:44px;margin-bottom:8px;border-radius:6px}</style><div class="suave"></div><div class="corte"></div><div class="listras"></div>
```

Quando duas cores têm a **mesma posição**, a passagem é seca. É assim que se fazem listras e gráficos.

## Um meio mais vivo

Misturar cores opostas em RGB passa por um cinza no meio. Trocar o espaço de cor resolve:

```css-vivo
.rgb   { background: linear-gradient(90deg, blue, yellow); }
.oklch { background: linear-gradient(in oklch 90deg, blue, yellow); }
```

```html-oculto
<style>div{height:44px;margin-bottom:8px;border-radius:6px;color:#fff;display:grid;place-items:center;font-weight:700;text-shadow:0 1px 3px #000}</style><div class="rgb">padrão</div><div class="oklch">in oklch</div>
```

## Texto com gradiente

```css-vivo
.titulo {
  background: linear-gradient(90deg, #0f766e, #7c3aed);
  background-clip: text;
  color: transparent;
  font-size: 2.2rem;
  font-weight: 800;
}
```

```html-vivo
<div class="titulo">De verdade.</div>
```

> [!atencao] Contraste nos dois lados
>
> O texto precisa ser legível na cor **mais fraca** do gradiente, e não só na média.
