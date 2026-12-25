A regra que quase todo projeto começa usando:

```css
img, video, svg {
  display: block;        /* tira o espaço extra embaixo */
  max-width: 100%;       /* nunca maior que o contêiner */
  height: auto;          /* mantém a proporção */
}
```

> [!atencao] Aquele espacinho embaixo da imagem
>
> `<img>` fica na linha do texto, como uma letra, e sobra o espaço das “pernas” do g e do p. `display: block` resolve.

## object-fit — preencher uma caixa

Quando a caixa tem um formato e a foto tem outro, algo precisa ceder.

```css-vivo
img      { width: 100%; height: 130px; }
.fill    { object-fit: fill; }      /* padrão: deforma */
.cover   { object-fit: cover; }     /* preenche e corta */
.contain { object-fit: contain; }   /* inteira, com sobra */
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}img{background:#e2e8f0;border-radius:8px;display:block}p{margin:4px 0;text-align:center}</style>
<div class="f"><div><img class="fill" src="/exemplos/vale.png" alt=""><p>fill</p></div><div><img class="cover" src="/exemplos/vale.png" alt=""><p>cover</p></div><div><img class="contain" src="/exemplos/vale.png" alt=""><p>contain</p></div></div>
```

Para escolher **qual parte** fica visível no corte, use `object-position`: `object-position: top` ou `20% 50%`.

## Uma galeria uniforme

```css-vivo
.galeria {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}
.galeria img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 10px;
}
```

```html-oculto
<div class="galeria"><img src="/exemplos/vale.png" alt="" style="object-position:left"><img src="/exemplos/vale.png" alt=""><img src="/exemplos/vale.png" alt="" style="object-position:right"></div>
```

> [!sim] Reserve o espaço
>
> Escreva `width` e `height` no HTML com o tamanho real do arquivo: `<img src="foto.jpg" width="800" height="600" alt="…">`. O navegador calcula a proporção, e o texto não pula quando a foto chega.

O CSS só muda a aparência. Para **baixar um arquivo menor** no celular, use `srcset` e `<picture>`, em [Imagens responsivas](/conceitos/imagens-responsivas).
