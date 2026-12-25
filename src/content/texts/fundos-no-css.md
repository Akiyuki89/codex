```css-vivo
.capa {
  height: 170px;
  background-color: #0f766e;                      /* aparece se a imagem falhar */
  background-image: url("/exemplos/paisagem.svg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

```html-vivo
<div class="capa"></div>
```

Tudo isso cabe em uma linha: `background: #0f766e url("foto.jpg") center / cover no-repeat;`. O tamanho vem **depois da barra**.

## cover ou contain?

```css-vivo
.cover   { background-size: cover; }
.contain { background-size: contain; }
```

```html-oculto
<style>.f{display:grid;grid-template-columns:1fr 1fr;gap:10px}.f div{height:190px;background-color:#e2e8f0;background-image:url(/exemplos/paisagem.svg);background-position:center;background-repeat:no-repeat;border-radius:8px}.f p{margin:4px 0}</style>
<div class="f"><section><div class="cover"></div><p>cover: cobre e corta</p></section><section><div class="contain"></div><p>contain: inteira, com sobra</p></section></div>
```

## Texto sobre a imagem

Vários fundos se empilham. Um gradiente escuro **por cima** da foto garante a leitura.

```css-vivo
.banner {
  background:
    linear-gradient(transparent, rgb(0 0 0 / 80%)),
    url("/exemplos/paisagem.svg") center / cover;
  color: white;
}
```

```html-vivo
<div class="banner"><h3>Serra da manhã</h3></div>
```

```css-oculto
.banner { height: 180px; display: flex; align-items: flex-end; padding: 0 16px; border-radius: 10px; }
```

> [!nao] Informação em imagem de fundo
>
> Ela não tem texto alternativo e costuma sumir na impressão. Foto de produto, gráfico e logotipo vão em `<img>`. Veja [Imagens no CSS](/conceitos/imagens-no-css).
