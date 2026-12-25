```css-vivo
.circulo   { clip-path: circle(50px); }
.recuo     { clip-path: inset(10% 20% round 16px); }
.triangulo { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.balao {
  clip-path: polygon(0 0, 100% 0, 100% 75%, 60% 75%, 45% 100%, 40% 75%, 0 75%);
}
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px}.f div{height:110px;background:linear-gradient(135deg,#0f766e,#7c3aed)}</style>
<div class="f"><div class="circulo"></div><div class="recuo"></div><div class="triangulo"></div><div class="balao"></div></div>
```

- **`circle()`:** raio e, se quiser, a posição, como em `circle(40% at left)`.
- **`inset()`:** recuo a partir de cada borda, com cantos arredondados opcionais.
- **`polygon()`:** uma lista de pontos, cada um com posição horizontal e vertical.

## Revelar com animação

Duas formas do mesmo tipo podem ser animadas. Em polígonos, o número de pontos tem de ser igual.

```css-vivo
.foto { clip-path: circle(25%); transition: clip-path 500ms ease; }
.foto:hover { clip-path: circle(75%); }
```

```html-vivo
<img class="foto" src="/exemplos/paisagem.svg" alt="Montanhas" width="240">
```

> [!atencao] O recorte leva junto
>
> `box-shadow`, `outline` e a borda são cortados com o resto. Se o elemento recebe foco, o contorno pode sumir. Coloque o recorte em um filho e o foco no elemento de fora.

## Bordas que somem aos poucos — mask

O `clip-path` corta seco. Com `mask`, dá para usar um gradiente: onde ele é transparente, o elemento some.

```css-vivo
.some { mask-image: linear-gradient(to bottom, black 50%, transparent); }
```

```html-vivo
<img class="some" src="/exemplos/paisagem.svg" alt="" width="240">
```
