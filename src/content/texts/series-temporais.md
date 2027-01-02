> [!definicao]
>
> Uma **série temporal** é uma sequência de medidas em ordem no tempo. O modelo mais simples soma três partes:

$$
y_t = \text{tendência}_t + \text{sazonalidade}_t + \text{ruído}_t
$$

> [!analogia] A conta de luz
>
> Ela **sobe** aos poucos, ano após ano (tendência). Todo verão, dá um **pico**, por causa do ar-condicionado (sazonalidade). E em um mês qualquer vem mais alta porque o primo ficou uma semana (ruído). Olhar só a conta de janeiro e gritar “a luz disparou!” é confundir a segunda parte com a primeira.

```figura
titulo: Uma série desmontada
plano: -1.5 49.5 -2 24
altura: 280
marcas: 12 5
passo: A série: quatro anos de vendas, mês a mês.
segmento neutro: 0 5.48 1 6.33
segmento neutro: 1 6.33 2 9.47
segmento neutro: 2 9.47 3 10.91
segmento neutro: 3 10.91 4 9.72
segmento neutro: 4 9.72 5 8.30
segmento neutro: 5 8.30 6 7.74
segmento neutro: 6 7.74 7 4.90
segmento neutro: 7 4.90 8 6.14
segmento neutro: 8 6.14 9 4.49
segmento neutro: 9 4.49 10 3.80
segmento neutro: 10 3.80 11 6.32
segmento neutro: 11 6.32 12 9.58
segmento neutro: 12 9.58 13 9.14
segmento neutro: 13 9.14 14 11.78
segmento neutro: 14 11.78 15 12.60
segmento neutro: 15 12.60 16 13.09
segmento neutro: 16 13.09 17 9.63
segmento neutro: 17 9.63 18 10.08
segmento neutro: 18 10.08 19 8.43
segmento neutro: 19 8.43 20 7.22
segmento neutro: 20 7.22 21 7.94
segmento neutro: 21 7.94 22 7.88
segmento neutro: 22 7.88 23 8.69
segmento neutro: 23 8.69 24 9.90
segmento neutro: 24 9.90 25 14.01
segmento neutro: 25 14.01 26 13.71
segmento neutro: 26 13.71 27 15.05
segmento neutro: 27 15.05 28 14.49
segmento neutro: 28 14.49 29 13.57
segmento neutro: 29 13.57 30 12.20
segmento neutro: 30 12.20 31 9.71
segmento neutro: 31 9.71 32 8.64
segmento neutro: 32 8.64 33 10.20
segmento neutro: 33 10.20 34 7.42
segmento neutro: 34 7.42 35 11.90
segmento neutro: 35 11.90 36 13.59
segmento neutro: 36 13.59 37 16.03
segmento neutro: 37 16.03 38 17.81
segmento neutro: 38 17.81 39 16.77
segmento neutro: 39 16.77 40 16.17
segmento neutro: 40 16.17 41 15.20
segmento neutro: 41 15.20 42 14.39
segmento neutro: 42 14.39 43 13.63
segmento neutro: 43 13.63 44 12.06
segmento neutro: 44 12.06 45 11.62
segmento neutro: 45 11.62 46 13.14
segmento neutro: 46 13.14 47 13.08
segmento neutro: 47 13.08 48 15.12
passo: A tendência: sobe devagar.
segmento neutro: 0 5.48 1 6.33
segmento neutro: 1 6.33 2 9.47
segmento neutro: 2 9.47 3 10.91
segmento neutro: 3 10.91 4 9.72
segmento neutro: 4 9.72 5 8.30
segmento neutro: 5 8.30 6 7.74
segmento neutro: 6 7.74 7 4.90
segmento neutro: 7 4.90 8 6.14
segmento neutro: 8 6.14 9 4.49
segmento neutro: 9 4.49 10 3.80
segmento neutro: 10 3.80 11 6.32
segmento neutro: 11 6.32 12 9.58
segmento neutro: 12 9.58 13 9.14
segmento neutro: 13 9.14 14 11.78
segmento neutro: 14 11.78 15 12.60
segmento neutro: 15 12.60 16 13.09
segmento neutro: 16 13.09 17 9.63
segmento neutro: 17 9.63 18 10.08
segmento neutro: 18 10.08 19 8.43
segmento neutro: 19 8.43 20 7.22
segmento neutro: 20 7.22 21 7.94
segmento neutro: 21 7.94 22 7.88
segmento neutro: 22 7.88 23 8.69
segmento neutro: 23 8.69 24 9.90
segmento neutro: 24 9.90 25 14.01
segmento neutro: 25 14.01 26 13.71
segmento neutro: 26 13.71 27 15.05
segmento neutro: 27 15.05 28 14.49
segmento neutro: 28 14.49 29 13.57
segmento neutro: 29 13.57 30 12.20
segmento neutro: 30 12.20 31 9.71
segmento neutro: 31 9.71 32 8.64
segmento neutro: 32 8.64 33 10.20
segmento neutro: 33 10.20 34 7.42
segmento neutro: 34 7.42 35 11.90
segmento neutro: 35 11.90 36 13.59
segmento neutro: 36 13.59 37 16.03
segmento neutro: 37 16.03 38 17.81
segmento neutro: 38 17.81 39 16.77
segmento neutro: 39 16.77 40 16.17
segmento neutro: 40 16.17 41 15.20
segmento neutro: 41 15.20 42 14.39
segmento neutro: 42 14.39 43 13.63
segmento neutro: 43 13.63 44 12.06
segmento neutro: 44 12.06 45 11.62
segmento neutro: 45 11.62 46 13.14
segmento neutro: 46 13.14 47 13.08
segmento neutro: 47 13.08 48 15.12
segmento ambar: 0 6 48 15.6
passo: Somando a sazonalidade: uma onda a cada 12 meses.
segmento neutro: 0 5.48 1 6.33
segmento neutro: 1 6.33 2 9.47
segmento neutro: 2 9.47 3 10.91
segmento neutro: 3 10.91 4 9.72
segmento neutro: 4 9.72 5 8.30
segmento neutro: 5 8.30 6 7.74
segmento neutro: 6 7.74 7 4.90
segmento neutro: 7 4.90 8 6.14
segmento neutro: 8 6.14 9 4.49
segmento neutro: 9 4.49 10 3.80
segmento neutro: 10 3.80 11 6.32
segmento neutro: 11 6.32 12 9.58
segmento neutro: 12 9.58 13 9.14
segmento neutro: 13 9.14 14 11.78
segmento neutro: 14 11.78 15 12.60
segmento neutro: 15 12.60 16 13.09
segmento neutro: 16 13.09 17 9.63
segmento neutro: 17 9.63 18 10.08
segmento neutro: 18 10.08 19 8.43
segmento neutro: 19 8.43 20 7.22
segmento neutro: 20 7.22 21 7.94
segmento neutro: 21 7.94 22 7.88
segmento neutro: 22 7.88 23 8.69
segmento neutro: 23 8.69 24 9.90
segmento neutro: 24 9.90 25 14.01
segmento neutro: 25 14.01 26 13.71
segmento neutro: 26 13.71 27 15.05
segmento neutro: 27 15.05 28 14.49
segmento neutro: 28 14.49 29 13.57
segmento neutro: 29 13.57 30 12.20
segmento neutro: 30 12.20 31 9.71
segmento neutro: 31 9.71 32 8.64
segmento neutro: 32 8.64 33 10.20
segmento neutro: 33 10.20 34 7.42
segmento neutro: 34 7.42 35 11.90
segmento neutro: 35 11.90 36 13.59
segmento neutro: 36 13.59 37 16.03
segmento neutro: 37 16.03 38 17.81
segmento neutro: 38 17.81 39 16.77
segmento neutro: 39 16.77 40 16.17
segmento neutro: 40 16.17 41 15.20
segmento neutro: 41 15.20 42 14.39
segmento neutro: 42 14.39 43 13.63
segmento neutro: 43 13.63 44 12.06
segmento neutro: 44 12.06 45 11.62
segmento neutro: 45 11.62 46 13.14
segmento neutro: 46 13.14 47 13.08
segmento neutro: 47 13.08 48 15.12
curva verde: 6+0.2*x+3.5*sen(2*pi*x/12) 0 48
```

