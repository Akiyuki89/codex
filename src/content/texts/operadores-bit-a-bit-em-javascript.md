> [!definicao]
>
> Por dentro, um número inteiro é uma fileira de **bits**, cada um 0 ou 1. Os operadores **bit a bit** mexem nessas casas uma a uma, como quem mexe em interruptores.

> [!analogia] O painel de luzes
>
> No quadro de luz da sorveteria há quatro interruptores: letreiro, salão, freezer e música. Em vez de quatro bilhetes, a Bia anota um só: `0101`. Cada casa é uma luz: **1** acesa, **0** apagada. Um número guarda o painel inteiro.

```animacao
painel-de-luzes-js
```

## Ver os bits

```js ver.js
const bits = (n) => n.toString(2).padStart(4, '0')

console.log(bits(5), bits(3))
console.log('5 & 3 =', bits(5 & 3))
console.log('5 | 3 =', bits(5 | 3))
console.log('5 ^ 3 =', bits(5 ^ 3))
```

O resultado:

```text saída
0101 0011
5 & 3 = 0001
5 | 3 = 0111
5 ^ 3 = 0110
```

Compare casa por casa, de cima para baixo:

| Sinal | Nome | A casa vira 1 quando |
| --- | --- | --- |
| `&` | E | As duas são 1 |
| `\|` | OU | Pelo menos uma é 1 |
| `^` | OU exclusivo | São diferentes |
| `~` | NÃO | Era 0 |
| `<<` | Empurra para a esquerda | Cada passo dobra o número |
| `>>` | Empurra para a direita | Cada passo divide por dois |

## Permissões em um número só

```js permissoes.js
const LER = 1 // 001
const ESCREVER = 2 // 010
const APAGAR = 4 // 100

let bia = LER | ESCREVER
console.log('valor guardado:', bia)

console.log('pode escrever?', (bia & ESCREVER) !== 0)
console.log('pode apagar?', (bia & APAGAR) !== 0)

bia |= APAGAR // liga
bia &= ~ESCREVER // desliga
console.log('agora:', bia.toString(2).padStart(3, '0'))
```

O resultado:

```text saída
valor guardado: 3
pode escrever? true
pode apagar? false
agora: 101
```

Cada permissão é uma **potência de 2**, para ocupar uma casa só dela. É assim que funcionam as permissões de arquivos no Linux: o `7` do `chmod 755` é `111`, tudo ligado.

## Cores também são bits

```js cor.js
const rosa = 0xff69b4

console.log('vermelho:', (rosa >> 16) & 255)
console.log('verde:', (rosa >> 8) & 255)
console.log('azul:', rosa & 255)
```

O resultado:

```text saída
vermelho: 255
verde: 105
azul: 180
```

## O limite de 32 casas

```js limite.js
console.log(2 ** 31 | 0)
console.log(5_000_000_000 | 0)
console.log(7.9 | 0)
```

O resultado:

```text saída
-2147483648
705032704
7
```

Acima de dois bilhões, o número **estoura** e dá a volta. Com BigInt esse limite não existe.

> [!atencao] Não use `| 0` para arredondar
>
> Você vai encontrar esse truque em código antigo. Ele corta os decimais, mas quebra com números grandes. `Math.trunc` faz o mesmo e diz o que faz.
