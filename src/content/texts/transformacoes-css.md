> [!definicao]
>
> Uma **transformação** muda como o elemento é desenhado: posição, giro, tamanho ou inclinação. Os vizinhos não se mexem.

```css-vivo
.mover   { translate: 12px 12px; }
.girar   { rotate: 15deg; }
.crescer { scale: 1.25; }
.inclina { transform: skewX(-15deg); }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<style>.f{display:flex;flex-wrap:wrap;gap:34px;padding:24px 10px}.v{border:2px dashed #94a3b8;border-radius:8px}</style>
<div class="f"><div class="v"><div class="item mover">mover</div></div><div class="v"><div class="item girar">girar</div></div><div class="v"><div class="item crescer">crescer</div></div><div class="v"><div class="item inclina">inclinar</div></div></div>
```

O tracejado é o lugar original, que continua reservado.

## Duas formas de escrever

| Separada | Em `transform` |
| --- | --- |
| `translate: 10px 20px` | `translate(10px, 20px)` |
| `rotate: 45deg` | `rotate(45deg)` |
| `scale: 1.2` | `scale(1.2)` |
| Não existe | `skew(10deg)`, `matrix(…)` |

As separadas são melhores no dia a dia. Com `transform`, um `:hover` que só quer aumentar **apaga** o giro definido antes.

## A ordem importa no transform

```css-vivo
.a { transform: translateX(90px) rotate(45deg); }
.b { transform: rotate(45deg) translateX(90px); }  /* anda na direção já girada */
```

```html-oculto
<style>.f{height:120px;position:relative}.f div{position:absolute;left:10px;top:4px;width:44px;height:44px;border-radius:8px;color:#fff;display:grid;place-items:center;font-weight:700}.a{background:#0f766e}.b{background:#7c3aed}.o{border:2px dashed #94a3b8;box-sizing:border-box}</style>
<div class="f"><div class="o"></div><div class="a">a</div><div class="b">b</div></div>
```

## O ponto de apoio

`transform-origin` define em volta de onde o elemento gira ou cresce. O padrão é o centro. Com `transform-origin: top left`, ele gira pelo canto.

## Em 3D

```css-vivo
.cena  { perspective: 500px; }
.carta { transition: rotate 600ms; }
.cena:hover .carta { rotate: y 50deg; }
```

```html-oculto
<style>.carta{width:140px;height:90px;border-radius:12px;background:linear-gradient(135deg,#0f766e,#7c3aed);color:#fff;display:grid;place-items:center;margin:10px 40px}.cena{width:220px}</style>
<div class="cena"><div class="carta">Passe o mouse</div></div>
```

`perspective` no pai dá a profundidade. Quanto menor o valor, mais forte o efeito.
