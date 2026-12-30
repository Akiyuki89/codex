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

## Tirar a sazonalidade

Calcule o **índice** de cada mês: a média dos dezembros dividida pela média geral. Se dá $1{,}4$, dezembro costuma ser 40% maior. Divida cada dezembro por $1{,}4$, e as vendas ficam **dessazonalizadas**, prontas para comparar.

## Somar ou multiplicar?

Se o pico do Natal é sempre “+50 unidades”, as partes **somam**. Se é sempre “+40%”, e portanto cresce com a empresa, elas **multiplicam**. Nesse caso, tire o logaritmo, que transforma [produto em soma](/conceitos/propriedades-dos-logaritmos).

## Estacionária

Uma série é **estacionária** quando a média, o espalhamento e a dependência não mudam com o tempo. A maioria dos métodos pede isso. Para chegar lá, use as **diferenças**: em vez do preço, a variação do preço, $y_t - y_{t-1}$.

> [!atencao] Duas séries que sobem sempre parecem ligadas
>
> O preço do pão e o número de celulares cresceram por 20 anos: $r = 0{,}98$. As duas têm tendência, e só isso. Compare as **variações**, e não os valores. Muita [correlação falsa](/conceitos/correlacao-nao-e-causa) nasce aqui.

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

**2.** Índice de janeiro 0,8, vendas de 400. Qual o valor dessazonalizado?

> [!resposta] Ver a resposta
>
> $\frac{400}{0{,}8} = 500$.

**3.** Tendência de $+3$ por mês, hoje 90 sem sazonalidade. Previsão para daqui a 4 meses, com índice 1,1?

> [!resposta] Ver a resposta
>
> $102 \cdot 1{,}1 = 112{,}2$.
