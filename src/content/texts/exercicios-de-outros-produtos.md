> [!analogia] A janela que desliza
>
> Passe uma janelinha de três quadros por uma tira de filme e escreva embaixo a **média** do que aparece nela. O filme fica borrado. Troque a média por “direita menos esquerda” e sobram só as mudanças: as bordas. Uma janela e uma regra: isso é a convolução, a conta que mais roda dentro de um celular.

## Um exercício feito do começo ao fim

Uma convolução que não está na lista: **calcule $(2, 1, 3) * (1, 4)$.** Cada número da primeira lista solta uma cópia da segunda, e as cópias se somam.

```conta
Cópias empurradas e somadas
2 \cdot (1, 4) \to (2,\ 8,\ 0,\ 0) | o 2 está na primeira posição: a cópia começa na casa 1
1 \cdot (1, 4) \to (0,\ 1,\ 4,\ 0) | o 1 está na segunda: a cópia começa uma casa depois
3 \cdot (1, 4) \to (0,\ 0,\ 3,\ 12) | o 3 está na terceira: mais uma casa adiante
(2,\ 8 + 1,\ 4 + 3,\ 12) | some as três, casa por casa
(2, 1, 3) * (1, 4) = (2, 9, 7, 12) | o tamanho é $3 + 2 - 1 = 4$
(2 + 1 + 3)(1 + 4) = 30 = 2 + 9 + 7 + 12 | prova real: a soma do resultado é o produto das somas
```

## Fácil

**1.** Calcule $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \odot \begin{pmatrix} 5 & 0 \\ -1 & 2 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> O Hadamard multiplica cada casa com a casa do mesmo lugar, sem linha vezes coluna:
>
> $1 \cdot 5 = 5$, $\ 2 \cdot 0 = 0$, $\ 3 \cdot (-1) = -3$ e $4 \cdot 2 = 8$.
>
> $$
> \begin{pmatrix} 5 & 0 \\ -3 & 8 \end{pmatrix}
> $$

**2.** De que tamanho é o Kronecker de uma $2 \times 2$ com uma $3 \times 3$?

> [!resposta] Ver a resolução
>
> O Kronecker troca cada casa da primeira por uma cópia inteira da segunda. São 2 linhas de blocos, cada um com 3 linhas: $2 \cdot 3 = 6$. O mesmo nas colunas.
>
> O tamanho é $6 \times 6$: $4 \cdot 9 = 36$ números.

**3.** Calcule $\begin{pmatrix} 1 & 2 \end{pmatrix} \otimes \begin{pmatrix} 3 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Cada número da primeira multiplica a segunda inteira: $1 \cdot (3, 4) = (3, 4)$ e $2 \cdot (3, 4) = (6, 8)$.
>
> Ponha lado a lado:
>
> $$
> \begin{pmatrix} 3 & 4 & 6 & 8 \end{pmatrix}
> $$

**4.** Faça a convolução de $(1, 2, 3)$ com $(1, 1)$.

> [!resposta] Ver a resolução
>
> Cada número solta uma cópia de $(1, 1)$: o 1 dá $(1, 1, 0, 0)$, o 2 dá $(0, 2, 2, 0)$ e o 3 dá $(0, 0, 3, 3)$.
>
> Some: $(1,\ 1 + 2,\ 2 + 3,\ 3) = (1, 3, 5, 3)$.
>
> Prova real: $(1 + 2 + 3)(1 + 1) = 12$, e $1 + 3 + 5 + 3 = 12$.

**5.** Que matriz é o “1” do produto de Hadamard?

> [!resposta] Ver a resolução
>
> O “1” é quem não muda ninguém. Casa a casa, $a_{ij} \cdot e_{ij} = a_{ij}$ pede $e_{ij} = 1$ em **todas** as casas.
>
> É a matriz toda de **1**. A identidade não serve: fora da diagonal ela tem 0, e apagaria $a_{12}$, por exemplo.

## Médio

**6.** Escreva $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} \otimes \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Troque cada casa da primeira por ela vezes o bloco $B = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$.
>
> Onde há 0, entra um bloco $2 \times 2$ de zeros. Onde há 1, entra $B$:
>
> $$
> \begin{pmatrix} 0 & B \\ B & 0 \end{pmatrix} = \begin{pmatrix} 0 & 0 & 1 & 2 \\ 0 & 0 & 3 & 4 \\ 1 & 2 & 0 & 0 \\ 3 & 4 & 0 & 0 \end{pmatrix}
> $$

