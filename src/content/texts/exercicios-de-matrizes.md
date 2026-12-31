> [!analogia] Meia e sapato
>
> Calçar a meia e depois o sapato não é o mesmo que o sapato e depois a meia. Matrizes são **ações**, e multiplicar é fazer uma depois da outra. Por isso $AB$ e $BA$ costumam ser diferentes. E, para desfazer, comece pela última: primeiro sai o sapato.

## Fácil

**1.** Qual é a ordem de $\begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{pmatrix}$, e quem é $a_{23}$?

> [!resposta] Ver a resolução
>
> $2 \times 3$. Linha 2, coluna 3: **6**.

**2.** Calcule $2\begin{pmatrix} 1 & 0 \\ 2 & 3 \end{pmatrix} - \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 2 & 0 \\ 4 & 6 \end{pmatrix} - \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 1 & -1 \\ 3 & 5 \end{pmatrix}$

**3.** $A$ é $3 \times 2$ e $B$ é $2 \times 4$. De que tamanho é $AB$? E $BA$?

> [!resposta] Ver a resolução
>
> $3 \times 4$.
>
> $BA$ **não existe**: 4 colunas contra 3 linhas.

**4.** Escreva a transposta de $\begin{pmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Linhas viram colunas: $\begin{pmatrix} 1 & 3 & 5 \\ 2 & 4 & 6 \end{pmatrix}$

**5.** Qual é o traço de $\begin{pmatrix} 4 & 1 \\ 9 & -2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> $4 + (-2) = 2$

## Médio

**6.** Calcule $AB$ e $BA$, com $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$ e $B = \begin{pmatrix} 3 & 1 \\ 4 & 2 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $AB = \begin{pmatrix} 11 & 5 \\ 4 & 2 \end{pmatrix}$
>
> $BA = \begin{pmatrix} 3 & 7 \\ 4 & 10 \end{pmatrix}$. Diferentes, mas com o mesmo traço, 13.

**7.** Escreva $\begin{pmatrix} 1 & 4 \\ 2 & 5 \end{pmatrix}$ como uma simétrica mais uma antissimétrica.

> [!resposta] Ver a resolução
>
> Simétrica: $\frac{A + A^T}{2} = \begin{pmatrix} 1 & 3 \\ 3 & 5 \end{pmatrix}$.
>
> Antissimétrica: $\frac{A - A^T}{2} = \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$.

**8.** Calcule $A^2$ para $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$. O que há de estranho?

> [!resposta] Ver a resolução
>
> $A^2 = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}$.
>
> Uma matriz que não é zero, ao quadrado, dá **zero**. Com números isso não acontece.

**9.** Ache $X$ em $2X + \begin{pmatrix} 1 & 3 \\ 5 & 1 \end{pmatrix} = 3\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $2X = \begin{pmatrix} 2 & 0 \\ -2 & 2 \end{pmatrix}$
>
> $X = \begin{pmatrix} 1 & 0 \\ -1 & 1 \end{pmatrix}$

**10.** Dois clientes compram $\begin{pmatrix} 2 & 1 & 0 \\ 0 & 3 & 1 \end{pmatrix}$ (canetas, cadernos, mochilas), com preços 5, 10 e 20. Quanto paga cada um?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 2 & 1 & 0 \\ 0 & 3 & 1 \end{pmatrix}\begin{pmatrix} 5 \\ 10 \\ 20 \end{pmatrix} = \begin{pmatrix} 20 \\ 50 \end{pmatrix}$

## Difícil

**11.** Quando vale $(A + B)^2 = A^2 + 2AB + B^2$?

> [!resposta] Ver a resolução
>
> Abrindo na ordem certa: $A^2 + AB + BA + B^2$.
>
> Só quando $AB = BA$.

**12.** Ache $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}^n$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$: cada vez soma 1.
>
> $\begin{pmatrix} 1 & n \\ 0 & 1 \end{pmatrix}$

**13.** Que matrizes $2 \times 2$ comutam com $D = \begin{pmatrix} 1 & 0 \\ 0 & 2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> $XD$ dobra a segunda **coluna** de $X$; $DX$ dobra a segunda **linha**.
>
> Com $X = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$: $2b = b$ e $c = 2c$, então $b = c = 0$.
>
> Só as **diagonais**.

