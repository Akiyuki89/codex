> [!definicao]
>
> Uma matriz quadrada $Q$ é **ortogonal** quando

$$
Q^TQ = I \quad\text{ou seja}\quad Q^{-1} = Q^T
$$

As colunas são uma base [ortonormal](/conceitos/bases-ortonormais).

> [!analogia] Mudar o móvel de lugar
>
> Você gira o sofá, encosta na outra parede. Ele continua com a mesma largura, os mesmos cantos. Nada esticou. Matrizes ortogonais são movimentos de **mudança**: o objeto chega inteiro. Já uma matriz qualquer pode ser uma prensa.

```figura
titulo: Girar e espelhar não deformam
plano: -4 4.4 -3 3.4
altura: igual
passo: A peça original.
poligono neutro: 0.5 0.5 3 0.5 3 1.3 1.3 1.3 1.3 2.4 0.5 2.4
passo: Determinante 1: um giro.
poligono neutro: 0.5 0.5 3 0.5 3 1.3 1.3 1.3 1.3 2.4 0.5 2.4
poligono verde: -0.5 0.5 -0.5 3 -1.3 3 -1.3 1.3 -2.4 1.3 -2.4 0.5
passo: Determinante −1: um espelho. Mesmas medidas, do avesso.
poligono neutro: 0.5 0.5 3 0.5 3 1.3 1.3 1.3 1.3 2.4 0.5 2.4
poligono verde: -0.5 0.5 -0.5 3 -1.3 3 -1.3 1.3 -2.4 1.3 -2.4 0.5
poligono lilas: 0.5 -0.5 3 -0.5 3 -1.3 1.3 -1.3 1.3 -2.4 0.5 -2.4
```

## Testar

**$Q = \frac{1}{3}\begin{pmatrix} 2 & -2 & 1 \\ 1 & 2 & 2 \\ 2 & 1 & -2 \end{pmatrix}$.**

### 1. Tamanho das colunas

$4 + 1 + 4 = 9$, vezes $\frac{1}{9}$: **1** ✓

### 2. Colunas 1 e 2

$-4 + 2 + 2 = 0$ ✓

### 3. Colunas 1 e 3

$2 + 2 - 4 = 0$ ✓

### 4. Colunas 2 e 3

$-2 + 4 - 2 = 0$ ✓

---

```conta
Por que $Q^TQ$ testa tudo de uma vez
Q^T \text{ tem as colunas de } Q \allowbreak \text{ nas linhas} | transpor deita cada coluna
(\text{linha } i) \cdot (\text{coluna } j) = \langle \vec{q}_i, \vec{q}_j \rangle | cada casa é o encontro de duas colunas de $Q$
i = j: \; 1 | na diagonal, tamanho ao quadrado
i \neq j: \; 0 | fora dela, perpendiculares. A tabela inteira é $I$
```

As outras duas colunas também medem 1: $\frac{4 + 4 + 1}{9} = 1$ e $\frac{1 + 4 + 4}{9} = 1$.

A inversa está pronta: é a transposta. Zero conta.

```conta
Usar a inversa grátis: $Q\vec{x} = (1, 5, 1)$
\vec{x} = Q^T(1, 5, 1) | multiplique os dois lados pela transposta
\frac{2 + 5 + 2}{3} = 3 | coluna 1 de $Q$ com $(1, 5, 1)$
\frac{-2 + 10 + 1}{3} = 3 | coluna 2
\frac{1 + 10 - 2}{3} = 3 | coluna 3
\vec{x} = (3, 3, 3) | confira a linha 1 de $Q$: $\frac{6 - 6 + 3}{3} = 1$
```

> [!nao] Perpendicular não basta
>
> $\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ tem colunas perpendiculares, de tamanho $\sqrt{2}$. $Q^TQ = 2I$. **Não** é ortogonal. O nome engana: a matriz “ortogonal” exige colunas **ortonormais**.

## O que elas preservam

$$
\langle Q\vec{u}, Q\vec{v} \rangle = (Q\vec{u})^TQ\vec{v} = \vec{u}^{\,T}Q^TQ\vec{v} = \langle \vec{u}, \vec{v} \rangle
$$

Produto interno igual, então iguais também: tamanhos, distâncias, ângulos, áreas.

