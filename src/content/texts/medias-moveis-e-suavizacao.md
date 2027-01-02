> [!definicao]
>
> A **média móvel** de janela $k$ e a **suavização exponencial** com peso $\alpha$ são:

$$
M_t = \frac{y_t + y_{t-1} + \cdots + y_{t-k+1}}{k} \qquad S_t = \alpha y_t + (1 - \alpha)S_{t-1}
$$

> [!analogia] O peso na balança
>
> Todo dia você se pesa: 80,2; 79,5; 80,9; 79,8... Emagreceu? Impossível dizer: um copo d'água muda tudo. Anote a média da **semana**. O sobe e desce some, e em um mês você vê para onde está indo. Só há um preço: a média demora uns dias para perceber uma mudança de verdade.

```figura
titulo: Mais lisa, mais atrasada
plano: -1 41 -1 11
altura: 270
marcas: 10 5
passo: Os dados crus: há um degrau escondido no ruído.
ponto neutro: 0 1.79
ponto neutro: 1 3.99
ponto neutro: 2 3.85
ponto neutro: 3 0.79
ponto neutro: 4 4.94
ponto neutro: 5 6.99
ponto neutro: 6 2.51
ponto neutro: 7 4.50
ponto neutro: 8 2.87
ponto neutro: 9 4.61
ponto neutro: 10 5.57
ponto neutro: 11 5.15
ponto neutro: 12 4.10
ponto neutro: 13 3.80
ponto neutro: 14 4.81
ponto neutro: 15 2.80
ponto neutro: 16 1.03
ponto neutro: 17 4.28
ponto neutro: 18 4.61
ponto neutro: 19 4.24
ponto neutro: 20 5.33
ponto neutro: 21 3.78
ponto neutro: 22 9.27
ponto neutro: 23 7.31
ponto neutro: 24 5.47
ponto neutro: 25 7.45
ponto neutro: 26 5.87
ponto neutro: 27 7.38
ponto neutro: 28 6.35
ponto neutro: 29 6.68
ponto neutro: 30 5.45
ponto neutro: 31 9.00
ponto neutro: 32 7.01
ponto neutro: 33 5.04
ponto neutro: 34 7.45
ponto neutro: 35 7.54
ponto neutro: 36 6.12
ponto neutro: 37 6.60
ponto neutro: 38 6.33
ponto neutro: 39 5.53
ponto neutro: 40 7.36
passo: Média móvel de 3: acompanha rápido, ainda treme.
ponto neutro: 0 1.79
ponto neutro: 1 3.99
ponto neutro: 2 3.85
ponto neutro: 3 0.79
ponto neutro: 4 4.94
ponto neutro: 5 6.99
ponto neutro: 6 2.51
ponto neutro: 7 4.50
ponto neutro: 8 2.87
ponto neutro: 9 4.61
ponto neutro: 10 5.57
ponto neutro: 11 5.15
ponto neutro: 12 4.10
ponto neutro: 13 3.80
ponto neutro: 14 4.81
ponto neutro: 15 2.80
ponto neutro: 16 1.03
ponto neutro: 17 4.28
ponto neutro: 18 4.61
ponto neutro: 19 4.24
ponto neutro: 20 5.33
ponto neutro: 21 3.78
ponto neutro: 22 9.27
ponto neutro: 23 7.31
ponto neutro: 24 5.47
ponto neutro: 25 7.45
ponto neutro: 26 5.87
ponto neutro: 27 7.38
ponto neutro: 28 6.35
ponto neutro: 29 6.68
ponto neutro: 30 5.45
ponto neutro: 31 9.00
ponto neutro: 32 7.01
ponto neutro: 33 5.04
ponto neutro: 34 7.45
ponto neutro: 35 7.54
ponto neutro: 36 6.12
ponto neutro: 37 6.60
ponto neutro: 38 6.33
ponto neutro: 39 5.53
ponto neutro: 40 7.36
segmento lilas: 2 3.21 3 2.88
segmento lilas: 3 2.88 4 3.19
segmento lilas: 4 3.19 5 4.24
segmento lilas: 5 4.24 6 4.82
segmento lilas: 6 4.82 7 4.67
segmento lilas: 7 4.67 8 3.29
segmento lilas: 8 3.29 9 3.99
segmento lilas: 9 3.99 10 4.35
segmento lilas: 10 4.35 11 5.11
segmento lilas: 11 5.11 12 4.94
segmento lilas: 12 4.94 13 4.35
segmento lilas: 13 4.35 14 4.24
segmento lilas: 14 4.24 15 3.80
segmento lilas: 15 3.80 16 2.88
segmento lilas: 16 2.88 17 2.70
segmento lilas: 17 2.70 18 3.31
segmento lilas: 18 3.31 19 4.38
segmento lilas: 19 4.38 20 4.73
segmento lilas: 20 4.73 21 4.45
segmento lilas: 21 4.45 22 6.13
segmento lilas: 22 6.13 23 6.79
segmento lilas: 23 6.79 24 7.35
segmento lilas: 24 7.35 25 6.74
segmento lilas: 25 6.74 26 6.26
segmento lilas: 26 6.26 27 6.90
segmento lilas: 27 6.90 28 6.54
segmento lilas: 28 6.54 29 6.80
segmento lilas: 29 6.80 30 6.16
segmento lilas: 30 6.16 31 7.04
segmento lilas: 31 7.04 32 7.15
segmento lilas: 32 7.15 33 7.02
segmento lilas: 33 7.02 34 6.50
segmento lilas: 34 6.50 35 6.68
segmento lilas: 35 6.68 36 7.04
segmento lilas: 36 7.04 37 6.76
segmento lilas: 37 6.76 38 6.35
segmento lilas: 38 6.35 39 6.15
segmento lilas: 39 6.15 40 6.41
passo: Média móvel de 9: bem lisa, e chega atrasada ao degrau.
ponto neutro: 0 1.79
ponto neutro: 1 3.99
ponto neutro: 2 3.85
ponto neutro: 3 0.79
ponto neutro: 4 4.94
ponto neutro: 5 6.99
ponto neutro: 6 2.51
ponto neutro: 7 4.50
ponto neutro: 8 2.87
ponto neutro: 9 4.61
ponto neutro: 10 5.57
ponto neutro: 11 5.15
ponto neutro: 12 4.10
ponto neutro: 13 3.80
ponto neutro: 14 4.81
ponto neutro: 15 2.80
ponto neutro: 16 1.03
ponto neutro: 17 4.28
ponto neutro: 18 4.61
ponto neutro: 19 4.24
ponto neutro: 20 5.33
ponto neutro: 21 3.78
ponto neutro: 22 9.27
ponto neutro: 23 7.31
ponto neutro: 24 5.47
ponto neutro: 25 7.45
ponto neutro: 26 5.87
ponto neutro: 27 7.38
ponto neutro: 28 6.35
ponto neutro: 29 6.68
ponto neutro: 30 5.45
ponto neutro: 31 9.00
ponto neutro: 32 7.01
ponto neutro: 33 5.04
ponto neutro: 34 7.45
ponto neutro: 35 7.54
ponto neutro: 36 6.12
ponto neutro: 37 6.60
ponto neutro: 38 6.33
ponto neutro: 39 5.53
ponto neutro: 40 7.36
segmento verde: 8 3.58 9 3.90
segmento verde: 9 3.90 10 4.07
segmento verde: 10 4.07 11 4.22
segmento verde: 11 4.22 12 4.58
segmento verde: 12 4.58 13 4.46
segmento verde: 13 4.46 14 4.22
segmento verde: 14 4.22 15 4.25
segmento verde: 15 4.25 16 3.86
segmento verde: 16 3.86 17 4.02
segmento verde: 17 4.02 18 4.02
segmento verde: 18 4.02 19 3.87
segmento verde: 19 3.87 20 3.89
segmento verde: 20 3.89 21 3.85
segmento verde: 21 3.85 22 4.46
segmento verde: 22 4.46 23 4.74
segmento verde: 23 4.74 24 5.04
segmento verde: 24 5.04 25 5.75
segmento verde: 25 5.75 26 5.93
segmento verde: 26 5.93 27 6.23
segmento verde: 27 6.23 28 6.47
segmento verde: 28 6.47 29 6.62
segmento verde: 29 6.62 30 6.80
segmento verde: 30 6.80 31 6.77
segmento verde: 31 6.77 32 6.74
segmento verde: 32 6.74 33 6.69
segmento verde: 33 6.69 34 6.69
segmento verde: 34 6.69 35 6.88
segmento verde: 35 6.88 36 6.74
segmento verde: 36 6.74 37 6.77
segmento verde: 37 6.77 38 6.73
segmento verde: 38 6.73 39 6.74
segmento verde: 39 6.74 40 6.55
```

