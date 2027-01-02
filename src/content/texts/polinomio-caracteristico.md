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

```conta
O caminho, linha a linha
A\vec{v} = \lambda\vec{v} | a definição, com $\vec{v} \neq \vec{0}$
A\vec{v} - \lambda I\vec{v} = \vec{0} | passe para um lado; $I\vec{v} = \vec{v}$, então nada mudou
(A - \lambda I)\vec{v} = \vec{0} | $\vec{v}$ em evidência: é por isso que o $I$ aparece
\vec{v} = (A - \lambda I)^{-1}\vec{0} = \vec{0} | se houvesse inversa, só o zero serviria
\det(A - \lambda I) = 0 | então ela **não pode** ter inversa
```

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

---

```conta
Do determinante às raízes
(4 - \lambda)(3 - \lambda) - 1 \cdot 2 | diagonal menos a outra diagonal
= 12 - 4\lambda - 3\lambda + \lambda^2 - 2 | abra os parênteses
= \lambda^2 - 7\lambda + 10 | junte
\Delta = 49 - 40 = 9 | o discriminante, $b^2 - 4ac$
\lambda = \frac{7 \pm 3}{2} | Bhaskara: $\sqrt{9} = 3$
\lambda = 5 \;\text{ ou }\; \lambda = 2 | os dois autovalores
```

```conta
Os dois autovetores
-x + y = 0 \;\Rightarrow\; y = x | $\lambda = 5$: a linha 1 de $A - 5I$; a linha 2 diz o mesmo
x = 1 \;\Rightarrow\; \vec{v} = (1, 1) | escolha um $x$ e leia o $y$
2x + y = 0 \;\Rightarrow\; y = -2x | $\lambda = 2$: a linha de $A - 2I$
x = 1 \;\Rightarrow\; \vec{v} = (1, -2) | de novo, uma escolha
A(1, 1) = (4 + 1, \; 2 + 3) = (5, 5) | confira o primeiro: $5(1, 1)$
A(1, -2) = (4 - 2, \; 2 - 6) = (2, -4) | confira o segundo: $2(1, -2)$
```

Sempre confira multiplicando: leva dez segundos.

> [!sim] As linhas têm de ser múltiplas
>
> Se, ao pôr o $\lambda$, as duas linhas de $A - \lambda I$ não forem proporcionais, o autovalor está **errado**. É um alarme gratuito.

## O atalho das 2×2

$$
\lambda^2 - (\text{traço})\lambda + \det = 0
$$

```conta
De onde vem
\begin{vmatrix} a-\lambda & b \\ c & d-\lambda \end{vmatrix} | uma $2 \times 2$ qualquer, com o $\lambda$ na diagonal
= (a - \lambda)(d - \lambda) - bc | diagonal menos a outra diagonal
= \lambda^2 - a\lambda - d\lambda + ad - bc | abra
= \lambda^2 - (a + d)\lambda + (ad - bc) | o traço e o determinante apareceram
```

O traço é a soma da diagonal. No exemplo, $7$ e $10$: que dois números somam 7 e multiplicam 10? 2 e 5. De cabeça.

## Uma 3×3

**$\begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 1 \\ 0 & 2 & 4 \end{pmatrix}$.** Abra pela primeira linha, que tem zeros:

$$
(2 - \lambda)\left[(3 - \lambda)(4 - \lambda) - 2\right] = (2 - \lambda)(\lambda - 2)(\lambda - 5)
$$

```conta
O colchete, aberto
(3 - \lambda)(4 - \lambda) - 1 \cdot 2 | o determinante que sobra sem a linha 1 e a coluna 1
= \lambda^2 - 7\lambda + 12 - 2 | abra
= \lambda^2 - 7\lambda + 10 | junte
= (\lambda - 2)(\lambda - 5) | somam 7 e multiplicam 10: 2 e 5
```

Autovalores: $2$, $2$ e $5$. O 2 é **duplo**.