**7.** Multiplique $(2 + x)(1 + 3x + x^2)$ usando convolução.

> [!resposta] Ver a resolução
>
> As listas de coeficientes são $(2, 1)$ e $(1, 3, 1)$. Junte os pares que dão a mesma potência.
>
> Sem $x$: $2 \cdot 1 = 2$. Com $x$: $2 \cdot 3 + 1 \cdot 1 = 7$. Com $x^2$: $2 \cdot 1 + 1 \cdot 3 = 5$. Com $x^3$: $1 \cdot 1 = 1$.
>
> $$
> 2 + 7x + 5x^2 + x^3
> $$
>
> Prova real em $x = 1$: $3 \cdot 5 = 15 = 2 + 7 + 5 + 1$. Multiplicar polinômios **é** convolução.

**8.** Passe a média de três vizinhos em $3, 6, 9, 0$ (só onde a janela cabe).

> [!resposta] Ver a resolução
>
> A janela pega três números por vez e anda uma casa.
>
> Primeira parada, $3, 6, 9$: $\frac{18}{3} = 6$. Segunda, $6, 9, 0$: $\frac{15}{3} = 5$.
>
> Não há terceira: faltaria um número. O resultado é $(6, 5)$.

**9.** $A$ e $B$ são $2 \times 2$, com traços 3 e 5 e determinantes 2 e 3. Ache o traço e o determinante de $A \otimes B$.

> [!resposta] Ver a resolução
>
> Os autovalores de $A \otimes B$ são todos os produtos $\lambda_i\mu_j$: $\lambda_1\mu_1$, $\lambda_1\mu_2$, $\lambda_2\mu_1$ e $\lambda_2\mu_2$.
>
> **Traço**, a soma: ela se fatora em $(\lambda_1 + \lambda_2)(\mu_1 + \mu_2) = 3 \cdot 5 = 15$.
>
> **Determinante**, o produto: cada $\lambda$ e cada $\mu$ aparece duas vezes.
>
> $$
> (\lambda_1\lambda_2)^2(\mu_1\mu_2)^2 = 2^2 \cdot 3^2 = 36
> $$

**10.** Deslize $(-1, 1)$ (direita menos esquerda) em $2, 2, 2, 7, 7$. O que aparece?

> [!resposta] Ver a resolução
>
> Em cada parada, faça direita menos esquerda.
>
> $2 - 2 = 0$, $\ 2 - 2 = 0$, $\ 7 - 2 = 5$ e $7 - 7 = 0$: $(0, 0, 5, 0)$.
>
> Onde nada muda, dá zero. Só a **borda** sobrou, no lugar em que o 2 vira 7. É como um programa acha contornos em fotos.

## Difícil

**11.** Use convolução para contar os jeitos de dois dados somarem 7.

> [!resposta] Ver a resolução
>
> Cada dado é a lista $(1, 1, 1, 1, 1, 1)$: um jeito para cada face. Somar os dados é juntar os pares de mesma soma, e isso é convolução.
>
> Para o 7: $1 + 6$, $2 + 5$, $3 + 4$, $4 + 3$, $5 + 2$ e $6 + 1$. São **6** jeitos.
>
> A lista toda, das somas de 2 a 12: $(1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1)$.
>
> Prova real: o total é $6 \cdot 6 = 36$, e a soma da lista é 36. A chance do 7 é $\frac{6}{36} = \frac{1}{6}$.

**12.** Simplifique $(A \otimes B)(C \otimes D)$ e ache $(A \otimes B)^{-1}$.

> [!resposta] Ver a resolução
>
> Veja em blocos. O bloco $(i, k)$ de $A \otimes B$ é $a_{ik}B$, e o bloco $(k, j)$ de $C \otimes D$ é $c_{kj}D$. Multiplique e some em $k$:
>
> $$
> \sum_k a_{ik}c_{kj}\,BD = (AC)_{ij}\,BD
> $$
>
> Isso é o bloco de $(AC) \otimes (BD)$: cada um cuida do seu.
>
> **Inversa:** use a regra com $C = A^{-1}$ e $D = B^{-1}$. Dá $(AA^{-1}) \otimes (BB^{-1}) = I \otimes I = I$.
>
> Então a inversa é $A^{-1} \otimes B^{-1}$, na **mesma** ordem.

