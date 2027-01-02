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

## De onde vem o atalho

A definição é $E[(X - \mu)^2]$. Abra o quadrado e tire a média de cada pedaço.

```conta
Da definição ao atalho
(X - \mu)^2 = X^2 - 2\mu X + \mu^2 | quadrado de uma diferença
E[(X - \mu)^2] = E(X^2) - 2\mu\,E(X) + \mu^2 | média de cada parcela; $2\mu$ e $\mu^2$ são constantes
= E(X^2) - 2\mu \cdot \mu + \mu^2 | $E(X)$ é o próprio $\mu$
= E(X^2) - 2\mu^2 + \mu^2 | $\mu$ vezes $\mu$
\text{Var}(X) = E(X^2) - \mu^2 | $-2\mu^2 + \mu^2$ deixa $-\mu^2$
```

```conta
Conferir com os dois empregos
\mu = 3\,000 | no emprego B: metade das vezes 0, metade 6 000
\frac{(0 - 3\,000)^2 + (6\,000 - 3\,000)^2}{2} = 9\,000\,000 | pela definição: as duas distâncias são 3 000
\frac{0^2 + 6\,000^2}{2} - 3\,000^2 | pelo atalho
= 18\,000\,000 - 9\,000\,000 = 9\,000\,000 | o mesmo número
\sigma = \sqrt{9\,000\,000} = 3\,000 | o salário costuma ficar a R\$ 3 000 da média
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

```conta
O dado, com as frações abertas
E(X^2) = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6} | a média dos quadrados
\mu^2 = \left(\frac{7}{2}\right)^2 = \frac{49}{4} | $3,5$ é $\frac{7}{2}$
\frac{91}{6} - \frac{49}{4} = \frac{182}{12} - \frac{147}{12} | mesmo denominador: 12
\text{Var}(X) = \frac{35}{12} \approx 2,92 | subtraia
\sigma = \sqrt{2,92} \approx 1,71 | a raiz devolve a unidade do dado
```

Os lançamentos ficam, em geral, a uns 1,7 da média.

## Por que ao quadrado?

A média das distâncias **com sinal** é sempre zero, pois $E(X - \mu) = E(X) - \mu = \mu - \mu = 0$: o que passa de um lado compensa o outro. Precisamos tirar o sinal. O quadrado faz isso, pesa mais os que estão **longe**, e dá uma fórmula que se comporta bem em [somas](/conceitos/propriedades-da-variancia).

O preço: a unidade fica estranha. A variância de alturas em cm sai em **cm²**. Por isso, na hora de falar, tire a raiz e use o desvio padrão.

## Na contínua

**$X$ uniforme entre 0 e 1:** $E(X) = \frac{1}{2}$, $E(X^2) = \frac{1}{3}$.

$$
\text{Var}(X) = \frac{1}{3} - \frac{1}{4} = \frac{1}{12}
$$

## Sim ou não

Se $X$ vale 1 com chance $p$ e 0 com chance $1 - p$, a conta inteira cabe em poucas linhas:

```conta
A variância de um sim ou não
E(X) = 1 \cdot p + 0 \cdot (1 - p) = p | cada valor vezes a chance
E(X^2) = 1^2 \cdot p + 0^2 \cdot (1 - p) = p | 1 ao quadrado é 1, e 0 ao quadrado é 0
\text{Var}(X) = p - p^2 | média dos quadrados menos quadrado da média
= p(1 - p) | ponha o $p$ em evidência
0,5 \cdot 0,5 = 0,25 \qquad 0,9 \cdot 0,1 = 0,09 | meio a meio varia mais do que quase certo
```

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
> Média: $\frac{2 + 8}{2} = 5$. Distâncias: $2 - 5 = -3$ e $8 - 5 = 3$.
>
> $$
> \frac{(-3)^2 + 3^2}{2} = \frac{9 + 9}{2} = 9
> $$
>
> Pelo atalho: $\frac{4 + 64}{2} - 25 = 34 - 25 = 9$ ✓

**2.** $E(X) = 4$ e $E(X^2) = 25$. Desvio padrão?

> [!resposta] Ver a resposta
>
> $\text{Var}(X) = E(X^2) - E(X)^2 = 25 - 4^2 = 25 - 16 = 9$.
>
> $$
> \sigma = \sqrt{9} = 3
> $$

**3.** Uma variável com variância zero vale quanto?

> [!resposta] Ver a resposta
>
> Sempre a própria média: é uma constante.
