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

```conta
A receita, com números
\begin{pmatrix} 3 & 5 \\ 0 & 2 \end{pmatrix} | uma matriz qualquer
= 3\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} + 5\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix} + 2\begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix} | um pedaço para cada casa que não é zero
(3, 5, 0, 2) | a lista das coordenadas: os números da tabela, lidos em fila
a = b = c = d = 0 | se a mistura dá a matriz nula, cada casa é zero: as quatro são **independentes**
```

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

```conta
De onde vem $\frac{n(n+1)}{2}$
n^2 - n | as casas fora da diagonal: todas menos as $n$ da diagonal
\frac{n^2 - n}{2} | as que ficam **acima**: metade
n + \frac{n^2 - n}{2} | diagonal mais as de cima: as escolhas livres
= \frac{2n + n^2 - n}{2} = \frac{n(n + 1)}{2} | mesmo denominador; depois, $n$ em evidência
n = 3: \; \frac{3 \cdot 4}{2} = 6 | 3 da diagonal e 3 de cima
```

Nas antissimétricas a diagonal é zero, e sobram só as de cima: $\frac{n^2 - n}{2} = \frac{n(n - 1)}{2}$. No traço zero, uma equação tira uma letra: $n^2 - 1$.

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

---

```conta
As contas dos dois pedaços
\begin{pmatrix} 1 & 7 \\ 3 & 4 \end{pmatrix} + \begin{pmatrix} 1 & 3 \\ 7 & 4 \end{pmatrix} = \begin{pmatrix} 2 & 10 \\ 10 & 8 \end{pmatrix} | $A + A^T$: some com a transposta
\frac{1}{2}\begin{pmatrix} 2 & 10 \\ 10 & 8 \end{pmatrix} = \begin{pmatrix} 1 & 5 \\ 5 & 4 \end{pmatrix} | divida por 2: a parte simétrica
\begin{pmatrix} 1 & 7 \\ 3 & 4 \end{pmatrix} - \begin{pmatrix} 1 & 3 \\ 7 & 4 \end{pmatrix} = \begin{pmatrix} 0 & 4 \\ -4 & 0 \end{pmatrix} | $A - A^T$: agora subtraia
\frac{1}{2}\begin{pmatrix} 0 & 4 \\ -4 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 2 \\ -2 & 0 \end{pmatrix} | divida por 2: a parte antissimétrica
```

```conta
Por que os pedaços têm esses nomes
(A + A^T)^T = A^T + (A^T)^T | transponha o primeiro pedaço
= A^T + A = A + A^T | voltou igual: é **simétrico**
(A - A^T)^T = A^T - A | transponha o segundo
= -(A - A^T) | voltou com o sinal trocado: é **antissimétrico**
```

A divisão é única: é uma [soma direta](/conceitos/soma-e-intersecao-de-subespacos). Uma parte **estica**, a outra **gira**. Compare com funções: toda função é uma par mais uma ímpar.

## Ângulo entre matrizes

O [produto interno](/conceitos/produto-interno) soma os produtos casa a casa:

$$
\langle A, B \rangle = \sum a_{ij}b_{ij} = \operatorname{tr}(A^TB)
$$

O tamanho é a [norma de Frobenius](/conceitos/normas-de-matrizes). E simétricas são **perpendiculares** às antissimétricas: no exemplo, $1 \cdot 0 + 5 \cdot 2 + 5 \cdot (-2) + 4 \cdot 0 = 0$ ✓.

```conta
Por que são sempre perpendiculares
s_{21} = s_{12} \quad k_{21} = -k_{12} | $S$ é simétrica, $K$ é antissimétrica
s_{12}k_{12} + s_{21}k_{21} | as duas casas que são espelho uma da outra
= s_{12}k_{12} - s_{12}k_{12} = 0 | troque a 21 pela 12: elas se cancelam
s_{11}k_{11} = s_{11} \cdot 0 = 0 | na diagonal, $K$ só tem zeros
\langle S, K \rangle = 0 | tudo se cancela, de par em par
```

```conta
Por que o traço faz a mesma conta
A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \quad B = \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} | duas matrizes
1 \cdot 5 + 2 \cdot 6 + 3 \cdot 7 + 4 \cdot 8 = 70 | casa a casa
A^TB = \begin{pmatrix} 1 & 3 \\ 2 & 4 \end{pmatrix} \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} = \begin{pmatrix} 26 & 30 \\ 38 & 44 \end{pmatrix} | a transposta vezes a outra
26 + 44 = 70 | o traço: cada casa da diagonal soma uma **coluna** dos produtos
```

Consequência: a simétrica mais próxima de $A$ é $\frac{1}{2}(A + A^T)$. É uma [projeção](/conceitos/projecao-ortogonal).

> [!sim] Transformações entre matrizes
>
> $T(A) = A^T$ é [linear](/conceitos/o-que-e-uma-transformacao-linear) no espaço $2 \times 2$, de dimensão 4. Logo ela tem uma matriz $4 \times 4$. Os autovalores são $1$ (nas simétricas) e $-1$ (nas antissimétricas).

```conta
A matriz da transposição
(a, b, c, d) \to (a, c, b, d) | a lista das casas, antes e depois de transpor
\begin{pmatrix} 1 & 0 & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{pmatrix} \begin{pmatrix} a \\ b \\ c \\ d \end{pmatrix} = \begin{pmatrix} a \\ c \\ b \\ d \end{pmatrix} | a matriz que troca a 2ª com a 3ª casa
b = c: \; T(A) = A = 1 \cdot A | simétrica: não muda, o autovalor é 1
a = d = 0, \; c = -b: \; T(A) = -1 \cdot A | antissimétrica: troca o sinal, o autovalor é $-1$
```

## O que este espaço tem a mais

Além de somar e esticar, matrizes se **multiplicam**. O espaço vetorial ignora isso: para ele, só existem as duas operações. Um espaço que também multiplica se chama **álgebra**, e é daí que vem o nome de muita coisa.

## Treine

**1.** Dimensão das matrizes $4 \times 5$.

> [!resposta] Ver a resposta
>
> Uma letra livre por casa: $4 \cdot 5 =$ **20**.

**2.** As matrizes $\begin{pmatrix} a & b \\ -b & a \end{pmatrix}$ formam um subespaço? Dimensão?

> [!resposta] Ver a resposta
>
> $$
> \begin{pmatrix} a & b \\ -b & a \end{pmatrix} = a\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} + b\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}
> $$
>
> São todas as misturas de duas matrizes, que não são múltiplas uma da outra.
>
> **Sim**, dimensão **2**.

**3.** Dimensão das simétricas $10 \times 10$.

> [!resposta] Ver a resposta
>
> $\frac{n(n + 1)}{2} = \frac{10 \cdot 11}{2} = \frac{110}{2} =$ **55**.
