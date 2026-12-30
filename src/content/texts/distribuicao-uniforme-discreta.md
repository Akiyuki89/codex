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

> [!atencao] O mais 1 que todo mundo esquece
>
> De 10 a 19 há **dez** números, e não nove. Conte as cercas, não os vãos: $b - a + 1$.

## De onde vem a variância

Para o dado: $E(X^2) = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6}$, menos $\frac{49}{4}$, dá $\frac{35}{12}$. Pela fórmula, $\frac{36 - 1}{12} = \frac{35}{12}$ ✓.

## O que ela esconde

Somar uniformes **não** dá uniforme. Dois dados somados fazem um [triângulo](/conceitos/soma-de-variaveis-aleatorias), com 7 seis vezes mais provável do que 2.

**O problema do tanque:** foram vistos tanques inimigos com números de série 19, 40, 42 e 60. Quantos existem? Se os números são uniformes de 1 a $N$, um bom palpite é

$$
N \approx m + \frac{m}{k} - 1
$$

com $m$ o maior visto e $k$ quantos se viu: $60 + 15 - 1 = 74$. Na Segunda Guerra, essa conta acertou a produção alemã muito melhor que os espiões.

> [!nao] Uniforme é uma suposição
>
> “Não sei nada, então são todos iguais” é um bom ponto de partida e um péssimo de chegada. As pessoas não escolhem números de 1 a 10 de modo uniforme: o 7 ganha disparado.

## Treine

**1.** Sorteio de 1 a 50. Chance de sair um múltiplo de 7?

> [!resposta] Ver a resposta
>
> 7, 14, ..., 49: 7 valores, 14%.

**2.** Média de um sorteio de 100 a 200?

> [!resposta] Ver a resposta
>
> 150.

**3.** Quantos valores há de $-3$ a $3$, e qual a variância?

> [!resposta] Ver a resposta
>
> 7 valores, $\frac{48}{12} = 4$.
