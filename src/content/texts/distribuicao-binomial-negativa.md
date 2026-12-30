> [!definicao]
>
> O número de tentativas $X$ até o $r$-ésimo sucesso tem distribuição **binomial negativa**:

$$
P(X = k) = \binom{k-1}{r-1}p^r(1-p)^{k-r} \qquad k = r, r+1, \dots
$$

$$
E(X) = \frac{r}{p} \qquad \text{Var}(X) = \frac{r(1-p)}{p^2}
$$

> [!analogia] O vendedor e a meta
>
> A meta são 3 vendas, e ele só vai embora depois da terceira. O dia termina **com uma venda**, sempre. Antes dela, houve 2 vendas espalhadas entre as visitas anteriores, em qualquer ordem. Por isso a combinação olha para $k - 1$ visitas: a última já tem dono.

```figura
titulo: Esperar por mais sucessos
plano: 0.2 30.8 -0.02 0.32
altura: 260
eixos: x
marcas: 5 0
controle: r 1 6 3 1
controle: p 0.2 0.6 0.3 0.05
leitura: até o sucesso número {r}: em média {r/p} tentativas
retangulos verde: fat(x-1)/(fat(r-1)*fat(x-r))*p^r*(1-p)^(x-r) r-0.5 30.5 31-r 0.5
segmento ambar: r/p 0 r/p 0.28
```

## Passo a passo

**20% das visitas viram venda. Chance de a 3ª venda sair na 10ª visita?**

### 1. A última é venda

$0{,}2$

### 2. Nas 9 antes, 2 vendas

$\binom{9}{2} \cdot 0{,}2^2 \cdot 0{,}8^7 \approx 0{,}302$

### 3. Multiplique

$\approx 6{,}0\%$

Em média: $\frac{3}{0{,}2} = 15$ visitas para bater a meta.

## Binomial ou binomial negativa?

| | Fixo | Ao acaso |
| --- | --- | --- |
| Binomial | tentativas | sucessos |
| Negativa | sucessos | tentativas |

“Fiz 10 visitas, quantas vendas?” é [binomial](/conceitos/distribuicao-binomial). “Quero 3 vendas, quantas visitas?” é negativa.

E elas se conversam: precisar de **mais de** 10 visitas para 3 vendas é o mesmo que ter **no máximo 2** vendas em 10 visitas. Os dois dão 67,8%.

## É uma soma

Espere o 1º sucesso (geométrica), depois o 2º (outra geométrica), depois o 3º. Somando $r$ esperas independentes, saem a média $r \cdot \frac{1}{p}$ e a variância $r \cdot \frac{1-p}{p^2}$ sem esforço.

## O outro uso: contagens bagunçadas

Em muitos dados reais (acidentes por motorista, faltas por aluno, chamados por cliente), a variância é **bem maior** que a média. A [Poisson](/conceitos/distribuicao-de-poisson) exige que sejam iguais e não serve. A binomial negativa tem um botão a mais e se ajusta. O motivo: ela é uma Poisson em que **cada pessoa tem a sua taxa**, sorteada de uma [gama](/conceitos/distribuicao-gama).

> [!atencao] O erro do último sucesso
>
> Usar $\binom{k}{r}$ no lugar de $\binom{k-1}{r-1}$. Isso conta filas em que o último sucesso saiu antes e você continuou tentando sem precisar.

## Treine

**1.** Moeda: chance de a 2ª cara sair no 4º lançamento?

> [!resposta] Ver a resposta
>
> $\binom{3}{1} \cdot \frac{1}{16} = \frac{3}{16}$.

**2.** Um jogador acerta 40% dos lances. Quantos lances, em média, para 10 acertos?

> [!resposta] Ver a resposta
>
> 25.

**3.** Com $r = 1$, que distribuição sobra?

> [!resposta] Ver a resposta
>
> A [geométrica](/conceitos/distribuicao-geometrica).