## Passo a passo: janela de 3

**Vendas: 10, 14, 12, 16, 20.**

### 1. Terceiro dia

$\frac{10 + 14 + 12}{3} = 12$

### 2. Quarto dia: sai o 10, entra o 16

$\frac{14 + 12 + 16}{3} = 14$

### 3. Quinto dia

$\frac{12 + 16 + 20}{3} = 16$

```conta
Um atalho para não somar tudo de novo
M_t - M_{t-1} = \frac{y_t - y_{t-k}}{k} | os do meio estão nas duas médias e cancelam
12 + \frac{16 - 10}{3} = 12 + 2 = 14 | quarto dia: entra 16, sai 10
14 + \frac{20 - 14}{3} = 14 + 2 = 16 | quinto dia: entra 20, sai 14
```

Os dois primeiros dias ficam sem média: ainda não há três valores.

## A escolha da janela

| Janela | Ruído | Atraso |
| --- | --- | --- |
| pequena | passa bastante | quase nenhum |
| grande | some | grande |

O ruído cai com $\sqrt{k}$, e o atraso é de $\frac{k-1}{2}$ períodos. Não há como ganhar dos dois lados.

```conta
De onde vêm o ruído e o atraso
\text{Var}(M) = \frac{k\sigma^2}{k^2} = \frac{\sigma^2}{k} | a média de $k$ ruídos independentes
\text{desvio} = \frac{\sigma}{\sqrt{k}} | a raiz: janela de 9 corta o ruído por 3
\frac{0 + 1 + \cdots + (k-1)}{k} = \frac{k - 1}{2} | a idade média dos dados da janela é o atraso
\frac{7 - 1}{2} = 3 | com 7 dias, a média fala de 3 dias atrás
```

