> [!definicao]
>
> Para $X \ge 0$ com média $\mu$, a **desigualdade de Markov** diz:

$$
P(X \ge a) \le \frac{\mu}{a}
$$

Para qualquer $X$ com média $\mu$ e desvio $\sigma$, a de **Chebyshev** diz:

$$
P(|X - \mu| \ge k\sigma) \le \frac{1}{k^2}
$$

> [!analogia] O salário médio da empresa
>
> O salário médio é R\$ 3 mil. Quantos podem ganhar R\$ 30 mil ou mais? Se fosse mais de 1 em cada 10, só esses já somariam mais do que a folha inteira. Impossível. Não foi preciso saber **nada** sobre a empresa além da média. É Markov.

```figura
titulo: A garantia e o que acontece no sino
plano: -0.3 5.3 -0.1 1.1
altura: 260
marcas: 1 0.5
controle: k 1 5 2 0.25
leitura: a mais de {k} desvios: garantia de até {100/k^2}%, no sino {100*2*(1-normal(k))}%
curva ambar: 1/x^2 1 5.3
curva verde: 2*(1-normal(x)) 0 5.3
ponto ambar: k 1/k^2
ponto verde: k 2*(1-normal(k))
```

## Passo a passo com Markov

**Um site recebe em média 200 visitas por dia. Qual a chance de um dia com 1000 ou mais?**

### 1. Pode ser negativo?

não: Markov vale

### 2. Divida

$\frac{200}{1000} = \frac{1}{5}$

### 3. Leia

**no máximo** 20% dos dias

Pode ser 1%. Pode ser zero. Mas 25% é impossível.

## Passo a passo com Chebyshev

**O mesmo site tem desvio de 50 visitas. Chance de fugir de 100 a 300?**

### 1. Quantos desvios?

$\frac{100}{50} = 2$

### 2. Aplique

$\frac{1}{2^2} = 25\%$

### 3. Leia

pelo menos 75% dos dias ficam entre 100 e 300

Saber o desvio deixou a garantia bem melhor.

## Garantia contra previsão

| A mais de | Chebyshev garante | No sino é |
| --- | --- | --- |
| $2\sigma$ | até 25% | 4,6% |
| $3\sigma$ | até 11,1% | 0,27% |
| $5\sigma$ | até 4% | 0,00006% |

Chebyshev é folgada porque serve para **qualquer** formato. E não dá para apertar: existe uma distribuição em que ela é exata. ($X$ vale $-1$, $0$ ou $1$, com chances $\frac{1}{8}, \frac{3}{4}, \frac{1}{8}$: o desvio é $\frac{1}{2}$, e a 2 desvios está exatamente $\frac{1}{4}$.)

## Por que Markov vale

Troque cada valor por outro menor: se $X \ge a$, ponha $a$; se não, ponha 0. A média só pode **cair**:

$$
a \cdot P(X \ge a) \le \mu
$$

Divida por $a$. Pronto. E Chebyshev é Markov aplicada a $(X - \mu)^2$, que nunca é negativo e tem média $\sigma^2$.

> [!atencao] Só de um lado, metade?
>
> Chebyshev fala dos **dois** lados juntos. Sem saber que a curva é simétrica, não se pode dividir a cota por 2. A versão de um lado só (Cantelli) é $\frac{1}{1 + k^2}$.

> [!sim] Quando usar
>
> Quando você **não conhece** o formato e precisa de uma garantia, como em contratos e em análise de algoritmos. Se sabe que é um sino, use a [regra 68-95-99,7](/conceitos/regra-68-95-99-7), muito mais precisa.

## Treine

**1.** Tempo médio de resposta de 50 ms. Que fração dos pedidos pode passar de 500 ms?

> [!resposta] Ver a resposta
>
> No máximo 10%.

**2.** Média 60, desvio 5. Pelo menos quantos valores estão entre 45 e 75?

> [!resposta] Ver a resposta
>
> $k = 3$: pelo menos $1 - \frac{1}{9} \approx 88{,}9\%$.

**3.** Por que Markov não serve para temperatura em °C?

> [!resposta] Ver a resposta
>
> Porque ela pode ser negativa.
