> [!definicao]
>
> $X$ tem distribuição **uniforme discreta** de $a$ até $b$ (inteiros) se cada um dos $n = b - a + 1$ valores tem a mesma chance:

$$
P(X = x) = \frac{1}{n} \qquad E(X) = \frac{a + b}{2} \qquad \text{Var}(X) = \frac{n^2 - 1}{12}
$$

> [!analogia] O globo do bingo
>
> Bolinhas do mesmo tamanho e do mesmo peso, bem misturadas. Nenhuma tem preferência. O gráfico é uma **régua deitada**: todas as barras da mesma altura. Se o globo tem o dobro de bolinhas, cada uma tem metade da chance.

```figura
titulo: Mais opções, barras mais baixas
plano: 0.2 12.8 -0.03 0.56
altura: 240
eixos: x
marcas: 1 0
controle: n 2 12 6 1
leitura: {n} valores, {100/n}% para cada um, média {(1+n)/2}
retangulos verde: 1/n 0.5 n+0.5 n 0.5
segmento ambar: (1+n)/2 0 (1+n)/2 1/n
```

## Passo a passo

**Um número de 10 a 19 é sorteado.**

### 1. Quantos valores?

$19 - 10 + 1 = 10$

### 2. Chance de cada um

$\frac{1}{10}$

### 3. Chance de passar de 15

16, 17, 18, 19: $\frac{4}{10}$

### 4. Média e desvio

$14{,}5$ e $\sqrt{\frac{99}{12}} \approx 2{,}87$

```conta
As contas do meio
E(X) = \frac{10 + 19}{2} = \frac{29}{2} = 14,5 | o meio entre o menor e o maior
\text{Var}(X) = \frac{10^2 - 1}{12} = \frac{99}{12} = 8,25 | são $n = 10$ valores
\sigma = \sqrt{8,25} \approx 2,87 | a raiz da variância
```

> [!atencao] O mais 1 que todo mundo esquece
>
> De 10 a 19 há **dez** números, e não nove. Conte as cercas, não os vãos: $b - a + 1$.

## De onde vem a variância

Comece com os valores $1, 2, \dots, n$. Somar uma constante a todos desloca a média, mas não muda a [variância](/conceitos/propriedades-da-variancia). Por isso, a conta vale para qualquer $a$.

```conta
A média
E(X) = \frac{1}{n}(1 + 2 + \cdots + n) | cada valor vezes $\frac{1}{n}$, em evidência
1 + 2 + \cdots + n = \frac{n(n+1)}{2} | pares das pontas somam $n + 1$, e são $\frac{n}{2}$ pares
E(X) = \frac{n + 1}{2} | o $n$ cancela
\frac{(1 + a - 1) + (n + a - 1)}{2} = \frac{a + b}{2} | deslocando tudo por $a - 1$: começa em $a$ e termina em $b$
```

```conta
A variância
E(X^2) = \frac{1}{n} \cdot \frac{n(n+1)(2n+1)}{6} | a soma dos quadrados tem fórmula pronta
= \frac{(n+1)(2n+1)}{6} | o $n$ cancela
\text{Var}(X) = \frac{(n+1)(2n+1)}{6} - \frac{(n+1)^2}{4} | média dos quadrados menos quadrado da média
= \frac{(n+1)\left[2(2n+1) - 3(n+1)\right]}{12} | denominador 12, com $n + 1$ em evidência
= \frac{(n+1)(4n + 2 - 3n - 3)}{12} | abra os parênteses
= \frac{(n+1)(n-1)}{12} = \frac{n^2 - 1}{12} | soma vezes diferença
```

```conta
Conferir com o dado
E(X^2) = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6} | direto da lista
\frac{91}{6} - \left(\frac{7}{2}\right)^2 = \frac{182}{12} - \frac{147}{12} = \frac{35}{12} | pela definição
\frac{6^2 - 1}{12} = \frac{35}{12} | pela fórmula: igual
```

## O que ela esconde

Somar uniformes **não** dá uniforme. Dois dados somados fazem um [triângulo](/conceitos/soma-de-variaveis-aleatorias), com 7 seis vezes mais provável do que 2.

**O problema do tanque:** foram vistos tanques inimigos com números de série 19, 40, 42 e 60. Quantos existem? Se os números são uniformes de 1 a $N$, um bom palpite é

$$
N \approx m + \frac{m}{k} - 1
$$

com $m$ o maior visto e $k$ quantos se viu. A ideia: os números vistos deixam buracos, e o buraco depois do maior deve ter o tamanho médio dos outros.

```conta
O palpite, pelos buracos
60 - 4 = 56 | números até 60 que **não** foram vistos
\frac{56}{4} = 14 | em 4 buracos, um antes de cada número visto: 14 em média
60 + 14 = 74 | um buraco médio depois do maior
m + \frac{m - k}{k} = m + \frac{m}{k} - 1 | a mesma conta, com letras
```
 Na Segunda Guerra, essa conta acertou a produção alemã muito melhor que os espiões.

> [!nao] Uniforme é uma suposição
>
> “Não sei nada, então são todos iguais” é um bom ponto de partida e um péssimo de chegada. As pessoas não escolhem números de 1 a 10 de modo uniforme: o 7 ganha disparado.

## Treine

**1.** Sorteio de 1 a 50. Chance de sair um múltiplo de 7?

> [!resposta] Ver a resposta
>
> Os múltiplos são 7, 14, 21, 28, 35, 42 e 49: 7 valores, em 50.
>
> $$
> \frac{7}{50} = \frac{14}{100} = 14\%
> $$

**2.** Média de um sorteio de 100 a 200?

> [!resposta] Ver a resposta
>
> O meio entre o menor e o maior:
>
> $$
> \frac{100 + 200}{2} = 150
> $$

**3.** Quantos valores há de $-3$ a $3$, e qual a variância?

> [!resposta] Ver a resposta
>
> $n = 3 - (-3) + 1 = 7$ valores.
>
> $$
> \text{Var}(X) = \frac{7^2 - 1}{12} = \frac{48}{12} = 4
> $$
>
> Conferindo: a média é 0, e $\frac{9 + 4 + 1 + 0 + 1 + 4 + 9}{7} = \frac{28}{7} = 4$ ✓
