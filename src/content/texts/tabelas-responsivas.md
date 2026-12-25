> [!definicao]
>
> Uma tabela responsiva continua **legível em tela pequena**, sem fazer a página inteira rolar para o lado.

`width: 100%` não resolve sozinho. As células encolhem até onde o texto deixa, e depois a tabela estoura a tela.

## Rolagem lateral — a saída mais simples

Só a tabela rola, e a página fica no lugar.

```html-vivo redimensionar
<div class="rolagem" tabindex="0" role="region" aria-label="Horários de ônibus">
  <table>
    <tr><th>Linha</th><th>Segunda a sexta</th><th>Sábado</th><th>Domingo</th></tr>
    <tr><td>Centro</td><td>a cada 10 min</td><td>a cada 20 min</td><td>a cada 30 min</td></tr>
    <tr><td>Praia</td><td>a cada 15 min</td><td>a cada 15 min</td><td>a cada 15 min</td></tr>
  </table>
</div>
```

```css-vivo
.rolagem { overflow-x: auto; }
td, th { white-space: nowrap; }
```

```css-oculto
table { border-collapse: collapse; width: 100%; }
th, td { padding: 10px 14px; border: 1px solid #b9c3cf; text-align: left; }
```

O `tabindex="0"` permite rolar com as setas do teclado, e o `aria-label` dá um nome à região.

Funciona com qualquer tabela e não muda o HTML dela. É o melhor ponto de partida.

## Virar cartões — com poucas colunas

```css-vivo
@media (max-width: 450px) {
  thead { display: none; }
  tr { display: block; margin-bottom: 12px; border: 1px solid #b9c3cf; }
  td { display: flex; justify-content: space-between; }
  td::before { content: attr(data-campo); font-weight: bold; }
}
```

```html-vivo redimensionar
<table>
  <thead><tr><th>Produto</th><th>Preço</th><th>Estoque</th></tr></thead>
  <tbody>
    <tr>
      <td data-campo="Produto">Bolo</td>
      <td data-campo="Preço">R$ 28</td>
      <td data-campo="Estoque">4</td>
    </tr>
    <tr>
      <td data-campo="Produto">Torta</td>
      <td data-campo="Preço">R$ 111</td>
      <td data-campo="Estoque">2</td>
    </tr>
  </tbody>
</table>
```

```css-oculto
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px 14px; text-align: left; }
```

Escolha **Celular** para ver a troca. O CSS lê o nome do campo no atributo `data-campo`.

> [!atencao] O custo dos cartões
>
> Ao mudar o `display`, a tabela pode deixar de ser anunciada como tabela por leitores de tela, e comparar linhas fica mais difícil. Prefira a rolagem quando a comparação for o principal.

> [!nao] Girar os títulos ou esconder colunas
>
> Texto na vertical é difícil de ler. E quem está no celular também precisa dos dados que você escondeu.
