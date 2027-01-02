> [!definicao]
>
> A **norma** de uma matriz é o maior aumento de tamanho que ela causa:

$$
\lVert A \rVert = \max_{\vec{x} \neq \vec{0}} \frac{\lVert A\vec{x} \rVert}{\lVert \vec{x} \rVert}
$$

> [!analogia] O alto-falante
>
> A potência dele não é o som de agora: é o **máximo** que ele consegue. A matriz amplifica cada direção de um jeito, e a norma é o volume no pior caso. Se a norma é 3, nenhuma seta sai de lá mais que 3 vezes maior.

```figura
titulo: O maior esticão
plano: -4.4 4.4 -3.6 3.6
altura: igual
controle: g 0 180 100 1
leitura: direção {g}°: esticou {raiz((3*cos(g*pi/180)+sen(g*pi/180))^2+(cos(g*pi/180)+2*sen(g*pi/180))^2)} vezes. O máximo é 3,62
circulo neutro: 0 0 1
circulo erro: 0 0 3.618
parametrica verde: 3*cos(t)+sen(t) cos(t)+2*sen(t) 0 6.2832
seta lilas: 0 0 cos(g*pi/180) sen(g*pi/180)
seta ambar: 0 0 3*cos(g*pi/180)+sen(g*pi/180) cos(g*pi/180)+2*sen(g*pi/180)
```

## As quatro que se usam

| Norma | Como calcular |
| --- | --- |
| $\lVert A \rVert_1$ | maior soma de **coluna** (em módulo) |
| $\lVert A \rVert_\infty$ | maior soma de **linha** |
| $\lVert A \rVert_2$ | maior [valor singular](/conceitos/decomposicao-em-valores-singulares) |
| $\lVert A \rVert_F$ | $\sqrt{\text{soma dos quadrados}}$ |

```conta
Por que a norma infinito é a maior soma de linha
\lVert\vec{x}\rVert_\infty = \max\lvert x_j\rvert | aqui o tamanho de um vetor é a maior casa dele
\lvert a_{i1}x_1 + a_{i2}x_2\rvert \leq \lvert a_{i1}\rvert\lvert x_1\rvert + \lvert a_{i2}\rvert\lvert x_2\rvert | uma casa de $A\vec{x}$; o módulo da soma não passa da soma dos módulos
\leq (\lvert a_{i1}\rvert + \lvert a_{i2}\rvert)\,\lVert\vec{x}\rVert_\infty | troque cada $\lvert x_j\rvert$ pelo maior deles
\lVert A\vec{x}\rVert_\infty \leq (\text{maior soma de linha})\,\lVert\vec{x}\rVert_\infty | vale para todas as casas
x_j = \pm 1 | escolha os sinais iguais aos da linha campeã: vira **igualdade**
```

```conta
Por que a norma 1 é a maior soma de coluna
\lVert\vec{x}\rVert_1 = \lvert x_1\rvert + \lvert x_2\rvert | aqui o tamanho é a soma das casas
A\vec{x} = x_1\vec{c}_1 + x_2\vec{c}_2 | o produto é uma mistura das colunas
\lVert A\vec{x}\rVert_1 \leq \lvert x_1\rvert\lVert\vec{c}_1\rVert_1 + \lvert x_2\rvert\lVert\vec{c}_2\rVert_1 | a soma não passa da soma dos tamanhos
\leq (\text{maior soma de coluna})\,\lVert\vec{x}\rVert_1 | troque cada coluna pela maior
\vec{x} = (1, 0) \text{ ou } (0, 1) | escolhendo só a coluna campeã, vira **igualdade**
```

```conta
Por que a norma 2 é o maior valor singular
\lVert A\vec{x}\rVert^2 = \vec{x}^{\,T}A^TA\,\vec{x} | tamanho ao quadrado: o vetor vezes ele mesmo
= \lambda_1y_1^2 + \lambda_2y_2^2 | $A^TA$ é simétrica: use os eixos dos autovetores
\leq \lambda_{\max}(y_1^2 + y_2^2) = \lambda_{\max}\lVert\vec{x}\rVert^2 | troque cada autovalor pelo maior; girar não muda o tamanho
\lVert A\rVert_2 = \sqrt{\lambda_{\max}(A^TA)} = \sigma_1 | tire a raiz; no autovetor, vira igualdade
```

