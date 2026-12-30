> [!definicao]
>
> A **dimensão** de um espaço vetorial é o número de vetores de uma [base](/conceitos/base-de-um-espaco-vetorial). Escreve-se $\dim V$. Todas as bases do mesmo espaço têm **a mesma** quantidade.

> [!analogia] Onde você está?
>
> Em uma estrada, um número basta: “km 42”. Em uma cidade, dois: rua e número. Em um prédio, três, com o andar. Para um **encontro**, quatro, com a hora. A dimensão é a quantidade de números que você precisa dizer para não deixar dúvida.

```figura
titulo: Quantos controles para chegar a qualquer lugar?
plano: -3.6 4 -2.4 3.4
altura: igual
eixos: nenhum
passo: Dimensão 1: um controle.
eixos3 neutro: 3 3 2.6
segmento3 verde: 1.2 -2.4 -0.6 -1.2 2.4 0.6
ponto3 ambar: -0.6 1.2 0.3
passo: Dimensão 2: dois controles.
eixos3 neutro: 3 3 2.6
superficie3 verde: u v 0 -2.2 2.2 -2.2 2.2
tracejado3 neutro: 1.4 0 0 1.4 1.2 0
tracejado3 neutro: 0 1.2 0 1.4 1.2 0
ponto3 ambar: 1.4 1.2 0
passo: Dimensão 3: três controles.
eixos3 neutro: 3 3 2.6
tracejado3 neutro: 1.4 0 0 1.4 1.2 0
tracejado3 neutro: 0 1.2 0 1.4 1.2 0
segmento3 lilas: 1.4 1.2 0 1.4 1.2 2
ponto3 ambar: 1.4 1.2 2
```

## Alguns valores

| Espaço | Dimensão |
| --- | --- |
| $\{\vec{0}\}$ | $0$ |
| reta pela origem | $1$ |
| plano pela origem | $2$ |
| $\mathbb{R}^n$ | $n$ |
| $P_n$, grau até $n$ | $n + 1$ |
| matrizes $m \times n$ | $m \cdot n$ |
| todos os polinômios | infinita |

> [!nao] O polinômio de grau até 2
>
> Tem dimensão **3**, e não 2: $1$, $x$ e $x^2$. A constante conta.

## Contar letras livres

**As matrizes simétricas $2 \times 2$.**

### 1. Forma geral

$\begin{pmatrix} a & b \\ b & c \end{pmatrix}$

### 2. Letras livres

$a$, $b$, $c$

### 3. Dimensão

**3**

**O subespaço de $\mathbb{R}^4$ com $x + y = 0$ e $z = w$.** Livres: $y$ e $w$. Dimensão 2. Quatro letras, menos duas condições.

> [!sim] A conta da liberdade
>
> Dimensão = letras menos equações **independentes**. Uma equação repetida não tira nada.

## Limites que a dimensão impõe

Em um espaço de dimensão $n$:

- mais de $n$ vetores: **sempre** dependentes;
- menos de $n$: **nunca** geram;
- exatamente $n$: LI e geradores acontecem juntos.

E um subespaço nunca é maior que o espaço. Se tem a **mesma** dimensão, é o espaço inteiro.

## Por que toda base tem o mesmo tamanho

Suponha uma base com 2 vetores e outra com 3. Escreva cada um dos 3 usando os 2: são receitas com duas coordenadas. Três listas de dois números são sempre dependentes: um [sistema homogêneo](/conceitos/sistemas-homogeneos) com mais letras que equações tem solução não nula. Então os 3 seriam dependentes, e não uma base. Contradição.

## Dimensão escondida

Uma foto de $1000 \times 1000$ pontos vive em um espaço de um **milhão** de dimensões. Mas as fotos do **mesmo rosto**, mudando só a luz e o ângulo, dependem de uns poucos controles. Elas ocupam uma região de dimensão bem menor dentro daquele mundo enorme.

Achar essa dimensão escondida é um dos truques centrais da ciência de dados. A [PCA](/conceitos/pca) faz isso: descobre que uma tabela de cem colunas na verdade tem cinco direções que importam.

> [!atencao] Dimensão e tensor
>
> Um vetor de 100 números está em um espaço de dimensão 100, mas quem programa o chama de “tensor de 1 dimensão”. São [perguntas diferentes](/conceitos/escalares-vetores-matrizes-e-tensores).

## Treine

**1.** Dimensão do plano $2x - y + z = 0$.

> [!resposta] Ver a resposta
>
> $3 - 1 = 2$.

**2.** Dimensão das matrizes diagonais $4 \times 4$.

> [!resposta] Ver a resposta
>
> $4$.

**3.** Dimensão do gerado por $(1, 1, 0)$, $(2, 2, 0)$ e $(0, 0, 3)$.

> [!resposta] Ver a resposta
>
> $2$: o segundo sobra.
