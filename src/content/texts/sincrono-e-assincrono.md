> [!definicao]
>
> Código **síncrono** roda em fila: cada linha espera a de cima acabar. Código **assíncrono** pede algo demorado, **segue em frente** e é avisado quando o resultado chega.

> [!analogia] O balcão do café
>
> No jeito síncrono, o atendente recebe o seu pedido e fica **olhando a cafeteira** por três minutos. A fila inteira espera. No jeito assíncrono, ele lhe dá uma **senha**, aperta o botão e atende o próximo. Quando o café fica pronto, chama o seu número.

```animacao
senha-do-cafe-js
```

## A ordem que surpreende

```js ordem.js
console.log('1. peço o café')

setTimeout(() => {
  console.log('3. café pronto')
}, 100)

console.log('2. atendo o próximo')
```

O resultado:

```text saída
1. peço o café
2. atendo o próximo
3. café pronto
```

A linha do meio **não esperou**. O `setTimeout` só deixou o recado: "daqui a 100 milésimos, rode isto".

## Por que existe

O JavaScript tem **uma** linha de trabalho. Se ela para, a página inteira para: nenhum clique, nenhuma rolagem. Veja um código síncrono segurando tudo:

```js trava.js
const inicio = Date.now()
setTimeout(() => console.log('o aviso pediu 10 ms e esperou mais de 200?', Date.now() - inicio >= 200), 10)

while (Date.now() - inicio < 200) {
  // ocupado, olhando a cafeteira
}
console.log('terminei de olhar')
```

O resultado:

```text saída
terminei de olhar
o aviso pediu 10 ms e esperou mais de 200? true
```

O relógio tocou aos 10 milésimos, e ninguém estava livre para atender.

## O que é o quê

| Síncrono | Assíncrono |
| --- | --- |
| Contas, textos, laços | `fetch`: falar com um servidor |
| `lista.map(...)`, `JSON.parse` | Ler um arquivo ou um banco |
| `localStorage` | `setTimeout` |
| `alert`: trava de verdade | Esperar um clique |

## O erro de todo começo

```js erro.js
let sabor

setTimeout(() => {
  sabor = 'uva'
}, 10)

console.log(sabor)
```

O resultado:

```text saída
undefined
```

"Por que veio `undefined`?" Porque a linha de baixo rodou **antes** de o resultado chegar. Não adianta pôr um `return` lá dentro. O que depende do resultado precisa estar **depois** dele: dentro do recado, ou após um `await`.

> [!atencao] Assíncrono não é mais rápido
>
> O café leva os mesmos três minutos. O ganho é não ficar parado enquanto isso. E uma conta pesada continua travando, mesmo dentro de uma função `async`: para tirá-la do caminho, use um Web Worker.
