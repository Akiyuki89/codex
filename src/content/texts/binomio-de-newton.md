> [!definicao]
>
> O **binômio de Newton** é a fórmula que abre $(a + b)^n$ de uma vez. Ela diz quais termos aparecem e **quantas vezes** cada um.

> [!analogia] O cardápio de montar
>
> São 3 perguntas, e em cada uma você responde “a” ou “b”. Quantos cardápios têm **exatamente um** “b”? Três: ele pode estar na primeira, na segunda ou na terceira. Abrir $(a + b)^3$ é listar todos os cardápios. Por isso o termo $a^2b$ aparece com um **3** na frente.

```figura
titulo: O triângulo de Pascal
plano: -5.4 5.4 -0.6 5.6
altura: 300
eixos: nenhum
passo: Comece com 1 no topo e ponha 1 nas beiradas.
texto verde: 0 5 | 1
texto verde: -0.8 4 | 1
texto verde: 0.8 4 | 1
texto verde: -1.6 3 | 1
texto verde: 1.6 3 | 1
texto verde: -2.4 2 | 1
texto verde: 2.4 2 | 1
texto verde: -3.2 1 | 1
texto verde: 3.2 1 | 1
passo: Cada número de dentro é a soma dos dois de cima: 1 + 1 = 2.
texto neutro: 0 5 | 1
texto ambar: -0.8 4 | 1
texto ambar: 0.8 4 | 1
texto neutro: -1.6 3 | 1
texto lilas: 0 3 | 2
texto neutro: 1.6 3 | 1
seta ambar: -0.6 3.75 -0.2 3.3
seta ambar: 0.6 3.75 0.2 3.3
passo: 1 + 2 = 3, e assim por diante.
texto neutro: 0 5 | 1
texto neutro: -0.8 4 | 1
texto neutro: 0.8 4 | 1
texto ambar: -1.6 3 | 1
texto ambar: 0 3 | 2
texto neutro: 1.6 3 | 1
texto neutro: -2.4 2 | 1
texto lilas: -0.8 2 | 3
texto lilas: 0.8 2 | 3
texto neutro: 2.4 2 | 1
seta ambar: -1.4 2.75 -1 2.3
seta ambar: -0.2 2.75 -0.6 2.3
passo: A linha 4 é 1, 4, 6, 4, 1: os coeficientes de (a + b)⁴.
texto neutro: 0 5 | 1
texto neutro: -0.8 4 | 1
texto neutro: 0.8 4 | 1
texto neutro: -1.6 3 | 1
texto neutro: 0 3 | 2
texto neutro: 1.6 3 | 1
texto neutro: -2.4 2 | 1
texto neutro: -0.8 2 | 3
texto neutro: 0.8 2 | 3
texto neutro: 2.4 2 | 1
texto verde: -3.2 1 | 1
texto verde: -1.6 1 | 4
texto verde: 0 1 | 6
texto verde: 1.6 1 | 4
texto verde: 3.2 1 | 1
texto neutro: 0 0 | conte as linhas a partir do zero
```

## Ver o padrão

$$
\begin{aligned} (a + b)^2 &= a^2 + 2ab + b^2 \\ (a + b)^3 &= a^3 + 3a^2b + 3ab^2 + b^3 \\ (a + b)^4 &= a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4 \end{aligned}
$$

- O expoente do $a$ **desce** de $n$ até 0, e o do $b$ **sobe** de 0 até $n$.
- Em cada termo, os expoentes **somam $n$**.
- São $n + 1$ termos.
- Os coeficientes são uma linha do **triângulo de Pascal**.

```conta
Abrir $(a + b)^3$ e ver nascer o 3
(a + b)^3 = (a + b)(a + b)^2 | separe um parêntese
= (a + b)(a^2 + 2ab + b^2) | o quadrado já é conhecido
= a^3 + 2a^2b + ab^2 + a^2b + 2ab^2 + b^3 | distribua o $a$, depois o $b$
= a^3 + (2 + 1)a^2b + (1 + 2)ab^2 + b^3 | junte: cada coeficiente soma dois vizinhos da linha de cima
= a^3 + 3a^2b + 3ab^2 + b^3 | é a linha 3 do triângulo
```

