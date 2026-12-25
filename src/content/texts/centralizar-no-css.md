## Nos dois eixos

```css-vivo
.grid { display: grid; place-items: center; }
.flex { display: flex; justify-content: center; align-items: center; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<style>.f{display:grid;grid-template-columns:1fr 1fr;gap:10px}.f>div{height:130px;background:#e2e8f0;border-radius:10px}</style>
<div class="f"><div class="grid"><span class="item">Grid</span></div><div class="flex"><span class="item">Flexbox</span></div></div>
```

Para **um** elemento, o Grid é mais curto. Para **vários** lado a lado, use Flexbox.

## Cada situação

| Quero centralizar | Use |
| --- | --- |
| Um bloco na página, na horizontal | `margin-inline: auto` com `max-width` |
| O texto do bloco | `text-align: center` |
| Um item nos dois eixos | `display: grid; place-items: center` |
| Vários itens em linha | `display: flex` com `justify-content` e `align-items` |
| Um elemento sobre outro | `position: absolute; inset: 0; margin: auto` |
| Um `<dialog>` | Nada: ele já abre no centro |

```css-vivo
.pagina {
  max-width: 300px;
  margin-inline: auto;
  background: #ccfbf1;
  padding: 10px;
}
```

```html-vivo redimensionar
<div class="pagina">Bloco no centro, com o texto dele à esquerda.</div>
```

## Na vertical, sem Flexbox nem Grid

`align-content: center` também funciona em um bloco comum, desde 2024:

```css-vivo
.caixa {
  height: 120px;
  align-content: center;
  background: #ede9fe;
  padding: 0 14px;
}
```

```html-vivo
<div class="caixa">No meio da altura, com uma linha só.</div>
```

> [!atencao] Centralizou só na horizontal?
>
> O pai precisa ter **altura sobrando**. Sem `height` ou `min-height`, ele tem a altura do próprio conteúdo, e o meio é o mesmo lugar.
