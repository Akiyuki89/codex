## Alinhamento

`text-align` alinha o **conteúdo dentro** do bloco. Não move o bloco.

```css-vivo
.inicio  { text-align: start; }
.centro  { text-align: center; }
.fim     { text-align: end; }
```

```html-oculto
<style>p{background:#e6f7f2;padding:8px;margin:0 0 6px}</style><p class="inicio">start</p><p class="centro">center</p><p class="fim">end</p>
```

`start` e `end` seguem o idioma: em árabe, `start` é a direita.

> [!nao] Justificar texto na web
>
> `text-align: justify` abre buracos entre as palavras, principalmente em colunas estreitas. Prefira o alinhamento ao início.

## Espaçamento

```css-vivo
.rotulo    { text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.8rem; }
.titulo    { letter-spacing: -0.02em; font-size: 2rem; font-weight: 800; }
.paragrafo { text-indent: 2em; }
```

```html-vivo
<div class="rotulo">Novidade</div>
<div class="titulo">Um título mais compacto</div>
<p class="paragrafo">A primeira linha é recuada, como em um livro impresso.</p>
```

- **`letter-spacing`:** entre letras. Em `em`, acompanha a fonte.
- **`word-spacing`:** entre palavras.
- **`text-indent`:** recuo da primeira linha.
- **`text-transform`:** maiúsculas só na aparência. O texto no HTML não muda.

## Sublinhado

```css-vivo
a {
  text-decoration-line: underline;
  text-decoration-color: #7c3aed;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;      /* afasta a linha das letras */
}
del { text-decoration: line-through; }
```

```html-vivo
<p>De <del>R$ 90</del> por R$ 60. <a href="#">Aproveitar</a></p>
```

> [!atencao] Links no meio do texto
>
> Diferenciar um link só pela cor não basta: há quem não perceba a diferença. Mantenha o sublinhado ali. Em menus e botões, o contexto já ajuda.
