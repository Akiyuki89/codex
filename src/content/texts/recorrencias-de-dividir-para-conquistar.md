> [!definicao]
>
> Se um problema de tamanho $n$ vira **$a$** pedaços de tamanho $\frac{n}{b}$, e cortar e juntar custa $f(n)$, o trabalho total é $T(n) = a\,T\!\left(\frac{n}{b}\right) + f(n)$.

> [!analogia] Organizar as provas da escola
>
> 800 provas para pôr em ordem de nome. Você entrega metade para cada um de dois ajudantes. Cada um faz o mesmo com mais dois… Quem recebe uma só devolve na hora: já está em ordem. Na volta, juntar duas pilhas **ordenadas** é fácil: compare as de cima e pegue a menor.

```figura
titulo: O trabalho em cada andar é sempre n
plano: 0 10 0 6.4
altura: 270
eixos: nenhum
retangulo verde: 0.4 4.9 6.4 1.1 | n
retangulo ambar: 0.4 3.5 3.1 1.1 | n/2
retangulo ambar: 3.7 3.5 3.1 1.1 | n/2
retangulo lilas: 0.4 2.1 1.45 1.1 | n/4
retangulo lilas: 2.05 2.1 1.45 1.1 | n/4
retangulo lilas: 3.7 2.1 1.45 1.1 | n/4
retangulo lilas: 5.35 2.1 1.45 1.1 | n/4
texto neutro: 3.6 1.2 | …
texto verde: 8.4 5.45 | total n
texto ambar: 8.4 4.05 | total n
texto lilas: 8.4 2.65 | total n
texto neutro: 8.4 1.2 | log₂ n vezes
```

## Somar a árvore

**$T(n) = 2T(n/2) + n$.**

- Andar 0: um problema, custo $n$.
- Andar 1: dois, cada um $\frac{n}{2}$: total $n$.
- Andar $k$: $2^k$, cada um $\frac{n}{2^k}$: total $n$.

Quantos andares? Dá para cortar $n$ ao meio $\log_2 n$ vezes. Então

$$
T(n) = \Theta(n \log n)
$$

## Três finais possíveis

| Recorrência | Andares | Total |
| --- | --- | --- |
| $T(n/2) + 1$ | $1, 1, \dots$ | $\log n$ |
| $2T(n/2) + n$ | $n, n, \dots$ | $n \log n$ |
| $2T(n/2) + 1$ | $1, 2, \dots, n$ | $n$ |
| $2T(n/2) + n^2$ | $n^2, \frac{n^2}{2}, \dots$ | $n^2$ |

- Andares **iguais**: multiplique pelo número de andares.
- Andares que **crescem**: o último manda (as folhas).
- Andares que **diminuem**: o primeiro manda (a raiz).

É a soma de uma [progressão geométrica](/conceitos/progressao-aritmetica-e-geometrica), e nela o maior termo decide.

## Procurar em uma lista ordenada

Pense em um número de 1 a 1.000. Eu pergunto “é maior que 500?”, e metade some. $T(n) = T(n/2) + 1$. Em **10 perguntas**, sobra um, porque $2^{10} = 1.024$.

## Multiplicar com três em vez de quatro

Multiplicar números de $n$ algarismos do jeito da escola custa $n^2$. Cortando cada um ao meio, parecem ser 4 produtos menores: $4T(n/2) + n$, que dá $n^2$ de novo. Em 1960, Karatsuba, aos 23 anos, achou como fazer com **3**: $3T(n/2) + n$ dá $n^{\log_2 3} \approx n^{1{,}585}$. Um produto a menos em cada andar muda a ordem do total.

> [!atencao] E se $n$ não é potência de 2?
>
> Arredonde os pedaços. A ordem de crescimento não muda; só a conta exata fica feia.

> [!sim] Quando vale a pena
>
> Dividir ajuda quando **juntar** é barato. Se juntar custa tanto quanto resolver do zero, a árvore não economiza nada.

## Treine

**1.** $T(n) = T(n/2) + n$. Qual a ordem?

> [!resposta] Ver a resposta
>
> $n + \frac{n}{2} + \frac{n}{4} + \cdots < 2n$: $\Theta(n)$

**2.** $T(n) = 3T(n/3) + n$?

> [!resposta] Ver a resposta
>
> Cada andar custa $n$, com $\log_3 n$ andares: $\Theta(n \log n)$.

**3.** Quantas perguntas de sim ou não acham um número entre 1 e 1 milhão?

> [!resposta] Ver a resposta
>
> $2^{20} > 10^6$: **20**
