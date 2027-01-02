> [!definicao]
>
> A **fórmula de Rodrigues** gira $\vec{v}$ de um ângulo $\theta$ em torno do eixo de vetor **unitário** $\hat{k}$:

$$
\vec{v}\,' = \vec{v}\cos\theta + (\hat{k} \times \vec{v})\operatorname{sen}\theta + \hat{k}(\hat{k} \cdot \vec{v})(1 - \cos\theta)
$$

> [!analogia] O guarda-chuva
>
> Gire o cabo na mão. O cabo não sai do lugar. A ponta de cada vareta faz um **círculo** em volta dele, sempre à mesma altura. Todo ponto do espaço, em uma rotação, é uma ponta de vareta: tem uma altura no eixo, que não muda, e um raio, que roda.

```figura
titulo: O pedaço do eixo fica, o outro roda
plano: -3.2 3.4 -1.8 3.4
altura: igual
eixos: nenhum
vista: 30 25
controle: g 0 360 70 5
leitura: giro de {g}° em torno do eixo
segmento3 lilas: 0 0 -1 0 0 3
seta3 lilas: 0 0 0 0 0 1.6
curva3 neutro: 1.8*cos(t) 1.8*sen(t) 1.6 0 6.2832
seta3 neutro: 0 0 0 1.8 0 1.6
tracejado3 neutro: 0 0 1.6 1.8 0 1.6
seta3 ambar: 0 0 0 1.8*cos(g*pi/180) 1.8*sen(g*pi/180) 1.6
segmento3 verde: 0 0 1.6 1.8*cos(g*pi/180) 1.8*sen(g*pi/180) 1.6
```

## De onde vem a fórmula

### 1. Parta o vetor

no eixo: $(\hat{k} \cdot \vec{v})\hat{k}$; fora: $\vec{v}_\perp$

### 2. Ache o “lado”

$\hat{k} \times \vec{v}$: mesmo tamanho de $\vec{v}_\perp$, a 90° dele

### 3. Gire no plano

$\vec{v}_\perp\cos\theta + (\hat{k} \times \vec{v})\operatorname{sen}\theta$

### 4. Some a parte do eixo

e arrume

---

```conta
As quatro etapas juntas
\vec{v} = \vec{v}_\parallel + \vec{v}_\perp | a parte do eixo e a parte de fora
\vec{v}_\parallel = (\hat{k} \cdot \vec{v})\hat{k} | a projeção no eixo
\vec{v}_\perp = \vec{v} - \vec{v}_\parallel | o que sobra
\hat{k} \times \vec{v} = \hat{k} \times \vec{v}_\perp | a parte do eixo é paralela a $\hat{k}$, e dá zero
\vec{v}\,' = \vec{v}_\parallel + \vec{v}_\perp\cos\theta + (\hat{k} \times \vec{v})\operatorname{sen}\theta | o eixo fica, e o resto gira no plano dele
= \vec{v}\cos\theta + (\hat{k} \times \vec{v})\operatorname{sen}\theta + \vec{v}_\parallel(1 - \cos\theta) | troque $\vec{v}_\perp$ por $\vec{v} - \vec{v}_\parallel$ e junte
```

É um giro comum, feito em um plano inclinado, com o [produto vetorial](/conceitos/produto-vetorial) no papel do eixo $y$.

```conta
Testar no eixo $z$, com $(3, 1, 5)$ e 90°
\hat{k} = (0, 0, 1) | o eixo, já unitário; $\cos 90° = 0$ e $\operatorname{sen} 90° = 1$
\hat{k} \times \vec{v} = (-1, 3, 0) | o produto vetorial: a parte do plano, girada
\hat{k}(\hat{k} \cdot \vec{v}) = (0, 0, 5) | a altura no eixo
(0, 0, 0) + (-1, 3, 0) + (0, 0, 5) = (-1, 3, 5) | some os três termos
(3, 1) \;\to\; (-1, 3) | é o giro de 90° do plano, com a altura 5 intacta
```

## Um giro bonito

**Gire $(1, 0, 0)$ de 120° em torno de $(1, 1, 1)$.** $\hat{k} = \frac{1}{\sqrt{3}}(1, 1, 1)$, $\cos = -\frac{1}{2}$, $\operatorname{sen} = \frac{\sqrt{3}}{2}$.

### 1. Primeiro termo

$\left(-\frac{1}{2}, 0, 0\right)$

### 2. Segundo

$\hat{k} \times \vec{v} = \frac{1}{\sqrt{3}}(0, 1, -1)$, vezes $\frac{\sqrt{3}}{2}$: $\left(0, \frac{1}{2}, -\frac{1}{2}\right)$

### 3. Terceiro

$\frac{1}{3}(1, 1, 1) \cdot \frac{3}{2} = \left(\frac{1}{2}, \frac{1}{2}, \frac{1}{2}\right)$

### 4. Some

$(0, 1, 0)$

---

```conta
O produto vetorial e a soma
(1, 1, 1) \times (1, 0, 0) | a fórmula: $(k_2v_3 - k_3v_2, \; k_3v_1 - k_1v_3, \; k_1v_2 - k_2v_1)$
= (0 - 0, \; 1 - 0, \; 0 - 1) = (0, 1, -1) | casa a casa
\frac{1}{\sqrt{3}} \cdot \frac{\sqrt{3}}{2} = \frac{1}{2} | as raízes se cancelam: o segundo termo é $\left(0, \frac{1}{2}, -\frac{1}{2}\right)$
-\frac{1}{2} + 0 + \frac{1}{2} = 0 | a primeira casa da soma dos três termos
0 + \frac{1}{2} + \frac{1}{2} = 1 | a segunda
0 - \frac{1}{2} + \frac{1}{2} = 0 | a terceira: deu $(0, 1, 0)$
```

