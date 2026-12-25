```css-vivo
table { border-collapse: collapse; width: 100%; }
th, td { padding: 10px 12px; border-bottom: 1px solid #cbd5e1; text-align: start; }
th { background: #0f766e; color: white; }
tbody tr:nth-child(even) { background: #f1f5f9; }
tbody tr:hover { background: #ccfbf1; }

.numero { text-align: end; font-variant-numeric: tabular-nums; }
```

```html-oculto
<table><thead><tr><th scope="col">Produto</th><th scope="col">Estoque</th><th scope="col" class="numero">Preço</th></tr></thead><tbody><tr><td>Caderno</td><td>120</td><td class="numero">18,90</td></tr><tr><td>Caneta</td><td>940</td><td class="numero">3,50</td></tr><tr><td>Mochila</td><td>35</td><td class="numero">189,00</td></tr></tbody></table>
```

- **`border-collapse: collapse`:** sem ela, cada célula tem a própria borda, com um vão entre elas.
- **`tabular-nums`:** todos os algarismos com a mesma largura, então as casas se alinham.

## Cabeçalho que não some

`position: sticky` gruda o cabeçalho no topo da área que rola. Role a tabela:

```css-vivo
.rolagem { max-height: 170px; overflow: auto; }
thead th { position: sticky; top: 0; background: #0f766e; color: white; }
```

```html-oculto
<style>table{border-collapse:collapse;width:100%}th,td{padding:10px 12px;border-bottom:1px solid #cbd5e1;text-align:start}</style>
<div class="rolagem" tabindex="0" role="region" aria-label="Pedidos"><table><thead><tr><th>Pedido</th><th>Cliente</th></tr></thead><tbody><tr><td>101</td><td>Ana</td></tr><tr><td>102</td><td>Bia</td></tr><tr><td>103</td><td>Caio</td></tr><tr><td>104</td><td>Davi</td></tr><tr><td>105</td><td>Eva</td></tr><tr><td>106</td><td>Fábio</td></tr></tbody></table></div>
```

> [!atencao] Cuidado com a borda do cabeçalho
>
> Com `border-collapse: collapse`, a borda pode ficar para trás na rolagem. Troque por uma sombra: `box-shadow: 0 1px #cbd5e1`.

## No celular

> [!sim] O caminho mais seguro
>
> Um contêiner com `overflow-x: auto` em volta. A tabela rola de lado, sem perder nada. Com `tabindex="0"`, quem usa teclado também consegue rolar.

```css-vivo
.rolagem { overflow-x: auto; }
.rolagem table { min-width: 560px; }
```

```html-oculto redimensionar
<style>table{border-collapse:collapse}th,td{padding:10px 12px;border-bottom:1px solid #cbd5e1;text-align:start}</style>
<div class="rolagem" tabindex="0" role="region" aria-label="Vendas"><table><tr><th>Mês</th><th>Pedidos</th><th>Devoluções</th><th>Receita</th><th>Meta</th></tr><tr><td>Janeiro</td><td>1.204</td><td>31</td><td>R$ 84.200</td><td>R$ 80.000</td></tr><tr><td>Fevereiro</td><td>1.118</td><td>27</td><td>R$ 79.900</td><td>R$ 80.000</td></tr></table></div>
```

Transformar cada linha em cartão com `display: block` também é possível, mas pode fazer o leitor de tela deixar de anunciar que aquilo é uma tabela.
