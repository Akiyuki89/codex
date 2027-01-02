> [!definicao]
>
> Se algo acontece ao acaso, com média $\lambda$ (lambda) por intervalo, o número de ocorrências $X$ tem distribuição de **Poisson**:

$$
P(X = k) = \frac{e^{-\lambda}\,\lambda^k}{k!} \qquad E(X) = \text{Var}(X) = \lambda
$$

> [!analogia] As ligações do sábado
>
> A pizzaria recebe em média 4 ligações por hora. Às vezes 2, às vezes 7. Não existe “número de tentativas”: ninguém conta as pessoas da cidade que **não** ligaram. Só se conhece a média. A Poisson é a distribuição para quando dá para contar o que **aconteceu**, mas não o que deixou de acontecer.

```figura
titulo: Um botão só
plano: -0.9 20.9 -0.03 0.42
altura: 260
eixos: x
marcas: 2 0
controle: m 1 12 4 0.5
leitura: média {m}: nenhuma ocorrência em {100*exp(-m)}% das vezes
retangulos verde: exp(-m)*m^x/fat(x) -0.5 20.5 21 0.5
segmento ambar: m 0 m 0.38
```

## Passo a passo

**Média de 4 ligações por hora.**

### 1. Exatamente 2

$\frac{e^{-4} \cdot 4^2}{2!} \approx 14{,}7\%$

### 2. Nenhuma

$e^{-4} \approx 1{,}8\%$

### 3. Alguma

$1 - 1{,}8\% = 98{,}2\%$

```conta
As contas abertas
e^{-4} \approx 0,0183 | o fator que aparece em todas
P(2) = \frac{0,0183 \cdot 4^2}{2!} = \frac{0,0183 \cdot 16}{2} \approx 0,147 | com $k = 2$
P(0) = \frac{0,0183 \cdot 4^0}{0!} = \frac{0,0183 \cdot 1}{1} | com $k = 0$: $4^0 = 1$ e $0! = 1$
1 - 0,0183 = 0,9817 | o contrário de nenhuma
```

### 4. Nenhuma em meia hora

a média muda para 2: $e^{-2} \approx 13{,}5\%$

> [!atencao] Ajuste a média ao intervalo
>
> A fórmula exige o $\lambda$ **do intervalo da pergunta**. 4 por hora são 2 em meia hora, 8 em duas horas, 96 no dia. Quem esquece disso erra a questão inteira.

## De onde ela vem

Divida a hora em 3600 segundos. Em cada um, a chance de ligação é $\frac{4}{3600}$. O total é uma [binomial](/conceitos/distribuicao-binomial) com $n$ enorme e $p$ minúsculo. Aumente $n$ mantendo $np = \lambda$, e a binomial **vira** a Poisson.

```conta
O limite, pedaço por pedaço
\binom{n}{k}\left(\frac{\lambda}{n}\right)^k\left(1 - \frac{\lambda}{n}\right)^{n-k} | a binomial com $p = \frac{\lambda}{n}$
= \frac{n(n-1)\cdots(n-k+1)}{k!} \cdot \frac{\lambda^k}{n^k} \cdot \left(1 - \frac{\lambda}{n}\right)^{n-k} | abra a combinação e a potência
\frac{n(n-1)\cdots(n-k+1)}{n^k} \to 1 | $k$ fatores em cima e $k$ embaixo; cada quociente tende a 1
\left(1 - \frac{\lambda}{n}\right)^{n} \to e^{-\lambda} | é o limite que define a exponencial
\left(1 - \frac{\lambda}{n}\right)^{-k} \to 1 | $\frac{\lambda}{n}$ some e o expoente é fixo
P(X = k) \to \frac{\lambda^k}{k!}\,e^{-\lambda} | o que sobrou é a Poisson
```

E por que a média e a variância são $\lambda$? Pela binomial, $np = \lambda$, e $np(1 - p) \to \lambda$, pois $p$ vai a zero. Pela definição, a conta também fecha:

