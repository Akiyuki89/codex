> [!definicao]
>
> O módulo inteiro de **variáveis aleatórias**, para consulta.

> [!analogia] Ficha técnica
>
> Todo produto tem uma ficha: peso, medidas, voltagem. Uma variável aleatória também: onde fica o centro (média), quanto espalha (desvio) e com quem anda (covariância). Com essa ficha se resolve quase tudo, mesmo sem saber a distribuição inteira.

```figura
titulo: Centro e espalhamento
plano: -0.4 10.4 -0.05 0.46
altura: 250
eixos: x
marcas: 1 0
controle: m 3 7 5 0.5
controle: s 1 2 1.25 0.25
leitura: média {m}, desvio {s}, variância {s^2}
area verde: exp(-((x-m)/s)^2/2)/(s*2.5066) m-s m+s
curva lilas: exp(-((x-m)/s)^2/2)/(s*2.5066)
segmento ambar: m 0 m 0.4/s
```

## Discreta e contínua

| | Discreta | Contínua |
| --- | --- | --- |
| Tem | $p(x)$ | $f(x)$ |
| Total | $\sum p = 1$ | $\int f = 1$ |
| [Média](/conceitos/valor-esperado) | $\sum x\,p(x)$ | $\int x f(x)\,dx$ |
| [Média de g](/conceitos/esperanca-de-uma-funcao) | $\sum g(x)p(x)$ | $\int g(x)f(x)\,dx$ |
| [Acumulada](/conceitos/funcao-de-distribuicao-acumulada) | escada | rampa |

## Média

$$
E(aX + b) = aE(X) + b
$$

$$
E(X + Y) = E(X) + E(Y) \quad \text{sempre}
$$

$$
E(X) = E\big(E(X \mid Y)\big)
$$

## Variância

$$
\text{Var}(X) = E(X^2) - E(X)^2
$$

$$
\text{Var}(aX + b) = a^2\,\text{Var}(X)
$$

$$
\text{Var}(X \pm Y) = \text{Var}(X) + \text{Var}(Y) \pm 2\,\text{Cov}(X, Y)
$$

$$
\sigma_{\text{média de } n} = \frac{\sigma}{\sqrt{n}}
$$

## Duas variáveis

| Nome | Conta |
| --- | --- |
| [Marginal](/conceitos/distribuicao-conjunta) | some a outra |
| [Condicional](/conceitos/esperanca-condicional) | casa ÷ total da linha |
| [Covariância](/conceitos/covariancia) | $E(XY) - E(X)E(Y)$ |
| Correlação | $\frac{\text{Cov}}{\sigma_X\sigma_Y}$ |
| [Soma](/conceitos/soma-de-variaveis-aleatorias) | convolução |

## Se forem independentes

$$
E(XY) = E(X)E(Y) \qquad \text{Cov}(X, Y) = 0
$$

$$
M_{X+Y}(t) = M_X(t)\,M_Y(t)
$$

> [!atencao] Os quatro tropeços
>
> $E(X^2)$ não é $E(X)^2$. Desvios não se somam. Variância da diferença **soma**. Covariância zero não prova independência.

> [!sim] Densidade em uma frase
>
> A altura diz onde há mais chance. A **área** diz quanta.

## Treine

**1.** $E(X) = 2$, $\text{Var}(X) = 9$. Quanto é $E(X^2)$?

> [!resposta] Ver a resposta
>
> $9 + 4 = 13$.

**2.** $Y = 10 - 3X$, com $\text{Var}(X) = 4$. Desvio de $Y$?

> [!resposta] Ver a resposta
>
> $3 \cdot 2 = 6$.

**3.** Média e desvio da soma de 100 dados?

> [!resposta] Ver a resposta
>
> $350$ e $\sqrt{100 \cdot \frac{35}{12}} \approx 17{,}1$.
