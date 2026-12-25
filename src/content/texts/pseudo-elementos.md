> [!definicao]
>
> Um **pseudo-elemento** é uma parte do elemento que não tem tag própria: a primeira letra, o marcador da lista ou um espaço antes e depois do conteúdo.

A **pseudo-classe** (`:hover`) escolhe o elemento em um estado. O **pseudo-elemento** (`::before`) escolhe um **pedaço** dele. Por isso os dois-pontos duplos.

## before e after

Criam uma caixa dentro do elemento, no começo e no fim. A propriedade `content` é obrigatória.

```css-vivo
.novo::after {
  content: "novo";
  margin-left: 8px;
  padding: 2px 8px;
  border-radius: 99px;
  background: #7c3aed;
  color: white;
  font-size: 0.75rem;
}

.titulo::before {
  content: "";            /* vazio: só um enfeite */
  display: block;
  width: 40px;
  height: 4px;
  background: #0f766e;
}
```

```html-vivo
<h3 class="titulo">Relatórios</h3>
<p class="novo">Exportar em PDF</p>
```

## Os outros mais usados

| Pseudo-elemento | O que pega |
| --- | --- |
| `::first-letter` | A primeira letra de um bloco |
| `::first-line` | A primeira linha, que muda conforme a largura |
| `::marker` | O ponto ou número da lista |
| `::placeholder` | O texto de exemplo do campo |
| `::selection` | O texto que a pessoa selecionou |
| `::backdrop` | O fundo atrás de um `<dialog>` |

```css-vivo
p::first-letter { font-size: 2.5em; font-weight: bold; color: #0f766e; }
li::marker      { color: #7c3aed; font-weight: bold; }
::selection     { background: #fde68a; }
```

```html-oculto
<p>Era uma vez um parágrafo com a primeira letra bem grande.</p><ol><li>Selecione este texto</li><li>Olhe o número da lista</li></ol>
```

> [!atencao] Onde eles não funcionam
>
> `::before` e `::after` não aparecem em `<img>`, `<input>` e `<br>`, que não têm conteúdo próprio, nem em formas dentro de um SVG. Coloque-os em um elemento em volta.

> [!nao] Texto importante no content
>
> Ele não faz parte do documento: não dá para selecionar com o mouse, e a leitura por leitores de tela varia. Para um enfeite que não deve ser lido, use o texto alternativo vazio: `content: "★" / "";`.
