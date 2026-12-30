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

### 4. Nenhuma em meia hora

a média muda para 2: $e^{-2} \approx 13{,}5\%$

> [!atencao] Ajuste a média ao intervalo
>
> A fórmula exige o $\lambda$ **do intervalo da pergunta**. 4 por hora são 2 em meia hora, 8 em duas horas, 96 no dia. Quem esquece disso erra a questão inteira.

## De onde ela vem

Divida a hora em 3600 segundos. Em cada um, a chance de ligação é $\frac{4}{3600}$. O total é uma [binomial](/conceitos/distribuicao-binomial) com $n$ enorme e $p$ minúsculo. Aumente $n$ mantendo $np = \lambda$, e a binomial **vira** a Poisson.

$$
\binom{n}{k}p^k(1-p)^{n-k} \;\longrightarrow\; \frac{e^{-\lambda}\lambda^k}{k!}
$$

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

> [!sim] Coices de cavalo
>
> Em 1898, Bortkiewicz contou mortes por coice em 10 corporações do exército da Prússia por 20 anos: 122 mortes em 200 registros, média $0{,}61$. A Poisson prevê 109 registros sem morte. Foram 109. O puro acaso também tem forma.

## Treine

**1.** Um texto tem 0,5 erro por página. Chance de uma página sem erro?

> [!resposta] Ver a resposta
>
> $e^{-0,5} \approx 60{,}7\%$.

**2.** Com 3 acidentes por mês em média, chance de 5 ou mais?

> [!resposta] Ver a resposta
>
> $1 - \sum_{k=0}^{4} P(k) \approx 18{,}5\%$.

**3.** Uma loja vende 2 geladeiras por dia, em média. Quanto vale $\lambda$ para uma semana de 6 dias?

> [!resposta] Ver a resposta
>
> 12.
