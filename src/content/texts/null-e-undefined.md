> [!definicao]
>
> **`undefined`** quer dizer "ninguém pôs valor aqui". **`null`** quer dizer "eu verifiquei, e está vazio de propósito". São dois valores diferentes para duas situações diferentes.

> [!analogia] A ficha do cliente
>
> Na ficha há o campo "alergia". Se ele está **em branco**, ninguém perguntou: pode haver alergia, e a Bia não sabe. Isso é `undefined`. Se está escrito "**nenhuma**", alguém perguntou e anotou. Isso é `null`. Para quem vai servir amendoim, a diferença é enorme.

```animacao
ficha-em-branco-js
```

## De onde vem o undefined

O JavaScript o coloca sozinho em quatro situações:

```js undefined.js
let troco
console.log(troco)

const cliente = { nome: 'Léo' }
console.log(cliente.alergia)

console.log(['uva'][5])

function avisar() {}
console.log(avisar())
```

O resultado:

```text saída
undefined
undefined
undefined
undefined
```

Variável sem valor, propriedade que não existe, posição fora da lista e função que não devolve nada.

## De onde vem o null

Só de alguém que escreveu, ou de uma função que quis dizer "procurei e não há":

```js null.js
const cliente = { nome: 'Léo', alergia: null }
console.log(cliente.alergia)

console.log('sorvete'.match(/pizza/))
console.log(JSON.stringify({ a: null, b: undefined }))
```

O resultado:

```text saída
null
null
{"a":null}
```

A última linha mostra outra diferença: ao virar JSON, o `undefined` **some**, e o `null` fica.

## O erro mais famoso da linguagem

```js erro.js
const pedido = { cliente: undefined }
console.log(pedido.cliente.nome)
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'nome')
```

Traduzindo: "você pediu o `nome` de algo que é `undefined`". O problema não está em `nome`. Está no que vem **antes do ponto**.

## Conferir os dois de uma vez

```js conferir.js
for (const v of [undefined, null, 0, '']) {
  console.log(JSON.stringify(v) ?? 'undefined', '→ vazio?', v == null)
}
```

O resultado:

```text saída
undefined → vazio? true
null → vazio? true
0 → vazio? false
"" → vazio? false
```

Este é o único lugar em que muita gente aceita o `==`: `v == null` pega `null` e `undefined`, e deixa em paz o zero e o texto vazio.

| | `undefined` | `null` |
| --- | --- | --- |
| Quem coloca | A linguagem | Uma pessoa |
| Quer dizer | Ninguém preencheu | Está vazio, e eu sei |
| `typeof` | `'undefined'` | `'object'`, um defeito antigo |
| Virando JSON | Some | Fica |
| `Number(...)` | `NaN` | `0` |

> [!atencao] Não escreva undefined de propósito
>
> `cliente.alergia = undefined` confunde quem lê: foi esquecido ou foi apagado? Para dizer "não há", use `null`. Deixe o `undefined` para a linguagem.
