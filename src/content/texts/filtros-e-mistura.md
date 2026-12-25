```css-vivo
.cinza    { filter: grayscale(1); }
.sepia    { filter: sepia(0.8); }
.brilho   { filter: brightness(1.4); }
.desfoque { filter: blur(4px); }
.matiz    { filter: hue-rotate(120deg); }
.varios   { filter: contrast(1.3) saturate(1.6); }
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:14px;text-align:center}img{width:100%;display:block;border-radius:8px;margin-bottom:4px}</style>
<div class="f"><div><img class="cinza" src="/exemplos/paisagem.svg" alt="">cinza</div><div><img class="sepia" src="/exemplos/paisagem.svg" alt="">sépia</div><div><img class="brilho" src="/exemplos/paisagem.svg" alt="">brilho</div><div><img class="desfoque" src="/exemplos/paisagem.svg" alt="">desfoque</div><div><img class="matiz" src="/exemplos/paisagem.svg" alt="">matiz</div><div><img class="varios" src="/exemplos/paisagem.svg" alt="">vários</div></div>
```

- **`brightness()` e `contrast()`:** 1 é o normal. Abaixo diminui, acima aumenta.
- **`hue-rotate()`:** gira todas as cores no círculo de matizes. Não “pinta” de uma cor.
- **`opacity()` e `invert()`:** transparência e cores invertidas.

## Sombra que segue a forma

```css-vivo
.caixa  { box-shadow: 0 6px 10px rgb(0 0 0 / 45%); }
.recorte { filter: drop-shadow(0 6px 6px rgb(0 0 0 / 45%)); }
```

```html-oculto
<style>svg{margin:6px 24px 14px 6px}</style>
<svg class="caixa" width="90" height="90" viewBox="0 0 24 24" fill="#7c3aed" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.300 4.700 1.600 7.100L12 17.700 5.700 21.400l1.600-7.100L2 9.600 9 9z"/></svg><svg class="recorte" width="90" height="90" viewBox="0 0 24 24" fill="#7c3aed" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.300 4.700 1.600 7.100L12 17.700 5.700 21.400l1.600-7.100L2 9.600 9 9z"/></svg>
```

## Vidro fosco — backdrop-filter

Desfoca **o que está atrás**, e não o elemento.

```css-vivo
.vidro {
  background: rgb(255 255 255 / 45%);   /* precisa deixar passar o fundo */
  backdrop-filter: blur(8px);
}
```

```html-oculto
<style>.fundo{background:url(/exemplos/paisagem.svg) center/cover;padding:36px;border-radius:12px}.vidro{padding:16px;border-radius:12px;color:#0f172a;font-weight:600}</style>
<div class="fundo"><div class="vidro">Texto legível sobre a foto</div></div>
```

> [!atencao] Pesa em aparelhos simples
>
> Desfoque em áreas grandes, ou animado, exige bastante da placa de vídeo. Use em áreas pequenas e teste em um celular modesto.

## Misturar com o fundo — mix-blend-mode

```css-vivo
.foto { background: #7c3aed; border-radius: 10px; }
.foto img { mix-blend-mode: luminosity; }
```

```html-oculto
<style>.foto{width:240px}.foto img{width:100%;display:block;border-radius:10px}</style><div class="foto"><img src="/exemplos/paisagem.svg" alt=""></div>
```

`multiply` escurece, `screen` clareia, e `luminosity` usa só o brilho da imagem com a cor do fundo.
