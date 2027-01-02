> [!definicao]
>
> A **covariância** é a média do produto dos desvios:

$$
\text{Cov}(X, Y) = E[(X - \mu_X)(Y - \mu_Y)] = E(XY) - E(X)E(Y)
$$

> [!analogia] Dois dançarinos
>
> Um vai para a direita do centro da pista, o outro também: produto positivo. Os dois à esquerda: menos com menos, positivo de novo. Se **quase sempre** estão do mesmo lado, a soma dá um número grande e positivo. Se um foge do outro, dá negativo. Se cada um dança por si, os sinais se cancelam.

```figura
titulo: Quatro quadrantes, dois sinais
plano: -3.2 3.2 -3.2 3.2
altura: igual
eixos: nenhum
controle: r -0.9 0.9 0.7 0.1
leitura: com inclinação {r}, a covariância é {r*1.9}
retangulo verde: 0 0 3 3
retangulo verde: -3 -3 3 3
retangulo erro: -3 0 3 3
retangulo erro: 0 -3 3 3
ponto neutro: -2 r*(-2)+0.9*raiz(1-r^2)
ponto neutro: -1.5 r*(-1.5)-1.1*raiz(1-r^2)
ponto neutro: -1 r*(-1)+1.6*raiz(1-r^2)
ponto neutro: -0.5 r*(-0.5)-0.8*raiz(1-r^2)
ponto neutro: 0.4 r*0.4+0.5*raiz(1-r^2)
ponto neutro: 0.9 r*0.9-1.5*raiz(1-r^2)
ponto neutro: 1.4 r*1.4+1.2*raiz(1-r^2)
ponto neutro: 2.2 r*2.2+0.37*raiz(1-r^2)
texto verde: 2.7 2.7 | +
texto verde: -2.7 -2.7 | +
texto erro: -2.7 2.7 | −
texto erro: 2.7 -2.7 | −
```

## De onde vem o atalho

```conta
Abrir o produto dos desvios
(X - \mu_X)(Y - \mu_Y) | o produto das duas distâncias
= XY - \mu_Y X - \mu_X Y + \mu_X\mu_Y | termo por termo
E(XY) - \mu_Y E(X) - \mu_X E(Y) + \mu_X\mu_Y | tire a média; $\mu_X$ e $\mu_Y$ são constantes
= E(XY) - \mu_X\mu_Y - \mu_X\mu_Y + \mu_X\mu_Y | $E(X) = \mu_X$ e $E(Y) = \mu_Y$
\text{Cov}(X, Y) = E(XY) - E(X)E(Y) | um par cancela, e sobra um com sinal de menos
```

## Passo a passo

| $X$ | $Y$ | Chance |
| --- | --- | --- |
| 0 | 0 | 0,4 |
| 1 | 0 | 0,1 |
| 0 | 1 | 0,1 |
| 1 | 1 | 0,4 |

### 1. Médias

$E(X) = 0{,}5$ e $E(Y) = 0{,}5$

### 2. Média do produto

só (1, 1) conta: $E(XY) = 0{,}4$

### 3. Covariância

$0{,}4 - 0{,}25 = 0{,}15$

```conta
A conta pela tabela e pela definição
E(X) = 0 \cdot 0,4 + 1 \cdot 0,1 + 0 \cdot 0,1 + 1 \cdot 0,4 = 0,5 | cada $x$ vezes a chance; $E(Y)$ dá igual
E(XY) = 1 \cdot 1 \cdot 0,4 = 0,4 | nas outras linhas, algum dos dois é zero
0,4 - 0,5 \cdot 0,5 = 0,15 | pelo atalho
0,25 \cdot 0,8 - 0,25 \cdot 0,2 = 0,15 | pela definição: desvios $\pm 0,5$; produto $+0,25$ em 80% e $-0,25$ em 20%
```

Positiva: quando um é 1, o outro costuma ser.

## Propriedades

- $\text{Cov}(X, X) = \text{Var}(X)$
- $\text{Cov}(X, Y) = \text{Cov}(Y, X)$
- $\text{Cov}(aX + b, Y) = a\,\text{Cov}(X, Y)$
- $\text{Cov}(X + Z, Y) = \text{Cov}(X, Y) + \text{Cov}(Z, Y)$
- $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y)$

Ela se comporta como um [produto interno](/conceitos/produto-interno), e o desvio padrão é o “tamanho” da variável.

