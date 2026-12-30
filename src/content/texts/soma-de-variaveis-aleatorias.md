> [!definicao]
>
> Se $X$ e $Y$ são independentes, a distribuição de $S = X + Y$ é a **convolução**:

$$
P(S = s) = \sum_x P(X = x) \cdot P(Y = s - x)
$$

$$
f_S(s) = \int f_X(x)\,f_Y(s - x)\,dx
$$

> [!analogia] Juntar o troco
>
> “De quantos jeitos dá R\$ 7 com o que está no bolso esquerdo mais o direito?” Se há 1 no esquerdo, precisa haver 6 no direito. Se há 2, precisa haver 5. Você passeia por todos os valores de um bolso, e o outro é **obrigado** a completar: é o $s - x$ da fórmula.

```figura
titulo: Some mais dados e nasce o sino
plano: 0.4 18.6 -0.02 0.19
altura: 250
eixos: x
marcas: 2 0
passo: Um dado: todos iguais, 1/6.
retangulos verde: 1/6 0.5 6.5 6 0.5
passo: Dois dados: um triângulo com pico no 7.
retangulos lilas: (6-abs(x-7))/36 1.5 12.5 11 0.5
passo: Três dados: já parece um sino, com centro em 10,5.
retangulos ambar: (fat(x-1)/(2*fat(x-3))-3*(sinal(x-8.5)+1)/2*fat(abs(x-7))/(2*fat(abs(x-9)))+3*(sinal(x-14.5)+1)/2*fat(abs(x-13))/(2*fat(abs(x-15))))/216 2.5 18.5 16 0.5
```

## Passo a passo

**Um dado de 4 lados mais uma moeda (cara vale 1, coroa vale 0). Distribuição da soma?**

### 1. Soma 0

impossível: o dado começa em 1

### 2. Soma 1

(1, 0): $\frac{1}{4} \cdot \frac{1}{2} = \frac{1}{8}$

### 3. Somas 2, 3 e 4

dois pares cada: $\frac{2}{8}$

### 4. Soma 5

(4, 1): $\frac{1}{8}$

### 5. Confira

$\frac{1 + 2 + 2 + 2 + 1}{8} = 1$ ✓

## Contínuas: duas uniformes

**Dois números ao acaso entre 0 e 1. A soma vai de 0 a 2.** A densidade é um **triângulo**:

$$
f(s) = \begin{cases} s & 0 \le s \le 1 \\ 2 - s & 1 \le s \le 2 \end{cases}
$$

Há muito mais jeitos de chegar perto de 1 do que perto de 0, em que os **dois** precisam ser pequenos.

## Famílias que se fecham

Algumas somas continuam na mesma família:

| Some duas | Dá |
| --- | --- |
| [normais](/conceitos/distribuicao-normal) | normal: $\mu_1 + \mu_2$, $\sigma_1^2 + \sigma_2^2$ |
| [Poisson](/conceitos/distribuicao-de-poisson) | Poisson: $\lambda_1 + \lambda_2$ |
| [binomiais](/conceitos/distribuicao-binomial), mesmo $p$ | binomial: $n_1 + n_2$ |
| [exponenciais](/conceitos/distribuicao-exponencial), mesma taxa | [gama](/conceitos/distribuicao-gama) |

**Exemplo:** duas pessoas, com pesos normais de média 70 e desvio 6 e de média 60 e desvio 8. O peso das duas juntas é normal, com média 130 e desvio $\sqrt{36 + 64} = 10$.

> [!atencao] Somar variáveis não é somar curvas
>
> $f_S \ne f_X + f_Y$. Somar as curvas daria área 2. A [mistura](/conceitos/probabilidade-total) de dois grupos (metade homens, metade mulheres) é a média das curvas e pode ter **dois** picos. A soma é outra coisa: pega uma pessoa **de cada** grupo.

> [!sim] Por que o sino aparece sempre
>
> Na figura, um dado é plano, dois fazem um triângulo, três já curvam. Continue e, seja qual for a distribuição do começo (com variância finita), a soma vira a curva normal. É o [teorema central do limite](/conceitos/teorema-central-do-limite).

## Treine

**1.** Três dados: chance de soma 3?

> [!resposta] Ver a resposta
>
> $\frac{1}{216}$.

**2.** Dois números uniformes entre 0 e 1. $P(S < 0{,}5)$?

> [!resposta] Ver a resposta
>
> Triângulo: $\frac{0{,}5 \cdot 0{,}5}{2} = 0{,}125$.

**3.** Chegam em média 3 e-mails por hora de um tipo e 2 de outro (Poisson). E o total?

> [!resposta] Ver a resposta
>
> Poisson com média 5.
