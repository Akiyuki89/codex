> [!definicao]
>
> São três atalhos que **guardam um valor com condição**. O mais útil é `??=`: "se ainda não houver nada aqui, ponha isto".

> [!analogia] O pote de reserva
>
> Regra da casa: "**se o pote de menta não existir, abra um novo**". Se já há um, não mexa. A Bia não abre pote por abrir: olha primeiro. O `??=` é essa olhada e essa ação em um gesto.

```animacao
pote-de-reserva-js
```

## Os três

```js tres.js
const loja = { volume: 0, nome: 'Bia' }

loja.cidade ??= 'Recife'
loja.volume ??= 50
loja.nome &&= loja.nome.toUpperCase()

console.log(loja)
```

O resultado:

```text saída
{ volume: 0, nome: 'BIA', cidade: 'Recife' }
```

- `cidade` faltava, então entrou.
- `volume` era zero, que **é um valor**, e ficou em paz.
- `nome` existia, então foi trocado pela versão em maiúsculas.

| Atalho | Por extenso |
| --- | --- |
| `a ??= b` | Se `a` é `null` ou `undefined`, `a = b` |
| `a \|\|= b` | Se `a` vale como não, `a = b` |
| `a &&= b` | Se `a` vale como sim, `a = b` |

## Agrupar em gavetas

O uso mais comum: criar a gaveta na primeira vez e usar a mesma depois.

```js agrupar.js
const vendas = [
  ['uva', 2],
  ['coco', 1],
  ['uva', 5],
]

const porSabor = {}
for (const [sabor, bolas] of vendas) {
  porSabor[sabor] ??= []
  porSabor[sabor].push(bolas)
}

console.log(porSabor)
```

O resultado:

```text saída
{ uva: [ 2, 5 ], coco: [ 1 ] }
```

Sem a linha do `??=`, o primeiro `push` daria erro: a gaveta ainda não existia.

## Guardar o que custou caro

```js caro.js
let cardapio

function pegarCardapio() {
  cardapio ??= buscar()
  return cardapio
}

function buscar() {
  console.log('(buscando, demora...)')
  return ['uva', 'coco']
}

pegarCardapio()
pegarCardapio()
console.log(pegarCardapio())
```

O resultado:

```text saída
(buscando, demora...)
[ 'uva', 'coco' ]
```

Três pedidos, **uma** busca. O lado direito só é calculado quando o esquerdo está vazio.

> [!atencao] Em opções vindas de fora, prefira ??=
>
> Com `||=`, um `false` ou um `0` escolhido pela pessoa seria trocado pelo padrão. Quase sempre o que você quer é `??=`.
