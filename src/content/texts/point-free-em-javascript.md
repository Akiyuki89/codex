> [!definicao]
>
> Escrever em estilo **point-free** é montar ou passar funções **sem escrever o nome do dado** que elas vão receber. Em vez de `nomes.map((n) => arrumar(n))`, escreve-se `nomes.map(arrumar)`. "Point", aqui, é a palavra da matemática para o argumento.

> [!analogia] A plaquinha na esteira
>
> Na cozinha há uma esteira de potes. Você pode pôr uma pessoa que pega cada pote, lê o rótulo e o entrega à máquina de tampar. Ou pode encostar a **máquina direto na esteira**. Sem intermediário, fica mais limpo. Só que o intermediário às vezes fazia algo útil: entregava **só o pote**, e não o pote com a etiqueta de preço e a nota fiscal grudadas.

```animacao
maquina-na-esteira-js
```

## Com e sem o argumento

```js dois.js
const arrumar = (t) => t.trim().toLowerCase()
const nomes = [' ANA', 'Rui ']

console.log(nomes.map((n) => arrumar(n)))
console.log(nomes.map(arrumar))
```

O resultado:

```text saída
[ 'ana', 'rui' ]
[ 'ana', 'rui' ]
```

A seta `(n) => arrumar(n)` só repassava o valor. Tirá-la não perdeu nada.

## Onde ele ajuda

Quando as funções têm **bons nomes**, a linha vira uma frase:

```js frase.js
const temEstoque = (s) => s.estoque > 0
const nome = (s) => s.nome

const sabores = [
  { nome: 'uva', estoque: 3 },
  { nome: 'coco', estoque: 0 },
]

console.log(sabores.filter(temEstoque).map(nome))
console.log(['8', '', '12'].filter(Boolean).map(Number))
```

O resultado:

```text saída
[ 'uva' ]
[ 8, 12 ]
```

`filter(Boolean)` é uma expressão que você vai encontrar em muito código: joga fora tudo que vale como falso.

## Onde ele morde: argumentos a mais

O `map` entrega **três** coisas à sua função: o item, a posição e a lista. Com a seta, você escolhia só a primeira. Sem ela, a função recebe todas:

```js parseint.js
console.log(['10', '10', '10'].map(parseInt))
console.log(['10', '10', '10'].map((t) => parseInt(t, 10)))
```

O resultado:

```text saída
[ 10, NaN, 2 ]
[ 10, 10, 10 ]
```

O `parseInt` aceita um segundo argumento, a **base** da numeração. Ele recebeu a posição no lugar:

| Chamada que o map fez | O que o parseInt entendeu | Deu |
| --- | --- | --- |
| `parseInt('10', 0)` | Base 0: decida você | 10 |
| `parseInt('10', 1)` | Base 1 não existe | NaN |
| `parseInt('10', 2)` | Número binário | 2 |

E há um perigo mais quieto: uma função que hoje aceita um argumento pode ganhar um segundo na próxima versão da biblioteca. O seu código muda de comportamento sem você tocar nele.

## Onde ele morde: o this

```js this.js
const caixa = {
  taxa: 2,
  total(preco) {
    return preco + this.taxa
  },
}

try {
  console.log([10, 20].map(caixa.total))
} catch (erro) {
  console.log(erro.name + ':', erro.message)
}

console.log([10, 20].map((p) => caixa.total(p)))
```

```text saída
TypeError: Cannot read properties of undefined (reading 'taxa')
[ 12, 22 ]
```

`caixa.total` sem parênteses é só a função, arrancada do objeto. Ela não sabe mais de qual caixa veio.

## Quando vira enigma

```js enigma.js
const pipe = (...fs) => (v) => fs.reduce((a, f) => f(a), v)
const prop = (chave) => (obj) => obj[chave]
const maiorQue = (min) => (n) => n > min

const a = pipe(prop('itens'), prop('length'), maiorQue(2))
const temMuitosItens = (pedido) => pedido.itens.length > 2

const pedido = { itens: ['uva', 'coco', 'menta'] }
console.log(a(pedido), temMuitosItens(pedido))
```

O resultado:

```text saída
true true
```

As duas fazem o mesmo. A segunda se entende de primeira, e a primeira exige montar o caminho de cabeça. Point-free é um **resultado** de bons nomes, e não uma meta.

```ramos
Posso tirar a seta?
A função recebe exatamente um argumento, e é sua -> Sim
Ela aceita um segundo argumento opcional -> Deixe a seta
É um método de objeto -> Deixe a seta, ou use bind
Quem lê vai precisar parar para entender -> Deixe a seta
```

> [!atencao] Mais curto não é mais claro
>
> Tirar a seta economiza oito letras. Se custar meio minuto a cada pessoa que lê, foi um mau negócio.
