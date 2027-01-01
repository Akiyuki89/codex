> [!definicao]
>
> Comparar é fazer uma **pergunta de sim ou não**: "é igual?", "é maior?". A resposta é sempre `true` (sim) ou `false` (não).

> [!analogia] O porteiro rigoroso e o bonzinho
>
> Na festa da sorveteria, o convite é a pulseira azul. O porteiro **===** só aceita pulseira azul. O porteiro **==** é bonzinho: aceita quem *diz* que tem, quem pintou o pulso de caneta e até quem chegou de camisa azul. A festa dele sempre dá confusão.

```animacao
porteiro-rigoroso-js
```

## As perguntas

| Sinal | Pergunta |
| --- | --- |
| `===` | É igual? |
| `!==` | É diferente? |
| `>` e `<` | É maior? É menor? |
| `>=` e `<=` | É maior ou igual? Menor ou igual? |

```js perguntas.js
const idade = 16

console.log(idade === 16)
console.log(idade !== 18)
console.log(idade >= 18)
```

O resultado:

```text saída
true
true
false
```

## Dois iguais: o bonzinho

```js dois.js
console.log(8 == '8', 8 === '8')
console.log(0 == '', 0 === '')
console.log(false == '0', false === '0')
console.log(null == undefined, null === undefined)
```

O resultado:

```text saída
true false
true false
true false
true false
```

Com `==`, a linguagem **converte antes de comparar**. Zero vira igual a texto vazio. Se o campo "quantidade" ficou em branco, `quantidade == 0` responde sim, e o pedido sai com zero bolas.

Com `===` não há conversão: tipo diferente, resposta `false`, fim de conversa.

## Maior e menor entre textos

```js textos.js
console.log('10' > '9')
console.log(10 > 9)
console.log('Z' < 'a')
console.log('ávila' < 'zeca')
```

O resultado:

```text saída
false
true
true
false
```

Entre textos, a comparação é como no dicionário, **letra por letra**. `'1'` vem antes de `'9'`, então `'10'` é "menor". As maiúsculas vêm todas antes das minúsculas, e as letras com acento, depois do z.

Para ordem alfabética de gente, use `localeCompare`:

```js ordem.js
const nomes = ['zeca', 'Ávila', 'bia']
console.log([...nomes].sort())
console.log([...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')))
```

O resultado:

```text saída
[ 'bia', 'zeca', 'Ávila' ]
[ 'Ávila', 'bia', 'zeca' ]
```

## Um igual só: o acidente

```js acidente.js
let aberto = false

if ((aberto = true)) {
  console.log('Entrei, e ainda mudei a variável')
}
```

O resultado:

```text saída
Entrei, e ainda mudei a variável
```

`=` **guarda**. A linha pôs `true` na variável e seguiu em frente. O linter avisa quando isso aparece dentro de um `if`.

> [!atencao] A única exceção aceita
>
> `valor == null` é verdadeiro para `null` e `undefined`, e para mais nada. Muitos times permitem só esse caso. Em todo o resto, três iguais.
