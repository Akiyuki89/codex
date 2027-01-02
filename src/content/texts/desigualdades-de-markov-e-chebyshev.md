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

```conta
Conferir o caso em que ela é exata
\mu = -1 \cdot \frac{1}{8} + 0 \cdot \frac{3}{4} + 1 \cdot \frac{1}{8} = 0 | os lados se equilibram
\sigma^2 = 1 \cdot \frac{1}{8} + 0 + 1 \cdot \frac{1}{8} = \frac{1}{4} | média dos quadrados, pois $\mu = 0$
\sigma = \frac{1}{2} | então 1 está a $2\sigma$ da média
P(\lvert X \rvert \ge 1) = \frac{1}{8} + \frac{1}{8} = \frac{1}{4} = \frac{1}{2^2} | igual ao limite: não dá para apertar
```

## Por que Markov vale

Troque cada valor por outro menor: se $X \ge a$, ponha $a$; se não, ponha 0. A média só pode **cair**.

```conta
Markov, passo a passo
Y = a \ \text{ se } X \ge a, \qquad Y = 0 \ \text{ se não} | a versão encolhida de $X$
Y \le X | vale sempre, porque $X$ nunca é negativo
E(Y) \le E(X) = \mu | quem é sempre menor tem média menor ou igual
E(Y) = a \cdot P(X \ge a) + 0 \cdot P(X < a) | $Y$ só tem dois valores: a média sai direto
a \cdot P(X \ge a) \le \mu | junte as duas linhas
P(X \ge a) \le \frac{\mu}{a} | divida por $a$, que é positivo
```

E Chebyshev é Markov aplicada à distância ao quadrado:

```conta
Chebyshev a partir de Markov
D = (X - \mu)^2 \ge 0 | um quadrado nunca é negativo: Markov pode ser usada
E(D) = \sigma^2 | é a definição da variância
P(D \ge k^2\sigma^2) \le \frac{\sigma^2}{k^2\sigma^2} | Markov, com $a = k^2\sigma^2$
= \frac{1}{k^2} | o $\sigma^2$ cancela
P(\lvert X - \mu \rvert \ge k\sigma) \le \frac{1}{k^2} | estar longe é o mesmo que ter o quadrado grande
```

```conta
Testar na empresa: 10 pessoas, média R\$ 3 mil
10 \cdot 3 = 30 | a folha inteira, em milhares de reais
2 \cdot 30 = 60 > 30 | duas pessoas com 30 mil já passam da folha
P(X \ge 30) \le \frac{3}{30} = \frac{1}{10} | Markov diz o mesmo: no máximo 1 em 10
```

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
> Tempo não é negativo: Markov vale.
>
> $$
> P(X \ge 500) \le \frac{50}{500} = \frac{1}{10}
> $$
>
> **No máximo 10%.**

**2.** Média 60, desvio 5. Pelo menos quantos valores estão entre 45 e 75?

> [!resposta] Ver a resposta
>
> De 60 até 45 ou 75 são 15, ou seja, $k = \frac{15}{5} = 3$ desvios.
>
> Fora: no máximo $\frac{1}{3^2} = \frac{1}{9}$. Dentro, pelo menos:
>
> $$
> 1 - \frac{1}{9} = \frac{8}{9} \approx 88{,}9\%
> $$

**3.** Por que Markov não serve para temperatura em °C?

> [!resposta] Ver a resposta
>
> Porque ela pode ser negativa.
>
> Exemplo: metade dos dias a $-20$ °C e metade a $20$ °C. A média é 0, e Markov diria $P(X \ge 20) \le \frac{0}{20} = 0$. Mas a chance é 50%.
