> [!analogia] O armário de gavetas
>
> Um número é um papel. Uma **lista** de papéis é uma gaveta, uma **tabela** é um móvel de gavetas, uma sala de móveis tem três endereços: móvel, gaveta, posição. Tensor é isso: uma coleção em que você precisa de vários números para achar um papel. O número de endereços é a ordem.

## Um exercício feito do começo ao fim

Uma conta com índices que não está na lista: **calcule $y_i = A_{ij}x_j$ com $A = \begin{pmatrix} 2 & 1 \\ 0 & 3 \end{pmatrix}$ e $x = (4, 5)$.** Índice que se repete é índice que se soma.

```conta
Somar no índice repetido
y_i = A_{i1}x_1 + A_{i2}x_2 | o $j$ aparece duas vezes: some com $j = 1$ e $j = 2$
y_1 = A_{11}x_1 + A_{12}x_2 | o $i$ aparece uma vez só: ele fica livre, e dá uma conta para cada valor
y_1 = 2 \cdot 4 + 1 \cdot 5 = 13 | troque pelos números da linha 1
y_2 = 0 \cdot 4 + 3 \cdot 5 = 15 | o mesmo com $i = 2$
y = (13, 15) | é a matriz vezes o vetor, escrita com índices
```

## Fácil

**1.** Um vídeo colorido é um tensor de que ordem?

> [!resposta] Ver a resolução
>
> Conte quantos endereços são precisos para achar um número do vídeo.
>
> Em que quadro? Em que linha? Em que coluna? Qual das três cores? São quatro perguntas: ordem **4**.

**2.** Quantos números tem um tensor $2 \times 2 \times 3$?

> [!resposta] Ver a resolução
>
> Cada índice se escolhe sem depender dos outros, então multiplique: $2 \cdot 2 \cdot 3 = 12$ números.
>
> São duas tabelas de $2 \times 3$, com 6 em cada.

**3.** Calcule $a_ib_i$ com $a = (1, 2, 3)$ e $b = (4, 5, 6)$.

> [!resposta] Ver a resolução
>
> O índice $i$ se repete, então some com $i = 1, 2, 3$:
>
> $$
> a_1b_1 + a_2b_2 + a_3b_3
> $$
>
> $1 \cdot 4 + 2 \cdot 5 + 3 \cdot 6 = 4 + 10 + 18 = 32$. É o produto escalar.

**4.** O que é $A_{ij}x_j$?

> [!resposta] Ver a resolução
>
> O $j$ se repete: soma. O $i$ aparece uma vez: fica livre.
>
> Para cada linha $i$, a conta é $A_{i1}x_1 + A_{i2}x_2 + \cdots$, a linha $i$ vezes o vetor. Uma lista de números com índice $i$: o vetor $A\vec{x}$.

**5.** Calcule $(1, 0) \otimes (0, 1)$ como matriz.

> [!resposta] Ver a resolução
>
> A casa $(i, j)$ é $u_iv_j$, o número $i$ do primeiro vezes o número $j$ do segundo.
>
> Linha 1: $1 \cdot 0 = 0$ e $1 \cdot 1 = 1$. Linha 2: $0 \cdot 0 = 0$ e $0 \cdot 1 = 0$.
>
> $$
> \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}
> $$

## Médio

**6.** Calcule $A_{ij}B_{ij}$ para $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e $B = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$. E o que é $A_{ik}B_{kj}$?

> [!resposta] Ver a resolução
>
> Em $A_{ij}B_{ij}$, o $i$ e o $j$ se repetem, e os dois somam: casa com casa, e tudo junto.
>
> $1 \cdot 1 + 2 \cdot 1 + 3 \cdot 1 + 4 \cdot 1 = 10$. Sobrou um número, sem índice livre.
>
> Em $A_{ik}B_{kj}$, só o $k$ se repete. Ficam livres $i$ e $j$: linha $i$ de $A$ vezes coluna $j$ de $B$. É o produto de matrizes, $AB$.

**7.** O que há de errado em $A_{ij}x_j = y_j$?

