> [!definicao]
>
> **Symbol** é um dos sete tipos primitivos do JavaScript. Cada `Symbol()` criado é **único**: não é igual a nenhum outro, nem a um com a mesma descrição. Serve principalmente como **chave de propriedade** que ninguém mais pode repetir sem querer.

> [!analogia] As chaves do hotel
>
> Duas chaves do hotel podem ter a mesma plaquinha, escrita "quarto de hóspedes". Cada uma abre **a sua porta**, e só ela. A plaquinha ajuda o dono a se lembrar, e não faz a chave. Quem quiser abrir aquela porta precisa da chave **na mão**: escrever outra plaquinha igual não adianta.

```animacao
chaves-do-hotel-js
```

## Nunca iguais

```js unico.js
const a = Symbol('pote')
const b = Symbol('pote')

console.log(a === b, a === a)
console.log(typeof a, a.toString(), a.description)
```

O resultado:

```text saída
false true
symbol Symbol(pote) pote
```

Note que não há `new`. `Symbol('pote')` é uma função que fabrica um valor.

## Como chave de objeto

Você recebe um objeto de outra pessoa e quer pendurar nele uma anotação sua. Com um texto, pode **apagar** algo que já existia:

```js chave.js
const cliente = { nome: 'Léo', id: 7 }

const id = Symbol('id interno')
cliente[id] = 'marcado pela Bia'

console.log(cliente.id, cliente[id])
console.log(cliente)
```

O resultado:

```text saída
7 marcado pela Bia
{ nome: 'Léo', id: 7, Symbol(id interno): 'marcado pela Bia' }
```

As duas convivem. Os **colchetes** são obrigatórios: `cliente.id` é a chave de texto "id", e `cliente[id]` é a chave guardada na variável.

## Quase invisível

```js invisivel.js
const marca = Symbol('marca')
const pote = { sabor: 'uva', [marca]: 'conferido' }

console.log(Object.keys(pote), JSON.stringify(pote))
for (const chave in pote) console.log('for...in viu', chave)

console.log(Object.getOwnPropertySymbols(pote))
console.log({ ...pote }[marca])
```

O resultado:

```text saída
[ 'sabor' ] {"sabor":"uva"}
for...in viu sabor
[ Symbol(marca) ]
conferido
```

| Enxerga o Symbol? | |
| --- | --- |
| `Object.keys`, `entries`, `for...in` | Não |
| `JSON.stringify` | Não |
| `Object.getOwnPropertySymbols`, `Reflect.ownKeys` | Sim |
| Spread e `Object.assign` | Sim, copiam |
| `console.log` | Sim |

Isso é útil para bibliotecas: elas guardam coisas nos seus objetos sem atrapalhar os seus laços. Mas **não é segurança**. Para esconder de verdade, use campos `#privados`.

## Como lista de opções

```js opcoes.js
const Status = Object.freeze({
  ABERTO: Symbol('aberto'),
  PRONTO: Symbol('pronto'),
})

function avisar(status) {
  if (status === Status.PRONTO) return 'Pode retirar!'
  if (status === Status.ABERTO) return 'Ainda no preparo'
  throw new Error(`status desconhecido: ${String(status)}`)
}

console.log(avisar(Status.PRONTO))
try {
  avisar('pronto')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
Pode retirar!
status desconhecido: pronto
```

Com textos, `'pronto'` passaria. Com Symbols, só quem usa `Status.PRONTO` acerta. Em compensação, eles **não viajam** em JSON nem entram no banco. Se o valor precisa sair do programa, use textos.

## Não vira texto sozinho

```js texto.js
const s = Symbol('pote')
try {
  console.log('Symbol: ' + s)
} catch (erro) {
  console.log(erro.message)
}
console.log(`Symbol: ${s.description}`)
```

O resultado:

```text saída
Cannot convert a Symbol value to a string
Symbol: pote
```

É uma proteção: se ele virasse texto sem aviso, você usaria a chave errada e não perceberia.

```ramos
Que tipo de chave usar?
Uma propriedade comum do objeto -> texto
Pendurar algo em um objeto que não é seu -> Symbol, ou um WeakMap
Esconder dentro da sua classe -> campo privado com #
Participar de um acordo da linguagem -> um Symbol conhecido, como Symbol.iterator
```

> [!atencao] Perdeu a variável, perdeu a chave
>
> Escrever `cliente[Symbol('id interno')]` cria um Symbol **novo** e devolve `undefined`. Guarde o Symbol em uma constante e exporte-a para quem precisar.
