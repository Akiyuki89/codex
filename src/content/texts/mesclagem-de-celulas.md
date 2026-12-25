> [!definicao]
>
> Mesclar é fazer **uma célula ocupar o lugar de várias**. `colspan` se estende por colunas, para o lado. `rowspan` se estende por linhas, para baixo.

## colspan — para o lado

```html-vivo
<table>
  <tr>
    <th colspan="2" scope="colgroup">Contato</th>
    <th scope="col">Cidade</th>
  </tr>
  <tr>
    <td>Ana</td>
    <td>(13) 3333-0000</td>
    <td>Santos</td>
  </tr>
</table>
```

```css-oculto
table { border-collapse: collapse; }
th, td { padding: 8px 14px; border: 1px solid #b9c3cf; text-align: left; }
[colspan], [rowspan] { background: #d8f5ee; }
```

A primeira linha tem **duas** células no código, mas ocupa três colunas: 2 + 1.

## rowspan — para baixo

```html-vivo
<table>
  <tr>
    <th scope="col">Turno</th>
    <th scope="col">Horário</th>
  </tr>
  <tr>
    <th rowspan="2" scope="rowgroup">Manhã</th>
    <td>7h às 9h</td>
  </tr>
  <tr>
    <td>9h às 11h</td>
  </tr>
</table>
```

```css-oculto
table { border-collapse: collapse; }
th, td { padding: 8px 14px; border: 1px solid #b9c3cf; text-align: left; }
[colspan], [rowspan] { background: #d8f5ee; }
```

A última linha tem **uma** célula só, porque o lugar da outra já está ocupado pela de cima.

> [!sim] A conta que evita erros
>
> Em cada linha, some as células, os `colspan` e as que descem de cima por `rowspan`. O total tem de ser igual em todas. Se der diferente, a tabela entorta.

> [!atencao] Use com moderação
>
> Cada mesclagem dificulta a leitura em voz alta e a adaptação ao celular. Se a tabela ficou confusa, divida-a em duas.
