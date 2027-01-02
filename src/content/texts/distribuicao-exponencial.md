> [!definicao]
>
> Se os eventos ocorrem ao acaso com taxa $\lambda$ por unidade de tempo, a espera $X$ até o próximo tem distribuição **exponencial**:

$$
f(x) = \lambda e^{-\lambda x} \quad (x \ge 0) \qquad P(X > x) = e^{-\lambda x}
$$

$$
E(X) = \frac{1}{\lambda} \qquad \text{desvio} = \frac{1}{\lambda}
$$

> [!analogia] O próximo cliente
>
> Entram 12 clientes por hora na padaria, sem combinar. Em média, um a cada 5 minutos. Mas não de 5 em 5 certinhos: às vezes três quase juntos, às vezes um silêncio de 15 minutos. Esperas **curtas são as mais comuns**, e de vez em quando vem uma longa.

```figura
titulo: Quanto maior a taxa, mais depressa cai
plano: -0.5 10.5 -0.08 1.1
altura: 260
marcas: 2 0.5
controle: l 0.1 1 0.3 0.1
controle: x0 0 10 2 0.5
leitura: média {1/l}; chance de passar de {x0}: {100*exp(-l*x0)}%
area verde: l*exp(-l*x) x0 10.5
curva lilas: l*exp(-l*x) 0 10.5
```

## Passo a passo

**12 clientes por hora.**

### 1. A taxa por minuto

$\lambda = \frac{12}{60} = 0{,}2$

### 2. A média

$\frac{1}{0{,}2} = 5$ minutos

### 3. Esperar mais de 10

$e^{-0,2 \cdot 10} = e^{-2} \approx 13{,}5\%$

### 4. Esperar menos de 1

$1 - e^{-0,2} \approx 18{,}1\%$

```conta
As contas do passo a passo
\lambda = \frac{12 \text{ clientes}}{60 \text{ min}} = 0,2 | clientes por minuto
P(X > 10) = e^{-0,2 \cdot 10} = e^{-2} \approx 0,135 | a fórmula de passar de $x$
P(X > 1) = e^{-0,2 \cdot 1} = e^{-0,2} \approx 0,819 | passar de 1 minuto
P(X < 1) = 1 - 0,819 = 0,181 | o contrário
```

> [!atencao] Mesma unidade
>
> A taxa por hora com tempo em minutos dá absurdo. Converta antes.

## De onde vem

“Esperar mais de $x$” é o mesmo que “**nenhum** evento até $x$”. Pela [Poisson](/conceitos/distribuicao-de-poisson) com média $\lambda x$, a chance de zero é $e^{-\lambda x}$. São as duas faces da mesma moeda:

| Poisson | Exponencial |
| --- | --- |
| **quantos** em um tempo | **quanto tempo** até um |
| conta | mede |

Da chance de passar de $x$ saem a densidade, a média e o desvio.

```conta
A densidade
P(X > x) = \frac{e^{-\lambda x}(\lambda x)^0}{0!} = e^{-\lambda x} | Poisson com média $\lambda x$ e zero eventos
F(x) = 1 - e^{-\lambda x} | a acumulada é o contrário
f(x) = F'(x) = \lambda e^{-\lambda x} | derive: a derivada de $-\lambda x$ é $-\lambda$, e menos com menos dá mais
```

```conta
A média, por partes
E(X) = \int_0^{\infty} x \cdot \lambda e^{-\lambda x}\,dx | valor vezes densidade
u = x, \quad dv = \lambda e^{-\lambda x}dx \Rightarrow v = -e^{-\lambda x} | derive $x$, integre a exponencial
= \big[-x e^{-\lambda x}\big]_0^{\infty} + \int_0^{\infty} e^{-\lambda x}\,dx | a fórmula das partes
= 0 + \left[-\frac{e^{-\lambda x}}{\lambda}\right]_0^{\infty} | nas pontas dá zero: a exponencial vence o $x$
= 0 + \frac{1}{\lambda} = \frac{1}{\lambda} | no infinito, 0; em zero, $-\frac{1}{\lambda}$, que se subtrai
```