O eixo $x$ foi para o $y$. É girar um cubo pela diagonal: os três eixos trocam de lugar em roda.

## Em matriz

Com $K = \begin{pmatrix} 0 & -k_z & k_y \\ k_z & 0 & -k_x \\ -k_y & k_x & 0 \end{pmatrix}$, que faz $K\vec{v} = \hat{k} \times \vec{v}$:

$$
R = I + \operatorname{sen}\theta\,K + (1 - \cos\theta)\,K^2
$$

```conta
De onde vem o $K^2$
K^2\vec{v} = \hat{k} \times (\hat{k} \times \vec{v}) | $K$ duas vezes é fazer o produto vetorial duas vezes
= -\vec{v}_\perp | cada um gira 90° no plano: dois giros dão o oposto
\vec{v}_\parallel = \vec{v} - \vec{v}_\perp = \vec{v} + K^2\vec{v} | a parte do eixo, escrita com $K$
\vec{v}\cos\theta + K\vec{v}\operatorname{sen}\theta + (\vec{v} + K^2\vec{v})(1 - \cos\theta) | troque na fórmula de Rodrigues
= \vec{v} + \operatorname{sen}\theta\,K\vec{v} + (1 - \cos\theta)K^2\vec{v} | os $\vec{v}\cos\theta$ se cancelam
```

É também $R = e^{\theta K}$, a [exponencial](/conceitos/exponencial-de-uma-matriz) da matriz.

> [!nao] O eixo tem de medir 1
>
> Usar $(1, 1, 1)$ sem dividir por $\sqrt{3}$ gira **e** deforma. É o erro número um.

> [!nao] O sentido
>
> O giro segue a mão direita: polegar em $\hat{k}$, dedos no sentido do giro. Trocar $\hat{k}$ por $-\hat{k}$ inverte.

## Ao contrário: que giro é esta matriz?

Dada $R$ [ortogonal](/conceitos/matrizes-ortogonais) com $\det = 1$:

- **ângulo:** $\cos\theta = \frac{\operatorname{tr}R - 1}{2}$;
- **eixo:** o vetor com $R\hat{k} = \hat{k}$, autovetor de 1.

**De onde vem a do ângulo:** o traço não depende da base. Na base feita do eixo e de dois vetores perpendiculares a ele, $R$ tem na diagonal $1$, $\cos\theta$ e $\cos\theta$. Então $\operatorname{tr}R = 1 + 2\cos\theta$, e isolando sai a fórmula.

**$\begin{pmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}$:** traço 0, $\cos\theta = -\frac{1}{2}$: 120°. Eixo: $(1, 1, 1)$ ✓. É o giro de cima.

```conta
Ângulo e eixo desta matriz
\operatorname{tr}R = 0 + 0 + 0 = 0 | a soma da diagonal
\cos\theta = \frac{0 - 1}{2} = -\frac{1}{2} \;\Rightarrow\; \theta = 120° | o ângulo
R(x, y, z) = (z, x, y) | as três linhas da matriz vezes o vetor
(z, x, y) = (x, y, z) | o eixo não se mexe
z = x \quad x = y \quad y = z | as três casas iguais: o eixo é a direção $(1, 1, 1)$
```

Que **toda** rotação do espaço tenha um eixo é o teorema de Euler. O motivo: $3$ é ímpar, e uma matriz real de tamanho ímpar tem autovalor real, que aqui só pode ser 1.

## Três jeitos de guardar uma rotação

| Jeito | Números | Ponto fraco |
| --- | --- | --- |
| matriz | 9 | grande |
| Euler | 3 | **trava** |
| [quatérnio](/conceitos/quaternios) | 4 | abstrato |

A trava (*gimbal lock*) acontece quando dois dos três eixos se alinham: perde-se uma direção de giro. O computador da Apollo 11 avisava quando chegava perto. Por isso jogos e naves preferem eixo e ângulo, na forma de quatérnio.

> [!sim] Giros no espaço não comutam
>
> Ponha um livro na mesa. Gire 90° para a direita, depois 90° para trás. Volte e faça ao contrário. Termina em **outra** posição. No plano isso nunca acontece.

## Treine

**1.** Gire $(1, 0, 5)$ de 90° em torno do eixo $z$.

> [!resposta] Ver a resposta
>
> A altura 5 fica. No plano, $(1, 0)$ gira 90° e vai para $(0, 1)$.
>
> $(0, 1, 5)$.

**2.** Uma rotação tem traço 3. Que giro é?

> [!resposta] Ver a resposta
>
> $\cos\theta = \frac{3 - 1}{2} = 1$, então $\theta = 0°$.
>
> **Nenhum**: é $I$.

**3.** Gire $\hat{k}$ em torno de $\hat{k}$.

> [!resposta] Ver a resposta
>
> Na fórmula: $\hat{k} \times \hat{k} = \vec{0}$ e $\hat{k} \cdot \hat{k} = 1$.
>
> $\hat{k}\cos\theta + \vec{0} + \hat{k}(1 - \cos\theta) = \hat{k}$.
>
> Continua $\hat{k}$.
