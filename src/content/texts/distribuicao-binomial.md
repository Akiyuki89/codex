> [!definicao]
>
> Em $n$ tentativas independentes com chance $p$, o número de sucessos $X$ tem distribuição **binomial**:

$$
P(X = k) = \binom{n}{k}p^k(1-p)^{n-k}
$$

$$
E(X) = np \qquad \text{Var}(X) = np(1-p)
$$

> [!analogia] A prova no chute
>
> São 10 questões de 4 alternativas, e você não estudou. Acertar **exatamente 3** pode acontecer de muitos jeitos: as três primeiras, as três últimas, uma aqui e duas ali. Cada jeito tem a mesma chance. A binomial faz duas contas: a chance de **um** jeito, vezes **quantos** jeitos existem.

```figura
titulo: Mexa em n e em p
plano: -0.9 20.9 -0.03 0.44
altura: 270
eixos: x
marcas: 2 0
controle: n 1 20 10 1
controle: p 0.05 0.95 0.25 0.05
leitura: média {n*p}, desvio {raiz(n*p*(1-p))}
retangulos verde: fat(n)/(fat(x)*fat(n-x))*p^x*(1-p)^(n-x) -0.5 n+0.5 n+1 0.5
segmento ambar: n*p 0 n*p 0.4
```

## De onde sai a fórmula

**3 acertos em 10, com $p = \frac{1}{4}$.**

### 1. Uma ordem qualquer

AAAEEEEEEE: $0{,}25^3 \cdot 0{,}75^7 \approx 0{,}00209$

### 2. Quantas ordens?

[combinações](/conceitos/combinacao): $\binom{10}{3} = 120$

### 3. Multiplique

$120 \cdot 0{,}00209 \approx 25\%$

```conta
Os números de cada passo
0,25^3 = 0,015625 | três acertos
0,75^7 \approx 0,13348 | sete erros
0,015625 \cdot 0,13348 \approx 0,002086 | uma ordem: independentes, multiplique
\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{6} = 120 | quantas ordens têm 3 acertos
120 \cdot 0,002086 \approx 0,2503 | some as 120 ordens, todas com a mesma chance
```

Com letras, é igual: uma ordem com $k$ sucessos e $n - k$ fracassos vale $p^k(1-p)^{n-k}$, e há $\binom{n}{k}$ ordens.

```conta
As chances somam 1
\sum_{k=0}^{n}\binom{n}{k}p^k(1-p)^{n-k} | todas as barras juntas
= \big(p + (1 - p)\big)^n | é o binômio de Newton, com $a = p$ e $b = 1 - p$
= 1^n = 1 | nenhum caso ficou de fora
```

## De onde saem a média e a variância

$X$ conta os sucessos, então é a soma de $n$ [Bernoullis](/conceitos/distribuicao-de-bernoulli): cada tentativa contribui com 1 ou 0.

```conta
Somar $n$ sins ou nãos
X = I_1 + I_2 + \cdots + I_n | uma variável 0 ou 1 para cada tentativa
E(X) = p + p + \cdots + p = np | a média da soma é a soma das médias
\text{Var}(X) = p(1-p) + \cdots + p(1-p) | independentes: as variâncias se somam
\text{Var}(X) = np(1-p) | são $n$ parcelas iguais
```

Dá para chegar à média também pela fórmula das barras, sem falar em soma de variáveis:

```conta
A média, direto da definição
E(X) = \sum_{k=1}^{n} k\binom{n}{k}p^k q^{n-k} | cada valor vezes a chance; $q = 1 - p$, e $k = 0$ não contribui
k\binom{n}{k} = n\binom{n-1}{k-1} | escolher o time e o capitão, ou o capitão e o resto
E(X) = np\sum_{k=1}^{n}\binom{n-1}{k-1}p^{k-1}q^{n-k} | tire $n$ e um $p$ para fora
= np\,(p + q)^{n-1} = np \cdot 1 | a soma é o binômio de Newton com $n - 1$
E(X) = np | o mesmo resultado
```

