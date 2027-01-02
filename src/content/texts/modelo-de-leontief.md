> [!definicao]
>
> Divida a economia em setores. $a_{ij}$ é quanto o setor $j$ precisa comprar de $i$ para produzir **1 real**. Se as pessoas querem $\vec{d}$, a produção total $\vec{x}$ cumpre

$$
\vec{x} = A\vec{x} + \vec{d} \;\Rightarrow\; \vec{x} = (I - A)^{-1}\vec{d}
$$

> [!analogia] O bolo de aniversário
>
> Você encomendou um bolo. A padaria pediu mais farinha. O moinho pediu mais trigo e mais energia. A usina pediu manutenção, e o mecânico comprou um **pão** na padaria. O seu bolo mexeu em todo mundo, e voltou. A inversa faz essa conta sem fim de uma vez só.

```figura
titulo: As rodadas de compras vão sumindo
plano: 0 8 0 210
altura: 300
eixos: xy
controle: k 0 7 0 1
leitura: depois de {k} rodadas, a produção pedida chega a {200*(1-0.5^(k+1))} de 200
segmento ambar: 0 200 8 200
curva verde: 200*(1-0.5^(x+1))
ponto lilas: k 200*(1-0.5^(k+1))
```

O caso da figura: um setor só, que gasta 50 centavos dele mesmo por real. Para entregar 100, produz 200.

```conta
De onde vem a fórmula
\vec{x} = A\vec{x} + \vec{d} | tudo o que se produz: o que os setores gastam, mais o que as pessoas levam
\vec{x} - A\vec{x} = \vec{d} | passe $A\vec{x}$ para o outro lado
(I - A)\vec{x} = \vec{d} | ponha $\vec{x}$ em evidência; o $1$ das matrizes é $I$
\vec{x} = (I - A)^{-1}\vec{d} | multiplique pela inversa
```

## Passo a passo

**Energia e indústria. Para 1 de energia: 0,1 de energia e 0,2 de indústria. Para 1 de indústria: 0,4 de energia e 0,3 de indústria. As pessoas querem 50 de energia e 110 de indústria.**

### 1. A matriz

$A = \begin{pmatrix} 0,1 & 0,4 \\ 0,2 & 0,3 \end{pmatrix}$

### 2. I − A

$\begin{pmatrix} 0,9 & -0,4 \\ -0,2 & 0,7 \end{pmatrix}$, com $\det = 0,63 - 0,08 = 0,55$

### 3. Inversa

$\frac{1}{0,55}\begin{pmatrix} 0,7 & 0,4 \\ 0,2 & 0,9 \end{pmatrix}$: troque a diagonal e mude o sinal das outras

### 4. Produção

$\frac{1}{0,55}(79, 109) \approx (143,6;\; 198,2)$

```conta
A última conta, e a conferência
0,7 \cdot 50 + 0,4 \cdot 110 = 35 + 44 = 79 | primeira linha da inversa com $(50, 110)$
0,2 \cdot 50 + 0,9 \cdot 110 = 10 + 99 = 109 | segunda linha
x_1 = \frac{79}{0,55} \approx 143,6, \quad x_2 = \frac{109}{0,55} \approx 198,2 | divida pelo determinante
0,1 \cdot 143,6 + 0,4 \cdot 198,2 \approx 93,6 | energia gasta pelos dois setores
93,6 + 50 = 143,6 | com os 50 das pessoas, fecha com o produzido
```

Para entregar 50 de energia, é preciso produzir quase **144**. O resto foi engolido no caminho.

## A soma de todas as rodadas

$$
(I - A)^{-1} = I + A + A^2 + A^3 + \dots
$$

- $I$: o que as pessoas pediram;
- $A$: o que foi preciso para fazer aquilo;
- $A^2$: o que foi preciso para fazer **isso**; e assim por diante.

