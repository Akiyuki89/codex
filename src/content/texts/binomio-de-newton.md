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

> [!nao] O erro mais comum da álgebra
>
> $(a + b)^2$ **não é** $a^2 + b^2$. Falta o $2ab$: há duas maneiras de pegar um $a$ e um $b$.

## O número de escolhas

Para saltar direto a qualquer linha, use o **coeficiente binomial**, que se lê “$n$ escolhe $k$”:

$$
\binom{n}{k} = \frac{n!}{k!\,(n - k)!}
$$

O **fatorial** $n!$ multiplica de $n$ até 1, e $0! = 1$ por convenção. O coeficiente conta de quantos jeitos dá para escolher $k$ coisas entre $n$, sem ligar para a ordem.

$$
\binom{5}{2} = \frac{5!}{2! \cdot 3!} = \frac{5 \cdot 4 \cdot \cancel{3!}}{2 \cdot \cancel{3!}} = 10
$$

> [!sim] O atalho
>
> Em cima, desça $k$ números a partir de $n$. Embaixo, $k!$. Para $\binom{8}{3}$: $\frac{8 \cdot 7 \cdot 6}{3 \cdot 2 \cdot 1} = 56$.

## A fórmula

$$
(a + b)^{\ambar{n}} = \sum_{k=0}^{\ambar{n}} \binom{n}{k}\, \verde{a^{\,n-k}}\, \lilas{b^{\,k}}
$$

**Por que o coeficiente é “$n$ escolhe $k$”?** $(a + b)^n$ são $n$ parênteses em fila. Cada termo nasce pegando **uma letra de cada** um. Para sair $a^{n-k}b^k$, escolha em **quais** $k$ parênteses pegar o $b$. As maneiras são $\binom{n}{k}$.

**Abra $(x + 2)^4$.** Linha 4: $1, 4, 6, 4, 1$.

$$
x^4 + 4 \cdot x^3 \cdot 2 + 6 \cdot x^2 \cdot 4 + 4 \cdot x \cdot 8 + 16
$$

$$
= x^4 + 8x^3 + 24x^2 + 32x + 16
$$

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

$\binom{6}{k} x^{6-k} \cdot x^{-k} = \binom{6}{k} x^{6 - 2k}$

### 2. Zere o expoente

$6 - 2k = 0$, então $k = 3$

### 3. Calcule

$\binom{6}{3} = 20$

## Segredos do triângulo

- **Simetria:** $\binom{n}{k} = \binom{n}{n-k}$. Escolher 2 para ir é escolher os 3 que ficam.
- **Soma da linha:** $2^n$. Basta pôr $a = b = 1$.
- **Soma alternada:** 0. Ponha $a = 1$ e $b = -1$.
- **Regra de Pascal:** $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$.

A regra de Pascal tem uma prova sem conta: separe uma pessoa do grupo, a Ana. As equipes de $k$ se dividem em **com a Ana**, $\binom{n-1}{k-1}$, e **sem a Ana**, $\binom{n-1}{k}$.

## Contas de cabeça e aproximações

$$
1,01^{5} = (1 + 0,01)^5 = 1 + 5 \cdot 0,01 + 10 \cdot 0,0001 + \cdots \approx 1,051
$$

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

Com $n$ enorme, a última fração vai para 1: em cima e embaixo há $k$ fatores quase iguais. Sobra:

$$
e = 1 + 1 + \frac{1}{2!} + \frac{1}{3!} + \frac{1}{4!} + \cdots
$$

Dez parcelas já dão $2,718281$. É muito mais rápido que a conta original.

Newton foi além e mostrou que a fórmula funciona com expoente **fracionário ou negativo**, com infinitos termos, se $\lvert x \rvert < 1$. Por exemplo, $\sqrt{1 + x} \approx 1 + \frac{x}{2}$ para $x$ pequeno.

## Treine

**1.** Abra $(2x - 1)^3$.

> [!resposta] Ver a resposta
>
> $8x^3 - 12x^2 + 6x - 1$.

**2.** Qual é o coeficiente de $x^3$ em $(x + 2)^5$?

> [!resposta] Ver a resposta
>
> $\binom{5}{2} \cdot x^3 \cdot 2^2 = 10 \cdot 4 = 40$.

**3.** De quantos jeitos se escolhem 6 números entre 60?

> [!resposta] Ver a resposta
>
> $\binom{60}{6} = 50.063.860$.