## Passo a passo

**Vendas de dezembro: 180. De novembro: 140. De dezembro do ano passado: 165. Cresceu?**

### 1. Contra o mês anterior

$+29\%$: é Natal, não vale

### 2. Contra o mesmo mês do ano passado

$\frac{180}{165} \approx 1{,}09$: $+9\%$

### 3. Desconte a inflação, se for em reais

com 5%: $\frac{1{,}09}{1{,}05} \approx 1{,}04$

### 4. Conclua

crescimento real de uns 4%

```conta
As três contas
\frac{180}{140} \approx 1,286 | contra novembro: $+29\%$, mas o Natal explica
\frac{180}{165} \approx 1,091 | contra o dezembro passado: $+9\%$
\frac{1,091}{1,05} \approx 1,039 | os preços subiram 5%: divida, e não subtraia
1,039 \cdot 1,05 \approx 1,091 | conferência: volume vezes preço dá o total
```

## Tirar a sazonalidade

Calcule o **índice** de cada mês: a média dos dezembros dividida pela média geral. Se dá $1{,}4$, dezembro costuma ser 40% maior. Divida cada dezembro por $1{,}4$, e as vendas ficam **dessazonalizadas**, prontas para comparar.

```conta
O índice de dezembro
\frac{154 + 126}{2} = 140 | a média dos dezembros de dois anos
\frac{140}{100} = 1,4 | sobre a média de todos os meses, 100
\frac{180}{1,4} \approx 128,6 | o dezembro atual, sem o Natal
\frac{140}{1,1} \approx 127,3 | novembro, se o índice dele é 1,1: quase igual
```