## Calcular

**$A = \begin{pmatrix} 1 & -7 \\ 3 & 4 \end{pmatrix}$.**

### 1. Norma 1

colunas $1 + 3 = 4$ e $7 + 4 = 11$: **11**

### 2. Norma infinito

linhas $1 + 7 = 8$ e $3 + 4 = 7$: **8**

### 3. Frobenius

$\sqrt{1 + 49 + 9 + 16} = \sqrt{75} \approx 8,66$

### 4. Norma 2

```conta
A norma 2, passo a passo
A^TA = \begin{pmatrix} 10 & 5 \\ 5 & 65 \end{pmatrix} | $1 + 9$; $-7 + 12$; $49 + 16$
\lambda^2 - 75\lambda + 625 = 0 | soma da diagonal 75; determinante $650 - 25 = 625$
\lambda = \frac{75 \pm \sqrt{3.125}}{2} | $75^2 - 4 \cdot 625 = 5.625 - 2.500$
\lambda \approx 65,5 \text{ ou } 9,5 | $\sqrt{3.125} \approx 55,9$
\lVert A\rVert_2 = \sqrt{65,5} \approx 8,09 | a raiz do maior
```

**Confira o máximo:** com $\vec{x} = (1, -1)$, $A\vec{x} = (1 + 7,\; 3 - 4) = (8, -1)$. A maior casa passou de 1 para **8**, a norma infinito. Com $\vec{x} = (0, 1)$, $A\vec{x} = (-7, 4)$, de soma $7 + 4 =$ **11**, a norma 1.

> [!nao] 1 é coluna, infinito é linha
>
> Para lembrar: o $1$ está em pé, como uma coluna; o $\infty$ está deitado, como uma linha.

## O que elas garantem

$$
\lVert A\vec{x} \rVert \leq \lVert A \rVert\,\lVert \vec{x} \rVert \qquad \lVert AB \rVert \leq \lVert A \rVert\,\lVert B \rVert
$$

```conta
Por que $\lVert AB\rVert \leq \lVert A\rVert\,\lVert B\rVert$
\lVert A\vec{x}\rVert \leq \lVert A\rVert\,\lVert\vec{x}\rVert | a norma é o **maior** aumento: nenhum vetor passa dele
\lVert A(B\vec{x})\rVert \leq \lVert A\rVert\,\lVert B\vec{x}\rVert | a primeira desigualdade, aplicada ao vetor $B\vec{x}$
\leq \lVert A\rVert\,\lVert B\rVert\,\lVert\vec{x}\rVert | de novo, agora para $B$
\lVert AB\rVert \leq \lVert A\rVert\,\lVert B\rVert | vale para todo $\vec{x}$, então vale para o pior
\lVert A^k\rVert \leq \lVert A\rVert^k | repita com $B = A$, $k$ vezes
```

Se **alguma** norma for menor que 1, as [potências](/conceitos/potencias-de-matrizes) vão a zero, e você soube disso somando linhas. Com norma $0,8$, por exemplo, $0,8^{20} \approx 0,012$: depois de 20 passos, sobra no máximo 1,2%.

## Norma e autovalor

```conta
Nenhum autovalor passa da norma
A\vec{v} = \lambda\vec{v} | $\vec{v}$ é um autovetor
\lvert\lambda\rvert\,\lVert\vec{v}\rVert = \lVert A\vec{v}\rVert | tire o tamanho dos dois lados
\lVert A\vec{v}\rVert \leq \lVert A\rVert\,\lVert\vec{v}\rVert | nenhum vetor cresce mais que a norma
\lvert\lambda\rvert \leq \lVert A\rVert | divida por $\lVert\vec{v}\rVert$, que não é zero
```

