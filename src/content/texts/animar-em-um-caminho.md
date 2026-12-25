```css-vivo
.aviao {
  offset-path: path("M 20 100 C 100 -20, 200 180, 280 40");
  animation: voar 4s ease-in-out infinite alternate;
}

@keyframes voar {
  from { offset-distance: 0%; }
  to   { offset-distance: 100%; }
}
```

```html-oculto
<style>.c{position:relative;height:140px;width:300px}.c svg{position:absolute;inset:0}.aviao{position:absolute;width:34px;height:20px;background:#7c3aed;clip-path:polygon(0 0,100% 50%,0 100%,25% 50%)}</style>
<div class="c"><svg width="300" height="140" aria-hidden="true"><path d="M 20 100 C 100 -20, 200 180, 280 40" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/></svg><div class="aviao"></div></div>
```

- **`offset-path`:** o caminho. A linha tracejada só está ali para você vê-lo.
- **`offset-distance`:** em que ponto do caminho o elemento está, de 0% a 100%.
- **`offset-rotate`:** por padrão, o elemento gira com a curva. `0deg` o mantém reto.

## Caminhos prontos

Além de `path()`, que usa a escrita do SVG, há formas simples:

```css-vivo
.lua {
  offset-path: circle(50px at 80px 70px);
  offset-rotate: 0deg;
  animation: orbita 5s linear infinite;
}
@keyframes orbita { to { offset-distance: 100%; } }
```

```html-oculto
<style>.c{position:relative;height:140px}.terra{position:absolute;left:58px;top:48px;width:44px;height:44px;border-radius:50%;background:#0f766e}.lua{position:absolute;width:18px;height:18px;border-radius:50%;background:#f59e0b}</style>
<div class="c"><div class="terra"></div><div class="lua"></div></div>
```

> [!sim] De onde tirar a curva
>
> Desenhe no Figma ou no Inkscape, exporte em SVG e copie o conteúdo do atributo `d` do `<path>`.

> [!atencao] As medidas do path são fixas
>
> Os números de `path()` são pixels e não acompanham o tamanho do contêiner. Para um caminho que se adapta, use `shape()`, que aceita porcentagem e funciona em todos os navegadores principais desde fevereiro de 2026.