> [!sim] Mate a sazonalidade
>
> Se há um ciclo de 7 dias, use janela de **7**: toda média tem exatamente um domingo, um sábado... e o ciclo desaparece. Era por isso que os casos de covid apareciam em média de 7 dias.

## Suavização exponencial

“Fique com 80% do que eu achava e 20% da novidade.”

**Com $\alpha = 0{,}2$, valor anterior 50 e dado novo 60:**

$$
S = 0{,}2 \cdot 60 + 0{,}8 \cdot 50 = 52
$$

Vantagens: só guarda **um** número, e nenhum dado some de repente. Abrindo a conta, os pesos são

$$
\alpha,\;\; \alpha(1-\alpha),\;\; \alpha(1-\alpha)^2, \dots
$$

É uma [série geométrica](/conceitos/serie-geometrica), que soma 1. Com $\alpha = 0{,}2$: 20%, 16%, 12,8%, 10,2%...

```conta
Abrir a recorrência
S_t = \alpha y_t + (1-\alpha)S_{t-1} | a regra
S_{t-1} = \alpha y_{t-1} + (1-\alpha)S_{t-2} | a mesma regra, um passo antes
S_t = \alpha y_t + \alpha(1-\alpha)y_{t-1} + (1-\alpha)^2S_{t-2} | ponha uma na outra, e continue
\alpha + \alpha(1-\alpha) + \cdots = \frac{\alpha}{1 - (1-\alpha)} = 1 | soma da série geométrica de razão $1 - \alpha$
```

```conta
A janela equivalente
\frac{1 - \alpha}{\alpha} | a idade média dos dados na suavização
\frac{k - 1}{2} = \frac{1 - \alpha}{\alpha} | iguale à idade média da janela
k = \frac{2(1-\alpha)}{\alpha} + 1 = \frac{2}{\alpha} - 1 | isole o $k$
\frac{2}{0,2} - 1 = 9 | com $\alpha = 0,2$
```

Equivale mais ou menos a uma janela de $\frac{2}{\alpha} - 1$: aqui, 9.

## Com tendência

Se os dados sobem sempre, as duas ficam eternamente **para trás**. O método de Holt suaviza também a **inclinação**. O de Holt-Winters acrescenta a sazonalidade. São os cavalos de batalha da previsão de vendas.

> [!atencao] Suavizar inventa padrões
>
> Passe uma média móvel em **puro acaso** e aparecem ondas suaves, com cara de ciclo. Elas foram criadas pela média: valores vizinhos usam quase os mesmos dados. Nunca calcule [correlação](/conceitos/correlacao-de-pearson) entre séries suavizadas.

```conta
De onde saem as ondas falsas
M_t = \frac{y_t + y_{t-1} + y_{t-2}}{3} | janela de 3, em puro acaso de variância $\sigma^2$
M_{t+1} = \frac{y_{t+1} + y_t + y_{t-1}}{3} | a média vizinha: dois dados são os mesmos
\text{Cov} = \frac{\sigma^2 + \sigma^2}{9} = \frac{2\sigma^2}{9} | só os repetidos contribuem
r = \frac{2\sigma^2/9}{\sigma^2/3} = \frac{2}{3} | correlação alta, criada pela conta
```

> [!nao] Um extremo entra e sai
>
> Na média móvel, um valor absurdo cria um degrau ao entrar e **outro** ao sair da janela, $k$ dias depois, quando nada aconteceu. A mediana móvel evita isso.

## Treine

**1.** Média móvel de 4 em 2, 6, 4, 8, 12?

> [!resposta] Ver a resposta
>
> Quarto dia: $\frac{2 + 6 + 4 + 8}{4} = \frac{20}{4} = 5$.
>
> Quinto: sai o 2, entra o 12. $\frac{6 + 4 + 8 + 12}{4} = \frac{30}{4} = 7{,}5$.

**2.** $\alpha = 0{,}5$, anterior 100, novo 80. O próximo?

> [!resposta] Ver a resposta
>
> $$
> 0{,}5 \cdot 80 + 0{,}5 \cdot 100 = 40 + 50 = 90
> $$

**3.** $\alpha$ perto de 1 faz o quê?

> [!resposta] Ver a resposta
>
> Quase não suaviza: segue o último dado.
>
> Com $\alpha = 0{,}95$, anterior 100 e novo 80: $0{,}95 \cdot 80 + 0{,}05 \cdot 100 = 81$.
