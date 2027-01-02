> [!definicao]
>
> **Teorema dos eixos principais.** A curva $\vec{x}^{\,T}A\vec{x} = 1$ tem os eixos nas direções dos **autovetores** de $A$. Nessas direções, a equação é

$$
\lambda_1y_1^2 + \lambda_2y_2^2 = 1
$$

> [!analogia] Endireitar o quadro na parede
>
> O quadro está torto e tudo nele parece complicado. Você não muda a pintura: inclina a **cabeça**. O termo $xy$ é o quadro torto. Os autovetores dizem quanto inclinar a cabeça.

```figura
titulo: O termo xy inclina e estica
plano: -2.4 2.4 -2 2
altura: igual
controle: b 0 1.8 1 0.1
leitura: x² + {b}xy + y² = 1   semieixos {1/raiz(1-b/2)} e {1/raiz(1+b/2)}
nivel verde: x^2+b*x*y+y^2 1
segmento ambar: 0 0 0.70711/raiz(1-b/2) -0.70711/raiz(1-b/2)
segmento lilas: 0 0 0.70711/raiz(1+b/2) 0.70711/raiz(1+b/2)
```

```conta
De onde sai o semieixo
\lambda_1y_1^2 + \lambda_2y_2^2 = 1 | a curva, escrita nos eixos dos autovetores
\lambda_1y_1^2 + \lambda_2 \cdot 0 = 1 | em cima do primeiro eixo, $y_2 = 0$
y_1^2 = \frac{1}{\lambda_1} | divida por $\lambda_1$
y_1 = \frac{1}{\sqrt{\lambda_1}} | a distância do centro até a curva, nesse eixo
```

## Passo a passo

**$6x^2 + 4xy + 3y^2 = 14$.**

### 1. A matriz

$\begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$

### 2. Autovalores

$7$ e $2$: mesmos sinais, **elipse**

### 3. Nos eixos novos

$7y_1^2 + 2y_2^2 = 14$, ou $\frac{y_1^2}{2} + \frac{y_2^2}{7} = 1$

### 4. Semieixos e direções

$\sqrt{2}$ na direção $(2, 1)$; $\sqrt{7}$ na direção $(1, -2)$

As contas dos passos 2 e 4, abertas:

```conta
Autovalores e direções
(6 - \lambda)(3 - \lambda) - 2 \cdot 2 = 0 | $\det(A - \lambda I) = 0$
\lambda^2 - 9\lambda + 14 = 0 | $6 \cdot 3 - 4 = 14$
(\lambda - 7)(\lambda - 2) = 0 | dois números de soma 9 e produto 14
\lambda = 7:\; -x + 2y = 0 \Rightarrow (2, 1) | primeira linha de $(A - 7I)\vec{v} = \vec{0}$
\lambda = 2:\; 4x + 2y = 0 \Rightarrow (1, -2) | primeira linha de $(A - 2I)\vec{v} = \vec{0}$
(2, 1) \cdot (1, -2) = 2 - 2 = 0 | os dois eixos formam ângulo reto, como prometido
```

```conta
Os semieixos
7y_1^2 + 2y_2^2 = 14 | a equação nos eixos novos
y_2 = 0:\; 7y_1^2 = 14 \Rightarrow y_1 = \sqrt{2} | ande só na direção $(2, 1)$
y_1 = 0:\; 2y_2^2 = 14 \Rightarrow y_2 = \sqrt{7} | ande só na direção $(1, -2)$
\sqrt{2} \approx 1,41 \qquad \sqrt{7} \approx 2,65 | o autovalor maior ficou com o eixo **curto**
```

**Prova real:** o ponto a $\sqrt{2}$ de distância na direção $(2, 1)$ é $\frac{\sqrt{2}}{\sqrt{5}}(2, 1)$. Nele, $6x^2 + 4xy + 3y^2 = \frac{2}{5}(24 + 8 + 3) = \frac{2}{5} \cdot 35 = 14$ ✓.

O método da [rotação de eixos](/conceitos/rotacao-de-eixos) chega ao mesmo lugar com ângulos. Este vale em **qualquer** dimensão.

> [!nao] Autovalor grande, eixo curto
>
> O semieixo é $\frac{1}{\sqrt{\lambda}}$ (com 1 do outro lado). Onde a tigela é mais íngreme, chega-se à altura 1 mais **cedo**.

## Que curva é?

| Autovalores | $\det A$ | Curva |
| --- | --- | --- |
| mesmo sinal | $> 0$ | elipse |
| sinais trocados | $< 0$ | hipérbole |
| um é zero | $= 0$ | parábola ou retas |

```conta
O velho teste $b^2 - 4ac$ é o mesmo
A = \begin{pmatrix} a & \frac{b}{2} \\ \frac{b}{2} & c \end{pmatrix} | a matriz de $ax^2 + bxy + cy^2$
\det A = ac - \frac{b^2}{4} | produto da diagonal menos o produto da outra
-4\det A = b^2 - 4ac | multiplique por $-4$: é o teste antigo
```

