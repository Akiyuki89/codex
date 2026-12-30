> [!definicao]
>
> A **variância** de $X$ é a média das distâncias ao quadrado até a média $\mu = E(X)$. O **desvio padrão** $\sigma$ é a raiz dela.

$$
\text{Var}(X) = E[(X - \mu)^2] = E(X^2) - \mu^2 \qquad \sigma = \sqrt{\text{Var}(X)}
$$

> [!analogia] Dois empregos
>
> No emprego A, você ganha R\$ 3000 todo mês. No B, uma moeda decide: zero ou R\$ 6000. A média é a **mesma**. Mas no B, metade dos meses não paga o aluguel. A média não conta essa história. A variância conta.

```figura
titulo: Mesma média, outro risco
plano: -0.7 6.7 -0.06 0.62
altura: 240
eixos: x
marcas: 1 0
controle: d 0 3 3 0.5
leitura: ganha {3-d} ou {3+d} mil, meio a meio: média 3, desvio {d}
retangulos verde: 0.5 3-d-0.12 3-d+0.12 1 0.5
retangulos verde: 0.5 3+d-0.12 3+d+0.12 1 0.5
segmento ambar: 3 -0.04 3 0.56
seta lilas: 3 0.25 3+d 0.25
seta lilas: 3 0.25 3-d 0.25
```

## Passo a passo: o dado

### 1. A média

$\mu = 3{,}5$

### 2. A média dos quadrados

$E(X^2) = \frac{91}{6}$

### 3. Tire o quadrado da média

$\frac{91}{6} - \frac{49}{4} = \frac{35}{12} \approx 2{,}92$

### 4. A raiz

$\sigma \approx 1{,}71$

Os lançamentos ficam, em geral, a uns 1,7 da média.

## Por que ao quadrado?

A média das distâncias **com sinal** é sempre zero: o que passa de um lado compensa o outro. Precisamos tirar o sinal. O quadrado faz isso, pesa mais os que estão **longe**, e dá uma fórmula que se comporta bem em [somas](/conceitos/propriedades-da-variancia).

O preço: a unidade fica estranha. A variância de alturas em cm sai em **cm²**. Por isso, na hora de falar, tire a raiz e use o desvio padrão.

## Na contínua

**$X$ uniforme entre 0 e 1:** $E(X) = \frac{1}{2}$, $E(X^2) = \frac{1}{3}$.

$$
\text{Var}(X) = \frac{1}{3} - \frac{1}{4} = \frac{1}{12}
$$

## Sim ou não

Se $X$ vale 1 com chance $p$ e 0 com chance $1 - p$, então $E(X) = E(X^2) = p$, e

$$
\text{Var}(X) = p - p^2 = p(1 - p)
$$

É maior em $p = \frac{1}{2}$: a dúvida máxima é o meio a meio.

> [!atencao] A ordem importa no atalho
>
> $E(X^2)$ é a média **dos quadrados**. $E(X)^2$ é o quadrado **da média**. A primeira é sempre maior ou igual. Deu variância negativa? Você trocou as duas.

> [!nao] Variância não é defeito
>
> Em investimento, variar é risco. Em busca de emprego, pode ser oportunidade: basta **uma** proposta excelente. O número só mede o espalhamento, e o contexto diz se isso é bom.

## Treine

**1.** $X$ vale 2 ou 8, meio a meio. Variância?

> [!resposta] Ver a resposta
>
> Média 5, distâncias 3 e 3: $9$.

**2.** $E(X) = 4$ e $E(X^2) = 25$. Desvio padrão?

> [!resposta] Ver a resposta
>
> $\sqrt{25 - 16} = 3$.

**3.** Uma variável com variância zero vale quanto?

> [!resposta] Ver a resposta
>
> Sempre a própria média: é uma constante.
