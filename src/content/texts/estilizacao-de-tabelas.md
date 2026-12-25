> [!definicao]
>
> Por padrão, uma tabela não tem bordas e as células ficam coladas. Com poucas linhas de **CSS**, ela fica fácil de ler.

```css-vivo
table { width: 100%; border-collapse: collapse; }

th, td {
  padding: 10px 14px;
  border-bottom: 1px solid #d5dce4;
  text-align: left;
}

thead th { background: #17324d; color: #fff; }

tbody tr:nth-child(even) { background: #f2f6fa; }
tbody tr:hover { background: #d8f5ee; }

.numero { text-align: right; font-variant-numeric: tabular-nums; }
```

```html-vivo
<table>
  <thead>
    <tr><th>Produto</th><th class="numero">Preço</th></tr>
  </thead>
  <tbody>
    <tr><td>Pão francês</td><td class="numero">1,10</td></tr>
    <tr><td>Bolo de fubá</td><td class="numero">28,00</td></tr>
    <tr><td>Torta de limão</td><td class="numero">111,00</td></tr>
  </tbody>
</table>
```

## O que cada parte resolve

- **`border-collapse`:** `collapse` une as bordas vizinhas em uma só. Sem ele, cada célula tem a sua, e a linha sai dupla.
- **`padding`:** o espaço dentro da célula. Substitui o antigo `cellpadding`.
- **`:nth-child(even)`:** pinta as linhas pares e ajuda o olho a não se perder.
- **`:hover`:** realça a linha sob o mouse.
- **`tabular-nums`:** dá a mesma largura a todos os algarismos. As casas ficam alinhadas.

> [!sim] Texto à esquerda, número à direita
>
> Com os números à direita, unidade fica embaixo de unidade, e a comparação é imediata.

> [!nao] Uma classe em cada linha
>
> Marcar `<tr class="par">` à mão quebra quando alguém insere ou ordena uma linha. O seletor faz essa conta sozinho.

## Cabeçalho que não some

Em uma tabela longa, prenda os títulos no topo:

```css
thead th { position: sticky; top: 0; }
```
