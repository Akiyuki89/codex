O combinador fica **entre dois seletores** e diz qual é a relação entre eles.

| Combinador | Exemplo | Pega |
| --- | --- | --- |
| Espaço | `nav a` | Todo link dentro do `nav`, em qualquer nível |
| `>` | `ul > li` | Só os filhos diretos |
| `+` | `h2 + p` | O `p` imediatamente depois do `h2` |
| `~` | `h2 ~ p` | Todos os `p` irmãos que vêm depois do `h2` |

## Descendente ou filho direto?

```css-vivo
.a strong   { background: #bbf7d0; }   /* qualquer nível */
.b > strong { background: #fde68a; }   /* só filho direto */
```

```html-vivo
<div class="a">
  <strong>filho</strong> <p>texto com <strong>neto</strong></p>
</div>
<div class="b">
  <strong>filho</strong> <p>texto com <strong>neto</strong></p>
</div>
```

Na segunda caixa, o neto não muda: ele está dentro do `<p>`, e não direto no `div`.

## Irmãos

```css-vivo
h3 + p { font-weight: bold; }       /* só o primeiro depois do título */
h3 ~ p { color: #0f766e; }          /* todos os que vêm depois */
```

```html-vivo
<p>Antes do título: nada muda.</p>
<h3>Título</h3>
<p>Logo depois.</p>
<p>Mais adiante.</p>
```

> [!atencao] Só para a frente
>
> `+` e `~` nunca pegam um elemento que vem **antes**. Para isso, use [`:has()`](/conceitos/seletor-has).

## Um uso clássico — espaço entre itens

`.lista > * + *` pega todos os filhos, menos o primeiro. É uma forma de dar espaço só **entre** os itens.

```css
.lista > * + * { margin-top: 16px; }
```

Em um contêiner Flexbox ou Grid, a propriedade `gap` faz o mesmo com menos esforço.
