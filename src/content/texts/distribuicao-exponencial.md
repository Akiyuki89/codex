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

> [!atencao] Mesma unidade
>
> A taxa por hora com tempo em minutos dá absurdo. Converta antes.

## De onde vem

“Esperar mais de $x$” é o mesmo que “**nenhum** evento até $x$”. Pela [Poisson](/conceitos/distribuicao-de-poisson) com média $\lambda x$, a chance de zero é $e^{-\lambda x}$. São as duas faces da mesma moeda:

| Poisson | Exponencial |
| --- | --- |
| **quantos** em um tempo | **quanto tempo** até um |
| conta | mede |

## A mediana é menor que a média

Metade das esperas fica abaixo de $\frac{\ln 2}{\lambda} \approx \frac{0{,}693}{\lambda}$. Com média 5 minutos, a mediana é $3{,}5$. Poucas esperas enormes puxam a média.

É a mesma conta da **meia-vida** de um material radioativo: o tempo em que metade dos átomos decai.

## Sem memória

**Já esperei 10 minutos. Quanto falta, em média?** Os mesmos 5.

$$
P(X > s + t \mid X > s) = \frac{e^{-\lambda(s+t)}}{e^{-\lambda s}} = e^{-\lambda t}
$$

É a única contínua com essa propriedade.

> [!nao] Bom para o quê?
>
> Para chegadas ao acaso e falhas **por acidente** (um raio, um pico de luz). Ruim para o que **envelhece**: um pneu com 50 mil km não é igual a um novo. Para desgaste, use a [Weibull](/conceitos/distribuicao-de-weibull).

> [!sim] O paradoxo do ônibus
>
> Ônibus passam ao acaso, um a cada 10 minutos em média. Quanto você espera, chegando a qualquer hora? Não são 5 minutos: são **10**. Quem chega ao acaso tem mais chance de cair em um intervalo comprido, porque ele ocupa mais tempo do dia.

## Treine

**1.** Uma lâmpada dura em média 2000 h (exponencial). Chance de passar de 2000?

> [!resposta] Ver a resposta
>
> $e^{-1} \approx 36{,}8\%$, e não 50%.

**2.** Terremotos ocorrem a cada 50 anos em média. Chance de um nos próximos 10?

> [!resposta] Ver a resposta
>
> $1 - e^{-0,2} \approx 18{,}1\%$.

**3.** Dois caixas, cada um com taxa de 6 atendimentos por hora. Tempo médio até **algum** ficar livre?

> [!resposta] Ver a resposta
>
> As taxas somam 12: 5 minutos.