> [!resposta] Ver a resolução
>
> À esquerda, o $j$ soma e some. Sobra o $i$: o resultado tem uma casa para cada $i$.
>
> À direita, o índice livre é $j$. Os dois lados falam de casas diferentes.
>
> Os índices **livres** têm de ser iguais. O certo é $A_{ij}x_j = y_i$.

**8.** Quais destas são produto de dois vetores: $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ e $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Produto de dois vetores tem todas as linhas múltiplas de uma só: posto 1.
>
> Primeira: a linha 2 é o dobro da linha 1. **É**: $(1, 2) \otimes (1, 2)$, com $1 \cdot 2 = 2$ e $2 \cdot 2 = 4$.
>
> Segunda: as linhas $(1, 0)$ e $(0, 1)$ não são múltiplas. Posto 2: **não** é.

**9.** Simplifique $\delta_{ij}a_j$ e $\delta_{ij}\delta_{ij}$, em 3 dimensões.

> [!resposta] Ver a resolução
>
> $\delta_{ij}$ vale 1 se $i = j$ e 0 se não.
>
> Na soma $\delta_{ij}a_j$, só sobra a parcela com $j = i$: dá $a_i$. O delta trocou um índice pelo outro.
>
> Em $\delta_{ij}\delta_{ij}$ somam os dois índices: são 9 parcelas, e só as 3 da diagonal valem 1. Dá $1 + 1 + 1 = 3$, a dimensão.

**10.** $T_{ijk} = i + j + k$, com índices 1 e 2. Quanto é $T_{121}$? E a soma em $k$?

> [!resposta] Ver a resolução
>
> Troque os índices: $T_{121} = 1 + 2 + 1 = 4$.
>
> Somar em $k$ é juntar $k = 1$ e $k = 2$:
>
> $$
> (i + j + 1) + (i + j + 2) = 2(i + j) + 3
> $$
>
> Sobram $i$ e $j$: uma matriz. Casa $(1, 1)$: $2 \cdot 2 + 3 = 7$. Casas $(1, 2)$ e $(2, 1)$: $2 \cdot 3 + 3 = 9$. Casa $(2, 2)$: $2 \cdot 4 + 3 = 11$.
>
> $$
> \begin{pmatrix} 7 & 9 \\ 9 & 11 \end{pmatrix}
> $$

## Difícil

**11.** $\varepsilon_{ijk}$ vale 1 em $123$, $231$, $312$, vale $-1$ em $132$, $213$, $321$, e 0 com índice repetido. Escreva a primeira casa de $c_i = \varepsilon_{ijk}a_jb_k$.

> [!resposta] Ver a resolução
>
> A casa 1 tem $i = 1$. O $\varepsilon$ com índice repetido é zero, então $j$ e $k$ não podem ser 1 nem iguais. Sobram $(2, 3)$ e $(3, 2)$.
>
> $\varepsilon_{123} = 1$ dá $+a_2b_3$. $\ \varepsilon_{132} = -1$ dá $-a_3b_2$.
>
> $$
> c_1 = a_2b_3 - a_3b_2
> $$
>
> É a primeira casa do **produto vetorial**. As outras saem igual, com a fila andando.

**12.** Quanto vale $\varepsilon_{ijk}\varepsilon_{ijk}$?

> [!resposta] Ver a resolução
>
> São $3 \cdot 3 \cdot 3 = 27$ parcelas, cada uma é uma casa ao quadrado.
>
> As casas com índice repetido são zero. Sobram as 6 ordens de $1, 2, 3$: três valem $1$ e três valem $-1$.
>
> Ao quadrado, todas dão 1: $3 \cdot 1 + 3 \cdot 1 =$ **6**.

**13.** Com os eixos girados por $R$, um tensor de ordem 2 vira $T' = RTR^T$. O que não muda?

