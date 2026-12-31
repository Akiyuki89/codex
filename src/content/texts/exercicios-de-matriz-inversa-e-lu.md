> [!analogia] O botão desfazer
>
> A inversa é o “desfazer” do editor de texto. Se $A$ aumentou, $A^{-1}$ diminui; se girou, desgira. Mas há ações sem volta: amassar tudo em uma linha apaga informação, e nenhum botão devolve. Essas são as matrizes com determinante **zero**.

## Fácil

**1.** Ache a inversa de $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Determinante $6 - 5 = 1$.
>
> $\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$

**2.** $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$ tem inversa?

> [!resposta] Ver a resolução
>
> Determinante $4 - 4 = 0$. **Não**: a primeira linha é o dobro da segunda.

**3.** Ache a inversa de $\begin{pmatrix} 2 & 0 \\ 0 & -4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Inverta cada número da diagonal: $\begin{pmatrix} \frac{1}{2} & 0 \\ 0 & -\frac{1}{4} \end{pmatrix}$

**4.** Que matriz faz $L_2 \to L_2 - 2L_1$ em matrizes de 2 linhas?

> [!resposta] Ver a resolução
>
> Faça a jogada na identidade: $\begin{pmatrix} 1 & 0 \\ -2 & 1 \end{pmatrix}$

**5.** $A^{-1} = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$. Resolva $A\vec{x} = (3, 4)$.

> [!resposta] Ver a resolução
>
> $\vec{x} = A^{-1}\vec{b} = (3 + 8,\ 4) = (11, 4)$

## Médio

**6.** Ache a inversa de $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e confira.

> [!resposta] Ver a resolução
>
> Determinante $-2$: $-\frac{1}{2}\begin{pmatrix} 4 & -2 \\ -3 & 1 \end{pmatrix} = \begin{pmatrix} -2 & 1 \\ \frac{3}{2} & -\frac{1}{2} \end{pmatrix}$
>
> Primeira linha vezes primeira coluna: $1 \cdot (-2) + 2 \cdot \frac{3}{2} = 1$. Certo.

**7.** Ache a inversa de $\begin{pmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \\ 0 & 0 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Resolva de baixo para cima: $z = c$, $y = b - 3c$, $x = a - 2b + 6c$.
>
> $\begin{pmatrix} 1 & -2 & 6 \\ 0 & 1 & -3 \\ 0 & 0 & 1 \end{pmatrix}$

**8.** Ache a LU de $\begin{pmatrix} 2 & 1 \\ 6 & 8 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> O multiplicador é $\frac{6}{2} = 3$. $L_2 - 3L_1 = (0, 5)$.
>
> $L = \begin{pmatrix} 1 & 0 \\ 3 & 1 \end{pmatrix}$ e $U = \begin{pmatrix} 2 & 1 \\ 0 & 5 \end{pmatrix}$

**9.** Com essa LU, resolva para $\vec{b} = (4, 22)$.

> [!resposta] Ver a resolução
>
> $L\vec{y} = \vec{b}$: $y_1 = 4$ e $y_2 = 22 - 12 = 10$.
>
> $U\vec{x} = \vec{y}$: $5x_2 = 10$ e $2x_1 + 2 = 4$.
>
> $\vec{x} = (1, 2)$

**10.** Simplifique $(ABC)^{-1}$ e $(A^T)^{-1}$.

> [!resposta] Ver a resolução
>
> $C^{-1}B^{-1}A^{-1}$: desfaça do último para o primeiro.
>
> $(A^{-1})^T$: tanto faz transpor antes ou depois.

## Difícil

**11.** Inverta $\begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}$ por escalonamento.

> [!resposta] Ver a resolução
>
> $L_1 - L_2$ e $L_2 - L_3$ já dão a identidade à esquerda.
>
> À direita sobra $\begin{pmatrix} 1 & -1 & 0 \\ 0 & 1 & -1 \\ 0 & 0 & 1 \end{pmatrix}$.

**12.** $A^2 - 3A + I = 0$. Mostre que $A$ tem inversa e ache-a.

> [!resposta] Ver a resolução
>
> $3A - A^2 = I$, então $A(3I - A) = I$.
>
> $A^{-1} = 3I - A$. Nem foi preciso saber quem é $A$.

**13.** Para que $k$ a matriz $\begin{pmatrix} 1 & k \\ k & 4 \end{pmatrix}$ tem inversa? O que acontece com $A\vec{x} = \vec{0}$ nos outros?

> [!resposta] Ver a resolução
>
> $4 - k^2 \ne 0$: $k \ne \pm 2$.
>
> Com $k = 2$, há infinitas soluções, como $(2, -1)$.

**14.** $\begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$ tem inversa, mas não tem LU. Por quê? Como resolver?

> [!resposta] Ver a resolução
>
> O primeiro pivô é **zero**, e não há múltiplo dele que zere o 1 de baixo.
>
> Troque as linhas antes: $PA = LU$, com $P = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$. Dá $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$, que já é $U$.