**14.** Existem matrizes com $AB - BA = I$?

> [!resposta] Ver a resolução
>
> $\operatorname{tr}(AB) = \operatorname{tr}(BA)$, então o traço da esquerda é 0.
>
> O traço de $I$ é $n$. **Não existem.**
>
> (Na física quântica isso vale, mas com matrizes infinitas.)

**15.** Mostre que, se $A^TA = 0$ (com números reais), então $A = 0$.

> [!resposta] Ver a resolução
>
> A diagonal de $A^TA$ tem as somas dos quadrados de cada coluna.
>
> Soma de quadrados igual a zero obriga todos a serem zero.

## Muito difícil

**16.** Que matrizes comutam com **todas** as matrizes?

> [!resposta] Ver a resolução
>
> Comutar com as que têm um só 1 na diagonal obriga a ser **diagonal**.
>
> Comutar com as que trocam duas linhas obriga a diagonal a ser toda **igual**.
>
> Só $kI$, os múltiplos da identidade.

**17.** $A^2 = I$ obriga $A = \pm I$? Ache todas as $2 \times 2$ de traço zero com $A^2 = I$.

> [!resposta] Ver a resolução
>
> Não. Com $A = \begin{pmatrix} a & b \\ c & -a \end{pmatrix}$: $A^2 = (a^2 + bc)I$.
>
> Basta $a^2 + bc = 1$: infinitas, como $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ e $\begin{pmatrix} 1 & 7 \\ 0 & -1 \end{pmatrix}$.
>
> São os **espelhos**: refletir duas vezes volta ao começo.

**18.** Ache $\begin{pmatrix} A & I \\ 0 & I \end{pmatrix}^n$ em blocos. Para que serve?

> [!resposta] Ver a resolução
>
> Ao quadrado: $\begin{pmatrix} A^2 & A+I \\ 0 & I \end{pmatrix}$.
>
> Em geral: $\begin{pmatrix} A^n & I+A+\cdots+A^{n-1} \\ 0 & I \end{pmatrix}$.
>
> Calcula a **soma** de potências com poucas multiplicações, elevando ao quadrado várias vezes.

**19.** $J$ é a matriz $n \times n$ toda de 1. Ache a inversa de $I + J$.

> [!resposta] Ver a resolução
>
> $J^2 = nJ$. Tente $I + cJ$: $(I + J)(I + cJ) = I + (1 + c + cn)J$.
>
> Zere: $c = -\frac{1}{n + 1}$.
>
> $I - \frac{J}{n + 1}$. A estrutura poupou o escalonamento.

**20.** Se $N^3 = 0$, mostre que $(I - N)^{-1} = I + N + N^2$. Use para inverter $\begin{pmatrix} 1 & -1 & -2 \\ 0 & 1 & -3 \\ 0 & 0 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Abrindo $(I - N)(I + N + N^2)$, tudo cancela, menos $I - N^3$, que é $I$.
>
> $N = \begin{pmatrix} 0 & 1 & 2 \\ 0 & 0 & 3 \\ 0 & 0 & 0 \end{pmatrix}$ e $N^2 = \begin{pmatrix} 0 & 0 & 3 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}$.
>
> Inversa: $\begin{pmatrix} 1 & 1 & 5 \\ 0 & 1 & 3 \\ 0 & 0 & 1 \end{pmatrix}$. É a soma da PG, com matrizes.

## Errou algum? Volte aqui

- **1:** [O que é uma matriz](/conceitos/o-que-e-uma-matriz)
- **7:** [Tipos de matrizes](/conceitos/tipos-de-matrizes)
- **2:** [Soma e múltiplo de matrizes](/conceitos/soma-e-multiplo-de-matrizes)
- **3, 6, 10 e 12:** [Multiplicação de matrizes](/conceitos/multiplicacao-de-matrizes)
- **8, 11, 13, 16, 17, 19 e 20:** [Propriedades das operações com matrizes](/conceitos/propriedades-das-operacoes-com-matrizes)
- **4 e 15:** [Matriz transposta](/conceitos/matriz-transposta)
- **5 e 14:** [Traço de uma matriz](/conceitos/traco-de-uma-matriz)
- **18:** [Matrizes em blocos](/conceitos/matrizes-em-blocos)
- **9:** [Equações com matrizes](/conceitos/equacoes-com-matrizes)
