> [!definicao]
>
> Se algo tem chance $p$ em cada tentativa, e as $n$ tentativas são independentes:

$$
P(\text{pelo menos um}) = 1 - (1 - p)^n
$$

> [!analogia] O pneu furado
>
> A chance de furar o pneu em um dia é de 1%. “Quase nada”, você pensa. Mas em um ano de trabalho são 250 dias. Para não furar **nenhuma** vez, é preciso ter sorte **todos** os dias: 99% de 99% de 99%... No fim, passar o ano sem furo tem só 8% de chance.

```figura
titulo: O raro, repetido, deixa de ser raro
plano: -6 104 -0.12 1.12
altura: 260
marcas: 20 0.5
controle: p 0.01 0.2 0.03 0.01
controle: n 1 100 25 1
leitura: chance {100*p}% por vez, {n} vezes: {100*(1-(1-p)^n)}% de ocorrer
curva verde: 1-(1-p)^x 0 100
segmento neutro: 0 1 100 1
ponto ambar: n 1-(1-p)^n
```

## Passo a passo

**Jogando um dado 4 vezes, qual a chance de sair pelo menos um 6?**

### 1. O contrário

nenhum 6

### 2. Um lançamento sem 6

$\frac{5}{6}$

### 3. Quatro seguidos

$\left(\frac{5}{6}\right)^4 \approx 0{,}482$

### 4. Tire de 1

$\approx 51{,}8\%$

> [!atencao] O erro mais comum
>
> Somar: $4 \cdot \frac{1}{6} = 67\%$. Com 6 lançamentos daria 100%, e com 7, mais que 100%. A soma conta duas vezes os casos com dois 6.

## Quantas tentativas preciso?

**Quantas vezes jogar o dado para ter 90% de chance de ver um 6?**

### 1. Monte

$1 - \left(\frac{5}{6}\right)^n = 0{,}9$

### 2. Isole

$\left(\frac{5}{6}\right)^n = 0{,}1$

### 3. Logaritmo

$n = \frac{\ln 0{,}1}{\ln (5/6)} \approx 12{,}6$

### 4. Arredonde para cima

13 vezes

## A regra do 63%

Com chance de 1 em $n$, faça $n$ tentativas. A chance de acertar ao menos uma vez fica perto de

$$
1 - \frac{1}{e} \approx 63\%
$$

Vale para 1 em 100 com 100 tentativas, ou para 1 em um milhão com um milhão. Nunca é 100%.

## Sistemas que não podem cair

**Três cópias de um arquivo, cada uma com 2% de chance de se perder no ano.** Perder **todas**:

$$
0{,}02^3 = 0{,}000008
$$

Isso é 8 em um milhão. **Mas só se forem independentes.** Três cópias no mesmo prédio podem sumir no mesmo incêndio, e a conta deixa de valer.

> [!sim] Quando a frase tem “pelo menos um”
>
> Alguma, ao menos uma, no mínimo um, não falha nunca: tudo isso pede o contrário.

## Treine

**1.** Uma moeda lançada 5 vezes: chance de pelo menos uma cara?

> [!resposta] Ver a resposta
>
> $1 - \frac{1}{32} \approx 96{,}9\%$.

**2.** Um chute com 20% de acerto, 3 tentativas. Chance de acertar alguma?

> [!resposta] Ver a resposta
>
> $1 - 0{,}8^3 = 48{,}8\%$.

**3.** Uma figurinha rara vem em 5% dos pacotes. Quantos pacotes para 95% de chance?

> [!resposta] Ver a resposta
>
> $\frac{\ln 0{,}05}{\ln 0{,}95} \approx 58{,}4$: 59 pacotes.
