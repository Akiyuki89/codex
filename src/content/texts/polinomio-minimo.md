> [!definicao]
>
> O **polinômio mínimo** $m(\lambda)$ de $A$ é o de **menor grau**, com coeficiente principal 1, tal que $m(A) = 0$.

> [!analogia] A receita sem sobras
>
> [Cayley-Hamilton](/conceitos/teorema-de-cayley-hamilton) dá uma receita que funciona sempre, às vezes com ingredientes de sobra. O mínimo é a mesma receita **sem nada que se possa tirar**. Continua dando certo, e agora cada ingrediente conta uma coisa da matriz.

```figura
titulo: Quantos passos até não haver novidade
plano: -1 5.6 -1 4.6
altura: igual
passo: Escala por 3: Av já é múltiplo de v. Um passo basta.
seta ambar: 0 0 3 1.5 | Av @ 3.2 2
seta verde: 0 0 1 0.5 | v @ 0.8 0.9
passo: Matriz comum: Av é novo, e A²v já se escreve com os dois. Dois passos.
seta verde: 0 0 1 0.5 | v @ 1.4 0.3
seta lilas: 0 0 0.8 2 | Av @ 0.3 2.2
seta ambar: 0 0 2.8 3 | A²v @ 3.2 3.4
tracejado neutro: 0.8 2 2.8 3
```

## Dois fatos que o amarram

- $m$ **divide** o característico $p$.
- $m$ tem **as mesmas raízes** que $p$: todos os autovalores aparecem.

```conta
Por que $m$ divide $p$
p(\lambda) = q(\lambda)\,m(\lambda) + r(\lambda) | divida $p$ por $m$; o resto tem grau menor que $m$
p(A) = q(A)\,m(A) + r(A) | troque $\lambda$ por $A$
0 = q(A) \cdot 0 + r(A) | $p(A) = 0$ por Cayley-Hamilton, e $m(A) = 0$
r(A) = 0 | um polinômio **menor** que $m$ zerando $A$? Só se for o polinômio zero
p = q\,m | a divisão é exata
```

```conta
Por que nenhum autovalor falta
A\vec{v} = \lambda\vec{v} | um autovalor qualquer, com o seu autovetor
m(A)\vec{v} = m(\lambda)\vec{v} | cada $A$ vira um $\lambda$
\vec{0} = m(\lambda)\vec{v} | $m(A)$ é a matriz zero
m(\lambda) = 0 | $\vec{v}$ não é zero: o autovalor é **raiz** de $m$
```

Só pode mudar o **expoente**. Se $p = (\lambda - 2)^3(\lambda - 5)$, então $m$ é $(\lambda - 2)^k(\lambda - 5)$ com $k$ igual a 1, 2 ou 3.

## Achar

**$A = \begin{pmatrix} 3 & 1 & 1 \\ 0 & 2 & 0 \\ 1 & 1 & 3 \end{pmatrix}$, $p = -(\lambda - 2)^2(\lambda - 4)$.**

### 1. Tente o menor

$(A - 2I)(A - 4I)$

### 2. Multiplique

$\begin{pmatrix} 1 & 1 & 1 \\ 0 & 0 & 0 \\ 1 & 1 & 1 \end{pmatrix}$ vezes

$\begin{pmatrix} -1 & 1 & 1 \\ 0 & -2 & 0 \\ 1 & 1 & -1 \end{pmatrix} = 0$ ✓

### 3. Conclua

$m = (\lambda - 2)(\lambda - 4)$

---

```conta
O produto, por linhas
(1, 1, 1) \cdot (-1, 0, 1) = -1 + 0 + 1 = 0 | linha 1 com a coluna 1
(1, 1, 1) \cdot (1, -2, 1) = 1 - 2 + 1 = 0 | com a coluna 2
(1, 1, 1) \cdot (1, 0, -1) = 1 + 0 - 1 = 0 | com a coluna 3
(0, 0, 0) | a linha 2 só tem zeros, e a linha 3 é igual à 1: **tudo zero**
```

E um fator sozinho não serve: $A - 2I \neq 0$ e $A - 4I \neq 0$.

Se não desse zero, o próximo candidato seria $(\lambda - 2)^2(\lambda - 4)$, que é garantido.

## O teste da diagonalização

$$
A \text{ é diagonalizável} \iff m \text{ não tem raiz repetida}
$$

A do exemplo é. Já $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$ tem $A - 2I \neq 0$, então $m = (\lambda - 2)^2$: raiz repetida, **não** é.

```conta
O teste nesta última
A - 2I = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix} | não é zero: $m$ não é $\lambda - 2$
\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix} | $(A - 2I)^2$: ao quadrado, zera
m = (\lambda - 2)^2 | o expoente 2 é necessário
```

```conta
Por que diagonalizável não repete raiz
A = PDP^{-1} \;\Rightarrow\; m(A) = P\,m(D)\,P^{-1} | o polinômio passa para dentro
D = \begin{pmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 4 \end{pmatrix} | a diagonal do exemplo
D - 2I = \begin{pmatrix} 0 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 2 \end{pmatrix} | este fator zera as duas primeiras casas
D - 4I = \begin{pmatrix} -2 & 0 & 0 \\ 0 & -2 & 0 \\ 0 & 0 & 0 \end{pmatrix} | e este zera a terceira: o produto é todo zero
m = (\lambda - 2)(\lambda - 4) | um fator para **cada autovalor** é suficiente, sem repetir
```

> [!sim] Diagonalizável sem fazer conta
>
> $A^2 = I$? Então $m$ divide $\lambda^2 - 1 = (\lambda - 1)(\lambda + 1)$, sem raiz repetida: diagonalizável. $A^2 = A$? Divide $\lambda(\lambda - 1)$: também. Todo espelho e toda projeção diagonalizam, de qualquer tamanho.

> [!nao] Raiz repetida em p não condena
>
> O característico do exemplo tem um $(\lambda - 2)^2$, e ela diagonaliza assim mesmo. Quem decide é o **mínimo**.

## O que o expoente mede

O expoente de $(\lambda - \lambda_0)$ em $m$ é o tamanho do **maior bloco** de $\lambda_0$ na [forma de Jordan](/conceitos/forma-de-jordan). O quanto a matriz é defeituosa, em um número.

## Treine

**1.** Mínimo da identidade $5 \times 5$.

> [!resposta] Ver a resposta
>
> Ponha $I$ em $\lambda - 1$: $I - 1 \cdot I = 0$. Já zerou no grau 1.
>
> $\lambda - 1$. (O característico é $(\lambda - 1)^5$.)

**2.** $A$ tem 4 autovalores distintos e é $4 \times 4$. Mínimo?

> [!resposta] Ver a resposta
>
> As 4 raízes têm de aparecer, então o grau é pelo menos 4. E $m$ divide $p$, que tem grau 4.
>
> É o próprio **característico**.

**3.** $A^3 = A$. É diagonalizável?

> [!resposta] Ver a resposta
>
> $A^3 - A = 0$, e $\lambda^3 - \lambda = \lambda(\lambda^2 - 1) = \lambda(\lambda - 1)(\lambda + 1)$.
>
> $m$ divide esse polinômio, que não tem raiz repetida.
>
> **Sim**, é diagonalizável.
