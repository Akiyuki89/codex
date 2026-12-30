> [!definicao]
>
> O **polinômio característico** de $A$ é $p(\lambda) = \det(A - \lambda I)$. Suas raízes são os [autovalores](/conceitos/autovalores-e-autovetores):

$$
\det(A - \lambda I) = 0
$$

> [!analogia] Achar a estação de rádio
>
> Você gira o botão bem devagar. Quase todo o tempo, só chiado. Em alguns números exatos, a música aparece. O $\lambda$ é o botão. Para quase todo valor, $A - \lambda I$ tem inversa e só o zero vai ao zero. Nos valores certos, ela **trava**, e uma direção inteira aparece.

```figura
titulo: As raízes são os autovalores
plano: -1.6 7.6 -5 9
altura: 300
controle: t 2 7 5 0.5
controle: d 0 9 4 0.5
leitura: traço {t}, determinante {d}, delta {t^2-4*d}
curva verde: x^2-t*x+d
ponto ambar: (t-raiz(t^2-4*d))/2 0
ponto ambar: (t+raiz(t^2-4*d))/2 0
```

## Por que o determinante?

$A\vec{v} = \lambda\vec{v}$ é o mesmo que $(A - \lambda I)\vec{v} = \vec{0}$. Queremos uma solução **diferente de zero**. Um [sistema homogêneo](/conceitos/sistemas-homogeneos) quadrado só tem isso quando o determinante é zero. Pronto.

> [!nao] Não escreva $A - \lambda$
>
> Matriz menos número não existe. É $A - \lambda I$: o $\lambda$ sai **só da diagonal**.

## Passo a passo

**$A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.**

### 1. Tire λ da diagonal

$\begin{pmatrix} 4 - \lambda & 1 \\ 2 & 3 - \lambda \end{pmatrix}$

### 2. Determinante

$(4 - \lambda)(3 - \lambda) - 2 = \lambda^2 - 7\lambda + 10$

### 3. Raízes

$\lambda = 2$ e $\lambda = 5$

### 4. Autovetor de 5

$\begin{pmatrix} -1 & 1 \\ 2 & -2 \end{pmatrix}\vec{v} = \vec{0}$: $\vec{v} = (1, 1)$

### 5. Autovetor de 2

$\begin{pmatrix} 2 & 1 \\ 2 & 1 \end{pmatrix}\vec{v} = \vec{0}$: $\vec{v} = (1, -2)$

Sempre confira multiplicando: leva dez segundos.

> [!sim] As linhas têm de ser múltiplas
>
> Se, ao pôr o $\lambda$, as duas linhas de $A - \lambda I$ não forem proporcionais, o autovalor está **errado**. É um alarme gratuito.

## O atalho das 2×2

$$
\lambda^2 - (\text{traço})\lambda + \det = 0
$$

O traço é a soma da diagonal. No exemplo, $7$ e $10$: que dois números somam 7 e multiplicam 10? 2 e 5. De cabeça.

## Uma 3×3

**$\begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 1 \\ 0 & 2 & 4 \end{pmatrix}$.** Abra pela primeira linha, que tem zeros:

$$
(2 - \lambda)\left[(3 - \lambda)(4 - \lambda) - 2\right] = (2 - \lambda)(\lambda - 2)(\lambda - 5)
$$

Autovalores: $2$, $2$ e $5$. O 2 é **duplo**.

Não multiplique o fator que já saiu pronto: você teria de fatorar tudo de novo.

## Triangular: já está escrito

Se a matriz é [triangular](/conceitos/tipos-de-matrizes), os autovalores são os números da **diagonal**.

> [!nao] Escalonar muda os autovalores
>
> Fazer operações nas linhas antes estraga tudo. $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ tem autovalores $\pm 1$, e, escalonada, vira $I$, com autovalor 1. Escalone só **depois**, para achar o autovetor.

## Para matrizes grandes

Uma $n \times n$ dá um polinômio de grau $n$: no máximo $n$ autovalores. Para grau 5 ou mais, não existe fórmula com raízes. Isso é um teorema. E achar raízes de polinômio de grau alto é instável. Por isso o computador **não** usa este caminho: usa o [algoritmo QR](/conceitos/algoritmo-qr).

## Treine

**1.** Autovalores de $\begin{pmatrix} 1 & 2 \\ 3 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\lambda^2 - 3\lambda - 4 = 0$: $4$ e $-1$.

**2.** Autovetor de $4$ na mesma matriz.

> [!resposta] Ver a resposta
>
> $-3x + 2y = 0$: $(2, 3)$.

**3.** Autovalores de $\begin{pmatrix} 5 & 9 & 1 \\ 0 & -1 & 8 \\ 0 & 0 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $5, -1, 2$: é triangular.
