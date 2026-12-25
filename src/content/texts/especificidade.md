> [!definicao]
>
> **Especificidade** é o peso de um seletor. Quando duas regras disputam a mesma propriedade, a de seletor mais pesado vence.

## A conta em três colunas

| Coluna | Conta |
| --- | --- |
| A | Ids: `#topo` |
| B | Classes, atributos e pseudo-classes: `.menu`, `[type]`, `:hover` |
| C | Elementos e pseudo-elementos: `p`, `::before` |

| Seletor | A | B | C |
| --- | --- | --- | --- |
| `p` | 0 | 0 | 1 |
| `nav a:hover` | 0 | 1 | 2 |
| `.menu .link` | 0 | 2 | 0 |
| `#topo` | 1 | 0 | 0 |
| `*` e `:where(…)` | 0 | 0 | 0 |

Compare a coluna A. Se empatar, a B. Se empatar, a C. Se tudo empatar, vence a regra que **vem por último**.

```css-vivo
#preco  { color: green; }         /* 1-0-0: vence */
p.valor { color: red; }           /* 0-1-1 */
.valor  { color: blue; }          /* 0-1-0 */
```

```html-vivo
<p id="preco" class="valor">Qual é a minha cor?</p>
```

> [!atencao] As colunas não se somam
>
> Onze classes não vencem um id: `0-11-0` perde para `1-0-0`. A conta “id vale 100, classe vale 10” ajuda no começo, mas dá a resposta errada nesses casos.

## O style e o !important

- **Atributo `style`:** vence qualquer seletor do arquivo.
- **`!important`:** vence até o `style`. Entre dois `!important`, volta a valer o peso.

> [!nao] Responder a um !important com outro
>
> Cada um obriga o próximo a ser ainda mais forte, e ninguém mais consegue mudar nada.

> [!sim] Para não brigar com o peso
>
> - Use uma classe só por seletor
> - Não use id no CSS
> - Separe base, componentes e utilitários com [`@layer`](/conceitos/camadas-da-cascata)

No DevTools, passe o mouse sobre o seletor para ver o peso dele.