**15.** Se $AB = AC$, posso cortar o $A$?

> [!resposta] Ver a resolução
>
> Se $A$ tem inversa, sim: multiplique por $A^{-1}$ à esquerda.
>
> Se não tem, **não**: com $A = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$, $B$ e $C$ podem ter segundas linhas diferentes.

## Muito difícil

**16.** Ache a LU de $\begin{pmatrix} 2 & 1 & 1 \\ 4 & 5 & 3 \\ 6 & 9 & 9 \end{pmatrix}$ e o determinante.

> [!resposta] Ver a resolução
>
> Multiplicadores 2 e 3: as linhas viram $(0, 3, 1)$ e $(0, 6, 6)$. Depois, multiplicador 2: $(0, 0, 4)$.
>
> $L = \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 3 & 2 & 1 \end{pmatrix}$, $\ U = \begin{pmatrix} 2 & 1 & 1 \\ 0 & 3 & 1 \\ 0 & 0 & 4 \end{pmatrix}$.
>
> $\det A = 2 \cdot 3 \cdot 4 = 24$

**17.** Você já tem $A^{-1}$, e $A$ mudou só por $\vec{u}\vec{v}^{\,T}$. Mostre que $(I + \vec{u}\vec{v}^{\,T})^{-1} = I - \dfrac{\vec{u}\vec{v}^{\,T}}{1 + \vec{v} \cdot \vec{u}}$ e use em $\begin{pmatrix} 2 & 2 \\ 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Seja $M = \vec{u}\vec{v}^{\,T}$. $M^2 = (\vec{v} \cdot \vec{u})M$. Então $(I + M)(I - cM) = I + (1 - c - c\,\vec{v} \cdot \vec{u})M$, que zera em $c = \frac{1}{1 + \vec{v} \cdot \vec{u}}$.
>
> Aqui $\vec{u} = (1, 1)$, $\vec{v} = (1, 2)$: $\vec{v} \cdot \vec{u} = 3$.
>
> $I - \frac{1}{4}\begin{pmatrix} 1 & 2 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} \frac{3}{4} & -\frac{1}{2} \\ -\frac{1}{4} & \frac{1}{2} \end{pmatrix}$. É a fórmula de Sherman-Morrison: consertar custa menos que refazer.

**18.** Prove que, para matrizes **quadradas**, $AB = I$ obriga $BA = I$.

> [!resposta] Ver a resolução
>
> $B\vec{x} = \vec{0}$ dá $\vec{x} = AB\vec{x} = \vec{0}$: $B$ só leva o zero ao zero.
>
> Quadrada assim tem pivô em toda coluna: tem inversa.
>
> Multiplique $AB = I$ à direita por $B^{-1}$: $A = B^{-1}$. Então $BA = I$.

**19.** Mostre que $(A^{-1} + B^{-1})^{-1} = A(A + B)^{-1}B$. O que isso lembra, com números?

> [!resposta] Ver a resolução
>
> $A^{-1} + B^{-1} = A^{-1}(B + A)B^{-1}$: confira distribuindo.
>
> Inverta, trocando a ordem: $B(A + B)^{-1}A$. Fatorando do outro jeito, $B^{-1}(A + B)A^{-1}$, sai $A(A + B)^{-1}B$.
>
> Com números é $\frac{ab}{a + b}$: dois resistores em paralelo.

**20.** Seja $D = \begin{pmatrix} 1 & 0 & 0 \\ -1 & 1 & 0 \\ 0 & -1 & 1 \end{pmatrix}$, que tira de cada número o anterior. Ache $D^{-1}$ e diga o que ela faz.

> [!resposta] Ver a resolução
>
> $x_1 = y_1$, $\ x_2 = y_1 + y_2$, $\ x_3 = y_1 + y_2 + y_3$.
>
> $D^{-1} = \begin{pmatrix} 1 & 0 & 0 \\ 1 & 1 & 0 \\ 1 & 1 & 1 \end{pmatrix}$: **soma acumulada**.
>
> Diferença e soma se desfazem: é o teorema fundamental do cálculo, em matriz.

## Errou algum? Volte aqui

- **1, 2, 3 e 5:** [Matriz inversa](/conceitos/matriz-inversa)
- **6, 7, 11 e 20:** [Calcular a matriz inversa](/conceitos/calcular-a-matriz-inversa)
- **10, 12, 17 e 19:** [Propriedades da transposta e da inversa](/conceitos/propriedades-da-transposta-e-da-inversa)
- **4:** [Matrizes elementares](/conceitos/matrizes-elementares)
- **8, 9, 14 e 16:** [Decomposição LU](/conceitos/decomposicao-lu)
- **13, 15 e 18:** [Teorema da matriz inversível](/conceitos/teorema-da-matriz-inversivel)
