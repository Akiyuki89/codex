> [!definicao]
>
> **Flexbox** organiza os filhos de um elemento em **uma direção**. Você liga no pai, com `display: flex`, e os filhos diretos viram itens flexíveis.

## Os dois eixos

- **Principal:** a direção dos itens. É a linha, por padrão.
- **Cruzado:** o outro, perpendicular.

Tudo depende disso: `justify-content` age no **principal**, e `align-items`, no **cruzado**.

```animacao
eixos-do-flexbox
```

## justify-content — distribuir no eixo principal

```css-vivo
.inicio  { justify-content: flex-start; }
.centro  { justify-content: center; }
.pontas  { justify-content: space-between; }
.volta   { justify-content: space-around; }
.igual   { justify-content: space-evenly; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<style>.f{display:flex;gap:6px;background:#e2e8f0;padding:6px;border-radius:8px;margin-bottom:6px}.f .item{padding:4px 12px}code{font-size:13px}</style>
<code>flex-start</code><div class="f inicio"><span class="item">1</span><span class="item">2</span><span class="item">3</span></div><code>center</code><div class="f centro"><span class="item">1</span><span class="item">2</span><span class="item">3</span></div><code>space-between</code><div class="f pontas"><span class="item">1</span><span class="item">2</span><span class="item">3</span></div><code>space-around</code><div class="f volta"><span class="item">1</span><span class="item">2</span><span class="item">3</span></div><code>space-evenly</code><div class="f igual"><span class="item">1</span><span class="item">2</span><span class="item">3</span></div>
```

## align-items — alinhar no eixo cruzado

```css-vivo
.estica { align-items: stretch; }      /* padrão: todos com a mesma altura */
.topo   { align-items: flex-start; }
.meio   { align-items: center; }
.base   { align-items: baseline; }     /* pela linha do texto */
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<style>.g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.f{display:flex;gap:6px;background:#e2e8f0;padding:6px;border-radius:8px;height:84px}.f .item{padding:4px 10px}.f .item:nth-child(2){font-size:26px}code{font-size:13px}</style>
<div class="g"><div><code>stretch</code><div class="f estica"><span class="item">a</span><span class="item">b</span><span class="item">c</span></div></div><div><code>flex-start</code><div class="f topo"><span class="item">a</span><span class="item">b</span><span class="item">c</span></div></div><div><code>center</code><div class="f meio"><span class="item">a</span><span class="item">b</span><span class="item">c</span></div></div><div><code>baseline</code><div class="f base"><span class="item">a</span><span class="item">b</span><span class="item">c</span></div></div></div>
```

## Quebrar a linha

Por padrão, os itens se espremem em uma linha só. Com `wrap`, os que não cabem descem.

```css-vivo
.etiquetas { display: flex; flex-wrap: wrap; gap: 8px; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo redimensionar
<div class="etiquetas">
  <span class="item">HTML</span> <span class="item">CSS</span>
  <span class="item">JavaScript</span> <span class="item">TypeScript</span>
  <span class="item">React</span> <span class="item">Node.js</span>
</div>
```

Quando há **várias linhas** e sobra altura, `align-content` distribui as linhas. Com uma linha só e sem `wrap`, ele não faz nada.

## Resumo das propriedades do pai

| Propriedade | O que faz |
| --- | --- |
| `flex-direction` | `row`, `column` e as versões `-reverse` |
| `flex-wrap` | Permite quebrar a linha |
| `justify-content` | Distribui no eixo principal |
| `align-items` | Alinha no eixo cruzado |
| `align-content` | Distribui as linhas |
| `gap` | Espaço entre os itens |

> [!nao] Inverter a ordem só no visual
>
> `row-reverse` e `order` mudam a aparência, mas o Tab e o leitor de tela seguem o HTML. Coloque a ordem certa no HTML.

O tamanho de cada item é assunto do próximo artigo: [Itens flexíveis](/conceitos/itens-flexiveis).
