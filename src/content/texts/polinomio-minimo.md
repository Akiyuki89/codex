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

Se não desse zero, o próximo candidato seria $(\lambda - 2)^2(\lambda - 4)$, que é garantido.

## O teste da diagonalização

$$
A \text{ é diagonalizável} \iff m \text{ não tem raiz repetida}
$$

A do exemplo é. Já $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$ tem $A - 2I \neq 0$, então $m = (\lambda - 2)^2$: raiz repetida, **não** é.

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
> $\lambda - 1$. (O característico é $(\lambda - 1)^5$.)

**2.** $A$ tem 4 autovalores distintos e é $4 \times 4$. Mínimo?

> [!resposta] Ver a resposta
>
> O próprio **característico**: todas as raízes têm de aparecer.

**3.** $A^3 = A$. É diagonalizável?

> [!resposta] Ver a resposta
>
> **Sim**: $m$ divide $\lambda(\lambda - 1)(\lambda + 1)$.
