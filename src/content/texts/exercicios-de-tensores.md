> [!analogia] O armário de gavetas
>
> Um número é um papel. Uma **lista** de papéis é uma gaveta, uma **tabela** é um móvel de gavetas, uma sala de móveis tem três endereços: móvel, gaveta, posição. Tensor é isso: uma coleção em que você precisa de vários números para achar um papel. O número de endereços é a ordem.

## Fácil

**1.** Um vídeo colorido é um tensor de que ordem?

> [!resposta] Ver a resolução
>
> Quadro, altura, largura e cor: ordem **4**.

**2.** Quantos números tem um tensor $2 \times 2 \times 3$?

> [!resposta] Ver a resolução
>
> $2 \cdot 2 \cdot 3 = 12$

**3.** Calcule $a_ib_i$ com $a = (1, 2, 3)$ e $b = (4, 5, 6)$.

> [!resposta] Ver a resolução
>
> O índice se repete: some. $4 + 10 + 18 = 32$.

**4.** O que é $A_{ij}x_j$?

> [!resposta] Ver a resolução
>
> Soma em $j$, sobra $i$: a matriz vezes o vetor, $A\vec{x}$.

**5.** Calcule $(1, 0) \otimes (0, 1)$ como matriz.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$

## Médio

**6.** Calcule $A_{ij}B_{ij}$ para $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e $B = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$. E o que é $A_{ik}B_{kj}$?

> [!resposta] Ver a resolução
>
> Os dois índices somam: $1 + 2 + 3 + 4 = 10$.
>
> O outro é o produto de matrizes, $AB$.

**7.** O que há de errado em $A_{ij}x_j = y_j$?

> [!resposta] Ver a resolução
>
> À esquerda sobra o índice $i$; à direita, o $j$. Os índices **livres** têm de ser iguais.
>
> O certo é $A_{ij}x_j = y_i$.

**8.** Quais destas são produto de dois vetores: $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ e $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> A primeira: $(1, 2) \otimes (1, 2)$, posto 1.
>
> A segunda tem posto 2: **não** é.

**9.** Simplifique $\delta_{ij}a_j$ e $\delta_{ij}\delta_{ij}$, em 3 dimensões.

> [!resposta] Ver a resolução
>
> O delta troca um índice pelo outro: $a_i$.
>
> $\delta_{ii} = 1 + 1 + 1 = 3$.

**10.** $T_{ijk} = i + j + k$, com índices 1 e 2. Quanto é $T_{121}$? E a soma em $k$?

> [!resposta] Ver a resolução
>
> $1 + 2 + 1 = 4$.
>
> $T_{ij1} + T_{ij2} = 2(i + j) + 3$, uma matriz: $\begin{pmatrix} 7 & 9 \\ 9 & 11 \end{pmatrix}$.

## Difícil

**11.** $\varepsilon_{ijk}$ vale 1 em $123$, $231$, $312$, vale $-1$ em $132$, $213$, $321$, e 0 com índice repetido. Escreva a primeira casa de $c_i = \varepsilon_{ijk}a_jb_k$.

> [!resposta] Ver a resolução
>
> Só sobram $\varepsilon_{123} = 1$ e $\varepsilon_{132} = -1$: $c_1 = a_2b_3 - a_3b_2$.
>
> É o **produto vetorial**.

**12.** Quanto vale $\varepsilon_{ijk}\varepsilon_{ijk}$?

> [!resposta] Ver a resolução
>
> Seis casas não nulas, cada uma ao quadrado: **6**.

**13.** Com os eixos girados por $R$, um tensor de ordem 2 vira $T' = RTR^T$. O que não muda?

> [!resposta] Ver a resolução
>
> $\operatorname{tr}(RTR^T) = \operatorname{tr}(T)$, porque $R^TR = I$. O determinante e os autovalores também não mudam.
>
> São as coisas que existem **de verdade**, sem depender de como você pôs os eixos.

**14.** $\vec{u} \otimes \vec{v}$ é igual a $\vec{v} \otimes \vec{u}$?

> [!resposta] Ver a resolução
>
> Em casas: $u_iv_j$ contra $v_iu_j$. Uma é a **transposta** da outra.
>
> Iguais só quando os vetores são paralelos.