**13.** Escreva a matriz que faz a convolução de 3 números com $(1, 2, 1)$.

> [!resposta] Ver a resolução
>
> Entrar com $(1, 0, 0)$ devolve o filtro na casa 1. Entrar com $(0, 1, 0)$ devolve o filtro uma casa abaixo, e com $(0, 0, 1)$, duas abaixo. Essas são as colunas:
>
> $$
> \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 1 & 2 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{pmatrix}
> $$
>
> Teste com $(1, 1, 1)$: $(1, 3, 4, 3, 1)$, que é a soma das três cópias.
>
> As diagonais são constantes. Chama-se matriz de Toeplitz.

**14.** O borrão $\begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 2 & 1 \end{pmatrix}$ custa 9 contas por pixel. Como fazer com 6?

> [!resposta] Ver a resolução
>
> A linha do meio é o dobro da de cima, e a de baixo é igual a ela: posto 1. Então é coluna vezes linha:
>
> $$
> \begin{pmatrix} 1 \\ 2 \\ 1 \end{pmatrix}\begin{pmatrix} 1 & 2 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 2 & 1 \end{pmatrix}
> $$
>
> Passe primeiro a linha $(1, 2, 1)$ na horizontal: 3 contas por pixel. Depois a coluna na vertical: mais 3. Total: **6**, no lugar de 9.
>
> Com um borrão $21 \times 21$: $21 + 21 = 42$, em vez de $21^2 = 441$. Dez vezes menos.

**15.** Faça a convolução **circular** de $(1, 2, 3, 4)$ com $(0, 1, 0, 0)$.

> [!resposta] Ver a resolução
>
> O filtro $(0, 1, 0, 0)$ tem o 1 na segunda posição: solta cada cópia uma casa adiante. Cada número anda uma casa para a direita.
>
> O 1 vai para a casa 2, o 2 para a 3, o 3 para a 4. O 4 sairia, mas a conta é circular: ele volta para a casa 1.
>
> $(4, 1, 2, 3)$.

## Muito difícil

**16.** Empilhe as colunas de $X$ em um vetor. Mostre que $AXB$ vira $(B^T \otimes A)$ vezes ele. Quando $AX + XB = C$ tem uma só solução?

> [!resposta] Ver a resolução
>
> Chame as colunas de $X$ de $\vec{x}_1, \vec{x}_2, \ldots$ A coluna $j$ de $XB$ é $\sum_k b_{kj}\vec{x}_k$. Com $A$ na frente:
>
> $$
> \text{coluna } j \text{ de } AXB = \sum_k b_{kj}\,A\vec{x}_k
> $$
>
> No vetor empilhado, isso é uma matriz de blocos em que o bloco $(j, k)$ é $b_{kj}A$. Os índices de $b$ estão trocados: é $B^T \otimes A$.
>
> **Equação.** $AX = AXI$ vira $I \otimes A$, e $XB = IXB$ vira $B^T \otimes I$. Fica um sistema comum, com matriz $I \otimes A + B^T \otimes I$.
>
> Os autovalores dela são todas as somas $\lambda_i + \mu_j$, de um autovalor de $A$ com um de $B$.
>
> Há uma só solução quando o zero não é autovalor: quando **nenhuma soma $\lambda_i + \mu_j$ é zero**.
>
> Exemplo $1 \times 1$: $ax + xb = c$ dá $x = \frac{c}{a + b}$, e pede $a + b \ne 0$.

**17.** $A$ e $B$ são simétricas sem autovalor negativo. Mostre que $A \odot B$ também não tem.

> [!resposta] Ver a resolução
>
> Uma simétrica sem autovalor negativo é soma de peças $\vec{u}\vec{u}^{\,T}$ (cada autovetor, com a raiz do autovalor dentro). Escreva $A = \sum \vec{u}_i\vec{u}_i^{\,T}$ e $B = \sum \vec{v}_j\vec{v}_j^{\,T}$.
>
> O Hadamard distribui na soma, então olhe uma peça. A casa $(p, q)$ é:
>
> $$
> (u_pu_q)(v_pv_q) = (u_pv_p)(u_qv_q)
> $$
>
> Com $\vec{w} = \vec{u} \odot \vec{v}$, isso é $\vec{w}\vec{w}^{\,T}$. Logo $A \odot B$ é soma de peças $\vec{w}\vec{w}^{\,T}$.
>
> Cada uma dá $\vec{x}^{\,T}\vec{w}\vec{w}^{\,T}\vec{x} = (\vec{w} \cdot \vec{x})^2 \ge 0$. A soma também não fica negativa, e não há autovalor negativo. É o teorema de Schur.
>
> Com o produto comum falha: $AB$ nem precisa ser simétrica.

