> [!definicao]
>
> Uma tabela organiza **dados em linhas e colunas**. Ela se escreve linha por linha: `<table>` contém `<tr>`, e cada `<tr>` contém as células, `<th>` ou `<td>`.

```html-vivo
<table>
  <thead>
    <tr><th>Produto</th><th>Preço</th></tr>
  </thead>
  <tbody>
    <tr><td>Pão francês</td><td>R$ 1</td></tr>
    <tr><td>Bolo de fubá</td><td>R$ 28</td></tr>
  </tbody>
  <tfoot>
    <tr><td>Total</td><td>R$ 29</td></tr>
  </tfoot>
</table>
```

```css-vivo
table { border-collapse: collapse; }
th, td { padding: 8px 14px; border: 1px solid #b9c3cf; text-align: left; }
tfoot { font-weight: bold; }
```

- **`<tr>`:** uma linha (*table row*).
- **`<th>`:** uma célula de **título** (*table header*).
- **`<td>`:** uma célula de **dado** (*table data*).
- **`<thead>`:** a parte dos títulos. É repetida em cada folha na impressão.
- **`<tbody>`:** os dados. Pode haver mais de um, para formar grupos.
- **`<tfoot>`:** o rodapé, com totais.

As colunas não são escritas: elas surgem da **posição** das células. Por isso, toda linha precisa ter a mesma quantidade.

## Quando usar

> [!sim] Dados que se comparam
>
> Preços, horários, resultados, planilhas. Se faz sentido no Excel, faz sentido em uma tabela.

> [!nao] Montar o layout da página
>
> Nos anos 1990, sites inteiros eram tabelas dentro de tabelas. Hoje isso atrapalha o celular e o leitor de tela. Para colunas, use Flexbox ou Grid.

> [!atencao] Atributos que não se usam mais
>
> `border`, `cellpadding`, `cellspacing` e `align` são obsoletos. A aparência vai para o [CSS](/conceitos/estilizacao-de-tabelas).
