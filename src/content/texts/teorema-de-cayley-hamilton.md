> [!definicao]
>
> Se $p(\lambda)$ é o [polinômio característico](/conceitos/polinomio-caracteristico) de $A$, então

$$
p(A) = 0
$$

Em $2 \times 2$: $A^2 - (\text{traço})A + (\det)I = 0$.

> [!analogia] O bilhete de identidade
>
> Cada matriz carrega um polinômio que a identifica. Quando você aplica a matriz ao próprio documento, ele se cancela inteiro. É como a chave que abre exatamente a fechadura que foi feita para ela, e nenhuma outra precisa abrir.

```figura
titulo: A², A e I se cancelam
plano: -1 9 -1 5.4
altura: igual
passo: Uma seta v e Av.
seta verde: 0 0 1 0 | v @ 1 -0.4
seta lilas: 0 0 2 1 | Av @ 2.2 1.4
passo: Aplicando de novo: A²v.
seta verde: 0 0 1 0 | v @ 1 -0.4
seta lilas: 0 0 2 1 | Av @ 2.2 1.4
seta ambar: 0 0 5 4 | A²v @ 5.3 4.4
passo: A²v = 4·Av − 3·v. A terceira seta não traz novidade.
seta ambar: 0 0 5 4 | A²v @ 5.3 4.4
seta lilas: 0 0 8 4 | 4Av @ 6.2 2.4
seta verde: 8 4 5 4 | −3v @ 6.7 4.5
```

Na figura, a matriz é $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$, de traço 4 e determinante 3. O teorema diz $A^2 - 4A + 3I = 0$, ou $A^2\vec{v} = 4A\vec{v} - 3\vec{v}$: com $\vec{v} = (1, 0)$, $4(2, 1) - 3(1, 0) = (5, 4)$ ✓.

## Conferir

**$A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$: traço 5, determinante $-2$.** Deve valer $A^2 - 5A - 2I = 0$.

### 1. A²

$\begin{pmatrix} 7 & 10 \\ 15 & 22 \end{pmatrix}$

### 2. 5A

$\begin{pmatrix} 5 & 10 \\ 15 & 20 \end{pmatrix}$

### 3. Subtraia

$\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$

### 4. Tire 2I

Tudo zero ✓

---

```conta
As contas do quadrado e da soma
1 \cdot 1 + 2 \cdot 3 = 7 \quad 1 \cdot 2 + 2 \cdot 4 = 10 | a linha 1 de $A^2$
3 \cdot 1 + 4 \cdot 3 = 15 \quad 3 \cdot 2 + 4 \cdot 4 = 22 | a linha 2
\begin{pmatrix} 7 & 10 \\ 15 & 22 \end{pmatrix} - \begin{pmatrix} 5 & 10 \\ 15 & 20 \end{pmatrix} = \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix} | $A^2 - 5A$
\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix} - \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix} | menos $2I$: a matriz zero
```

```conta
Com letras, em qualquer $2 \times 2$
\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} a & b \\ c & d \end{pmatrix} | o quadrado
a^2 + bc | a primeira casa dele
(a + d) \cdot a = a^2 + ad | o traço vezes a primeira casa de $A$
a^2 + bc - (a^2 + ad) + (ad - bc) = 0 | quadrado, menos traço vezes $A$, mais determinante: **zero**
ab + bd - (a + d)b + 0 = 0 | a segunda casa: o $I$ não tem nada ali
```

As duas casas de baixo zeram do mesmo jeito.

> [!nao] A “prova” errada
>
> “Em $\det(A - \lambda I)$ ponho $\lambda = A$ e dá $\det(A - A) = 0$.” Não vale: o resultado de $p(A)$ é uma **matriz**, e um determinante é um número. O teorema é verdadeiro, essa prova não.

> [!nao] Esqueceram do I
>
> O termo solto é um número, e número não se soma a matriz. Ele vira $-2I$.

## Por que é verdade

Nos autovetores é fácil: $p(A)\vec{v} = p(\lambda)\vec{v} = \vec{0}$, porque $\lambda$ é raiz. Se os autovetores formam uma base, $p(A)$ zera a base inteira, e é a matriz zero. As defeituosas são limites de matrizes boas, e a igualdade passa para elas por continuidade.

## Uso 1: potências

Se $A^2 = 5A + 2I$, então nenhuma potência precisa ser multiplicada de verdade:

$$
A^3 = 5A^2 + 2A = 5(5A + 2I) + 2A = 27A + 10I
$$

```conta
$A^3$ e $A^4$ sem multiplicar matrizes
A^3 = A \cdot A^2 = A(5A + 2I) = 5A^2 + 2A | troque $A^2$ por $5A + 2I$
= 5(5A + 2I) + 2A = 27A + 10I | troque de novo: $25A + 2A = 27A$
= \begin{pmatrix} 27 & 54 \\ 81 & 108 \end{pmatrix} + \begin{pmatrix} 10 & 0 \\ 0 & 10 \end{pmatrix} | $27A$ mais $10I$
= \begin{pmatrix} 37 & 54 \\ 81 & 118 \end{pmatrix} | pronto
A^4 = 27A^2 + 10A = 27(5A + 2I) + 10A | mais um passo
= 145A + 54I | $135 + 10 = 145$ e $27 \cdot 2 = 54$
```

**Toda** potência de uma $n \times n$ é mistura de $I, A, \dots, A^{n-1}$.

## Uso 2: a inversa

De $A^2 - 5A - 2I = 0$: $A(A - 5I) = 2I$. Logo

$$
A^{-1} = \tfrac{1}{2}(A - 5I) = \begin{pmatrix} -2 & 1 \\ 1,5 & -0,5 \end{pmatrix}
$$

```conta
As contas da inversa
A \cdot \frac{1}{2}(A - 5I) = I | divida por 2: o que multiplica $A$ e dá $I$ é a inversa
A - 5I = \begin{pmatrix} -4 & 2 \\ 3 & -1 \end{pmatrix} | tire 5 da diagonal
\frac{1}{2}\begin{pmatrix} -4 & 2 \\ 3 & -1 \end{pmatrix} = \begin{pmatrix} -2 & 1 \\ 1,5 & -0,5 \end{pmatrix} | divida por 2
1 \cdot (-2) + 2 \cdot 1,5 = 1 | confira: linha 1 de $A$ com coluna 1
1 \cdot 1 + 2 \cdot (-0,5) = 0 | e com a coluna 2
```

> [!sim] Se o determinante é zero
>
> O termo solto some e não dá para isolar $I$: não há inversa. A fórmula avisa sozinha.

## Treine

**1.** $A$ tem traço 3 e $\det = 1$. Escreva $A^2$.

> [!resposta] Ver a resposta
>
> $A^2 - (\text{traço})A + (\det)I = 0$ vira $A^2 - 3A + I = 0$.
>
> $A^2 = 3A - I$.

**2.** E a inversa?

> [!resposta] Ver a resposta
>
> De $A^2 - 3A + I = 0$: $I = 3A - A^2 = A(3I - A)$.
>
> O que multiplica $A$ e dá $I$ é a inversa: $A^{-1} = 3I - A$.

**3.** $p(\lambda) = \lambda^2$. O que se sabe de $A$?

> [!resposta] Ver a resposta
>
> Troque $\lambda$ por $A$: $p(A) = A^2 = 0$.
>
> É [nilpotente](/conceitos/matrizes-idempotentes-e-nilpotentes). Exemplo: $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$.
