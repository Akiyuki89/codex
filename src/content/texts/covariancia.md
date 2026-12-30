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

> [!atencao] Zero não quer dizer independente
>
> $X$ vale $-1$, $0$ ou $1$, com chances iguais, e $Y = X^2$. $E(XY) = E(X^3) = 0$ e $E(X) = 0$: covariância **zero**. Mas $Y$ é totalmente determinado por $X$! A covariância só enxerga relações **em linha reta**.

## Várias variáveis: a matriz

$$
\Sigma = \begin{pmatrix} \text{Var}(X) & \text{Cov}(X, Y) \\ \text{Cov}(X, Y) & \text{Var}(Y) \end{pmatrix}
$$

É simétrica e nunca dá variância negativa: é [positiva semidefinida](/conceitos/matrizes-positivas-definidas). Os [autovetores](/conceitos/autovalores-e-autovetores) dela são as direções em que os dados mais se espalham, a base do [PCA](/conceitos/pca).

> [!sim] Diversificar em uma linha
>
> Dois investimentos com a mesma variância $\sigma^2$, metade em cada. Se $\rho = 1$, o risco não muda. Se $\rho = 0$, a variância cai à metade. Se $\rho = -1$, o risco some. O que protege não é ter **muitos**, é ter **diferentes**.

## Treine

**1.** $E(XY) = 10$, $E(X) = 2$, $E(Y) = 4$. Covariância?

> [!resposta] Ver a resposta
>
> $10 - 8 = 2$.

**2.** $\text{Cov}(X, Y) = 3$. Quanto é $\text{Cov}(2X, -Y)$?

> [!resposta] Ver a resposta
>
> $-6$.

**3.** Variâncias 4 e 9, covariância $-2$. Variância de $X + Y$?

> [!resposta] Ver a resposta
>
> $4 + 9 - 4 = 9$.
