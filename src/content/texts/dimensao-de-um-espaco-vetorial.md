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

---

```conta
A base das simétricas
\begin{pmatrix} a & b \\ b & c \end{pmatrix} | o número $b$ aparece duas vezes, e é uma letra só
= \begin{pmatrix} a & 0 \\ 0 & 0 \end{pmatrix} + \begin{pmatrix} 0 & b \\ b & 0 \end{pmatrix} + \begin{pmatrix} 0 & 0 \\ 0 & c \end{pmatrix} | separe por letra
= a\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} + b\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} + c\begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix} | ponha cada letra em evidência
\text{3 matrizes na base} | dimensão **3**
```

**O subespaço de $\mathbb{R}^4$ com $x + y = 0$ e $z = w$:**

```conta
Contar e mostrar a base
x = -y \quad z = w | isole uma letra em cada condição
(x, y, z, w) = (-y, y, w, w) | sobram livres $y$ e $w$
= y\,(-1, 1, 0, 0) + w\,(0, 0, 1, 1) | separe: dois vetores na base
4 - 2 = 2 | quatro letras menos duas condições: dimensão 2
```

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

Suponha uma base com 2 vetores, $\vec{u}$ e $\vec{v}$, e outra com 3. Escreva cada um dos 3 usando os 2:

```conta
Três não cabem onde dois bastam
\vec{w}_1 = a_1\vec{u} + b_1\vec{v} \quad \ldots \quad \vec{w}_3 = a_3\vec{u} + b_3\vec{v} | cada $\vec{w}$ é mistura da base de 2
x\vec{w}_1 + y\vec{w}_2 + z\vec{w}_3 = \vec{0} | procure uma mistura dos três que dê zero
a_1x + a_2y + a_3z = 0 | o que multiplica $\vec{u}$ tem de ser zero
b_1x + b_2y + b_3z = 0 | o que multiplica $\vec{v}$ também
\text{2 equações, 3 letras} | sobra letra livre: há solução que não é zero
\vec{w}_1, \vec{w}_2, \vec{w}_3 \text{ são LD} | então não formavam uma base: contradição
```

O passo decisivo é o do [sistema homogêneo](/conceitos/sistemas-homogeneos): mais letras que equações. Com quaisquer outros tamanhos diferentes, a conta é a mesma.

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
> Três letras, uma equação: $3 - 1 =$ **2**.
>
> A base confirma: $y = 2x + z$ dá $(x, 2x + z, z) = x\,(1, 2, 0) + z\,(0, 1, 1)$.

**2.** Dimensão das matrizes diagonais $4 \times 4$.

> [!resposta] Ver a resposta
>
> Fora da diagonal tudo é 0. Livres, só as 4 casas da diagonal: dimensão **4**.

**3.** Dimensão do gerado por $(1, 1, 0)$, $(2, 2, 0)$ e $(0, 0, 3)$.

> [!resposta] Ver a resposta
>
> $(2, 2, 0) = 2\,(1, 1, 0)$: o segundo sobra.
>
> $(1, 1, 0)$ e $(0, 0, 3)$ não são paralelos: LI.
>
> Dimensão **2**.
