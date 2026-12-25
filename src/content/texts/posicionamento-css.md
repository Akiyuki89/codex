O padrão é `static`: o elemento segue o fluxo, e `top`, `left` e `z-index` não têm efeito nele.

| Valor | Guarda o lugar? | Posição em relação a |
| --- | --- | --- |
| `relative` | Sim | Ele mesmo |
| `absolute` | Não | O ancestral posicionado mais próximo |
| `fixed` | Não | A janela |
| `sticky` | Sim | A área que rola |

## relative e absolute — a dupla

```css-vivo
.cartao { position: relative; }     /* vira a referência */

.selo {
  position: absolute;
  top: 8px;
  right: 8px;
}
```

```html-vivo
<div class="cartao">
  Tênis de corrida
  <span class="selo">-20%</span>
</div>
```

```css-oculto
.cartao { height: 110px; background: #e6f7f2; border-radius: 12px; padding: 14px; box-sizing: border-box; }
.selo { background: #b91c1c; color: #fff; padding: 2px 10px; border-radius: 99px; }
```

> [!atencao] O selo foi parar no canto da página?
>
> Faltou `position: relative` no pai. Sem nenhum ancestral posicionado, a referência é a página.

`inset: 0` equivale a `top`, `right`, `bottom` e `left` em zero: o elemento cobre o pai inteiro.

## fixed — preso à tela

```css-vivo altura=200
.ajuda { position: fixed; right: 16px; bottom: 16px; }
```

```html-oculto
<style>.ajuda{background:#7c3aed;color:#fff;padding:10px 16px;border-radius:99px}</style>
<p>Role a página: o botão não sai do lugar.</p><p>Linha</p><p>Linha</p><p>Linha</p><p>Linha</p><p>Linha</p><p>Linha</p><span class="ajuda">Ajuda</span>
```

Se um ancestral tiver `transform` ou `filter`, o `fixed` passa a se prender a ele, e não à janela.

## sticky — gruda na rolagem

```css-vivo altura=220
h3 { position: sticky; top: 0; background: #0f766e; color: white; }
```

```html-oculto
<style>body{margin-top:0}h3{padding:8px 12px;margin:0}p{margin:10px 12px}</style>
<section><h3>A</h3><p>Ana</p><p>André</p><p>Alice</p><p>Artur</p></section><section><h3>B</h3><p>Bia</p><p>Bruno</p><p>Breno</p><p>Bete</p></section><section><h3>C</h3><p>Caio</p><p>Clara</p><p>Célia</p><p>Cauã</p><p>Cora</p><p>César</p></section>
```

Cada título fica preso até o fim da **própria seção** e depois é empurrado pelo próximo.

> [!atencao] O sticky não gruda?
>
> - Faltou `top` (ou `bottom`)
> - Algum ancestral tem `overflow: hidden` ou `auto`, e ele gruda ali
> - O pai tem a mesma altura do elemento, então não há espaço para andar
