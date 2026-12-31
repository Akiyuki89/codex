> [!analogia] A arrumação da casa
>
> Arrumar a casa inteira de uma vez cansa. Melhor passar por cada cômodo ajeitando um pouco e **repetir a volta**: em poucas voltas está bom. Com um milhão de equações é igual. Ninguém escalona tudo; acerta-se uma letra por vez, olhando as vizinhas, até parar de mudar.

## Fácil

**1.** Dê um passo de Jacobi em $4x + y = 9$ e $x + 3y = 5$, a partir de $(0, 0)$.

> [!resposta] Ver a resolução
>
> $x = \frac{9}{4} = 2,25$ e $y = \frac{5}{3} \approx 1,67$.

**2.** Dá para garantir que Jacobi converge nesse sistema?

> [!resposta] Ver a resolução
>
> $4 > 1$ e $3 > 1$: diagonal dominante. **Sim.**

**3.** Uma matriz $1000 \times 1000$ só tem números na diagonal e nas duas ao lado. Quantos são?

> [!resposta] Ver a resolução
>
> $1000 + 999 + 999 = 2998$, de um milhão de casas.

**4.** Quantas multiplicações custa $(10 \times 20)(20 \times 5)$?

> [!resposta] Ver a resolução
>
> $10 \cdot 20 \cdot 5 = 1000$

**5.** Em conta exata, em quantos passos o gradiente conjugado resolve um sistema de 50 letras?

> [!resposta] Ver a resolução
>
> No máximo **50**. Na prática, costuma chegar perto bem antes.

## Médio

**6.** Dê o segundo passo de Jacobi no exercício 1. A resposta é $(2, 1)$.

> [!resposta] Ver a resolução
>
> $x = \frac{9 - 1,667}{4} \approx 1,833$ e $y = \frac{5 - 2,25}{3} \approx 0,917$.

**7.** Dê dois passos de Gauss-Seidel no mesmo sistema.

> [!resposta] Ver a resolução
>
> Use o valor novo logo: $x = 2,25$ e $y = \frac{5 - 2,25}{3} \approx 0,917$.
>
> $x = \frac{9 - 0,917}{4} \approx 2,021$ e $y \approx 0,993$.
>
> Bem mais perto que Jacobi, com o mesmo trabalho.

**8.** $A$ é $50 \times 2$, $B$ é $2 \times 50$ e $C$ é $50 \times 1$. Em que ordem calcular $ABC$?

> [!resposta] Ver a resolução
>
> $(AB)C$: $5000 + 2500 = 7500$.
>
> $A(BC)$: $100 + 100 = 200$. Quase **40 vezes** menos, com o mesmo resultado.

**9.** Guarde $\begin{pmatrix} 5 & 0 & 0 \\ 0 & 0 & 8 \\ 0 & 3 & 0 \end{pmatrix}$ só com os números que importam.

> [!resposta] Ver a resolução
>
> Fichas (linha, coluna, valor): $(1, 1, 5)$, $(2, 3, 8)$, $(3, 2, 3)$.
>
> Três fichas em vez de nove casas.

**10.** Cada volta de um método divide o erro por 2. Quantas para ir de 1 a $10^{-6}$?

> [!resposta] Ver a resolução
>
> $2^k > 10^6$: **20** voltas.

## Difícil

**11.** Dê um passo de descida em $\begin{pmatrix} 2 & 0 \\ 0 & 8 \end{pmatrix}\vec{x} = (2, 8)$, a partir da origem, com o melhor tamanho de passo.

> [!resposta] Ver a resolução
>
> Direção: o resíduo $\vec{r} = (2, 8)$.
>
> $\alpha = \frac{\vec{r} \cdot \vec{r}}{\vec{r} \cdot A\vec{r}} = \frac{68}{8 + 512} \approx 0,131$.
>
> $(0,26;\ 1,05)$. A segunda casa está quase certa; a primeira, longe de 1.

**12.** Por quanto o erro de Jacobi cai a cada passo no exercício 1?

> [!resposta] Ver a resolução
>
> A matriz dos passos é $\begin{pmatrix} 0 & -\frac{1}{4} \\ -\frac{1}{3} & 0 \end{pmatrix}$, com $\lambda^2 = \frac{1}{12}$.
>
> $\lvert \lambda \rvert \approx 0,29$: cai para menos de um terço por passo.
>
> Em Gauss-Seidel é $\frac{1}{12} \approx 0,083$: o **quadrado**. Um passo dele vale dois.

**13.** Uma matriz cheia de $10^6 \times 10^6$, com 8 bytes por número. Quanta memória? E se tiver 5 números por linha?