> [!nao] O erro mais comum da álgebra
>
> $(a + b)^2$ **não é** $a^2 + b^2$. Falta o $2ab$: há duas maneiras de pegar um $a$ e um $b$.

## O número de escolhas

Para saltar direto a qualquer linha, use o **coeficiente binomial**, que se lê “$n$ escolhe $k$”:

$$
\binom{n}{k} = \frac{n!}{k!\,(n - k)!}
$$

O **fatorial** $n!$ multiplica de $n$ até 1, e $0! = 1$ por convenção. O coeficiente conta de quantos jeitos dá para escolher $k$ coisas entre $n$, sem ligar para a ordem.

```conta
De onde vem a divisão: escolher 2 entre 5
5 \cdot 4 = 20 | 5 opções para o primeiro, 4 para o segundo: **filas** de 2
\text{AB e BA são a mesma escolha} | cada dupla foi contada duas vezes
\frac{20}{2!} = 10 | divida pelas ordens possíveis
\frac{5!}{2! \cdot 3!} = \frac{5 \cdot 4 \cdot \cancel{3!}}{2 \cdot \cancel{3!}} = 10 | a fórmula faz a mesma conta
```

> [!sim] O atalho
>
> Em cima, desça $k$ números a partir de $n$. Embaixo, $k!$. Para $\binom{8}{3}$: $\frac{8 \cdot 7 \cdot 6}{3 \cdot 2 \cdot 1} = 56$.

## A fórmula

$$
(a + b)^{\ambar{n}} = \sum_{k=0}^{\ambar{n}} \binom{n}{k}\, \verde{a^{\,n-k}}\, \lilas{b^{\,k}}
$$

**Por que o coeficiente é “$n$ escolhe $k$”?** $(a + b)^n$ são $n$ parênteses em fila. Cada termo nasce pegando **uma letra de cada** um. Para sair $a^{n-k}b^k$, escolha em **quais** $k$ parênteses pegar o $b$. As maneiras são $\binom{n}{k}$.

**Abra $(x + 2)^4$.** Linha 4: $1, 4, 6, 4, 1$.

```conta
Termo a termo, com $a = x$ e $b = 2$
1 \cdot x^4 \cdot 2^0 = x^4 | o $x$ começa com tudo
4 \cdot x^3 \cdot 2^1 = 8x^3 | o expoente do $x$ desce, o do 2 sobe
6 \cdot x^2 \cdot 2^2 = 24x^2 | $6 \cdot 4$
4 \cdot x^1 \cdot 2^3 = 32x | $4 \cdot 8$
1 \cdot x^0 \cdot 2^4 = 16 | o 2 termina com tudo
x^4 + 8x^3 + 24x^2 + 32x + 16 | some
x = 1: \; 1 + 8 + 24 + 32 + 16 = 81 = 3^4 | prova: $(1 + 2)^4$
```

> [!atencao] Com menos, os sinais alternam
>
> $(a - b)^n$ é $(a + (-b))^n$. Expoente ímpar no $b$, sinal negativo: $(x - 1)^3 = x^3 - 3x^2 + 3x - 1$.

## Pegar um termo só

O termo de número $k + 1$ é:

$$
T_{k+1} = \binom{n}{k} a^{n-k} b^k
$$

**Qual é o termo sem $x$ em $\left(x + \frac{1}{x}\right)^6$?**

### 1. Escreva o termo geral

Como $\frac{1}{x} = x^{-1}$: $\binom{6}{k} x^{6-k} \cdot x^{-k} = \binom{6}{k} x^{6 - 2k}$

### 2. Zere o expoente

$6 - 2k = 0$, então $k = 3$

### 3. Calcule

$\binom{6}{3} = \frac{6 \cdot 5 \cdot 4}{3 \cdot 2 \cdot 1} = 20$

## Segredos do triângulo

- **Simetria:** $\binom{n}{k} = \binom{n}{n-k}$. Escolher 2 para ir é escolher os 3 que ficam.
- **Soma da linha:** $2^n$. Basta pôr $a = b = 1$.
- **Soma alternada:** 0. Ponha $a = 1$ e $b = -1$.
- **Regra de Pascal:** $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$.

