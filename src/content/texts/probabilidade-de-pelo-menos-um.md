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

## De onde vem a fórmula

```conta
Do contrário ao resultado
1 - p | a chance de **falhar** uma vez
(1-p) \cdot (1-p) \cdots (1-p) | falhar em todas: como são independentes, multiplique
= (1-p)^n | o mesmo fator, $n$ vezes: é a chance de “nenhum”
P(\text{pelo menos um}) = 1 - (1-p)^n | “pelo menos um” é o contrário de “nenhum”
```

```conta
Com o pneu: $p = 0,01$ e $n = 250$
1 - 0,01 = 0,99 | a chance de um dia sem furo
0,99^{250} \approx 0,081 | 250 dias sem furo
1 - 0,081 = 0,919 | a chance de furar pelo menos uma vez no ano: quase 92%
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

```conta
O dado, com as frações abertas
\left(\frac{5}{6}\right)^4 = \frac{5 \cdot 5 \cdot 5 \cdot 5}{6 \cdot 6 \cdot 6 \cdot 6} = \frac{625}{1\,296} | quatro lançamentos sem 6
\frac{625}{1\,296} \approx 0,482 | divida
1 - 0,482 = 0,518 | o contrário: pelo menos um 6
```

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

```conta
Tirar o $n$ do expoente
\left(\frac{5}{6}\right)^n = 0,1 | queremos o expoente $n$
\ln\left(\frac{5}{6}\right)^n = \ln 0,1 | aplique o logaritmo nos dois lados
n \cdot \ln\frac{5}{6} = \ln 0,1 | no logaritmo, o expoente desce multiplicando
n = \frac{\ln 0,1}{\ln (5/6)} = \frac{-2,303}{-0,1823} \approx 12,6 | divida; menos com menos dá mais
n = 13 | 12 lançamentos ainda não chegam a 90%: dão 88,8%
```

## A regra do 63%

Com chance de 1 em $n$, faça $n$ tentativas. A chance de acertar ao menos uma vez fica perto de

$$
1 - \frac{1}{e} \approx 63\%
$$

Vale para 1 em 100 com 100 tentativas, ou para 1 em um milhão com um milhão. Nunca é 100%.

```conta
Por que aparece o número $e$
p = \frac{1}{n} | uma chance em $n$, repetida $n$ vezes
P = 1 - \left(1 - \frac{1}{n}\right)^n | a fórmula do pelo menos um
\left(1 - \frac{1}{n}\right)^n \to e^{-1} | com $n$ grande, é o limite que define a exponencial
1 - \frac{1}{e} \approx 1 - 0,368 = 0,632 | 63,2%
```

Veja com números: $n = 10$ dá 65,1%, $n = 100$ dá 63,4% e $n = 1\,000$ dá 63,2%.

## Sistemas que não podem cair

**Três cópias de um arquivo, cada uma com 2% de chance de se perder no ano.** Perder **todas**:

$$
0{,}02^3 = 0{,}000008
$$

Isso é 8 em um milhão. **Mas só se forem independentes.** Três cópias no mesmo prédio podem sumir no mesmo incêndio, e a conta deixa de valer.

```conta
A conta das três cópias
0,02 \cdot 0,02 = 0,0004 | as duas primeiras se perdem
0,0004 \cdot 0,02 = 0,000008 | a terceira também
1 - 0,000008 = 0,999992 | a chance de **sobrar** pelo menos uma cópia
```

> [!sim] Quando a frase tem “pelo menos um”
>
> Alguma, ao menos uma, no mínimo um, não falha nunca: tudo isso pede o contrário.

## Treine

**1.** Uma moeda lançada 5 vezes: chance de pelo menos uma cara?

> [!resposta] Ver a resposta
>
> Nenhuma cara em 5: $\left(\frac{1}{2}\right)^5 = \frac{1}{32}$.
>
> $$
> 1 - \frac{1}{32} = \frac{31}{32} \approx 0,969
> $$
>
> Chance de **96,9%**.

**2.** Um chute com 20% de acerto, 3 tentativas. Chance de acertar alguma?

> [!resposta] Ver a resposta
>
> Errar um chute: $1 - 0{,}2 = 0{,}8$.
>
> Errar os três: $0{,}8 \cdot 0{,}8 \cdot 0{,}8 = 0{,}512$.
>
> $$
> 1 - 0{,}512 = 0{,}488 = 48{,}8\%
> $$

**3.** Uma figurinha rara vem em 5% dos pacotes. Quantos pacotes para 95% de chance?

> [!resposta] Ver a resposta
>
> Queremos $1 - 0{,}95^n = 0{,}95$, ou seja, $0{,}95^n = 0{,}05$.
>
> Com o logaritmo, o expoente desce:
>
> $$
> n = \frac{\ln 0{,}05}{\ln 0{,}95} = \frac{-2,996}{-0,0513} \approx 58{,}4
> $$
>
> Com 58 ainda falta um pouco. São **59** pacotes.