```conta
O autovetor de 5
\begin{pmatrix} -3 & 0 & 0 \\ 1 & -2 & 1 \\ 0 & 2 & -1 \end{pmatrix} | $A - 5I$: tire 5 de cada número da diagonal
-3x = 0 \;\Rightarrow\; x = 0 | linha 1
2y - z = 0 \;\Rightarrow\; z = 2y | linha 3; a linha 2, com $x = 0$, diz o mesmo
\vec{v} = (0, 1, 2) | escolha $y = 1$
A\vec{v} = (0, \; 3 + 2, \; 2 + 8) = (0, 5, 10) | confere: $5(0, 1, 2)$
```

```conta
Os autovetores de 2
\begin{pmatrix} 0 & 0 & 0 \\ 1 & 1 & 1 \\ 0 & 2 & 2 \end{pmatrix} | $A - 2I$
y + z = 0 \;\Rightarrow\; z = -y | linha 3, dividida por 2
x + y + z = 0 \;\Rightarrow\; x = 0 | linha 2, com $y + z = 0$
\vec{v} = (0, 1, -1) | uma direção só, embora o 2 seja duplo
A\vec{v} = (0, \; 3 - 1, \; 2 - 4) = (0, 2, -2) | confere: $2(0, 1, -1)$
```

Um número duplo com uma direção só tem consequências: veja [autoespaços e multiplicidade](/conceitos/autoespacos-e-multiplicidade).

Não multiplique o fator que já saiu pronto: você teria de fatorar tudo de novo.

## Triangular: já está escrito

Se a matriz é [triangular](/conceitos/tipos-de-matrizes), os autovalores são os números da **diagonal**.

O motivo: $A - \lambda I$ continua triangular, e o determinante de uma triangular é o produto da diagonal. Com $\begin{pmatrix} 3 & 7 \\ 0 & 8 \end{pmatrix}$, dá $(3 - \lambda)(8 - \lambda) - 7 \cdot 0 = 0$, que zera em $3$ e em $8$.

> [!nao] Escalonar muda os autovalores
>
> Fazer operações nas linhas antes estraga tudo. $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ tem autovalores $\pm 1$, e, escalonada, vira $I$, com autovalor 1. Escalone só **depois**, para achar o autovetor.

## Para matrizes grandes

Uma $n \times n$ dá um polinômio de grau $n$: no máximo $n$ autovalores. Para grau 5 ou mais, não existe fórmula com raízes. Isso é um teorema. E achar raízes de polinômio de grau alto é instável. Por isso o computador **não** usa este caminho: usa o [algoritmo QR](/conceitos/algoritmo-qr).

## Treine

**1.** Autovalores de $\begin{pmatrix} 1 & 2 \\ 3 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Traço: $1 + 2 = 3$. Determinante: $1 \cdot 2 - 2 \cdot 3 = -4$.
>
> $\lambda^2 - 3\lambda - 4 = 0$.
>
> Dois números que somam 3 e multiplicam $-4$: $4$ e $-1$.

**2.** Autovetor de $4$ na mesma matriz.

> [!resposta] Ver a resposta
>
> $A - 4I = \begin{pmatrix} -3 & 2 \\ 3 & -2 \end{pmatrix}$: as linhas são múltiplas ✓.
>
> $-3x + 2y = 0$, ou $y = \frac{3x}{2}$. Com $x = 2$: $(2, 3)$.
>
> Confira: $(2 + 6, \; 6 + 6) = (8, 12) = 4(2, 3)$ ✓.

**3.** Autovalores de $\begin{pmatrix} 5 & 9 & 1 \\ 0 & -1 & 8 \\ 0 & 0 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> É triangular: $\det(A - \lambda I) = (5 - \lambda)(-1 - \lambda)(2 - \lambda)$.
>
> Zera em $5$, $-1$ e $2$: os números da diagonal.
