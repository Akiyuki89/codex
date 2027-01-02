> [!definicao]
>
> Em uma roda, as pessoas $1, 2, \dots, n$ são eliminadas **uma sim, uma não**, começando pelo 2, até sobrar uma. A que sobra é $J(n) = 2L + 1$, em que $n = 2^m + L$ e $2^m$ é a **maior potência de 2** que cabe em $n$.

> [!analogia] O último pedaço
>
> Dez amigos em roda e um último brigadeiro. Regra: o 2 sai, o 4 sai, o 6 sai… e a roda continua girando até ficar um só. Quem sabe a conta escolhe o lugar **antes**, com cara de inocente.

```figura
titulo: Dez na roda: quem fica?
plano: -4 4 -3.6 3.6
altura: igual
eixos: nenhum
passo: Todos na roda, contando a partir do 1.
disco neutro: 0 3 0.45 | 1
disco neutro: 1.76 2.43 0.45 | 2
disco neutro: 2.85 0.93 0.45 | 3
disco neutro: 2.85 -0.93 0.45 | 4
disco neutro: 1.76 -2.43 0.45 | 5
disco neutro: 0 -3 0.45 | 6
disco neutro: -1.76 -2.43 0.45 | 7
disco neutro: -2.85 -0.93 0.45 | 8
disco neutro: -2.85 0.93 0.45 | 9
disco neutro: -1.76 2.43 0.45 | 10
passo: Primeira volta: saem todos os pares.
disco verde: 0 3 0.45 | 1
disco erro: 1.76 2.43 0.45 | 2
disco verde: 2.85 0.93 0.45 | 3
disco erro: 2.85 -0.93 0.45 | 4
disco verde: 1.76 -2.43 0.45 | 5
disco erro: 0 -3 0.45 | 6
disco verde: -1.76 -2.43 0.45 | 7
disco erro: -2.85 -0.93 0.45 | 8
disco verde: -2.85 0.93 0.45 | 9
disco erro: -1.76 2.43 0.45 | 10
passo: Segunda volta, entre os ímpares: saem 3 e 7.
disco verde: 0 3 0.45 | 1
disco erro: 2.85 0.93 0.45 | 3
disco verde: 1.76 -2.43 0.45 | 5
disco erro: -1.76 -2.43 0.45 | 7
disco verde: -2.85 0.93 0.45 | 9
passo: Sai o 1, depois o 9. Sobra o 5.
disco erro: 0 3 0.45 | 1
disco ambar: 1.76 -2.43 0.45 | 5
disco erro: -2.85 0.93 0.45 | 9
```

## A recursão

**Se $n$ é par**, $n = 2k$: na primeira volta saem os $k$ pares, e sobram $1, 3, 5, \dots$ É o **mesmo jogo** com $k$ pessoas, só que o crachá da $i$-ésima é $2i - 1$:

$$
J(2k) = 2J(k) - 1
$$

**Se $n$ é ímpar**, $n = 2k + 1$: depois dos pares sai também o 1, e sobram $3, 5, 7, \dots$:

$$
J(2k + 1) = 2J(k) + 1
$$

```conta
Com 10 pessoas: desça
J(10) = 2J(5) - 1 | 10 é par, $k = 5$
J(5) = 2J(2) + 1 | 5 é ímpar, $5 = 2 \cdot 2 + 1$
J(2) = 2J(1) - 1 | 2 é par, $k = 1$
J(1) = 1 | a **base**: quem está sozinho fica
```

```conta
E volte
J(2) = 2 \cdot 1 - 1 = 1 | troque $J(1)$ por 1
J(5) = 2 \cdot 1 + 1 = 3 | troque $J(2)$ por 1
J(10) = 2 \cdot 3 - 1 = 5 | troque $J(5)$ por 3: sobra o **5**, como na figura
```

## O padrão

| $n$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $J$ | 1 | 1 | 3 | 1 | 3 | 5 | 7 | 1 | 3 | 5 |

Em toda **potência de 2**, volta para 1. Depois sobe de 2 em 2. Daí a fórmula: $10 = 8 + 2$, então $J = 2 \cdot 2 + 1 = 5$.

Agora a prova da fórmula, por indução. Escreva $n = 2^m + L$ e suponha que ela vale para a roda com metade do tamanho.

```conta
Se $n$ é par
L = 2\ell | com $n$ e $2^m$ pares, $L$ também é par
k = \frac{n}{2} = 2^{m-1} + \ell | a metade da roda
J(k) = 2\ell + 1 | **hipótese**, na roda menor
J(n) = 2(2\ell + 1) - 1 | a regra do par
J(n) = 4\ell + 1 = 2L + 1 | pois $4\ell = 2L$
```

```conta
Se $n$ é ímpar
L = 2\ell + 1 | agora $L$ é ímpar
k = \frac{n-1}{2} = 2^{m-1} + \ell | quantos sobram depois da volta
J(n) = 2(2\ell + 1) + 1 | a regra do ímpar, com a mesma hipótese
J(n) = 2L + 1 | $2\ell + 1$ é o próprio $L$ $\blacksquare$
```

A base é $n = 1 = 2^0 + 0$: $J(1) = 2 \cdot 0 + 1 = 1$.

## Por que a potência de 2 é especial

Com 8 pessoas, saem 4, depois 2, depois 1. Cada volta corta **exatamente** pela metade, e a contagem sempre recomeça no 1. Ele nunca sai.

Com 10, elimine 2 pessoas (o 2 e o 4). Restam 8, e a vez é do **5**. A partir daí é o caso perfeito: quem começa, ganha.

> [!sim] Em binário
>
> Escreva $n$ em zeros e uns e leve o primeiro 1 para o fim: $10 = 1010_2$ vira $0101_2 = 5$. Pronto, essa é a resposta.

> [!atencao] Só vale para “um sim, um não”
>
> Eliminando de 3 em 3, não há fórmula tão simples. Conte os lugares a partir de 0 e use a recorrência: some 3 a $J(n-1)$ e fique com o resto da divisão por $n$.

> [!nao] A história
>
> Flávio Josefo, historiador do século I, conta que se salvou em um cerco porque ficou entre os últimos em um sorteio desse tipo. O nome é homenagem.

## Treine

**1.** Com 16 pessoas, quem fica?

> [!resposta] Ver a resposta
>
> $16 = 2^4 + 0$, então $L = 0$.
>
> $J = 2 \cdot 0 + 1 =$ **1**

**2.** Com 41 pessoas?

> [!resposta] Ver a resposta
>
> A maior potência de 2 que cabe é 32.
>
> $41 = 32 + 9$: $2 \cdot 9 + 1 =$ **19**

**3.** Com 100 pessoas?

> [!resposta] Ver a resposta
>
> A maior potência de 2 que cabe é 64.
>
> $100 = 64 + 36$: $2 \cdot 36 + 1 =$ **73**
