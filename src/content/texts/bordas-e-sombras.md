## Borda

```css-vivo
.a { border: 2px solid #0f766e; }
.b { border: 2px dashed #7c3aed; }
.c { border-left: 6px solid #ea580c; }
```

```html-oculto
<style>div{padding:10px 14px;margin-bottom:8px;background:#f8fafc}</style><div class="a">solid</div><div class="b">dashed</div><div class="c">só um lado</div>
```

O **estilo** é obrigatório: `border: 2px teal` não mostra nada, porque o padrão é `none`.

## Cantos arredondados

```css-vivo
.suave   { border-radius: 12px; }
.pilula  { border-radius: 999px; }
.circulo { border-radius: 50%; }
.folha   { border-radius: 0 40px; }
```

```html-oculto
<style>.f{display:flex;flex-wrap:wrap;gap:12px}.f div{width:80px;height:80px;background:#0f766e;color:#fff;display:grid;place-items:center;font-size:14px}.f .pilula{height:40px;align-self:center}</style>
<div class="f"><div class="suave">12px</div><div class="pilula">999px</div><div class="circulo">50%</div><div class="folha">0 40px</div></div>
```

## Sombra

```css-vivo
.leve     { box-shadow: 0 1px 3px rgb(0 0 0 / 20%); }
.elevada  { box-shadow: 0 10px 30px rgb(0 0 0 / 25%); }
.interna  { box-shadow: inset 0 2px 8px rgb(0 0 0 / 30%); }
.anel     { box-shadow: 0 0 0 4px #99f6e4; }
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:24px;padding:12px}.f div{padding:24px 8px;text-align:center;background:#fff;border-radius:10px}</style>
<div class="f"><div class="leve">leve</div><div class="elevada">elevada</div><div class="interna">interna</div><div class="anel">anel</div></div>
```

Os valores, em ordem: horizontal, vertical, desfoque, expansão e cor. Com `inset`, a sombra vai para dentro.

> [!sim] Sombras mais naturais
>
> Use preto com pouca opacidade e mais deslocamento vertical que horizontal, como se a luz viesse de cima. Duas sombras suaves ficam melhores que uma forte.

## Borda ou outline?

- **`border`:** faz parte da caixa e ocupa espaço.
- **`outline`:** é desenhado por fora e **não empurra nada**. Use para o foco do teclado.

Trocar a borda de 1 para 3 px no `:hover` faz a página tremer. Com `outline` ou `box-shadow`, nada sai do lugar.
