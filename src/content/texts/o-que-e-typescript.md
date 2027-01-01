> [!definicao]
>
> **TypeScript** é uma linguagem de programação feita em cima do JavaScript. Ela acrescenta uma coisa: **tipos**. Um tipo é uma etiqueta que diz "aqui vai um número" ou "aqui vai um texto". Um programa lê as etiquetas e avisa quando algo está no lugar errado.

> [!analogia] O Depósito do Téo
>
> O Téo cuida de um galpão de encomendas. Antes, as caixas chegavam **sem etiqueta**. Para saber o que havia dentro, só abrindo, às vezes já no caminhão. Um dia ele comprou etiquetas: "vidro", "livro", "12 kg". E contratou um **conferente**, que lê cada uma antes de a caixa subir na esteira. Os produtos são os mesmos. O que mudou foi a hora em que o erro aparece.

```animacao
caixa-ganha-etiqueta-ts
```

## O mesmo programa, com e sem etiqueta

Em JavaScript, a função não diz o que espera receber:

```js frete.js
function calcularFrete(peso) {
  return peso * 3
}

console.log(calcularFrete(2))
```

Em TypeScript, a etiqueta vem **depois do nome, com dois-pontos**:

```ts frete.ts
function calcularFrete(peso: number): number {
  return peso * 3
}

console.log(calcularFrete(2))
```

Leia assim: "`peso` é um número, e a função devolve um número". `number` é o nome da etiqueta.

```text saída
6
```

O resultado é o mesmo nos dois. A conta não mudou.

## O conferente em ação

Agora alguém escreve o peso por extenso:

```ts frete-errado.ts
function calcularFrete(peso: number): number {
  return peso * 3
}

console.log(calcularFrete('dois quilos'))
```

O compilador do TypeScript, um programa chamado `tsc`, recusa:

```text saída
frete-errado.ts:5:27 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

5 console.log(calcularFrete('dois quilos'))
                            ~~~~~~~~~~~~~
```

Em português: "você mandou um texto (`string`) onde só cabe um número (`number`)". Ele até sublinha o pedaço errado. Isso aconteceu **antes** de o programa rodar.

Em JavaScript puro, ninguém avisaria. A conta seria feita, e o resultado seria `NaN`, a forma de o JavaScript dizer "isto não é um número".

## Quem é quem

| No depósito | No TypeScript |
| --- | --- |
| A caixa | O valor: `2`, `'Recife'`, uma lista |
| A etiqueta | O tipo: `number`, `string`, `number[]` |
| O conferente | O compilador, `tsc` |
| O caminhão na estrada | O programa rodando |

## Do arquivo .ts ao programa

**O caminho do código**

```fluxo
Você escreve frete.ts | JavaScript com etiquetas
O conferente lê | Aponta o que não combina
As etiquetas saem | Sobra JavaScript comum
O programa roda | No navegador ou no Node.js
```

> [!nao] Precisa saber JavaScript antes?
>
> Precisa saber um pouco: variáveis, funções, objetos e listas. O TypeScript não substitui nada disso. Ele etiqueta o que você já escreve.

> [!atencao] Etiqueta não conserta a caixa
>
> O TypeScript aponta que o tipo não combina. Ele não sabe se a sua **conta** está certa. Se você multiplicar por 3 quando o certo era 4, as etiquetas estarão perfeitas e o preço, errado.
