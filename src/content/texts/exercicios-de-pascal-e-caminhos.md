> [!analogia] A bolinha entre os pinos
>
> Solte uma bolinha em uma tábua de pinos. Em cada pino, ela vai para a esquerda ou para a direita. Quantos trajetos levam a cada canaleta? No canto, só um. No meio, muitos. Escreva os números embaixo e aparece o triângulo de Pascal: ele é um mapa de **quantos caminhos chegam aqui**.

```figura
titulo: Um caminho em 4 por 3
plano: -0.5 5 -0.5 3.5
altura: igual
tracejado neutro: 0 1 4 1
tracejado neutro: 0 2 4 2
tracejado neutro: 0 3 4 3
tracejado neutro: 1 0 1 3
tracejado neutro: 2 0 2 3
tracejado neutro: 3 0 3 3
tracejado neutro: 4 0 4 3
seta verde: 0 0 1 0
seta ambar: 1 0 1 1
seta verde: 1 1 2 1
seta verde: 2 1 3 1
seta ambar: 3 1 3 2
seta ambar: 3 2 3 3
seta verde: 3 3 4 3
ponto lilas: 0 0
ponto lilas: 4 3
```

## Fácil

**1.** Escreva a linha 4 do triângulo de Pascal.

> [!resposta] Ver a resolução
>
> $1 \quad 4 \quad 6 \quad 4 \quad 1$

**2.** Abra $(x + 1)^3$.

> [!resposta] Ver a resolução
>
> $x^3 + 3x^2 + 3x + 1$

**3.** Em uma grade de 2 por 2, só para a direita e para cima, quantos caminhos há?

> [!resposta] Ver a resolução
>
> Quatro passos, escolha 2 para subir: $\binom{4}{2} = 6$.

**4.** Quanto soma a linha 6?

> [!resposta] Ver a resolução
>
> $2^6 = 64$

**5.** $\binom{8}{3} = 56$ e $\binom{8}{4} = 70$. Quanto é $\binom{9}{4}$?

> [!resposta] Ver a resolução
>
> A soma dos dois de cima: **126**.

## Médio

**6.** Quantos caminhos há na grade de 4 por 3 do desenho?

> [!resposta] Ver a resolução
>
> 7 passos, 3 para cima: $\binom{7}{3} = 35$

**7.** Ache o coeficiente de $x^4$ em $(x + 2)^6$.

> [!resposta] Ver a resolução
>
> $\binom{6}{2} x^4 \cdot 2^2 = 15 \cdot 4 = 60$

**8.** Abra $(2x - 1)^4$.

> [!resposta] Ver a resolução
>
> $16x^4 - 32x^3 + 24x^2 - 8x + 1$. Os sinais se alternam.

**9.** Na grade 4 por 3, quantos caminhos passam pelo ponto $(2, 1)$?

> [!resposta] Ver a resolução
>
> Até lá: $\binom{3}{1} = 3$. Dali ao fim, faltam 2 por 2: $\binom{4}{2} = 6$.
>
> $3 \cdot 6 = 18$

**10.** Calcule $\dbinom{7}{3, 2, 2}$. O que esse número conta?

> [!resposta] Ver a resolução
>
> $\frac{7!}{3!\,2!\,2!} = 210$.
>
> Os jeitos de repartir 7 pessoas em equipes de 3, 2 e 2 **com nome**.

## Difícil

**11.** Ache o termo sem $x$ de $\left(x^2 + \dfrac{1}{x}\right)^6$.

> [!resposta] Ver a resolução
>
> Termo geral: $\binom{6}{k} x^{2(6 - k)} x^{-k} = \binom{6}{k} x^{12 - 3k}$.
>
> Expoente zero: $k = 4$. $\binom{6}{4} = 15$.

**12.** Quanto é $\binom{10}{0} - \binom{10}{1} + \binom{10}{2} - \cdots + \binom{10}{10}$?

> [!resposta] Ver a resolução
>
> É $(1 - 1)^{10} = 0$.
>
> Então há tantos grupos de tamanho par quanto de tamanho ímpar.