**15.** Mostre que, em $M_{ij} = a_ib_j$, todo quadradinho $\begin{vmatrix} M_{ij} & M_{il} \\ M_{kj} & M_{kl} \end{vmatrix}$ dá zero.

> [!resposta] Ver a resolução
>
> $a_ib_ja_kb_l - a_ib_la_kb_j = 0$: os mesmos quatro fatores, em outra ordem.
>
> É o teste rápido de independência em uma tabela de probabilidades.

## Muito difícil

**16.** Use $\varepsilon_{ijk}\varepsilon_{ilm} = \delta_{jl}\delta_{km} - \delta_{jm}\delta_{kl}$ para abrir $\vec{a} \times (\vec{b} \times \vec{c})$.

> [!resposta] Ver a resolução
>
> Casa $k$: $\varepsilon_{kji}\,a_j\,\varepsilon_{ilm}b_lc_m = \varepsilon_{ikj}\varepsilon_{ilm}\,a_jb_lc_m$.
>
> $= (\delta_{kl}\delta_{jm} - \delta_{km}\delta_{jl})\,a_jb_lc_m = b_k(a_mc_m) - c_k(a_lb_l)$.
>
> $\vec{b}(\vec{a} \cdot \vec{c}) - \vec{c}(\vec{a} \cdot \vec{b})$, sem desenhar nada.

**17.** Duas massas de 1 kg estão em $(1, 1, 0)$ e $(-1, -1, 0)$. O tensor de inércia é $I_{ij} = \sum m(r^2\delta_{ij} - r_ir_j)$. Girando em torno do eixo $x$, o momento angular aponta para o eixo?

> [!resposta] Ver a resolução
>
> $r^2 = 2$: $I = \begin{pmatrix} 2 & -2 & 0 \\ -2 & 2 & 0 \\ 0 & 0 & 4 \end{pmatrix}$.
>
> $I(1, 0, 0) = (2, -2, 0)$: **não**. O haltere torto puxa o eixo, e a roda treme.
>
> Os autovetores, $(1, 1, 0)$, $(1, -1, 0)$ e $(0, 0, 1)$, são os giros sem tremor. Balancear um pneu é isso.

**18.** Um tensor $100 \times 100 \times 100$ é soma de 5 produtos $\vec{a} \otimes \vec{b} \otimes \vec{c}$. Quanto se economiza?

> [!resposta] Ver a resolução
>
> Cheio: um milhão de números.
>
> Em peças: $5 \cdot 300 = 1500$.
>
> **0,15%** do tamanho. É o posto baixo das matrizes, com mais endereços.

**19.** Em uma chapa, a tensão é $\sigma = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$. Que força por área age em um corte de normal $\frac{(1, 1)}{\sqrt{2}}$? Em que direção o puxão é maior?

> [!resposta] Ver a resolução
>
> $\sigma\vec{n} = \frac{(7, 4)}{\sqrt{2}}$. A parte perpendicular ao corte: $\frac{7 + 4}{2} = 5,5$.
>
> O maior puxão é o maior autovalor, **6**, na direção $(2, 1)$.
>
> É ali que a chapa racha primeiro.

**20.** Duas moedas quânticas estão no estado $\frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$, em que a casa $ij$ é o peso de “primeira $i$, segunda $j$”. Dá para descrever cada moeda separada?

> [!resposta] Ver a resolução
>
> Separadas seria $a_ib_j$, um produto tensorial, com determinante zero.
>
> O determinante aqui é $\frac{1}{2}$: **não dá**.
>
> Isso é **emaranhamento**: o par tem estado, e cada uma, sozinha, não. Em álgebra linear, é só uma matriz de posto 2.

## Errou algum? Volte aqui

- **1, 2, 10, 13, 17 e 19:** [O que é um tensor](/conceitos/o-que-e-um-tensor)
- **3, 4, 6, 7, 9, 11, 12 e 16:** [Notação de Einstein](/conceitos/notacao-de-einstein)
- **5, 8, 14, 15, 18 e 20:** [Produto tensorial](/conceitos/produto-tensorial)