```conta
A média da Poisson
E(X) = \sum_{k=1}^{\infty} k \cdot \frac{e^{-\lambda}\lambda^k}{k!} | valor vezes chance; $k = 0$ não contribui
= \sum_{k=1}^{\infty} \frac{e^{-\lambda}\lambda^k}{(k-1)!} | $k! = k \cdot (k-1)!$: o $k$ cancela
= \lambda e^{-\lambda}\left(1 + \lambda + \frac{\lambda^2}{2!} + \cdots\right) | tire um $\lambda$ para fora
= \lambda e^{-\lambda} \cdot e^{\lambda} = \lambda | o parêntese é a série de $e^{\lambda}$
```

```conta
A variância da Poisson
E\big(X(X-1)\big) = \sum_{k=2}^{\infty} \frac{e^{-\lambda}\lambda^k}{(k-2)!} = \lambda^2 | agora cancelam $k$ e $k - 1$, e saem dois $\lambda$
E(X^2) = \lambda^2 + \lambda | pois $X^2 = X(X-1) + X$
\text{Var}(X) = \lambda^2 + \lambda - \lambda^2 = \lambda | menos o quadrado da média
```

**Teste:** 1000 peças, 0,2% de defeito cada. Chance de exatamente 3: pela binomial, 18,06%. Pela Poisson com $\lambda = 2$, 18,04%.

## Quando vale

- as ocorrências são **independentes**: uma não puxa a outra;
- a taxa é **constante** no intervalo;
- não acontecem duas **exatamente** ao mesmo tempo.

| Serve bem | Não serve |
| --- | --- |
| erros de digitação por página | gols em goleada (um muda o jogo) |
| chuva de meteoros por hora | pessoas no ônibus (chegam em grupo) |
| partículas em um detector | casos de doença contagiosa |

## Um teste rápido nos seus dados

Média e variância precisam ser **parecidas**. Chamados por dia: 3, 5, 2, 4, 6, 4. Média 4, variância 1,67... pouca amostra, mas não assusta. Se a média é 4 e a variância é 30, a Poisson está errada: olhe a [binomial negativa](/conceitos/distribuicao-binomial-negativa).

```conta
A média e a variância dos chamados
\frac{3 + 5 + 2 + 4 + 6 + 4}{6} = \frac{24}{6} = 4 | a média
1,\ 1,\ 4,\ 0,\ 4,\ 0 | as distâncias até 4, ao quadrado
\frac{1 + 1 + 4 + 0 + 4 + 0}{6} = \frac{10}{6} \approx 1,67 | a variância
```

> [!sim] Coices de cavalo
>
> Em 1898, Bortkiewicz contou mortes por coice em 10 corporações do exército da Prússia por 20 anos: 122 mortes em 200 registros, média $0{,}61$. A Poisson prevê 109 registros sem morte. Foram 109. O puro acaso também tem forma.

## Treine

**1.** Um texto tem 0,5 erro por página. Chance de uma página sem erro?

> [!resposta] Ver a resposta
>
> $\lambda = 0{,}5$ e $k = 0$:
>
> $$
> P(0) = \frac{e^{-0,5} \cdot 0{,}5^0}{0!} = e^{-0,5} \approx 0,607
> $$
>
> **60,7%** das páginas.

**2.** Com 3 acidentes por mês em média, chance de 5 ou mais?

> [!resposta] Ver a resposta
>
> Vá pelo contrário: de 0 a 4. Com $e^{-3} \approx 0{,}0498$:
>
> $$
> 0{,}0498\left(1 + 3 + \frac{9}{2} + \frac{27}{6} + \frac{81}{24}\right)
> $$
>
> $$
> 0{,}0498 \cdot 16{,}375 \approx 0{,}815
> $$
>
> $1 - 0{,}815$ = **18,5%**.

**3.** Uma loja vende 2 geladeiras por dia, em média. Quanto vale $\lambda$ para uma semana de 6 dias?

> [!resposta] Ver a resposta
>
> A média cresce junto com o intervalo:
>
> $$
> \lambda = 2 \cdot 6 = 12
> $$
