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

## Passo a passo

**Energia e indústria. Para 1 de energia: 0,1 de energia e 0,2 de indústria. Para 1 de indústria: 0,4 de energia e 0,3 de indústria. As pessoas querem 50 de energia e 110 de indústria.**

### 1. A matriz

$A = \begin{pmatrix} 0,1 & 0,4 \\ 0,2 & 0,3 \end{pmatrix}$

### 2. I − A

$\begin{pmatrix} 0,9 & -0,4 \\ -0,2 & 0,7 \end{pmatrix}$, $\det = 0,55$

### 3. Inversa

$\frac{1}{0,55}\begin{pmatrix} 0,7 & 0,4 \\ 0,2 & 0,9 \end{pmatrix}$

### 4. Produção

$\frac{1}{0,55}(79, 109) \approx (143,6;\; 198,2)$

Para entregar 50 de energia, é preciso produzir quase **144**. O resto foi engolido no caminho.

## A soma de todas as rodadas

$$
(I - A)^{-1} = I + A + A^2 + A^3 + \dots
$$

- $I$: o que as pessoas pediram;
- $A$: o que foi preciso para fazer aquilo;
- $A^2$: o que foi preciso para fazer **isso**; e assim por diante.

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

> [!sim] De papel e lápis ao Nobel
>
> Wassily Leontief fez a tabela dos Estados Unidos com 42 setores, nos anos 1940, em uma das primeiras vezes que um computador resolveu um sistema grande. Ganhou o Nobel de Economia em 1973. O IBGE publica a tabela brasileira.

## Outros usos

Troque reais por **toneladas de carbono**, e a mesma inversa diz a poluição escondida em cada produto, somando a cadeia inteira. É assim que se calcula a pegada de carbono de um país.

## Treine

**1.** Um setor só, com $a = 0,2$ e demanda 80. Produção?

> [!resposta] Ver a resposta
>
> $\frac{80}{0,8} = 100$.

**2.** Se $A = 0$, quem é $\vec{x}$?

> [!resposta] Ver a resposta
>
> $\vec{d}$: ninguém precisa de ninguém.

**3.** No exemplo, quanto de energia a indústria consumiu?

> [!resposta] Ver a resposta
>
> $0,4 \cdot 198,2 \approx 79,3$.
