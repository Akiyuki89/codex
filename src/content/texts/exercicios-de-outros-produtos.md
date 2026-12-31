> [!analogia] A janela que desliza
>
> Passe uma janelinha de três quadros por uma tira de filme e escreva embaixo a **média** do que aparece nela. O filme fica borrado. Troque a média por “direita menos esquerda” e sobram só as mudanças: as bordas. Uma janela e uma regra: isso é a convolução, a conta que mais roda dentro de um celular.

## Fácil

**1.** Calcule $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \odot \begin{pmatrix} 5 & 0 \\ -1 & 2 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Casa a casa: $\begin{pmatrix} 5 & 0 \\ -3 & 8 \end{pmatrix}$

**2.** De que tamanho é o Kronecker de uma $2 \times 2$ com uma $3 \times 3$?

> [!resposta] Ver a resolução
>
> Os tamanhos se multiplicam: $6 \times 6$.

**3.** Calcule $\begin{pmatrix} 1 & 2 \end{pmatrix} \otimes \begin{pmatrix} 3 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 3 & 4 & 6 & 8 \end{pmatrix}$: a segunda, uma vez, e depois dobrada.

**4.** Faça a convolução de $(1, 2, 3)$ com $(1, 1)$.

> [!resposta] Ver a resolução
>
> Some cada vizinho: $(1, 3, 5, 3)$.

**5.** Que matriz é o “1” do produto de Hadamard?

> [!resposta] Ver a resolução
>
> A matriz toda de **1**. (A identidade apagaria tudo fora da diagonal.)

## Médio

**6.** Escreva $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} \otimes \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Onde há 0, um bloco de zeros; onde há 1, a cópia: $\begin{pmatrix} 0 & 0 & 1 & 2 \\ 0 & 0 & 3 & 4 \\ 1 & 2 & 0 & 0 \\ 3 & 4 & 0 & 0 \end{pmatrix}$

**7.** Multiplique $(2 + x)(1 + 3x + x^2)$ usando convolução.

> [!resposta] Ver a resolução
>
> $(2, 1) * (1, 3, 1)$: $2$; $\ 6 + 1 = 7$; $\ 2 + 3 = 5$; $\ 1$.
>
> $2 + 7x + 5x^2 + x^3$. Multiplicar polinômios **é** convolução.

**8.** Passe a média de três vizinhos em $3, 6, 9, 0$ (só onde a janela cabe).

> [!resposta] Ver a resolução
>
> $\frac{3 + 6 + 9}{3} = 6$ e $\frac{6 + 9 + 0}{3} = 5$.

**9.** $A$ e $B$ são $2 \times 2$, com traços 3 e 5 e determinantes 2 e 3. Ache o traço e o determinante de $A \otimes B$.

> [!resposta] Ver a resolução
>
> Os autovalores são todos os produtos $\lambda_i\mu_j$.
>
> Traço: $3 \cdot 5 = 15$.
>
> Determinante: cada $\lambda$ e cada $\mu$ aparece 2 vezes: $2^2 \cdot 3^2 = 36$.

**10.** Deslize $(-1, 1)$ (direita menos esquerda) em $2, 2, 2, 7, 7$. O que aparece?

> [!resposta] Ver a resolução
>
> $0, 0, 5, 0$.
>
> Só a **borda** sobrou. É como um programa acha contornos em fotos.

## Difícil

**11.** Use convolução para contar os jeitos de dois dados somarem 7.

> [!resposta] Ver a resolução
>
> $(1, 1, 1, 1, 1, 1) * (1, 1, 1, 1, 1, 1) = (1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1)$, para as somas de 2 a 12.
>
> O 7 fica com **6**, de 36.

**12.** Simplifique $(A \otimes B)(C \otimes D)$ e ache $(A \otimes B)^{-1}$.

> [!resposta] Ver a resolução
>
> $(AC) \otimes (BD)$: cada um cuida do seu.
>
> $A^{-1} \otimes B^{-1}$, na **mesma** ordem, porque um não passa pela frente do outro.

**13.** Escreva a matriz que faz a convolução de 3 números com $(1, 2, 1)$.