```conta
Conferir os quatro na linha 4: $1, 4, 6, 4, 1$
\binom{4}{1} = 4 = \binom{4}{3} | simetria
1 + 4 + 6 + 4 + 1 = 16 = 2^4 | soma da linha: $(1 + 1)^4$
1 - 4 + 6 - 4 + 1 = 0 | soma alternada: $(1 - 1)^4$
\binom{4}{2} = \binom{3}{1} + \binom{3}{2} = 3 + 3 = 6 | regra de Pascal: os dois de cima
```

A regra de Pascal tem uma prova sem conta: separe uma pessoa do grupo, a Ana. As equipes de $k$ se dividem em **com a Ana**, $\binom{n-1}{k-1}$, e **sem a Ana**, $\binom{n-1}{k}$.

## Contas de cabeça e aproximações

```conta
Calcular $1,01^5$
(1 + 0,01)^5 | linha 5: $1, 5, 10, 10, 5, 1$
1 + 5 \cdot 0,01 = 1,05 | os dois primeiros termos
10 \cdot 0,01^2 = 0,001 | o terceiro já é pequeno
10 \cdot 0,01^3 = 0,00001 | o quarto, quase nada
1,01^5 \approx 1,05101 | some
```

Quando $x$ é pequeno, os termos com $x^2$ em diante quase somem:

$$
(1 + x)^n \approx 1 + nx
$$

É por isso que juros pequenos por pouco tempo quase parecem simples. Com $x$ ou $n$ maiores, a aproximação deixa de servir.

## Indo mais fundo: o binômio encontra o número e

Abra $\left(1 + \frac{1}{n}\right)^n$, a conta que define o [número $e$](/conceitos/funcao-exponencial):

$$
\sum_{k=0}^{n} \binom{n}{k} \frac{1}{n^k} \qquad\text{e}\qquad \binom{n}{k}\frac{1}{n^k} = \frac{1}{k!} \cdot \frac{n(n-1)\cdots(n-k+1)}{n^k}
$$

Com $n$ enorme, a última fração vai para 1: em cima e embaixo há $k$ fatores quase iguais. Com $k = 2$ e $n = 1000$, ela vale $\frac{1000 \cdot 999}{1000^2} = 0,999$. Sobra:

$$
e = 1 + 1 + \frac{1}{2!} + \frac{1}{3!} + \frac{1}{4!} + \cdots
$$

Dez parcelas já dão $2,718281$. É muito mais rápido que a conta original.

Newton foi além e mostrou que a fórmula funciona com expoente **fracionário ou negativo**, com infinitos termos, se $\lvert x \rvert < 1$. Por exemplo, $\sqrt{1 + x} \approx 1 + \frac{x}{2}$ para $x$ pequeno.

## Treine

**1.** Abra $(2x - 1)^3$.

> [!resposta] Ver a resposta
>
> Linha 3: $1, 3, 3, 1$, com $a = 2x$ e $b = -1$.
>
> $(2x)^3 + 3(2x)^2(-1) + 3(2x)(-1)^2 + (-1)^3$.
>
> **$8x^3 - 12x^2 + 6x - 1$**. Prova em $x = 1$: $8 - 12 + 6 - 1 = 1 = 1^3$.

**2.** Qual é o coeficiente de $x^3$ em $(x + 2)^5$?

> [!resposta] Ver a resposta
>
> O termo geral é $\binom{5}{k}x^{5-k}2^k$. Para $x^3$: $5 - k = 3$, então $k = 2$.
>
> $\binom{5}{2} = \frac{5 \cdot 4}{2} = 10$ e $2^2 = 4$.
>
> $10 \cdot 4$ = **40**.

**3.** De quantos jeitos se escolhem 6 números entre 60?

> [!resposta] Ver a resposta
>
> A ordem não importa: $\binom{60}{6} = \frac{60 \cdot 59 \cdot 58 \cdot 57 \cdot 56 \cdot 55}{6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1}$.
>
> $= \frac{36.045.979.200}{720}$.
>
> **50.063.860** jeitos.
