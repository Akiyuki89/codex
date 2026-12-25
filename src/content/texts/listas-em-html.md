> [!definicao]
>
> Uma lista reúne itens do mesmo tipo. Use `<ul>` quando **a ordem não importa** e `<ol>` quando **a ordem importa**. Cada item é um `<li>`.

## Não ordenada

```html-vivo
<ul>
  <li>Farinha</li>
  <li>Ovos</li>
  <li>Leite</li>
</ul>
```

Troque os itens de lugar: a lista de compras continua a mesma.

## Ordenada

```html-vivo
<ol>
  <li>Misture os ingredientes</li>
  <li>Sove a massa</li>
  <li>Asse por 40 minutos</li>
</ol>
```

O navegador numera sozinho. Se você incluir um passo no meio, os números se ajustam.

A numeração pode mudar:

- **`start="5"`:** começa do 5.
- **`reversed`:** conta de trás para a frente.
- **`type="A"`:** letras maiúsculas. Use `a` para minúsculas, `I` ou `i` para romanos.

```html-vivo
<ol type="I">
  <li>Introdução</li>
  <li>Desenvolvimento</li>
  <li>Conclusão</li>
</ol>
```

## Aninhada — uma lista dentro da outra

```html-vivo
<ol>
  <li>Preparar a massa</li>
  <li>Preparar o recheio
    <ul>
      <li>Picar a cebola</li>
      <li>Ralar o queijo</li>
    </ul>
  </li>
  <li>Assar</li>
</ol>
```

A lista de dentro fica **dentro do `<li>`** a que pertence, antes de ele fechar.

> [!nao] Lista solta entre itens
>
> ```html
> <ul>
>   <li>Recheio</li>
>   <ul>
>     <li>Cebola</li>
>   </ul>
> </ul>
> ```
>
> Dentro de `ul` e `ol`, só pode haver `<li>`.

## Menu também é lista

Um menu é uma lista de links. Com a marcação certa, o leitor de tela avisa “lista com 5 itens”, e a pessoa sabe o tamanho antes de percorrer. O CSS tira os marcadores e põe os itens lado a lado.