> [!resposta] Ver a resolução
>
> $R$ é um giro, então $R^TR = I$. No traço, o último fator pode ir para a frente:
>
> $$
> \operatorname{tr}(RTR^T) = \operatorname{tr}(R^TRT) = \operatorname{tr}(T)
> $$
>
> No determinante, $\det R \cdot \det T \cdot \det R^T = \det T$, porque $\det R = 1$.
>
> E $RTR^T - \lambda I = R(T - \lambda I)R^T$, que zera nos mesmos $\lambda$: os **autovalores** não mudam.
>
> O traço, o determinante e os autovalores existem **de verdade**, sem depender de como você pôs os eixos.

**14.** $\vec{u} \otimes \vec{v}$ é igual a $\vec{v} \otimes \vec{u}$?

> [!resposta] Ver a resolução
>
> Em casas, o primeiro é $u_iv_j$ e o segundo é $v_iu_j$. Trocar $i$ com $j$ em um dá o outro: são **transpostas**.
>
> Exemplo: $(1, 0) \otimes (0, 1) = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ e $(0, 1) \otimes (1, 0) = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix}$. Diferentes.
>
> Serem iguais pede $u_iv_j = v_iu_j$ para todo $i$ e $j$, isto é, $\frac{u_i}{v_i} = \frac{u_j}{v_j}$: vetores **paralelos**.

**15.** Mostre que, em $M_{ij} = a_ib_j$, todo quadradinho $\begin{vmatrix} M_{ij} & M_{il} \\ M_{kj} & M_{kl} \end{vmatrix}$ dá zero.

> [!resposta] Ver a resolução
>
> Troque cada casa pelo produto e abra o $2 \times 2$:
>
> $$
> (a_ib_j)(a_kb_l) - (a_ib_l)(a_kb_j)
> $$
>
> Os quatro fatores são os mesmos nos dois termos, $a_i, a_k, b_j, b_l$, em outra ordem. A diferença é **zero**.
>
> Exemplo: $(1, 2) \otimes (3, 5) = \begin{pmatrix} 3 & 5 \\ 6 & 10 \end{pmatrix}$, e $30 - 30 = 0$.
>
> É o teste rápido de independência em uma tabela de probabilidades.

## Muito difícil

**16.** Use $\varepsilon_{ijk}\varepsilon_{ilm} = \delta_{jl}\delta_{km} - \delta_{jm}\delta_{kl}$ para abrir $\vec{a} \times (\vec{b} \times \vec{c})$.

> [!resposta] Ver a resolução
>
> Chame $\vec{d} = \vec{b} \times \vec{c}$, com $d_i = \varepsilon_{ilm}b_lc_m$. A casa $k$ de $\vec{a} \times \vec{d}$ é $\varepsilon_{kji}a_jd_i$:
>
> $$
> \varepsilon_{kji}\varepsilon_{ilm}\,a_jb_lc_m
> $$
>
> Girar a fila dos índices não muda o sinal: $\varepsilon_{kji} = \varepsilon_{ikj}$. Agora a identidade serve, com $j \to k$ e $k \to j$:
>
> $$
> (\delta_{kl}\delta_{jm} - \delta_{km}\delta_{jl})\,a_jb_lc_m
> $$
>
> Cada delta troca um índice. No primeiro termo, $l$ vira $k$ e $m$ vira $j$: $b_k(a_jc_j)$. No segundo, $m$ vira $k$ e $l$ vira $j$: $c_k(a_jb_j)$.
>
> Os parênteses são produtos escalares:
>
> $$
> \vec{b}(\vec{a} \cdot \vec{c}) - \vec{c}(\vec{a} \cdot \vec{b})
> $$
>
> Saiu sem desenhar nada.

**17.** Duas massas de 1 kg estão em $(1, 1, 0)$ e $(-1, -1, 0)$. O tensor de inércia é $I_{ij} = \sum m(r^2\delta_{ij} - r_ir_j)$. Girando em torno do eixo $x$, o momento angular aponta para o eixo?