> [!resposta] Ver a resolução
>
> $8 \cdot 10^{12}$ bytes: **8 terabytes**.
>
> Esparsa: 5 milhões de fichas, menos de 100 megabytes. Cabe no celular.

**14.** Uma matriz tem números só na diagonal, na primeira linha e na primeira coluna (uma flecha). O que acontece ao escalonar? E se você inverter a ordem das letras?

> [!resposta] Ver a resolução
>
> Zerar a primeira coluna soma a primeira linha em todas: enche **tudo**.
>
> Na ordem inversa, a flecha aponta para baixo: cada passo mexe só na última linha. Não enche nada.
>
> Reordenar antes pode mudar horas em segundos.

**15.** Strassen usa 7 multiplicações de blocos em vez de 8. Que fração das contas sobra em $1024 \times 1024$, dividindo até o fim?

> [!resposta] Ver a resolução
>
> São 10 divisões ao meio: $\left(\frac{7}{8}\right)^{10} \approx 0,26$. Um quarto das multiplicações.

## Muito difícil

**16.** Resolva $\begin{pmatrix} 4 & 1 \\ 1 & 3 \end{pmatrix}\vec{x} = (1, 2)$ com os dois passos do gradiente conjugado, a partir de zero.

> [!resposta] Ver a resolução
>
> $\vec{r} = \vec{p} = (1, 2)$, $A\vec{p} = (6, 7)$ e $\alpha = \frac{5}{20} = \frac{1}{4}$: $\vec{x} = \left(\frac{1}{4}, \frac{1}{2}\right)$.
>
> Novo $\vec{r} = \left(-\frac{1}{2}, \frac{1}{4}\right)$. $\beta = \frac{5/16}{5} = \frac{1}{16}$, e $\vec{p} = \left(-\frac{7}{16}, \frac{3}{8}\right)$.
>
> $\alpha = \frac{4}{11}$: $\vec{x} = \left(\frac{1}{11}, \frac{7}{11}\right)$. **Exato** em dois passos.

**17.** A descida simples precisa de cerca de $\kappa$ passos, e o gradiente conjugado, de $\sqrt{\kappa}$. Quanto se ganha com $\kappa = 10^4$? De onde vem a vantagem?

> [!resposta] Ver a resolução
>
> Uns 100 passos no lugar de 10.000.
>
> A descida esquece o que já fez e ziguezagueia no vale estreito.
>
> O conjugado escolhe direções que **não estragam** o que já foi acertado: cada passo resolve de vez uma direção.

**18.** Alguém diz que $AB = C$, com matrizes $n \times n$. Confira muito mais rápido do que multiplicando.

> [!resposta] Ver a resolução
>
> Sorteie $\vec{r}$ de zeros e uns e compare $A(B\vec{r})$ com $C\vec{r}$: três contas de $n^2$.
>
> Se $AB \ne C$, alguma linha da diferença não é zero, e pelo menos metade dos $\vec{r}$ a denuncia.
>
> Repita 20 vezes: a chance de ser enganado é menor que uma em um milhão. É o teste de Freivalds.

**19.** No PageRank, a matriz é $0,85S + \frac{0,15}{n}J$, com $S$ esparsa e $J$ toda de 1. Ela é cheia. Como multiplicar sem montá-la?

> [!resposta] Ver a resolução
>
> $J\vec{x}$ é a soma das casas de $\vec{x}$, repetida.
>
> Então $0,85(S\vec{x}) + \frac{0,15}{n}(\text{soma})$: uma conta esparsa e um número somado em todas.
>
> Muitas matrizes “cheias” são esparsa mais algo simples. Não monte: **aplique**.

**20.** Multiplicar dois polinômios de um milhão de termos pela escola custa $10^{12}$ contas. Como a transformada de Fourier faz com menos de $10^9$?

> [!resposta] Ver a resolução
>
> Multiplicar polinômios é uma convolução. No mundo das frequências, ela vira multiplicação **casa a casa**.
>
> Vá para lá, multiplique, volte: três transformadas rápidas de cerca de $n\log_2 n \approx 2 \cdot 10^7$ passos cada.
>
> É a mesma ideia da diagonalização: na base certa, a matriz cheia vira diagonal.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 10 e 12:** [Métodos iterativos: Jacobi e Gauss-Seidel](/conceitos/metodos-iterativos-para-sistemas)
- **5, 11, 16 e 17:** [Gradiente conjugado](/conceitos/gradiente-conjugado)
- **3, 9, 13, 14 e 19:** [Matrizes esparsas](/conceitos/matrizes-esparsas)
- **4, 8, 15, 18 e 20:** [Multiplicar matrizes mais rápido](/conceitos/multiplicar-matrizes-mais-rapido)