## Somar ou multiplicar?

Se o pico do Natal é sempre “+50 unidades”, as partes **somam**. Se é sempre “+40%”, e portanto cresce com a empresa, elas **multiplicam**. Nesse caso, tire o logaritmo, que transforma [produto em soma](/conceitos/propriedades-dos-logaritmos).

```conta
O logaritmo troca produto por soma
y = T \cdot S \cdot R | tendência, estação e ruído multiplicados
\ln y = \ln T + \ln S + \ln R | agora somam
\ln 140 - \ln 100 = \ln 1,4 \approx 0,336 | empresa pequena: pico de 40%
\ln 1\,400 - \ln 1\,000 = \ln 1,4 \approx 0,336 | empresa grande: o mesmo degrau
```

## Estacionária

Uma série é **estacionária** quando a média, o espalhamento e a dependência não mudam com o tempo. A maioria dos métodos pede isso. Para chegar lá, use as **diferenças**: em vez do preço, a variação do preço, $y_t - y_{t-1}$.

> [!atencao] Duas séries que sobem sempre parecem ligadas
>
> O preço do pão e o número de celulares cresceram por 20 anos: $r = 0{,}98$. As duas têm tendência, e só isso. Compare as **variações**, e não os valores. Muita [correlação falsa](/conceitos/correlacao-nao-e-causa) nasce aqui.

```conta
A diferença tira a tendência
y_t = 5 + 3t | sobe 3 por mês: a média nunca para de mudar
y_t - y_{t-1} = (5 + 3t) - (5 + 3t - 3) | um mês menos o anterior
= 3 | constante: a tendência virou um número parado
```

```conta
Duas séries que sobem, variações opostas
5, 6, 8, 9, 11 \qquad 10, 14, 16, 20, 22 | preço do pão e celulares, inventados
r = \frac{44,4}{\sqrt{22,8 \cdot 91,2}} = \frac{44,4}{45,6} \approx 0,97 | os valores parecem gêmeos
+1, +2, +1, +2 \qquad +4, +2, +4, +2 | as variações de cada uma
r = \frac{-2}{\sqrt{1 \cdot 4}} = -1 | quando uma acelera, a outra freia
```

> [!atencao] Não embaralhe para testar
>
> Para saber se um modelo prevê bem, treine no passado e teste no **futuro**. Sortear meses para teste deixa o modelo espiar o que vem depois.

> [!sim] O adversário a vencer
>
> Antes de usar um modelo complicado, compare com o ingênuo: “amanhã será igual a hoje” ou “este dezembro será igual ao anterior”. Muita previsão cara perde para ele.

> [!nao] Quebras
>
> Uma pandemia, uma mudança de lei, um concorrente novo: o passado para de valer. Nenhuma fórmula sabe disso sozinha.

## Treine

**1.** Sorveteria: julho vendeu 20% menos que junho. Está mal?

> [!resposta] Ver a resposta
>
> Não dá para saber: compare com julho do ano passado.
>
> Se junho foi 100 e julho 80, mas o julho passado foi 70:
>
> $$
> \frac{80}{70} \approx 1{,}14
> $$
>
> Cresceu 14%.

**2.** Índice de janeiro 0,8, vendas de 400. Qual o valor dessazonalizado?

> [!resposta] Ver a resposta
>
> $\frac{400}{0{,}8} = 500$.

**3.** Tendência de $+3$ por mês, hoje 90 sem sazonalidade. Previsão para daqui a 4 meses, com índice 1,1?

> [!resposta] Ver a resposta
>
> Tendência: $90 + 4 \cdot 3 = 102$.
>
> Ponha a estação de volta:
>
> $$
> 102 \cdot 1{,}1 = 112{,}2
> $$