**13.** Na grade 4 por 3, quantos caminhos **não** passam pelo ponto $(2, 1)$ nem pelo $(3, 2)$?

> [!resposta] Ver a resolução
>
> Pelo primeiro: 18. Pelo segundo: $\binom{5}{2} \cdot \binom{2}{1} = 20$.
>
> Pelos dois: $3 \cdot 2 \cdot 2 = 12$.
>
> $35 - (18 + 20 - 12) = 9$

**14.** Use o binômio para calcular $1,01^{10}$ com quatro casas.

> [!resposta] Ver a resolução
>
> $1 + 10(0,01) + 45(0,0001) + 120(0,000001) + \cdots$
>
> $\approx 1 + 0,1 + 0,0045 + 0,00012 = 1,1046$

**15.** Some $\binom{3}{3} + \binom{4}{3} + \binom{5}{3} + \cdots + \binom{9}{3}$.

> [!resposta] Ver a resolução
>
> É o taco de hóquei: a soma de uma diagonal está uma casa abaixo, ao lado.
>
> $\binom{10}{4} = 210$

## Muito difícil

**16.** Mostre, contando de dois jeitos, que $\binom{n}{0}^2 + \binom{n}{1}^2 + \cdots + \binom{n}{n}^2 = \binom{2n}{n}$.

> [!resposta] Ver a resolução
>
> À direita: caminhos em uma grade $n$ por $n$.
>
> Todo caminho cruza a diagonal que liga os outros dois cantos, em um ponto só. Até o ponto $k$ há $\binom{n}{k}$ caminhos, e dali ao fim também.
>
> Somando nos pontos: a soma dos quadrados.

**17.** Some $1\binom{n}{1} + 2\binom{n}{2} + 3\binom{n}{3} + \cdots + n\binom{n}{n}$.

> [!resposta] Ver a resolução
>
> Conte times com **capitão**, de qualquer tamanho.
>
> Pelo tamanho $k$: $\binom{n}{k}$ times e $k$ capitães. É a soma.
>
> Pelo capitão: $n$ escolhas, e cada um dos outros entra ou não: $n \cdot 2^{n - 1}$.

**18.** Em uma grade de 4 por 4, quantos caminhos nunca passam **acima** da diagonal?

> [!resposta] Ver a resolução
>
> Os ruins tocam a linha logo acima dela. Reflita o começo de cada ruim nessa linha: eles viram **todos** os caminhos que vão a $(3, 5)$: $\binom{8}{3} = 56$.
>
> $\binom{8}{4} - 56 = 70 - 56 = 14$: um número de Catalan.

**19.** Pinte de preto os números ímpares das linhas 0 a 7 do triângulo. Quantos são? E nas linhas 0 a 63?

> [!resposta] Ver a resolução
>
> Uma linha $n$ tem $2^{u}$ ímpares, com $u$ o número de uns de $n$ em binário.
>
> Nas 8 primeiras: $3^3 = 27$ de 36.
>
> Nas 64 primeiras: $3^6 = 729$ de 2.080, só 35%. O desenho vira o triângulo de **Sierpinski**, um fractal.

**20.** Ache o coeficiente de $x^5$ em $(1 + x + x^2)^5$.

> [!resposta] Ver a resolução
>
> Escolha em cada parêntese 0, 1 ou 2. Com $b$ uns e $c$ dois: $b + 2c = 5$ e $b + c \le 5$.
>
> $(b, c) = (5, 0)$: 1. $(3, 1)$: $\frac{5!}{1!\,3!\,1!} = 20$. $(1, 2)$: $\frac{5!}{2!\,1!\,2!} = 30$.
>
> Total: **51**.

## Errou algum? Volte aqui

- **1, 4, 5, 12, 15, 17 e 19:** [Triângulo de Pascal](/conceitos/triangulo-de-pascal)
- **2, 7, 8, 11 e 14:** [Binômio de Newton](/conceitos/binomio-de-newton)
- **3, 6, 9, 13, 16 e 18:** [Contar caminhos em uma grade](/conceitos/contar-caminhos-em-uma-grade)
- **10 e 20:** [Coeficiente multinomial](/conceitos/coeficiente-multinomial)