> [!resposta] Ver a resolução
>
> As duas massas têm $r^2 = 1 + 1 + 0 = 2$ e os mesmos produtos $r_ir_j$, porque os sinais se cancelam.
>
> Casa $(1, 1)$: $2(2 - 1) = 2$. Casa $(2, 2)$: $2(2 - 1) = 2$. Casa $(3, 3)$: $2(2 - 0) = 4$. Casa $(1, 2)$: $2(0 - 1 \cdot 1) = -2$. As com $z$ são zero.
>
> $$
> I = \begin{pmatrix} 2 & -2 & 0 \\ -2 & 2 & 0 \\ 0 & 0 & 4 \end{pmatrix}
> $$
>
> Girar em torno de $x$: $I(1, 0, 0) = (2, -2, 0)$. Isso **não** aponta para $(1, 0, 0)$. O haltere torto puxa o eixo, e a roda treme.
>
> Sem tremor, o resultado tem de ser múltiplo da entrada: são os autovetores. $(1, 1, 0) \to (0, 0, 0)$, $\ (1, -1, 0) \to (4, -4, 0)$ e $(0, 0, 1) \to (0, 0, 4)$. Balancear um pneu é isso.

**18.** Um tensor $100 \times 100 \times 100$ é soma de 5 produtos $\vec{a} \otimes \vec{b} \otimes \vec{c}$. Quanto se economiza?

> [!resposta] Ver a resolução
>
> Cheio: $100 \cdot 100 \cdot 100 = 1.000.000$ de números.
>
> Cada peça $\vec{a} \otimes \vec{b} \otimes \vec{c}$ guarda três listas de 100: 300 números. São 5 peças: $5 \cdot 300 = 1500$.
>
> $$
> \frac{1500}{1.000.000} = 0,0015 = 0,15\%
> $$
>
> É o posto baixo das matrizes, com mais endereços.

**19.** Em uma chapa, a tensão é $\sigma = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$. Que força por área age em um corte de normal $\frac{(1, 1)}{\sqrt{2}}$? Em que direção o puxão é maior?

> [!resposta] Ver a resolução
>
> A força por área é $\sigma\vec{n}$. Com $\vec{n} = \frac{(1, 1)}{\sqrt{2}}$:
>
> $$
> \sigma\vec{n} = \frac{1}{\sqrt{2}}(5 + 2,\ 2 + 2) = \frac{(7, 4)}{\sqrt{2}}
> $$
>
> A parte perpendicular ao corte é o produto com $\vec{n}$: $\frac{7 + 4}{2} = 5,5$.
>
> O maior valor dessa parte é o maior autovalor. Traço 7 e determinante $10 - 4 = 6$: $\lambda = 6$ e $\lambda = 1$.
>
> Com $\lambda = 6$: $-x + 2y = 0$, direção $(2, 1)$. O maior puxão é **6**, e é ali que a chapa racha primeiro.

**20.** Duas moedas quânticas estão no estado $\frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$, em que a casa $ij$ é o peso de “primeira $i$, segunda $j$”. Dá para descrever cada moeda separada?

> [!resposta] Ver a resolução
>
> Separar seria escrever a casa $ij$ como $a_ib_j$, com uma lista para cada moeda. Pelo exercício 15, toda matriz assim tem determinante zero.
>
> Aqui:
>
> $$
> \det\left(\frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}\right) = \frac{1}{\sqrt{2}} \cdot \frac{1}{\sqrt{2}} = \frac{1}{2}
> $$
>
> Não é zero: **não dá** para separar.
>
> Tente na mão. $a_1b_2 = 0$ pede $a_1 = 0$ ou $b_2 = 0$. Mas então $a_1b_1 = 0$ ou $a_2b_2 = 0$, e os dois deveriam ser $\frac{1}{\sqrt{2}}$.
>
> Isso é **emaranhamento**: o par tem estado, e cada uma, sozinha, não. Em álgebra linear, é uma matriz de posto 2.

## Errou algum? Volte aqui

- **1, 2, 10, 13, 17 e 19:** [O que é um tensor](/conceitos/o-que-e-um-tensor)
- **3, 4, 6, 7, 9, 11, 12 e 16:** [Notação de Einstein](/conceitos/notacao-de-einstein)
- **5, 8, 14, 15, 18 e 20:** [Produto tensorial](/conceitos/produto-tensorial)
