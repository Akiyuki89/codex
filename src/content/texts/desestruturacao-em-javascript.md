> [!definicao]
>
> **Desestruturar** é abrir um objeto ou uma lista e guardar os pedaços em variáveis, tudo em uma linha. O lado esquerdo **imita o formato** do que está à direita.

> [!analogia] Desfazer as compras
>
> A sacola chega com uva, calda e guardanapos. Você não anda com a sacola pela cozinha dizendo "sacola ponto uva". Abre, e **cada coisa vai para o seu lugar**. A desestruturação é esse gesto: uma linha, e os itens já têm nome próprio.

```animacao
desfazer-as-compras-js
```

## De um objeto: pelo nome

```js objeto.js
const pedido = { cliente: 'Léo', sabor: 'uva', bolas: 2 }

const { cliente, bolas } = pedido
console.log(cliente, bolas)
```

O resultado:

```text saída
Léo 2
```

O mesmo que escrever `const cliente = pedido.cliente` e `const bolas = pedido.bolas`. A ordem não importa: vale o **nome**.

## De uma lista: pela posição

```js lista.js
const podio = ['Ana', 'Rui', 'Eva']

const [ouro, prata] = podio
const [, , bronze] = podio
console.log(ouro, prata, bronze)
```

O resultado:

```text saída
Ana Rui Eva
```

Aqui o nome é você quem inventa. As vírgulas vazias pulam posições.

## Renomear, padrão e resto

```js extras.js
const config = { tema: 'claro', volume: 0, idioma: 'pt' }

const { tema: cor, brilho = 80, ...resto } = config
console.log(cor, brilho, resto)
```

O resultado:

```text saída
claro 80 { volume: 0, idioma: 'pt' }
```

| Escrita | Faz |
| --- | --- |
| `{ tema: cor }` | Pega `tema` e guarda com o nome `cor` |
| `{ brilho = 80 }` | Usa 80 se vier `undefined` |
| `{ ...resto }` | Recolhe o que sobrou |
| `{ cliente: { nome } }` | Entra em um objeto de dentro |

## Os três lugares em que você mais vai ver

```js lugares.js
function resumo({ cliente, bolas = 1 }) {
  return `${cliente}: ${bolas}`
}
console.log(resumo({ cliente: 'Ana' }))

for (const [sabor, preco] of Object.entries({ uva: 8, coco: 9 })) {
  console.log(sabor, preco)
}

let a = 1
let b = 2
;[a, b] = [b, a]
console.log(a, b)
```

O resultado:

```text saída
Ana: 1
uva 8
coco 9
2 1
```

O último troca dois valores sem precisar de uma terceira variável. Repare no `;` na frente: sem ele, o colchete gruda na linha de cima.

## Quando não há o que abrir

```js erro.js
const { nome } = null
```

O resultado:

```text saída
TypeError: Cannot destructure property 'nome' of 'null' as it is null.
```

Se o objeto pode não vir, ofereça um vazio: `const { nome } = cliente ?? {}`.

> [!atencao] Não desça cinco andares
>
> `const { a: { b: { c: { d } } } } = x` é mais difícil de ler do que `x.a.b.c.d`, e quebra se faltar um degrau. Um ou dois níveis é o limite do conforto.
