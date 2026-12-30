> [!definicao]
>
> As matrizes $m \times n$, com a soma e o produto por número, formam um [espaço vetorial](/conceitos/o-que-e-um-espaco-vetorial) de dimensão $mn$.

> [!analogia] O estacionamento
>
> Tanto faz numerar as vagas de 1 a 6 em fila ou como “andar 2, vaga 3”. São **6** vagas. Uma matriz $2 \times 3$ é uma lista de 6 números arrumada em prateleiras. Para somar e esticar, a arrumação não importa.

```figura
titulo: Seis números, duas arrumações
plano: -0.4 11.2 -0.8 3.6
altura: igual
eixos: nenhum
passo: Como tabela 2×3.
retangulo verde: 0 1.5 1.5 1.5 | 4
retangulo verde: 1.5 1.5 1.5 1.5 | 0
retangulo verde: 3 1.5 1.5 1.5 | 7
retangulo lilas: 0 0 1.5 1.5 | 1
retangulo lilas: 1.5 0 1.5 1.5 | 5
retangulo lilas: 3 0 1.5 1.5 | 2
passo: Como lista de 6. Para somar e esticar, é a mesma coisa.
retangulo verde: 0 1 1.5 1.5 | 4
retangulo verde: 1.5 1 1.5 1.5 | 0
retangulo verde: 3 1 1.5 1.5 | 7
retangulo lilas: 4.5 1 1.5 1.5 | 1
retangulo lilas: 6 1 1.5 1.5 | 5
retangulo lilas: 7.5 1 1.5 1.5 | 2
```

## A base natural

Em $2 \times 2$, quatro matrizes com um único 1:

$$
\begin{pmatrix} a & b \\ c & d \end{pmatrix} = aE_{11} + bE_{12} + cE_{21} + dE_{22}
$$

Dimensão 4. As coordenadas são os próprios números da tabela.

## Subespaços conhecidos

| Quadradas $n \times n$ | Dimensão | Em $3 \times 3$ |
| --- | --- | --- |
| todas | $n^2$ | 9 |
| diagonais | $n$ | 3 |
| triangulares superiores | $\frac{n(n + 1)}{2}$ | 6 |
| simétricas | $\frac{n(n + 1)}{2}$ | 6 |
| antissimétricas | $\frac{n(n - 1)}{2}$ | 3 |
| traço zero | $n^2 - 1$ | 8 |

**Como contar as simétricas:** você escolhe livremente a diagonal e o que está acima dela. O resto é copiado.

> [!nao] Determinante zero não é subespaço
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ e $\begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}$ têm $\det = 0$, e a soma é $I$, com $\det = 1$. **Saiu** do conjunto. O mesmo com “ter inversa”: nem o zero está lá.

## Partir uma quadrada em duas

$$
A = \underbrace{\tfrac{1}{2}(A + A^T)}_{\text{simétrica}} + \underbrace{\tfrac{1}{2}(A - A^T)}_{\text{antissimétrica}}
$$

**$A = \begin{pmatrix} 1 & 7 \\ 3 & 4 \end{pmatrix}$:**

### 1. Simétrica

$\begin{pmatrix} 1 & 5 \\ 5 & 4 \end{pmatrix}$

### 2. Antissimétrica

$\begin{pmatrix} 0 & 2 \\ -2 & 0 \end{pmatrix}$

### 3. Some

$\begin{pmatrix} 1 & 7 \\ 3 & 4 \end{pmatrix}$ ✓

A divisão é única: é uma [soma direta](/conceitos/soma-e-intersecao-de-subespacos). Uma parte **estica**, a outra **gira**. Compare com funções: toda função é uma par mais uma ímpar.

## Ângulo entre matrizes

O [produto interno](/conceitos/produto-interno) soma os produtos casa a casa:

$$
\langle A, B \rangle = \sum a_{ij}b_{ij} = \operatorname{tr}(A^TB)
$$

O tamanho é a [norma de Frobenius](/conceitos/normas-de-matrizes). E simétricas são **perpendiculares** às antissimétricas: no exemplo, $1 \cdot 0 + 5 \cdot 2 + 5 \cdot (-2) + 4 \cdot 0 = 0$ ✓.

Consequência: a simétrica mais próxima de $A$ é $\frac{1}{2}(A + A^T)$. É uma [projeção](/conceitos/projecao-ortogonal).

> [!sim] Transformações entre matrizes
>
> $T(A) = A^T$ é [linear](/conceitos/o-que-e-uma-transformacao-linear) no espaço $2 \times 2$, de dimensão 4. Logo ela tem uma matriz $4 \times 4$. Os autovalores são $1$ (nas simétricas) e $-1$ (nas antissimétricas).

## O que este espaço tem a mais

Além de somar e esticar, matrizes se **multiplicam**. O espaço vetorial ignora isso: para ele, só existem as duas operações. Um espaço que também multiplica se chama **álgebra**, e é daí que vem o nome de muita coisa.

## Treine

**1.** Dimensão das matrizes $4 \times 5$.

> [!resposta] Ver a resposta
>
> $20$.

**2.** As matrizes $\begin{pmatrix} a & b \\ -b & a \end{pmatrix}$ formam um subespaço? Dimensão?

> [!resposta] Ver a resposta
>
> **Sim**, dimensão 2.

**3.** Dimensão das simétricas $10 \times 10$.

> [!resposta] Ver a resposta
>
> $55$.