Vale em qualquer norma. É um limite grátis, primo de [Gershgorin](/conceitos/circulos-de-gershgorin).

> [!nao] O contrário não vale
>
> $\begin{pmatrix} 0 & 100 \\ 0 & 0 \end{pmatrix}$ só tem autovalor 0 e norma 100. Autovalor pequeno **não** garante que a matriz não estique. No longo prazo some; no primeiro passo, explode.

## Frobenius: a régua do “quão diferentes”

Trata a tabela como uma lista comprida. $\lVert A - B \rVert_F$ mede a distância entre duas matrizes, casa por casa. É a régua usada em [aproximações](/conceitos/aproximacao-de-posto-baixo). E vale $\lVert A \rVert_F^2 = \sum\sigma_i^2$: por isso $\lVert A \rVert_2 \leq \lVert A \rVert_F$.

> [!sim] Giros não mudam nada
>
> Multiplicar por uma [ortogonal](/conceitos/matrizes-ortogonais), de qualquer lado, conserva a norma 2 e a de Frobenius. É a razão matemática da confiança que se tem nesses métodos.

## Inverter perto da identidade

Se $\lVert A \rVert < 1$, então $I - A$ tem inversa, e

$$
(I - A)^{-1} = I + A + A^2 + A^3 + \dots
$$

```conta
Por que a soma dá a inversa
(I - A)(I + A + A^2 + \dots + A^k) | multiplique para ver se dá $I$
= (I + A + \dots + A^k) - (A + A^2 + \dots + A^{k+1}) | distribua o $I$ e o $-A$
= I - A^{k+1} | tudo no meio cancela: sobram as pontas
A^{k+1} \to 0 | porque $\lVert A\rVert^{k+1}$ vai a zero
(I - A)(I + A + A^2 + \dots) = I | a soma é a inversa
```

```conta
Com $A = \begin{pmatrix} 0 & 0,5 \\ 0,5 & 0 \end{pmatrix}$
A^2 = \begin{pmatrix} 0,25 & 0 \\ 0 & 0,25 \end{pmatrix} | $0,5 \cdot 0,5$ na diagonal
\text{diagonal: } 1 + 0,25 + 0,25^2 + \dots = \frac{1}{0,75} = \frac{4}{3} | só as potências pares caem ali: soma da progressão geométrica
\text{fora dela: } 0,5 \cdot \frac{4}{3} = \frac{2}{3} | as ímpares são $0,5$ vezes as pares
(I - A)^{-1} = \begin{pmatrix} \frac{4}{3} & \frac{2}{3} \\ \frac{2}{3} & \frac{4}{3} \end{pmatrix} | junte
1 \cdot \frac{4}{3} - 0,5 \cdot \frac{2}{3} = 1 | conferindo a primeira casa de $(I - A)$ vezes ela
```

É a [progressão geométrica](/conceitos/serie-geometrica), com matrizes. Na [economia de Leontief](/conceitos/modelo-de-leontief), cada parcela é uma rodada de compras.

## Treine

**1.** Normas 1 e infinito de $\begin{pmatrix} 2 & -1 \\ 0 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Colunas: $2 + 0 = 2$ e $1 + 5 = 6$. Norma 1: **$6$**.
>
> Linhas: $2 + 1 = 3$ e $0 + 5 = 5$. Norma infinito: **$5$**.

**2.** Norma 2 de uma matriz diagonal com $-9, 4, 1$.

> [!resposta] Ver a resposta
>
> $A^TA$ é diagonal, com $81, 16, 1$.
>
> $\sqrt{81} =$ **$9$**: vale o maior módulo.

**3.** Linhas somam no máximo $0,8$. $A^k$ vai para onde?

> [!resposta] Ver a resposta
>
> $\lVert A\rVert_\infty \leq 0,8$, então $\lVert A^k\rVert_\infty \leq 0,8^k$.
>
> Como $0,8^k \to 0$, as potências vão a **zero**.