## O tamanho não diz nada

Covariância de 1200 é muito? Depende das unidades: em centímetros é 100 vezes maior que em metros. Para comparar, divida pelos desvios:

$$
\rho = \frac{\text{Cov}(X, Y)}{\sigma_X\,\sigma_Y} \qquad -1 \le \rho \le 1
$$

É a **correlação**. No exemplo, $\sigma_X = \sigma_Y = 0{,}5$, então $\rho = \frac{0{,}15}{0{,}25} = 0{,}6$.

```conta
Chegar à correlação
\text{Var}(X) = 0,5 \cdot (1 - 0,5) = 0,25 | $X$ é um sim ou não com $p = 0,5$
\sigma_X = \sqrt{0,25} = 0,5 | o mesmo vale para $Y$
\rho = \frac{0,15}{0,5 \cdot 0,5} = \frac{0,15}{0,25} = 0,6 | covariância sobre o produto dos desvios
```

> [!atencao] Zero não quer dizer independente
>
> $X$ vale $-1$, $0$ ou $1$, com chances iguais, e $Y = X^2$. $E(XY) = E(X^3) = 0$ e $E(X) = 0$: covariância **zero**. Mas $Y$ é totalmente determinado por $X$! A covariância só enxerga relações **em linha reta**.

```conta
Zero, mesmo com dependência total
E(X) = \frac{-1 + 0 + 1}{3} = 0 | os valores se equilibram
E(XY) = E(X^3) = \frac{-1 + 0 + 1}{3} = 0 | $Y = X^2$, então $XY = X^3$; o cubo guarda o sinal
\text{Cov}(X, Y) = 0 - 0 \cdot \frac{2}{3} = 0 | $E(Y) = \frac{1 + 0 + 1}{3} = \frac{2}{3}$
P(Y = 1 \mid X = 1) = 1 \ne \frac{2}{3} | mas saber $X$ revela $Y$: não são independentes
```

## Várias variáveis: a matriz

$$
\Sigma = \begin{pmatrix} \text{Var}(X) & \text{Cov}(X, Y) \\ \text{Cov}(X, Y) & \text{Var}(Y) \end{pmatrix}
$$

É simétrica e nunca dá variância negativa: é [positiva semidefinida](/conceitos/matrizes-positivas-definidas). Os [autovetores](/conceitos/autovalores-e-autovetores) dela são as direções em que os dados mais se espalham, a base do [PCA](/conceitos/pca).

```conta
Metade em cada investimento
\text{Var}\left(\tfrac{1}{2}X + \tfrac{1}{2}Y\right) | a variância da carteira
= \tfrac{1}{4}\sigma^2 + \tfrac{1}{4}\sigma^2 + 2 \cdot \tfrac{1}{4}\rho\sigma^2 | os $\frac{1}{2}$ saem ao quadrado; a covariância é $\rho\sigma^2$
= \frac{\sigma^2}{2}(1 + \rho) | junte tudo e ponha em evidência
\rho = 1 \to \sigma^2, \quad \rho = 0 \to \frac{\sigma^2}{2}, \quad \rho = -1 \to 0 | os três casos
```

> [!sim] Diversificar em uma linha
>
> Dois investimentos com a mesma variância $\sigma^2$, metade em cada. Se $\rho = 1$, o risco não muda. Se $\rho = 0$, a variância cai à metade. Se $\rho = -1$, o risco some. O que protege não é ter **muitos**, é ter **diferentes**.

## Treine

**1.** $E(XY) = 10$, $E(X) = 2$, $E(Y) = 4$. Covariância?

> [!resposta] Ver a resposta
>
> Média do produto menos produto das médias:
>
> $$
> 10 - 2 \cdot 4 = 10 - 8 = 2
> $$

**2.** $\text{Cov}(X, Y) = 3$. Quanto é $\text{Cov}(2X, -Y)$?

> [!resposta] Ver a resposta
>
> Cada constante sai multiplicando: o 2 e o $-1$.
>
> $$
> 2 \cdot (-1) \cdot 3 = -6
> $$

**3.** Variâncias 4 e 9, covariância $-2$. Variância de $X + Y$?

> [!resposta] Ver a resposta
>
> Use $\text{Var}(X) + \text{Var}(Y) + 2\,\text{Cov}(X, Y)$:
>
> $$
> 4 + 9 + 2 \cdot (-2) = 13 - 4 = 9
> $$