> [!resposta] Ver a resolução
>
> Cada coluna é o filtro, uma casa abaixo da anterior: $\begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 1 & 2 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{pmatrix}$.
>
> As diagonais são constantes: matriz de Toeplitz.

**14.** O borrão $\begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 2 & 1 \end{pmatrix}$ custa 9 contas por pixel. Como fazer com 6?

> [!resposta] Ver a resolução
>
> Ele tem posto 1: coluna $(1, 2, 1)$ vezes linha $(1, 2, 1)$.
>
> Borre na horizontal (3 contas) e depois na vertical (3).
>
> Com um borrão $21 \times 21$, seriam 42 em vez de 441.

**15.** Faça a convolução **circular** de $(1, 2, 3, 4)$ com $(0, 1, 0, 0)$.

> [!resposta] Ver a resolução
>
> Esse filtro só empurra uma casa, e o último dá a volta: $(4, 1, 2, 3)$.

## Muito difícil

**16.** Empilhe as colunas de $X$ em um vetor. Mostre que $AXB$ vira $(B^T \otimes A)$ vezes ele. Quando $AX + XB = C$ tem uma só solução?

> [!resposta] Ver a resolução
>
> A coluna $j$ de $AXB$ é $\sum_k b_{kj}\,A\vec{x}_k$: blocos $b_{kj}A$, que é $B^T \otimes A$.
>
> A equação vira $(I \otimes A + B^T \otimes I)$ vezes o vetor. Os autovalores são todas as somas $\lambda_i + \mu_j$.
>
> Uma só solução quando nenhuma soma é **zero**.

**17.** $A$ e $B$ são simétricas sem autovalor negativo. Mostre que $A \odot B$ também não tem.

> [!resposta] Ver a resolução
>
> Escreva $A = \sum \vec{u}_i\vec{u}_i^{\,T}$ e $B = \sum \vec{v}_j\vec{v}_j^{\,T}$.
>
> $(\vec{u}\vec{u}^{\,T}) \odot (\vec{v}\vec{v}^{\,T}) = \vec{w}\vec{w}^{\,T}$, com $\vec{w} = \vec{u} \odot \vec{v}$.
>
> $A \odot B$ é soma de peças assim: nunca dá negativo. É o teorema de Schur. (Com o produto comum, falha.)

**18.** Um sinal passou por $(1, 1)$ e virou $(1, 3, 5, 3)$. Recupere-o. Por que desborrar uma foto com chuvisco é tão difícil?

> [!resposta] Ver a resolução
>
> $x_1 = 1$, $\ x_2 = 3 - 1 = 2$, $\ x_3 = 5 - 2 = 3$. A última confere.
>
> Mas um erro em $x_1$ passa, com sinal trocado, para todos os seguintes.
>
> O borrão quase apaga as frequências altas; desfazer é **dividir** por quase zero, e o chuvisco explode junto.

**19.** A matriz circular de primeira linha $(2, -1, 0, -1)$ liga 4 pontos em roda. Ache os autovalores sem polinômio.

> [!resposta] Ver a resolução
>
> Toda circular tem como autovetores as ondas da transformada de Fourier.
>
> $\lambda_k = 2 - 2\cos\frac{2\pi k}{4}$: $0, 2, 4, 2$.
>
> Confira o traço: 8.

**20.** Seja $H = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$. Mostre que as linhas de $H \otimes H$ são perpendiculares. Como isso ajuda a pesar 4 objetos em uma balança de dois pratos?

> [!resposta] Ver a resolução
>
> $(H \otimes H)(H \otimes H)^T = (HH^T) \otimes (HH^T) = 2I \otimes 2I = 4I$.
>
> Pese os 4 juntos, 4 vezes, com cada objeto no prato $+$ ou $-$ conforme a linha.
>
> Cada peso é uma média de 4 medidas: a variância cai para **um quarto**, com o mesmo número de pesagens que medir um por um.

## Errou algum? Volte aqui

- **1, 5 e 17:** [Produto de Hadamard](/conceitos/produto-de-hadamard)
- **2, 3, 6, 9, 12, 16 e 20:** [Produto de Kronecker](/conceitos/produto-de-kronecker)
- **4, 7, 8, 10, 11, 13, 14, 15, 18 e 19:** [Convolução como matriz](/conceitos/convolucao-como-matriz)