```conta
As rodadas, somando até chegar
\vec{d} = (50;\; 110) | rodada 0: o pedido das pessoas
A\vec{d} = (5 + 44;\; 10 + 33) = (49;\; 43) | rodada 1: o que foi gasto para fazer isso
A^2\vec{d} = (22,1;\; 22,7) | rodada 2: $A$ de novo, sobre $(49, 43)$
A^3\vec{d} \approx (11,3;\; 11,2) | rodada 3: já caiu bastante
\text{soma até aqui: } (132,4;\; 186,9) | some as quatro rodadas
\to (143,6;\; 198,2) | com todas as rodadas, chega ao mesmo da inversa
```

É uma [série geométrica](/conceitos/serie-geometrica) de matrizes, e converge se os autovalores de $A$ são menores que 1.

## Ler a inversa

A coluna 2 é $\left(\frac{0,4}{0,55};\; \frac{0,9}{0,55}\right) \approx (0,73;\; 1,64)$. Se as pessoas quiserem **1 real a mais** de indústria, a energia terá de crescer 0,73 e a indústria 1,64. Soma: 2,37 reais de produção para cada real comprado. É o **multiplicador** do setor, citado toda vez que um governo discute onde investir.

> [!nao] Quando a economia não fecha
>
> Se uma coluna soma mais que 1, aquele setor gasta mais do que vale. Se o maior autovalor passa de 1, a conta dá produção **negativa**: aviso de que não existe solução no mundo real. [Perron-Frobenius](/conceitos/teorema-de-perron-frobenius) garante que, abaixo de 1, a inversa é toda de números $\geq 0$.

> [!nao] É uma foto, não um filme
>
> O modelo supõe que as receitas não mudam: dobrar a produção dobra os insumos. Vale para mudanças pequenas. Em uma crise, o trigo que falta não se compra por preço nenhum.

## Os preços, de lado

Trocando $A$ por $A^T$, a mesma conta dá os **preços**: $\vec{p} = A^T\vec{p} + \vec{v}$, em que $\vec{v}$ são salários e lucros. Se a energia subir 10%, quanto sobe o pão? Está ali.

```conta
O efeito de um aumento
v_1 = 1 - 0,1 - 0,2 = 0,7 | hoje: de cada real de energia, $0,3$ são compras e $0,7$ salários e lucros
\Delta\vec{v} = (0,07;\; 0) | os salários da energia sobem 10%
\Delta\vec{p} = (I - A^T)^{-1}\Delta\vec{v} | a mesma conta, com a transposta
= \frac{1}{0,55}\begin{pmatrix} 0,7 & 0,2 \\ 0,4 & 0,9 \end{pmatrix}\begin{pmatrix} 0,07 \\ 0 \end{pmatrix} | a inversa também sai transposta
= (0,089;\; 0,051) | $\frac{0,049}{0,55}$ e $\frac{0,028}{0,55}$: a energia sobe 8,9%, e a **indústria**, 5,1%
```

> [!sim] De papel e lápis ao Nobel
>
> Wassily Leontief fez a tabela dos Estados Unidos com 42 setores, nos anos 1940, em uma das primeiras vezes que um computador resolveu um sistema grande. Ganhou o Nobel de Economia em 1973. O IBGE publica a tabela brasileira.

## Outros usos

Troque reais por **toneladas de carbono**, e a mesma inversa diz a poluição escondida em cada produto, somando a cadeia inteira. É assim que se calcula a pegada de carbono de um país.

## Treine

**1.** Um setor só, com $a = 0,2$ e demanda 80. Produção?

> [!resposta] Ver a resposta
>
> $x = 0,2x + 80$, então $0,8x = 80$.
>
> $x = \frac{80}{0,8} =$ **$100$**.
>
> Confira: 20 ela mesma gasta, e sobram 80.

**2.** Se $A = 0$, quem é $\vec{x}$?

> [!resposta] Ver a resposta
>
> $(I - 0)^{-1} = I$, e $I\vec{d} = \vec{d}$.
>
> $\vec{x} =$ **$\vec{d}$**: ninguém precisa de ninguém.

**3.** No exemplo, quanto de energia a indústria consumiu?

> [!resposta] Ver a resposta
>
> Cada real de indústria gasta $0,4$ de energia.
>
> $0,4 \cdot 198,2 \approx$ **$79,3$**.
