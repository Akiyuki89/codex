> [!definicao]
>
> `<th>` marca as células que **dão nome** a uma coluna ou a uma linha. `<caption>` dá **título** à tabela inteira.

```html-vivo
<table>
  <caption>Horário de funcionamento</caption>
  <thead>
    <tr>
      <td></td>
      <th scope="col">Abre</th>
      <th scope="col">Fecha</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Sábado</th><td>7h</td><td>18h</td></tr>
    <tr><th scope="row">Domingo</th><td>8h</td><td>13h</td></tr>
  </tbody>
</table>
```

```css-oculto
table { border-collapse: collapse; }
th, td { padding: 8px 14px; border: 1px solid #b9c3cf; text-align: left; }
caption { padding-bottom: 8px; font-weight: bold; text-align: left; }
th { background: #eaf7f3; }
```

## O que o scope faz

- **`scope="col"`:** este título vale para a **coluna** abaixo.
- **`scope="row"`:** este título vale para a **linha** ao lado.

Quem enxerga cruza linha e coluna com os olhos. Quem usa leitor de tela ouve uma célula de cada vez. Com o `scope`, ao chegar em “13h”, a pessoa ouve **“Domingo, Fecha, 13h”**.

## caption

Vem **logo depois** da abertura de `<table>`. Diz do que a tabela trata antes de a pessoa entrar nela, e o CSS pode colocá-lo embaixo, com `caption-side: bottom`.

> [!nao] Negrito no lugar de th
>
> `<td><b>Preço</b></td>` parece um título, mas para o navegador é um dado qualquer. A ligação com a coluna se perde.

> [!atencao] Canto vazio
>
> A célula do canto, sem título, é um `<td>` vazio. Um `<th>` sem texto seria anunciado como um título em branco.
