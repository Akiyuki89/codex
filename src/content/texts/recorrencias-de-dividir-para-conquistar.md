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

```conta
Conte os andares e some
\frac{n}{2^k} = 1 | o corte para quando o pedaço tem tamanho 1
n = 2^k | multiplique por $2^k$
k = \log_2 n | o expoente é o logaritmo: esse é o número de cortes
n \cdot (\log_2 n + 1) | $n$ por andar; o $+1$ é o andar 0
n\log_2 n + n | distribua: o primeiro termo manda
```

Com $n = 8$ e $T(1) = 1$, por baixo:

```conta
Confira com a própria regra
T(2) = 2 \cdot 1 + 2 = 4 | duas metades de tamanho 1, mais juntar 2
T(4) = 2 \cdot 4 + 4 = 12 | duas de tamanho 2, mais juntar 4
T(8) = 2 \cdot 12 + 8 = 32 | duas de tamanho 4, mais juntar 8
8 \cdot \log_2 8 + 8 = 24 + 8 = 32 | pela fórmula: **bateu**
```

Então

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

```conta
A soma de cada linha, com $n = 8$
1 + 1 + 1 + 1 = 4 | $T(n/2) + 1$: quatro andares de 1, ou $\log_2 8 + 1$
8 + 8 + 8 + 8 = 32 | $2T(n/2) + n$: quatro andares de 8
1 + 2 + 4 + 8 = 15 | $2T(n/2) + 1$: dobra a cada andar; dá $2n - 1$
64 + 32 + 16 + 8 = 120 | $2T(n/2) + n^2$: cai pela metade; menos que $2n^2 = 128$
```

- Andares **iguais**: multiplique pelo número de andares.
- Andares que **crescem**: o último manda (as folhas).
- Andares que **diminuem**: o primeiro manda (a raiz).

É a soma de uma [progressão geométrica](/conceitos/progressao-aritmetica-e-geometrica), e nela o maior termo decide.

## Procurar em uma lista ordenada

Pense em um número de 1 a 1.000. Eu pergunto “é maior que 500?”, e metade some. $T(n) = T(n/2) + 1$. Em **10 perguntas**, sobra um, porque $2^{10} = 1.024$.

```conta
Metade, metade, metade
1.000 \to 500 \to 250 \to 125 | três perguntas
125 \to 63 \to 32 \to 16 | mais três; no corte ímpar, conte o pedaço maior
16 \to 8 \to 4 \to 2 \to 1 | mais quatro
3 + 3 + 4 = 10 | **dez** perguntas, mesmo com azar
```

## Multiplicar com três em vez de quatro

Multiplicar números de $n$ algarismos do jeito da escola custa $n^2$. Cortando cada um ao meio, parecem ser 4 produtos menores: $4T(n/2) + n$, que dá $n^2$ de novo. Em 1960, Karatsuba, aos 23 anos, achou como fazer com **3**: $3T(n/2) + n$ dá $n^{\log_2 3} \approx n^{1{,}585}$. Um produto a menos em cada andar muda a ordem do total.

Veja o truque com $47 \cdot 36$:

```conta
Três produtos em vez de quatro
47 = 4 \cdot 10 + 7 | corte o primeiro ao meio
36 = 3 \cdot 10 + 6 | e o segundo
4 \cdot 3 = 12 | 1º produto: as dezenas
7 \cdot 6 = 42 | 2º produto: as unidades
(4 + 7)(3 + 6) = 11 \cdot 9 = 99 | 3º produto: a soma das partes
99 - 12 - 42 = 45 | tire os dois primeiros: sobra $4 \cdot 6 + 7 \cdot 3$
12 \cdot 100 + 45 \cdot 10 + 42 | cada um na sua casa
1.200 + 450 + 42 = 1.692 | e $47 \cdot 36 = 1.692$
```

```conta
De onde sai o $1{,}585$
3^k | os problemas no andar $k$: cada um vira 3
3^{\log_2 n} | no último andar, $k = \log_2 n$
3^{\log_2 n} = n^{\log_2 3} | tire o $\log_2$ dos dois: dá $\log_2 n \cdot \log_2 3$ em ambos
n^{\log_2 3} \approx n^{1{,}585} | os andares crescem, e o último manda
```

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
> Cada andar tem um problema só, com a metade: $n + \frac{n}{2} + \frac{n}{4} + \cdots$
>
> É $n\left(1 + \frac12 + \frac14 + \cdots\right) < 2n$.
>
> **$\Theta(n)$**

**2.** $T(n) = 3T(n/3) + n$?

> [!resposta] Ver a resposta
>
> Andar $k$: $3^k$ problemas de tamanho $\frac{n}{3^k}$, no total $n$.
>
> São $\log_3 n$ cortes, e a base não muda a ordem: **$\Theta(n \log n)$**.

**3.** Quantas perguntas de sim ou não acham um número entre 1 e 1 milhão?

> [!resposta] Ver a resposta
>
> $2^{19} = 524.288$ é menos que um milhão: 19 não bastam.
>
> $2^{20} = 1.048.576$ passa: **20**.
