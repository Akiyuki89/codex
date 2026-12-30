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

É um giro comum, feito em um plano inclinado, com o [produto vetorial](/conceitos/produto-vetorial) no papel do eixo $y$.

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

O eixo $x$ foi para o $y$. É girar um cubo pela diagonal: os três eixos trocam de lugar em roda.

## Em matriz

Com $K = \begin{pmatrix} 0 & -k_z & k_y \\ k_z & 0 & -k_x \\ -k_y & k_x & 0 \end{pmatrix}$, que faz $K\vec{v} = \hat{k} \times \vec{v}$:

$$
R = I + \operatorname{sen}\theta\,K + (1 - \cos\theta)\,K^2
$$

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

**$\begin{pmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}$:** traço 0, $\cos\theta = -\frac{1}{2}$: 120°. Eixo: $(1, 1, 1)$ ✓. É o giro de cima.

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
> $(0, 1, 5)$.

**2.** Uma rotação tem traço 3. Que giro é?

> [!resposta] Ver a resposta
>
> $\cos\theta = 1$: **nenhum**, é $I$.

**3.** Gire $\hat{k}$ em torno de $\hat{k}$.

> [!resposta] Ver a resposta
>
> Continua $\hat{k}$.