Como $\det A = \lambda_1\lambda_2$, o sinal do determinante conta se os autovalores têm sinais iguais ou trocados. No exemplo, $4^2 - 4 \cdot 6 \cdot 3 = 16 - 72 = -56$, e $-4 \cdot 14 = -56$ ✓.

## No espaço

Uma [quádrica](/conceitos/reconhecer-uma-quadrica) $\vec{x}^{\,T}A\vec{x} = 1$, com $A$ de tamanho 3: conte os sinais.

| Sinais | Superfície |
| --- | --- |
| $+ + +$ | elipsoide |
| $+ + -$ | hiperboloide de uma folha |
| $+ - -$ | hiperboloide de duas folhas |
| $+ + 0$ | cilindro elíptico |
| $+ - 0$ | cilindro hiperbólico |
| $- - -$ | nada: vazio |

**$x^2 + y^2 + z^2 + 4yz = 1$:** que superfície é?

```conta
Classificar pelos sinais
A = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 2 \\ 0 & 2 & 1 \end{pmatrix} | diagonal 1, 1, 1; o 4 do $yz$ se divide em 2 e 2
\lambda_1 = 1 | o $x$ não se mistura com ninguém: fica sozinho
(1 - \lambda)^2 - 2 \cdot 2 = 0 | o bloco de $y$ e $z$
1 - \lambda = \pm 2 | passe o 4 e tire a raiz
\lambda_2 = 3, \quad \lambda_3 = -1 | $1 - 2 = -1$ e $1 + 2 = 3$
+\; +\; - | dois positivos e um negativo: **hiperboloide de uma folha**
```

O eixo da superfície fica na direção do autovalor $-1$: $2y + 2z = 0$, ou seja, $(0, 1, -1)$.

## Com termos de primeiro grau

$\vec{x}^{\,T}A\vec{x} + \vec{b} \cdot \vec{x} + c = 0$. Primeiro ache o **centro**: $2A\vec{h} = -\vec{b}$. Mude a origem para lá, e os termos simples somem. Depois gire. Se $A$ não tem inversa, não há centro: é o caso da parábola.

```conta
Por que esse é o centro
\vec{x} = \vec{h} + \vec{u} | $\vec{u}$ é a posição vista do novo centro $\vec{h}$
\vec{x}^{\,T}A\vec{x} = \vec{h}^TA\vec{h} + 2(A\vec{h}) \cdot \vec{u} + \vec{u}^TA\vec{u} | distribua; os dois cruzados são iguais, $A$ é simétrica
\vec{b} \cdot \vec{x} = \vec{b} \cdot \vec{h} + \vec{b} \cdot \vec{u} | distribua também
(2A\vec{h} + \vec{b}) \cdot \vec{u} | junte tudo que tem $\vec{u}$ sozinho
2A\vec{h} = -\vec{b} | com essa escolha, o parêntese vira **zero** e o termo some
```

**Exemplo: $6x^2 + 4xy + 3y^2 - 16x - 10y - 1 = 0$.**

```conta
Achar o centro e mudar a origem
12h + 4k = 16 | primeira linha de $2A\vec{h} = -\vec{b}$, com $\vec{h} = (h, k)$
4h + 6k = 10 | segunda linha
14k = 14 \Rightarrow k = 1 | três vezes a segunda, menos a primeira: o $h$ some
4h + 6 = 10 \Rightarrow h = 1 | ponha $k = 1$ na segunda
\text{constante: } 13 - 26 - 1 = -14 | a expressão toda calculada no centro $(1, 1)$
6u^2 + 4uv + 3v^2 = 14 | os termos simples sumiram
```

É a mesma elipse do começo, agora com o centro em $(1, 1)$.

> [!sim] Elipses de verdade
>
> Um gráfico de altura por peso forma uma nuvem **inclinada**. A elipse que a abraça tem eixos nos autovetores da matriz de covariância. É a [PCA](/conceitos/pca): o eixo comprido é “tamanho da pessoa”, o curto é “magro ou não”.

## Treine

**1.** $2xy = 1$: que curva, e que eixos?

> [!resposta] Ver a resposta
>
> Matriz $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$: $\lambda^2 - 1 = 0$, então $\lambda = \pm 1$. Sinais trocados: **hipérbole**.
>
> Para $\lambda = 1$, $y = x$; para $\lambda = -1$, $y = -x$. Os eixos são as **diagonais**.

**2.** $5x^2 + 8xy + 5y^2 = 9$: semieixos.

> [!resposta] Ver a resposta
>
> Matriz $\begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix}$: $(5 - \lambda)^2 = 16$, então $5 - \lambda = \pm 4$ e os autovalores são 9 e 1.
>
> $9y_1^2 = 9$ dá $y_1 = 1$.
>
> $1y_2^2 = 9$ dá $y_2 = 3$.
>
> Semieixos **$1$ e $3$**.

**3.** Sinais $+ + +$, com autovalores $1, 4, 25$. Semieixos?

> [!resposta] Ver a resposta
>
> Use $\frac{1}{\sqrt{\lambda}}$ em cada um:
>
> $$
> \frac{1}{\sqrt{1}} = 1 \qquad \frac{1}{\sqrt{4}} = \frac{1}{2} \qquad \frac{1}{\sqrt{25}} = \frac{1}{5}
> $$
