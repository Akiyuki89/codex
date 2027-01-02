> [!definicao]
>
> Para $A$ [simétrica](/conceitos/teorema-espectral) e $\vec{v} \neq \vec{0}$, o **quociente de Rayleigh** é

$$
R(\vec{v}) = \frac{\vec{v}^{\,T}A\vec{v}}{\vec{v}^{\,T}\vec{v}}
$$

> [!analogia] A subida da colina
>
> Você anda em volta do quarteirão em um terreno inclinado, anotando a altitude. No ponto mais alto e no mais baixo, por um instante, o chão fica **plano**. Ande pelo círculo das direções anotando $R$: o topo é o maior autovalor, o fundo é o menor, e são os autovetores que ficam nesses dois lugares.

```figura
titulo: R em cada direção
plano: 0 3.1416 0 8.4
altura: 280
eixos: xy
marcas: pi/4
controle: g 0 180 60 1
leitura: direção {g}°: R = {6*cos(g*pi/180)^2+4*sen(g*pi/180)*cos(g*pi/180)+3*sen(g*pi/180)^2}   entre 2 e 7
curva verde: 6*cos(x)^2+4*sen(x)*cos(x)+3*sen(x)^2
segmento neutro: 0 7 3.1416 7
segmento neutro: 0 2 3.1416 2
ponto ambar: g*pi/180 6*cos(g*pi/180)^2+4*sen(g*pi/180)*cos(g*pi/180)+3*sen(g*pi/180)^2
```

A curva é da matriz $\begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$, de autovalores 7 e 2.

## Calcular

**Com $\vec{v} = (1, 1)$.**

### 1. Av

$(8, 5)$

### 2. vᵀAv

$8 + 5 = 13$

### 3. vᵀv

$2$

### 4. Divida

$R = 6,5$

---

```conta
As contas, e o que acontece no autovetor
6 + 2 = 8 \quad 2 + 3 = 5 | as duas casas de $A\vec{v}$
1 \cdot 8 + 1 \cdot 5 = 13 | $\vec{v}$ com $A\vec{v}$
\frac{13}{1 + 1} = 6,5 | divida pelo tamanho ao quadrado
A(2, 1) = (14, 7) | agora no autovetor
\frac{2 \cdot 14 + 1 \cdot 7}{4 + 1} = \frac{35}{5} = 7 | sai o autovalor **exato**
```

Não é coincidência: se $A\vec{v} = \lambda\vec{v}$, então $R = \frac{\vec{v}^{\,T}\lambda\vec{v}}{\vec{v}^{\,T}\vec{v}} = \lambda$.

O autovetor de 7 é $(2, 1)$. O palpite $(1, 1)$ está a 18° dele, e mesmo assim deu 6,5.

## Por que é tão generoso

No topo da curva, a inclinação é zero. Um passinho para o lado quase não desce. Se o vetor erra $1\%$, o número erra da ordem de $0,01\%$. É a mágica: **erro ao quadrado**.

```conta
Um erro pequeno, medido
\vec{v} = (2, 1) + 0,01(1, -2) | o autovetor de 7, com 1% do outro
\vec{v}^{\,T}A\vec{v} = 7 \cdot 5 + 2 \cdot 5 \cdot 0,01^2 | os termos cruzados são zero: as direções são perpendiculares
\vec{v}^{\,T}\vec{v} = 5 + 5 \cdot 0,01^2 | o tamanho ao quadrado
R = \frac{35,001}{5,0005} \approx 6,9995 | erro de 0,0005 em 7: menos de 0,01%
```

## Sempre entre os dois extremos

$$
\lambda_{\min} \leq R(\vec{v}) \leq \lambda_{\max}
$$

Escreva $\vec{v} = c_1\vec{q}_1 + c_2\vec{q}_2 + \dots$ na base espectral. Então $R$ é a **média** dos autovalores, com pesos $c_1^2, c_2^2, \dots$. E média não sai do intervalo.

