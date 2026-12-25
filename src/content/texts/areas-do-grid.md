## Pelas linhas da grade

As linhas são numeradas a partir de 1. Uma grade de 3 colunas tem **4 linhas** verticais.

```css-vivo
.grade  { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.topo   { grid-column: 1 / -1; }      /* da primeira até a última */
.largo  { grid-column: span 2; }      /* ocupa duas colunas */
.alto   { grid-row: span 2; }         /* ocupa duas linhas */
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo
<div class="grade">
  <div class="item topo">1 / -1</div>
  <div class="item largo">span 2</div>
  <div class="item alto">2 linhas</div>
  <div class="item">a</div>
  <div class="item">b</div>
</div>
```

`-1` é sempre a última linha, seja qual for o número de colunas definidas.

## Pelos nomes — um mapa do layout

Cada texto entre aspas é uma linha da grade. Repetir um nome faz a área ocupar mais células.

```css-vivo
.pagina {
  display: grid;
  gap: 8px;
  grid-template-areas: "topo" "conteudo" "menu" "rodape";
}

@media (width >= 500px) {
  .pagina {
    grid-template-columns: 140px 1fr;
    grid-template-areas:
      "topo   topo"
      "menu   conteudo"
      "rodape rodape";
  }
}

.topo { grid-area: topo; }   .menu     { grid-area: menu; }
.fim  { grid-area: rodape; } .conteudo { grid-area: conteudo; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo redimensionar
<div class="pagina">
  <header class="item topo">Topo</header>
  <main class="item conteudo">Conteúdo</main>
  <aside class="item menu">Menu</aside>
  <footer class="item fim">Rodapé</footer>
</div>
```

- **Célula vazia:** use um ponto, como em `"topo ."`.
- **Formato:** cada área precisa ser um retângulo. Um “L” invalida a declaração.

> [!atencao] A ordem do teclado continua a do HTML
>
> Mudar a posição na tela não muda a ordem do Tab nem a da leitura. Se a diferença confundir, ajuste o HTML.