```conta
Com o giro de $\cos = 0,6$ e $\operatorname{sen} = 0,8$
Q = \begin{pmatrix} 0,6 & -0,8 \\ 0,8 & 0,6 \end{pmatrix} | uma matriz ortogonal
Q(5, 0) = (3, 4) | o primeiro vetor: tamanho 5 antes, 5 depois
Q(5, 5) = (3 - 4, \; 4 + 3) = (-1, 7) | o segundo: $\sqrt{50}$ antes, $\sqrt{1 + 49}$ depois
5 \cdot 5 + 0 \cdot 5 = 25 | o produto interno antes
3 \cdot (-1) + 4 \cdot 7 = 25 | e depois: **igual**
```

## O resto das propriedades

| Fato | Por quê |
| --- | --- |
| $\det Q = \pm 1$ | $\det(Q^TQ) = (\det Q)^2 = 1$ |
| produto de ortogonais é ortogonal | mover e mover é mover |
| $Q^T$ é ortogonal | as **linhas** também são ortonormais |
| autovalores de módulo 1 | nada cresce nem encolhe |

```conta
As quatro, com contas
\det(Q^T)\det(Q) = \det I = 1 | o determinante do produto; e $\det Q^T = \det Q$
(\det Q)^2 = 1 \;\Rightarrow\; \det Q = \pm 1 | só dois números ao quadrado dão 1
(QR)^T(QR) = R^TQ^TQR = R^TR = I | produto de duas ortogonais: ortogonal
\lVert Q\vec{v} \rVert = \lVert \lambda\vec{v} \rVert = |\lambda|\lVert \vec{v} \rVert | se $\vec{v}$ é autovetor
|\lambda| = 1 | como o tamanho não muda, o fator tem módulo 1
```

## Quais existem no plano

Só dois tipos: [giros](/conceitos/rotacao-com-matrizes), de $\det = 1$, e [espelhos](/conceitos/escala-e-reflexao), de $\det = -1$.

```conta
Por que só dois
(\cos\theta, \; \operatorname{sen}\theta) | a coluna 1 mede 1: é um ponto do círculo
(-\operatorname{sen}\theta, \; \cos\theta) | a coluna 2, perpendicular, pode ir para um lado
(\operatorname{sen}\theta, \; -\cos\theta) | ou para o outro. Não há mais nenhuma
\cos^2\theta + \operatorname{sen}^2\theta = 1 | o determinante da primeira escolha: **giro**
-\cos^2\theta - \operatorname{sen}^2\theta = -1 | o da segunda: **espelho**
```

No espaço, com $\det = 1$, é sempre um giro em torno de **algum** eixo, por mais complicado que pareça o movimento. É um teorema de Euler: jogue uma bola para cima, deixe-a rolar como quiser, e a posição final sai da inicial com **um** giro só.

## Por que o computador as adora

Contas arredondadas acumulam erro. Uma matriz comum pode **ampliar** esse erro mil vezes. A ortogonal não amplia nada: ela preserva tamanhos, inclusive o tamanho do erro. Por isso os métodos mais confiáveis são montados com elas: [QR](/conceitos/decomposicao-qr), [Householder](/conceitos/reflexoes-de-householder), [SVD](/conceitos/decomposicao-em-valores-singulares).

> [!sim] Retangulares com colunas ortonormais
>
> $Q$ de $5 \times 2$ com colunas ortonormais cumpre $Q^TQ = I$ (de tamanho 2), mas $QQ^T \neq I$: é a [projeção](/conceitos/projecao-ortogonal) no plano das duas colunas. Só a quadrada tem inversa.

## Treine

**1.** $\begin{pmatrix} 0,8 & -0,6 \\ 0,6 & 0,8 \end{pmatrix}$ é ortogonal? Gira ou espelha?

> [!resposta] Ver a resposta
>
> Tamanho das colunas: $0,64 + 0,36 = 1$ nas duas. Uma com a outra: $-0,48 + 0,48 = 0$. **Sim**, é ortogonal.
>
> $\det = 0,8 \cdot 0,8 - (-0,6) \cdot 0,6 = 0,64 + 0,36 = 1$: gira.

**2.** Matrizes de [permutação](/conceitos/matrizes-elementares) são ortogonais?

> [!resposta] Ver a resposta
>
> **Sim**: as colunas são as da identidade, em outra ordem.
>
> Cada uma mede 1, e duas diferentes nunca têm o 1 no mesmo lugar: produto zero.
>
> Exemplo: em $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$, $0 \cdot 1 + 1 \cdot 0 = 0$.

**3.** $\lVert \vec{v} \rVert = 7$. Quanto mede $Q\vec{v}$?

> [!resposta] Ver a resposta
>
> $\lVert Q\vec{v} \rVert^2 = \vec{v}^{\,T}Q^TQ\vec{v} = \vec{v}^{\,T}\vec{v} = 49$.
>
> $Q\vec{v}$ mede $7$.
