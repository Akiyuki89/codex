> [!definicao]
>
> **JSON** é um jeito combinado de escrever dados em **texto**. Programas em linguagens diferentes o entendem. `JSON.stringify` transforma o objeto em texto, e `JSON.parse` transforma o texto em objeto.

> [!analogia] Móvel desmontado
>
> Um armário não passa pela porta. Você o **desmonta**, põe na caixa com a lista de peças e envia. Na outra casa, alguém **monta** de novo. O JSON é a caixa: só vão peças que cabem nela. Um ajudante (uma função) não pode ser dobrado e enviado.

```animacao
movel-desmontado-js
```

## Ida e volta

```js idaevolta.js
const pedido = { cliente: 'Léo', itens: ['uva', 'coco'], pago: true }

const texto = JSON.stringify(pedido)
console.log(typeof texto, texto)

const deVolta = JSON.parse(texto)
console.log(deVolta.itens[1])
```

O resultado:

```text saída
string {"cliente":"Léo","itens":["uva","coco"],"pago":true}
coco
```

Para ler melhor, peça recuo: o terceiro argumento é o número de espaços.

```js bonito.js
console.log(JSON.stringify({ cliente: 'Léo', itens: ['uva'] }, null, 2))
```

O resultado:

```text saída
{
  "cliente": "Léo",
  "itens": [
    "uva"
  ]
}
```

## As regras do texto

| Em JavaScript | Em JSON |
| --- | --- |
| `{ nome: 'Léo' }` | `{ "nome": "Léo" }`, sempre aspas duplas |
| Comentários | Proibidos |
| Vírgula no fim | Proibida |
| `undefined`, funções | Não existem |
| Data | Vira texto |

## O que se perde na viagem

```js perde.js
const original = {
  quando: new Date('2027-01-10T12:00:00Z'),
  nota: undefined,
  servir: () => 'oi',
  sabores: new Set(['uva']),
}

console.log(JSON.stringify(original))
```

O resultado:

```text saída
{"quando":"2027-01-10T12:00:00.000Z","sabores":{}}
```

A data virou texto, a nota e a função sumiram, e o `Set` chegou vazio. Converta antes: `[...conjunto]` para conjuntos.

Na volta, a data precisa ser montada. O segundo argumento do `parse` é uma função que passa por cada par:

```js revive.js
const texto = '{"cliente":"Léo","quando":"2027-01-10T12:00:00.000Z"}'

const p = JSON.parse(texto, (chave, valor) => (chave === 'quando' ? new Date(valor) : valor))
console.log(p.quando.getFullYear())
```

O resultado:

```text saída
2027
```

## Escolher o que vai

```js escolher.js
const usuario = { nome: 'Bia', senha: '123', cidade: 'Recife' }
console.log(JSON.stringify(usuario, ['nome', 'cidade']))
```

O resultado:

```text saída
{"nome":"Bia","cidade":"Recife"}
```

## Quando o texto está quebrado

```js quebrado.js
function lerJson(texto) {
  try {
    return JSON.parse(texto)
  } catch (erro) {
    console.log('JSON inválido:', erro.message)
    return null
  }
}

lerJson('{ nome: "Léo" }')
lerJson('<!doctype html>')
```

O resultado:

```text saída
JSON inválido: Expected property name or '}' in JSON at position 2 (line 1 column 3)
JSON inválido: Unexpected token '<', "<!doctype html>" is not valid JSON
```

A segunda mensagem é muito comum: você pediu dados, e o servidor respondeu com uma **página de erro**. O `<` que incomoda é o começo do HTML.

> [!atencao] Nunca use eval para ler JSON
>
> Existem exemplos antigos com `eval(texto)`. Isso **executa** o que vier, seja lá o que for. `JSON.parse` só lê dados.
