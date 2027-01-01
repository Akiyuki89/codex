> [!definicao]
>
> **`Math`** é um objeto pronto, cheio de funções de matemática. Não precisa importar nem criar: escreva `Math.` e o nome da função.

> [!analogia] A régua e o dado da Bia
>
> Na gaveta do caixa há uma régua para **arredondar** (o freguês paga 7 ou 8, nunca 7,4), uma **fita** que marca o mínimo e o máximo de bolas por copo, e um **dado** para sortear o sabor do dia. O `Math` é essa gaveta.

```animacao
dado-e-regua-js
```

## Quatro jeitos de arredondar

```js arredondar.js
for (const n of [7.4, 7.5, -7.5]) {
  console.log(n, '| round', Math.round(n), '| floor', Math.floor(n), '| ceil', Math.ceil(n), '| trunc', Math.trunc(n))
}
```

O resultado:

```text saída
7.4 | round 7 | floor 7 | ceil 8 | trunc 7
7.5 | round 8 | floor 7 | ceil 8 | trunc 7
-7.5 | round -7 | floor -8 | ceil -7 | trunc -7
```

| Função | Regra | Exemplo de uso |
| --- | --- | --- |
| `round` | O mais próximo | Nota de um filme |
| `floor` | Sempre para baixo | Quantas caixas cheias eu tenho |
| `ceil` | Sempre para cima | Quantas viagens preciso fazer |
| `trunc` | Joga fora os decimais | Parte inteira de um número negativo |

Com positivos, `floor` e `trunc` são iguais. A diferença só aparece nos negativos.

## Maior, menor e limite

```js limites.js
const vendas = [12, 45, 8]

console.log(Math.max(...vendas), Math.min(...vendas))
console.log(Math.max(vendas))

const limitar = (n, min, max) => Math.min(Math.max(n, min), max)
console.log(limitar(9, 1, 5), limitar(-2, 1, 5), limitar(3, 1, 5))
```

O resultado:

```text saída
45 8
NaN
5 1 3
```

Sem os três pontos, `Math.max` recebe uma lista inteira em vez de números, e devolve `NaN`.

A função `limitar` prende o valor entre duas bordas. Serve para volume, zoom e quantidade de bolas no copo.

## Sortear

`Math.random()` devolve um número de 0 até **quase** 1. Para virar um dado de 1 a 6:

**Do sorteio ao dado**

```fluxo
Math.random() | De 0 a 0,999…
vezes 6 | De 0 a 5,999…
Math.floor | 0, 1, 2, 3, 4 ou 5
mais 1 | De 1 a 6
```

```js dado.js
const sortear = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const vezes = {}
for (let i = 0; i < 60000; i++) {
  const face = sortear(1, 6)
  vezes[face] = (vezes[face] ?? 0) + 1
}

const justo = Object.values(vezes).every((v) => v > 9500 && v < 10500)
console.log('Faces:', Object.keys(vezes).join(' '))
console.log('Cada face saiu perto de 10 mil vezes?', justo)
```

O resultado:

```text saída
Faces: 1 2 3 4 5 6
Cada face saiu perto de 10 mil vezes? true
```

Um item qualquer de uma lista: `lista[Math.floor(Math.random() * lista.length)]`.

## Outras que aparecem

| Função | Responde |
| --- | --- |
| `Math.abs(-5)` | `5`, a distância até zero |
| `Math.sqrt(16)` | `4`, a raiz quadrada |
| `Math.hypot(3, 4)` | `5`, a distância em linha reta |
| `Math.sign(-8)` | `-1`, só o sinal |
| `Math.PI` | `3.14159…` |

> [!atencao] Não use Math.random para segredo
>
> A sequência dele pode ser **adivinhada** por quem entende do assunto. Senha temporária, código de confirmação e sorteio de prêmio pedem `crypto.getRandomValues` ou `crypto.randomUUID`.
