> [!definicao]
>
> Uma propriedade é **própria** quando está guardada no objeto. É **herdada** quando foi achada na cadeia de protótipos. Ao ler, as duas parecem iguais. Ao **perguntar se existe**, faz diferença.

> [!analogia] O que é meu e o que é emprestado
>
> "Você tem furadeira?" "Tenho", diz o Léo, pensando na do **pai**, que mora junto. Se a pergunta é "consegue pendurar o quadro?", tanto faz. Se é "**a furadeira é sua**? Posso levar?", a resposta muda.

```animacao
furadeira-emprestada-js
```

## As três perguntas

```js perguntas.js
const pote = { sabor: 'uva', nota: undefined }

console.log('sabor' in pote, Object.hasOwn(pote, 'sabor'))
console.log('toString' in pote, Object.hasOwn(pote, 'toString'))
console.log(pote.nota === undefined, Object.hasOwn(pote, 'nota'))
```

O resultado:

```text saída
true true
true false
true true
```

| Pergunta | Própria | Herdada | Existe com valor undefined |
| --- | --- | --- | --- |
| `'x' in obj` | Sim | Sim | Sim |
| `Object.hasOwn(obj, 'x')` | Sim | Não | Sim |
| `obj.x !== undefined` | Sim | Sim | **Não** |

## Onde isso vira defeito

Uma tabela de preços consultada com o que o usuário digitou:

```js tabela.js
const precos = { uva: 8, coco: 9 }

function preco(sabor) {
  return precos[sabor] ?? 'não temos'
}

console.log(preco('uva'))
console.log(preco('menta'))
console.log(preco('constructor'))
```

O resultado:

```text saída
8
não temos
[Function: Object]
```

Ninguém cadastrou "constructor", e veio uma **função**, emprestada do apoio de todos os objetos. Três correções:

```js corrigido.js
const precos = { uva: 8 }
const seguro = (s) => (Object.hasOwn(precos, s) ? precos[s] : 'não temos')
console.log(seguro('constructor'))

const mapa = new Map([['uva', 8]])
console.log(mapa.get('constructor') ?? 'não temos')

const limpo = { __proto__: null, uva: 8 }
console.log(limpo.constructor ?? 'não temos')
```

O resultado:

```text saída
não temos
não temos
não temos
```

Para chaves que vêm **de fora**, o `Map` é a melhor escolha.

## Percorrer

```js percorrer.js
const base = { loja: 'Bia' }
const pote = Object.create(base)
pote.sabor = 'uva'

const comIn = []
for (const k in pote) comIn.push(k)

console.log(comIn, Object.keys(pote))
```

O resultado:

```text saída
[ 'sabor', 'loja' ] [ 'sabor' ]
```

O `for...in` traz também o que é herdado. `Object.keys` só o próprio.

> [!nao] O nome antigo
>
> `obj.hasOwnProperty('x')` faz o mesmo, mas quebra se o objeto não tem apoio ou se alguém criou uma propriedade com esse nome. `Object.hasOwn` não tem esse problema.

> [!atencao] Cuidado com a chave __proto__
>
> Copiar chaves vindas de fora para dentro de um objeto, uma a uma, pode acabar mexendo no apoio de **todos** os objetos. Chama-se *prototype pollution*. Recuse `__proto__`, `constructor` e `prototype`, ou use `Map`.
