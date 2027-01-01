> [!definicao]
>
> **Operador** é um sinal que faz alguma coisa com valores: `+` soma, `*` multiplica. Os **aritméticos** fazem contas. Os de **atribuição** guardam um resultado em uma variável.

> [!analogia] Dividir 17 casquinhas
>
> Sobraram 17 casquinhas para 5 funcionários. Cada um leva **3**: é a divisão. E ficam **2** na caixa: é o **resto**. Parece bobagem, mas o resto diz quem é o próximo a folgar, se a mesa é par, e quando virar a página.

```animacao
dividir-casquinhas-js
```

## Os seis sinais

```js contas.js
console.log(17 + 5)
console.log(17 - 5)
console.log(17 * 5)
console.log(17 / 5)
console.log(17 % 5)
console.log(2 ** 10)
```

O resultado:

```text saída
22
12
85
3.4
2
1024
```

O `%` aqui **não é porcentagem**: é o resto da divisão. E `**` é "elevado a".

## Para que serve o resto

```js resto.js
const numero = 42
console.log(numero % 2 === 0 ? 'par' : 'ímpar')

const equipe = ['Bia', 'Léo', 'Ana']
for (let dia = 0; dia < 5; dia++) {
  console.log('dia', dia + 1, '→', equipe[dia % equipe.length])
}
```

O resultado:

```text saída
par
dia 1 → Bia
dia 2 → Léo
dia 3 → Ana
dia 4 → Bia
dia 5 → Léo
```

Quando a contagem passa do fim da lista, o resto a traz de volta ao começo. É assim que um carrossel de fotos dá a volta.

## Guardar o resultado

`=` quer dizer "**guarde à esquerda o que está à direita**". Primeiro a conta, depois a gravação:

```js caixa.js
let caixa = 100

caixa = caixa + 8
caixa += 5
caixa -= 20
caixa *= 2

console.log(caixa)
```

O resultado:

```text saída
186
```

| Atalho | Por extenso |
| --- | --- |
| `x += 5` | `x = x + 5` |
| `x -= 5` | `x = x - 5` |
| `x *= 5` | `x = x * 5` |
| `x /= 5` | `x = x / 5` |
| `x %= 5` | `x = x % 5` |
| `x **= 2` | `x = x ** 2` |

## Porcentagem de verdade

Dez por cento de desconto é multiplicar por `0.10` e tirar:

```js desconto.js
const preco = 80
const desconto = preco * (10 / 100)
console.log(preco - desconto)
```

O resultado:

```text saída
72
```

> [!atencao] Resto com número negativo
>
> `-7 % 3` dá `-1`, e não `2`: o sinal acompanha o primeiro número. Para voltar atrás em uma lista sem cair fora dela, some o tamanho antes: `(i - 1 + lista.length) % lista.length`.
