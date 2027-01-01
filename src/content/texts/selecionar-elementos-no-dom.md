> [!definicao]
>
> Para mexer em algo da página, primeiro é preciso **encontrá-lo**. `querySelector` recebe um seletor igual ao do CSS e devolve o **primeiro** elemento que combina. `querySelectorAll` devolve **todos**.

> [!analogia] Chamar na sala de aula
>
> "**Léo!**" chama um, pelo nome: é o `#id`. "Quem está de **camiseta azul**?" chama um grupo: é a `.classe`. "O **primeiro da fila da janela**" descreve a posição. Se ninguém atende, não adianta entregar a prova na mão de ninguém.

```animacao
chamada-na-sala-js
```

## Os seletores do dia a dia

```html lista.html
<ul id="cardapio">
  <li class="item novo" data-preco="8">uva</li>
  <li class="item" data-preco="9">coco</li>
  <li class="item esgotado" data-preco="7">menta</li>
</ul>

<script>
  const ver = (s) => console.log(s, '→', document.querySelector(s)?.textContent ?? 'nada')

  ver('#cardapio li')
  ver('.novo')
  ver('li:last-child')
  ver('[data-preco="9"]')
  ver('li:not(.novo):not(.esgotado)')
  ver('.pistache')
</script>
```

O resultado:

```text saída
#cardapio li → uva
.novo → uva
li:last-child → menta
[data-preco="9"] → coco
li:not(.novo):not(.esgotado) → coco
.pistache → nada
```

## Vários de uma vez

```html varios.html
<ul>
  <li>uva</li>
  <li>coco</li>
</ul>
<script>
  const itens = document.querySelectorAll('li')

  itens.forEach((li) => console.log(li.textContent))
  console.log(Array.isArray(itens), typeof itens.map)
  console.log([...itens].map((li) => li.textContent.toUpperCase()))
</script>
```

O resultado:

```text saída
uva
coco
false undefined
[UVA, COCO]
```

O que volta é uma **NodeList**: parece lista, aceita `forEach` e `for...of`, e não tem `map` nem `filter`. Os três pontos resolvem.

## O erro mais comum do DOM

```html nulo.html
<script>
  document.querySelector('#botao').textContent = 'Comprar'
</script>
<button id="botao"></button>
```

O resultado:

```text saída
[erro] Uncaught TypeError: Cannot set properties of null (setting 'textContent')
```

"Propriedade de **null**" quer dizer: o seletor não achou nada. As causas, em ordem de frequência: o script rodou **antes** do elemento existir, faltou o `#` ou o `.`, ou há erro de digitação.

## Procurar dentro, e procurar acima

```html perto.html
<div class="cartao"><p>uva</p><button>Comprar</button></div>
<script>
  const botao = document.querySelector('button')
  const cartao = botao.closest('.cartao')

  console.log(cartao.querySelector('p').textContent)
  console.log(botao.matches('.cartao button'))
</script>
```

O resultado:

```text saída
uva
true
```

`closest` **sobe** até achar. `elemento.querySelector` procura só **dentro** dele. `matches` pergunta se ele combina com um seletor.

| Método | Volta | Observação |
| --- | --- | --- |
| `querySelector(s)` | Um ou `null` | O mais usado |
| `querySelectorAll(s)` | Lista parada | Uma foto do momento |
| `getElementById('x')` | Um ou `null` | Sem o `#` |
| `getElementsByClassName('x')` | Lista **viva** | Muda sozinha enquanto você percorre |

> [!nao] Um id vira nome global
>
> `<ul id="lista">` cria sozinho uma variável `lista` no navegador. Os exemplos curtos destas páginas aproveitam isso. Em um projeto, não conte com ela: se alguém criar outra `lista`, o atalho some. Use `querySelector`.

> [!atencao] Uma lista viva no meio de um laço
>
> Ao remover itens de um `getElementsBy…` dentro de um `for`, a lista encolhe e você pula metade. `querySelectorAll` não tem esse problema.
