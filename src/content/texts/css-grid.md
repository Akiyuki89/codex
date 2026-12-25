> [!definicao]
>
> **Grid** divide um elemento em **linhas e colunas**. Você desenha a grade no pai, e os filhos ocupam as células na ordem do HTML.

```css-vivo
.grade {
  display: grid;
  grid-template-columns: 100px 1fr 2fr;
  gap: 8px;
}
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo redimensionar
<div class="grade">
  <div class="item">100px</div>
  <div class="item">1fr</div>
  <div class="item">2fr</div>
  <div class="item">4</div> <div class="item">5</div> <div class="item">6</div>
</div>
```

## A unidade fr

`fr` é uma **fração do espaço que sobra**, depois de descontar as medidas fixas e o `gap`. Acima, a terceira coluna recebe o dobro da segunda.

- **`repeat(3, 1fr)`:** três colunas iguais, sem repetir.
- **`minmax(100px, 1fr)`:** no mínimo 100 px, no máximo a fração.
- **`auto`:** do tamanho do conteúdo.

> [!nao] Usar 33.33% para três colunas
>
> A porcentagem não desconta o `gap`, e a grade passa da largura. O `fr` desconta.

> [!atencao] A coluna 1fr cresceu demais?
>
> `1fr` não fica menor que o conteúdo. Se um texto longo ou uma imagem estourar a grade, use `minmax(0, 1fr)`.

## Linhas

Elas aparecem sozinhas conforme os itens chegam. Para definir a altura das que surgem, use `grid-auto-rows: minmax(100px, auto)`. Para desenhar linhas fixas, `grid-template-rows`.

```css-vivo altura=220
.pagina {
  display: grid;
  grid-template-rows: auto 1fr auto;   /* topo, meio que estica, rodapé */
  min-height: 188px;
  gap: 6px;
}
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo
<div class="pagina">
  <header class="item">Topo</header>
  <main class="item">Conteúdo</main>
  <footer class="item">Rodapé</footer>
</div>
```

## Alinhar

| Propriedade | O que alinha |
| --- | --- |
| `justify-items` | O item dentro da célula, na horizontal |
| `align-items` | O item dentro da célula, na vertical |
| `justify-content` | As colunas dentro do contêiner |
| `align-content` | As linhas dentro do contêiner |
| `place-items` | Atalho para `align-items` e `justify-items` |

Em `gap: 10px 20px`, o primeiro valor é entre linhas, e o segundo, entre colunas. O nome antigo é `grid-gap`.