```conta
O desvio
E(X^2) = \int_0^{\infty} x^2\lambda e^{-\lambda x}\,dx | a média dos quadrados
= \big[-x^2e^{-\lambda x}\big]_0^{\infty} + \int_0^{\infty} 2x\,e^{-\lambda x}\,dx | partes, com $u = x^2$
= 0 + \frac{2}{\lambda}\int_0^{\infty} x\,\lambda e^{-\lambda x}\,dx = \frac{2}{\lambda} \cdot \frac{1}{\lambda} | multiplique e divida por $\lambda$: apareceu a média
\text{Var}(X) = \frac{2}{\lambda^2} - \frac{1}{\lambda^2} = \frac{1}{\lambda^2} | menos o quadrado da média
\sigma = \frac{1}{\lambda} | a raiz: igual à média
```

## A mediana é menor que a média

```conta
Achar a mediana
e^{-\lambda x} = \frac{1}{2} | metade das esperas passa da mediana
-\lambda x = \ln\frac{1}{2} = -\ln 2 | o logaritmo desfaz a exponencial
x = \frac{\ln 2}{\lambda} \approx \frac{0,693}{\lambda} | divida por $-\lambda$
x = 0,693 \cdot 5 \approx 3,5 | com média 5 minutos, $\frac{1}{\lambda} = 5$
```

Poucas esperas enormes puxam a média para cima da mediana.

É a mesma conta da **meia-vida** de um material radioativo: o tempo em que metade dos átomos decai.

## Sem memória

**Já esperei 10 minutos. Quanto falta, em média?** Os mesmos 5.

```conta
Por que o tempo já gasto não conta
P(X > s + t \mid X > s) = \frac{P(X > s + t)}{P(X > s)} | a condicional: passar de $s + t$ inclui passar de $s$
= \frac{e^{-\lambda(s+t)}}{e^{-\lambda s}} | troque cada chance pela fórmula
= e^{-\lambda s - \lambda t + \lambda s} | na divisão, subtraia os expoentes
= e^{-\lambda t} = P(X > t) | o $s$ sumiu: é como começar agora
```

É a única contínua com essa propriedade.

> [!nao] Bom para o quê?
>
> Para chegadas ao acaso e falhas **por acidente** (um raio, um pico de luz). Ruim para o que **envelhece**: um pneu com 50 mil km não é igual a um novo. Para desgaste, use a [Weibull](/conceitos/distribuicao-de-weibull).

> [!sim] O paradoxo do ônibus
>
> Ônibus passam ao acaso, um a cada 10 minutos em média. Quanto você espera, chegando a qualquer hora? Não são 5 minutos: são **10**. Quem chega ao acaso tem mais chance de cair em um intervalo comprido, porque ele ocupa mais tempo do dia.

```conta
A espera média no ponto
\frac{x}{10} \cdot f(x) | a chance de cair em um intervalo de tamanho $x$ cresce com o $x$
\frac{x}{2} | caindo nele ao acaso, falta metade, em média
E = \int_0^{\infty} \frac{x}{2} \cdot \frac{x}{10}f(x)\,dx = \frac{E(X^2)}{20} | junte as duas ideias
= \frac{2 \cdot 10^2}{20} = 10 | $E(X^2) = \frac{2}{\lambda^2}$, com $\frac{1}{\lambda} = 10$
```

## Treine

**1.** Uma lâmpada dura em média 2000 h (exponencial). Chance de passar de 2000?

> [!resposta] Ver a resposta
>
> $\lambda = \frac{1}{2000}$ por hora.
>
> $$
> P(X > 2000) = e^{-2000/2000} = e^{-1} \approx 0,368
> $$
>
> **36,8%**, e não 50%: a média fica acima da mediana.

**2.** Terremotos ocorrem a cada 50 anos em média. Chance de um nos próximos 10?

> [!resposta] Ver a resposta
>
> $\lambda = \frac{1}{50} = 0{,}02$ por ano. Em 10 anos, $\lambda x = 0{,}2$.
>
> $$
> 1 - e^{-0,2} \approx 1 - 0{,}819 = 0{,}181
> $$
>
> **18,1%**.

**3.** Dois caixas, cada um com taxa de 6 atendimentos por hora. Tempo médio até **algum** ficar livre?

> [!resposta] Ver a resposta
>
> Nenhum ficou livre até $x$: $e^{-6x} \cdot e^{-6x} = e^{-12x}$. As taxas somam 12 por hora.
>
> $$
> \frac{1}{12} \text{ de hora} = \frac{60}{12} = 5 \text{ minutos}
> $$
