> [!definicao]
>
> **Checagem de tipos** é a leitura que o compilador faz do código inteiro, comparando o que você usa com o que as etiquetas permitem. Ele não executa nada. Por isso consegue avisar até sobre um trecho que só rodaria uma vez por ano.

> [!analogia] A conferência na porta
>
> No depósito, um endereço trocado pode ser visto em dois momentos. Na **porta**, o conferente lê "Recfie" e devolve a caixa em dez segundos. Na **estrada**, o motorista descobre a 300 quilômetros dali, à noite. O erro é o mesmo. O preço de consertar é que muda.

```animacao
erro-na-porta-ou-na-estrada-ts
```

## Um arquivo, quatro enganos

Este código parece razoável. Leia e tente achar os problemas antes de ver a resposta:

```ts pedido.ts
const pedido = { cliente: 'Lia', peso: 4, cidade: 'Recife' }

function calcularFrete(peso: number, distancia: number) {
  return peso * distancia
}

const caixas = ['livros', 'vidro', 'roupas']
const pesada = caixas.find((caixa) => caixa === 'tijolos')

console.log(pedido.ciudade)
console.log(calcularFrete(pedido.peso))
console.log(calcularFrete(pedido.cidade, 10))
console.log(pesada.toUpperCase())
```

O conferente encontra os quatro de uma vez:

```text saída
pedido.ts(10,20): error TS2551: Property 'ciudade' does not exist on type '{ cliente: string; peso: number; cidade: string; }'. Did you mean 'cidade'?
pedido.ts(11,13): error TS2554: Expected 2 arguments, but got 1.
pedido.ts(12,27): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
pedido.ts(13,13): error TS18048: 'pesada' is possibly 'undefined'.
```

Cada linha traz o arquivo, a linha, a coluna, o código do erro e o motivo.

| Linha | O que houve | Em português |
| --- | --- | --- |
| 10 | Nome digitado errado | "Não existe `ciudade`. Você quis dizer `cidade`?" |
| 11 | Faltou um argumento | "Esperava 2, recebi 1" |
| 12 | Tipo trocado | "Mandou texto onde cabe número" |
| 13 | Valor que pode não existir | "`pesada` pode estar vazia" |

## E sem o conferente?

O mesmo código, em JavaScript puro, roda assim:

```text saída
undefined
NaN
NaN
pedido.js:8
console.log(pesada.toUpperCase())
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

Os três primeiros enganos **passam calados**: um `undefined` e dois `NaN`, que poderiam ir parar na nota fiscal do cliente. Só o último derruba o programa.

## O engano que nasce de uma mudança

Este é o mais traiçoeiro. O código estava certo, e alguém mudou uma peça:

```ts mudanca.ts
type Pedido = { cliente: string; pesoEmGramas: number } // antes era "peso"

const pedido: Pedido = { cliente: 'Lia', pesoEmGramas: 4000 }

console.log(pedido.peso * 3)
```

O resultado:

```text saída
mudanca.ts:5:20 - error TS2339: Property 'peso' does not exist on type 'Pedido'.

5 console.log(pedido.peso * 3)
                     ~~~~
```

Em um projeto com trezentos arquivos, o conferente lista **todos** os lugares que ainda usam o nome antigo. Você segue a lista até ela acabar.

> [!atencao] Lista vazia não é garantia de programa certo
>
> Zero erros quer dizer "as peças encaixam". Ainda é preciso testar se o programa faz o que deveria. Tipos e testes se completam.