**18.** Um sinal passou por $(1, 1)$ e virou $(1, 3, 5, 3)$. Recupere-o. Por que desborrar uma foto com chuvisco é tão difícil?

> [!resposta] Ver a resolução
>
> O borrão diz: $x_1 = 1$, $\ x_1 + x_2 = 3$, $\ x_2 + x_3 = 5$ e $x_3 = 3$. Vá em ordem.
>
> $x_1 = 1$. $\ x_2 = 3 - 1 = 2$. $\ x_3 = 5 - 2 = 3$. A última confere: $3 = 3$. O sinal era $(1, 2, 3)$.
>
> **Com chuvisco.** Suponha que o primeiro número chegue como $1,1$. Então $x_2 = 1,9$, $x_3 = 3,1$, e daí por diante o erro $\pm 0,1$ nunca some.
>
> Pior: o sinal $1, -1, 1, -1, \ldots$ vira quase zero depois do borrão. Desfazer é **dividir** por quase zero, e o chuvisco explode junto.

**19.** A matriz circular de primeira linha $(2, -1, 0, -1)$ liga 4 pontos em roda. Ache os autovalores sem polinômio.

> [!resposta] Ver a resolução
>
> Uma matriz circular é uma convolução circular, e as ondas de Fourier são autovetores dela. Ache o autovalor aplicando a primeira linha na onda $(1, w, w^2, w^3)$, com $w = e^{2\pi ik/4}$:
>
> $$
> \lambda_k = 2 - w - w^3
> $$
>
> Como $w^3 = w^{-1}$, $w + w^{-1} = 2\cos\frac{2\pi k}{4}$. Então $\lambda_k = 2 - 2\cos\frac{2\pi k}{4}$.
>
> $k = 0$: $2 - 2 = 0$. $\ k = 1$: $2 - 0 = 2$. $\ k = 2$: $2 + 2 = 4$. $\ k = 3$: $2 - 0 = 2$.
>
> Autovalores: **0, 2, 4 e 2**. Prova real: a soma é 8, igual ao traço, $2 + 2 + 2 + 2$.

**20.** Seja $H = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$. Mostre que as linhas de $H \otimes H$ são perpendiculares. Como isso ajuda a pesar 4 objetos em uma balança de dois pratos?

> [!resposta] Ver a resolução
>
> Multiplique pela transposta. A casa $(i, j)$ é a linha $i$ vezes a linha $j$. Com a regra do exercício 12:
>
> $$
> (H \otimes H)(H \otimes H)^T = (HH^T) \otimes (HH^T)
> $$
>
> $HH^T = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} = 2I$, e $2I \otimes 2I = 4I$. Fora da diagonal tudo é zero: linhas **perpendiculares**.
>
> **Balança.** As linhas são $(1, 1, 1, 1)$, $(1, -1, 1, -1)$, $(1, 1, -1, -1)$ e $(1, -1, -1, 1)$. Em cada pesagem, ponha no prato $+$ quem tem 1 e no $-$ quem tem $-1$.
>
> Para achar um objeto, some as 4 leituras com os sinais da coluna dele e divida por 4: os outros cancelam.
>
> Cada peso vira a média de 4 leituras. A variância do erro cai para $\frac{4}{16} = \frac{1}{4}$, com o mesmo número de pesagens que medir um por um.

## Errou algum? Volte aqui

- **1, 5 e 17:** [Produto de Hadamard](/conceitos/produto-de-hadamard)
- **2, 3, 6, 9, 12, 16 e 20:** [Produto de Kronecker](/conceitos/produto-de-kronecker)
- **4, 7, 8, 10, 11, 13, 14, 15, 18 e 19:** [Convolução como matriz](/conceitos/convolucao-como-matriz)