```conta
Por que é uma média
A\vec{v} = c_1\lambda_1\vec{q}_1 + c_2\lambda_2\vec{q}_2 | cada pedaço vezes o seu autovalor
\vec{v}^{\,T}A\vec{v} = \lambda_1c_1^2 + \lambda_2c_2^2 | os $\vec{q}$ são ortonormais: os cruzados somem
R = \frac{\lambda_1c_1^2 + \lambda_2c_2^2}{c_1^2 + c_2^2} | divida pelo tamanho ao quadrado: média com pesos
c_1 = \frac{2 + 1}{\sqrt{5}} \quad c_2 = \frac{1 - 2}{\sqrt{5}} | para $\vec{v} = (1, 1)$, com $\vec{q}_1$ e $\vec{q}_2$ do exemplo
c_1^2 = \frac{9}{5} \quad c_2^2 = \frac{1}{5} | os pesos
\frac{7 \cdot \frac{9}{5} + 2 \cdot \frac{1}{5}}{2} = \frac{65/5}{2} = 6,5 | o mesmo número de antes
```

> [!sim] Garantia de um lado
>
> Qualquer vetor que você invente dá um número **menor ou igual** ao maior autovalor. Engenheiros usam isso: um palpite de como o prédio se curva já limita a frequência dele.

## Virou um problema de máximo

$$
\lambda_{\max} = \max_{\vec{v} \neq \vec{0}} R(\vec{v})
$$

Achar o maior autovalor **é** maximizar $\vec{v}^{\,T}A\vec{v}$ com $\lVert \vec{v} \rVert = 1$. Pelos [multiplicadores de Lagrange](/conceitos/multiplicadores-de-lagrange), o ponto crítico exige $A\vec{v} = \lambda\vec{v}$: o multiplicador é o autovalor. O segundo maior sai do mesmo jeito, procurando só entre os perpendiculares ao primeiro. É assim que a [PCA](/conceitos/pca) escolhe os eixos.

```conta
O multiplicador é o autovalor
f(x, y) = 6x^2 + 4xy + 3y^2 | $\vec{v}^{\,T}A\vec{v}$ no exemplo: é o que se quer máximo
g(x, y) = x^2 + y^2 = 1 | a restrição: tamanho 1
12x + 4y = \lambda \cdot 2x | derivadas em $x$: a de $f$ é $\lambda$ vezes a de $g$
4x + 6y = \lambda \cdot 2y | derivadas em $y$
6x + 2y = \lambda x \quad 2x + 3y = \lambda y | divida por 2: é exatamente $A\vec{v} = \lambda\vec{v}$
```

> [!nao] Só para simétricas
>
> $\begin{pmatrix} 0 & 10 \\ 0 & 0 \end{pmatrix}$ tem todos os autovalores zero, e $R(1, 1) = 5$. Sem simetria, a garantia cai.

## Treine

**1.** $R$ de $(1, 0)$ para $\begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $A(1, 0) = (6, 2)$.
>
> $\frac{1 \cdot 6 + 0 \cdot 2}{1} = 6$: a casa da diagonal.

**2.** Para uma simétrica, a diagonal tem 9. O que se sabe do maior autovalor?

> [!resposta] Ver a resposta
>
> No vetor do eixo que corresponde a essa casa, $R = 9$.
>
> E $R \leq \lambda_{\max}$. Então o maior autovalor é **pelo menos** 9.

**3.** $R(\vec{v})$ muda se eu dobro $\vec{v}$?

> [!resposta] Ver a resposta
>
> $R(2\vec{v}) = \frac{(2\vec{v})^TA(2\vec{v})}{(2\vec{v})^T(2\vec{v})} = \frac{4\,\vec{v}^{\,T}A\vec{v}}{4\,\vec{v}^{\,T}\vec{v}}$.
>
> **Não** muda: o 4 aparece em cima e embaixo.
