> [!definicao]
>
> No estilo **imperativo**, você escreve **como** fazer: cada passo, na ordem. No **declarativo**, escreve **o que** quer, e alguém por baixo decide os passos. SQL, HTML e CSS são declarativos. Um `for` com contador é imperativo.

> [!analogia] O táxi
>
> Dá para dizer ao motorista: "siga reto, na segunda vire à direita, no posto vire à esquerda". Isso é **imperativo**: você conhece o caminho e manda em cada curva. Ou dá para dizer: "para a Sorveteria da Bia, por favor". Isso é **declarativo**: ele escolhe a rota, e pode até desviar de uma obra que você nem sabia que existia.

```animacao
taxi-ate-a-sorveteria-js
```

## A mesma pergunta, dos dois jeitos

Quais clientes já pagaram um pedido acima de 10 reais?

```js dois.js
const pedidos = [
  { cliente: 'Léo', valor: 20, pago: true },
  { cliente: 'Ana', valor: 8, pago: true },
  { cliente: 'Rui', valor: 30, pago: false },
  { cliente: 'Eva', valor: 15, pago: true },
]

const a = []
for (let i = 0; i < pedidos.length; i++) {
  if (pedidos[i].pago && pedidos[i].valor > 10) {
    a.push(pedidos[i].cliente)
  }
}

const b = pedidos.filter((p) => p.pago && p.valor > 10).map((p) => p.cliente)

console.log(a, b)
```

O resultado:

```text saída
[ 'Léo', 'Eva' ] [ 'Léo', 'Eva' ]
```

Na primeira, seus olhos seguem um contador, uma lista que cresce e duas chaves que se fecham. Na segunda, a frase é: "filtre os pagos acima de 10, pegue o cliente".

## Na tela também

O jeito imperativo diz ao navegador cada mudança. O declarativo descreve a tela **para um estado**, e alguém acerta as diferenças:

```js tela.js
const desenhar = ({ itens, aberto }) =>
  aberto
    ? `<ul>${itens.map((i) => `<li>${i}</li>`).join('')}</ul>`
    : '<p>Fechado</p>'

console.log(desenhar({ itens: ['uva', 'coco'], aberto: true }))
console.log(desenhar({ itens: ['uva', 'coco'], aberto: false }))
```

O resultado:

```text saída
<ul><li>uva</li><li>coco</li></ul>
<p>Fechado</p>
```

Não existe aqui "se estava aberto e agora fechou, remova a lista e crie um parágrafo". Essa é a ideia central do React, do Vue e do Svelte.

## O imperativo não some: ele desce

Por baixo de `filter` existe um laço. Dá para ver escrevendo o seu:

```js filtrar.js
function filtrar(lista, passa) {
  const nova = []
  for (const item of lista) {
    if (passa(item)) nova.push(item)
  }
  return nova
}

console.log(filtrar([5, 12, 20], (n) => n > 10))
```

O resultado:

```text saída
[ 12, 20 ]
```

Criar código declarativo é isto: esconder os passos em uma função com um **bom nome**.

## Quando o imperativo é melhor

```js parar.js
const vendas = [10, 25, 40, 5, 60]
const meta = 70

let soma = 0
let dia = 0
for (const v of vendas) {
  soma += v
  dia++
  if (soma >= meta) break
}

console.log(`Meta batida no dia ${dia}, com ${soma}`)
```

O resultado:

```text saída
Meta batida no dia 3, com 75
```

Com `reduce` daria para fazer, mas ele iria até o fim da lista e o código ficaria mais torto. Parar no meio, acompanhar dois valores ao mesmo tempo, esperar um `await`: o laço conta melhor essa história.

| | Imperativo | Declarativo |
| --- | --- | --- |
| Você escreve | Os passos | O resultado |
| Exemplos | `for`, `if`, `push` | `map`, SQL, CSS, JSX |
| Ponto forte | Controle fino | Leitura e manutenção |
| Ponto fraco | O objetivo se perde nos detalhes | O custo fica escondido |

```ramos
Qual estilo neste trecho?
Transformar, escolher ou somar uma lista -> declarativo
Parar antes do fim, ou esperar por cada item -> laço
Precisa de cada milissegundo, e você mediu -> laço
A regra aparece em vários lugares -> dê um nome a ela em uma função
```

> [!atencao] Uma corrente de vinte métodos também é ilegível
>
> Declarativo não quer dizer "tudo em uma linha". Se a corrente passou de quatro ou cinco elos, guarde um resultado do meio em uma variável com nome. O nome explica o que a linha não consegue.
