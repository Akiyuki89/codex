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

**Toda** potência de uma $n \times n$ é mistura de $I, A, \dots, A^{n-1}$.

## Uso 2: a inversa

De $A^2 - 5A - 2I = 0$: $A(A - 5I) = 2I$. Logo

$$
A^{-1} = \tfrac{1}{2}(A - 5I) = \begin{pmatrix} -2 & 1 \\ 1,5 & -0,5 \end{pmatrix}
$$

> [!sim] Se o determinante é zero
>
> O termo solto some e não dá para isolar $I$: não há inversa. A fórmula avisa sozinha.

## Treine

**1.** $A$ tem traço 3 e $\det = 1$. Escreva $A^2$.

> [!resposta] Ver a resposta
>
> $A^2 = 3A - I$.

**2.** E a inversa?

> [!resposta] Ver a resposta
>
> $A(3I - A) = I$: $A^{-1} = 3I - A$.

**3.** $p(\lambda) = \lambda^2$. O que se sabe de $A$?

> [!resposta] Ver a resposta
>
> $A^2 = 0$: é [nilpotente](/conceitos/matrizes-idempotentes-e-nilpotentes).
