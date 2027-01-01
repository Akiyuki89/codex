> [!definicao]
>
> Os métodos de texto aceitam regex. **`matchAll`** percorre **todas** as ocorrências, com os grupos de cada uma. **`replace`** troca o que encaixa por outro texto, que pode ser **calculado** por uma função.

> [!analogia] Achar e trocar as etiquetas
>
> A Bia precisa reajustar todos os preços escritos no cardápio. Ela passa o dedo pela folha, **para em cada preço**, faz a conta na cabeça e escreve o novo por cima. O resto do texto fica como está. O `replace` com função é esse dedo.

```animacao
trocar-as-etiquetas-js
```

## Extrair todos

```js extrair.js
const cardapio = 'uva: 8, coco: 9, menta: 7'

for (const achado of cardapio.matchAll(/(?<sabor>\w+): (?<preco>\d+)/g)) {
  const { sabor, preco } = achado.groups
  console.log(sabor, Number(preco), 'na posição', achado.index)
}
```

O resultado:

```text saída
uva 8 na posição 0
coco 9 na posição 8
menta 7 na posição 17
```

| Método | Devolve | Use para |
| --- | --- | --- |
| `regex.test(t)` | Sim ou não | Conferir |
| `t.match(regex)` | O primeiro, com grupos | Um só |
| `t.match(/…/g)` | Lista de textos, **sem** grupos | Lista rápida |
| `t.matchAll(/…/g)` | Todos, **com** grupos | Extrair dados |
| `t.search(regex)` | Posição ou -1 | Onde está |

## Trocar usando os pedaços

```js pedacos.js
const data = '10/01/2027 e 25/12/2027'

console.log(data.replace(/(\d{2})\/(\d{2})\/(\d{4})/g, '$3-$2-$1'))
console.log('Silva, Bia'.replace(/(?<sobre>\w+), (?<nome>\w+)/, '$<nome> $<sobre>'))
```

O resultado:

```text saída
2027-01-10 e 2027-12-25
Bia Silva
```

`$1` é o primeiro grupo, e `$<nome>`, o grupo com aquele nome.

## Trocar com uma função

```js funcao.js
const cardapio = 'uva: 8, coco: 9'

const novo = cardapio.replace(/\d+/g, (preco) => Number(preco) + 1)
console.log(novo)

const titulo = (t) => t.replace(/(^|\s)\p{L}/gu, (letra) => letra.toUpperCase())
console.log(titulo('sorveteria da áurea'))
```

O resultado:

```text saída
uva: 9, coco: 10
Sorveteria Da Áurea
```

A função é chamada **uma vez por ocorrência** e devolve o texto que entra no lugar.

## Receitas do dia a dia

```js receitas.js
const soNumeros = (t) => t.replace(/\D/g, '')
const telefone = (t) => soNumeros(t).replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3')
const espacos = (t) => t.trim().replace(/\s+/g, ' ')

const slug = (t) =>
  t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

console.log(telefone('81 98888-7777'))
console.log(espacos('  uva    com   coco '))
console.log(slug('Açaí com Limão & Maçã!'))
```

O resultado:

```text saída
(81) 98888-7777
uva com coco
acai-com-limao-maca
```

> [!atencao] replace sem g troca só a primeira
>
> `'a-b-c'.replace('-', ' ')` dá `a b-c`. Com texto comum, use `replaceAll`. Com regex, ponha `g`: `replaceAll` com uma regex sem `g` dá erro, de propósito.