```conta
Na prova de 10 questões no chute
E(X) = 10 \cdot 0,25 = 2,5 | acertos, em média
\text{Var}(X) = 10 \cdot 0,25 \cdot 0,75 = 1,875 | $np(1-p)$
\sigma = \sqrt{1,875} \approx 1,37 | o número de acertos costuma ficar entre 1 e 4
```

## Os quatro testes

É binomial se responder **sim** a tudo:

1. O número de tentativas é **fixo**?
2. Cada uma só dá **certo ou errado**?
3. A chance é **a mesma** em todas?
4. São **independentes**?

| Situação | Binomial? |
| --- | --- |
| caras em 20 lançamentos | sim |
| ases em 5 cartas | não, sem devolver |
| lançamentos até a 1ª cara | não, $n$ não é fixo |
| dias de chuva em junho | não, um dia puxa o outro |

## Somar vários valores

**Um voo de 100 lugares vende 105 passagens. Cada passageiro falta com 8% de chance. Alguém fica de fora?** Sobra gente se faltarem 4 ou menos. $X$ = faltas, binomial com $n = 105$ e $p = 0{,}08$:

$$
P(X \le 4) = P(0) + P(1) + P(2) + P(3) + P(4) \approx 7{,}1\%
$$

```conta
As cinco barras
P(0) = 0,92^{105} \approx 0,0002 | ninguém falta
P(1) = 105 \cdot 0,08 \cdot 0,92^{104} \approx 0,0014 | uma falta, em 105 lugares possíveis
P(2) \approx 0,0065 \qquad P(3) \approx 0,0194 | $\binom{105}{2} = 5\,460$ e $\binom{105}{3} = 187\,460$ jeitos
P(4) \approx 0,0431 | $\binom{105}{4} = 4\,780\,230$ jeitos
0,0002 + 0,0014 + 0,0065 + 0,0194 + 0,0431 = 0,0706 | some: 7,1%
```

A média de faltas é $8{,}4$. Em 93% dos voos, vender a mais dá certo. Nos outros, alguém reclama no balcão.

> [!atencao] “Exatamente” e “pelo menos”
>
> $P(X = 3)$ é uma barra. $P(X \ge 3)$ são várias. Para “pelo menos 1”, vá [pelo contrário](/conceitos/probabilidade-de-pelo-menos-um): $1 - (1-p)^n$.

> [!sim] Média sem fórmula
>
> $X$ é a soma de $n$ [Bernoullis](/conceitos/distribuicao-de-bernoulli), cada uma com média $p$ e variância $p(1-p)$. Some: $np$ e $np(1-p)$. É tudo.

## Treine

**1.** Oito moedas: chance de exatamente 4 caras?

> [!resposta] Ver a resposta
>
> $\binom{8}{4} = \frac{8 \cdot 7 \cdot 6 \cdot 5}{24} = 70$ ordens, cada uma com chance $\left(\frac{1}{2}\right)^8 = \frac{1}{256}$.
>
> $$
> \frac{70}{256} \approx 0,273 = 27{,}3\%
> $$

**2.** 5% das peças têm defeito. Em 20, chance de nenhuma ter?

> [!resposta] Ver a resposta
>
> Ponha $k = 0$: $\binom{20}{0} = 1$ e $0{,}05^0 = 1$.
>
> $$
> 1 \cdot 1 \cdot 0{,}95^{20} \approx 0,358
> $$
>
> **35,8%**: as 20 peças boas, uma atrás da outra.

**3.** Em 200 tentativas com $p = 0{,}1$, média e desvio?

> [!resposta] Ver a resposta
>
> Média: $200 \cdot 0{,}1 = 20$.
>
> Variância: $200 \cdot 0{,}1 \cdot 0{,}9 = 18$.
>
> $$
> \sigma = \sqrt{18} \approx 4{,}24
> $$
