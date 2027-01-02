> [!analogia] O moedor de café
>
> Uma matriz é uma máquina. O **espaço coluna** é tudo que pode sair dela. O **núcleo** é tudo que entra e some sem deixar rastro. O teorema do posto é a conta da máquina: o que entrou é o que saiu mais o que sumiu, em número de dimensões.

## Um exercício feito do começo ao fim

Uma matriz que não está na lista: **ache o posto, o núcleo e uma base do espaço coluna de $A = \begin{pmatrix} 1 & 2 & 4 \\ 2 & 5 & 9 \end{pmatrix}$**.

```conta
Escalonar uma vez, responder três perguntas
\begin{pmatrix} 1 & 2 & 4 \\ 0 & 1 & 1 \end{pmatrix} | $L_2 - 2L_1$: $5 - 4 = 1$ e $9 - 8 = 1$
\text{posto } 2 | há dois pivôs, nas colunas 1 e 2
\text{nulidade} = 3 - 2 = 1 | colunas menos posto: uma letra livre, $z = t$
y = -t | a segunda linha diz $y + z = 0$
x = -2y - 4z = 2t - 4t = -2t | a primeira linha diz $x + 2y + 4z = 0$
\text{núcleo: } t\,(-2, -1, 1) | a reta de tudo que a máquina faz sumir
2 \cdot (-2) + 5 \cdot (-1) + 9 = 0 | prova real na segunda linha original
\text{coluna: } (1, 2) \text{ e } (2, 5) | as colunas dos pivôs, copiadas da matriz **original**
```

## Fácil

**1.** Qual é o espaço coluna de $\begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 0 & 0 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> O espaço coluna é o conjunto das misturas das colunas:
>
> $$
> aM[1; 0; 0] + bM[0; 1; 0] = \begin{pmatrix} a \\ b \\ 0 \end{pmatrix}
> $$
>
> Com $a$ e $b$ livres, aparece todo ponto de altura zero. É o **chão**, um plano dentro do espaço.

**2.** Qual é o posto de $\begin{pmatrix} 1 & 2 \\ 3 & 6 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Posto é o número de pivôs. Escalone: $L_2 - 3L_1 = (3, 6) - (3, 6) = (0, 0)$.
>
> Sobrou uma linha com pivô: posto **1**. A segunda linha era o triplo da primeira e não trazia nada novo.

**3.** Ache o núcleo de $\begin{pmatrix} 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> O núcleo é quem vai para zero: $x + y = 0$, então $x = -y$.
>
> Uma equação para duas letras deixa uma livre. Os pontos são $(t, -t)$: uma **reta**.
>
> Exemplo: $(5, -5)$, com $5 - 5 = 0$.

**4.** $A$ é $3 \times 5$ com posto 2. Qual é a nulidade?

> [!resposta] Ver a resolução
>
> O teorema do posto: posto mais nulidade é igual ao número de **colunas**, porque cada coluna é uma letra, com pivô ou livre.
>
> $$
> 2 + \text{nulidade} = 5
> $$
>
> Nulidade: $5 - 2 = 3$. O número de linhas, 3, não entra na conta.

**5.** $(2, 1)$ está no espaço coluna de $\begin{pmatrix} 1 & 3 \\ 2 & 6 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> As colunas são $(1, 2)$ e $(3, 6) = 3(1, 2)$. Toda mistura delas é um múltiplo de $(1, 2)$.
>
> Para $(2, 1)$ ser $k(1, 2)$, a primeira casa pede $k = 2$, e a segunda daria $4$, não $1$. **Não** está.
>
> Quem está na reta é $(2, 4)$.

## Médio

**6.** Ache o núcleo de $\begin{pmatrix} 1 & 2 & 3 \\ 0 & 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Resolva $A\vec{x} = \vec{0}$: $x + 2y + 3z = 0$ e $y + z = 0$. Não há pivô na terceira coluna, então $z = t$ é livre.
>
> Segunda: $y = -t$. Primeira: $x = -2y - 3z = 2t - 3t = -t$.
>
> O núcleo é $t(-1, -1, 1)$, a reta gerada por $(-1, -1, 1)$.
>
> Prova real na primeira linha: $-1 - 2 + 3 = 0$.

**7.** Ache o posto e uma base do espaço coluna de $\begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 3 \\ 3 & 6 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Zere a primeira coluna: $L_2 - 2L_1 = (0, 0, 1)$ e $L_3 - 3L_1 = (0, 0, 1)$.
>
> As duas ficaram iguais, então $L_3 - L_2 = (0, 0, 0)$.
>
> $$
> \begin{pmatrix} 1 & 2 & 1 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix}
> $$
>
> Dois pivôs, nas colunas 1 e 3: posto **2**.
>
> Para a base, volte à matriz **original** e pegue essas colunas: $(1, 2, 3)$ e $(1, 3, 4)$. As jogadas de linha mudam as colunas, e as da matriz escalonada não servem.

**8.** $A$ é $4 \times 6$ de posto 3. Quais são as dimensões dos quatro subespaços?

> [!resposta] Ver a resolução
>
> São 4 linhas, 6 colunas e 3 pivôs.
>
> **Espaço coluna** e **espaço linha** têm a dimensão do posto: 3 e 3.
>
> **Núcleo:** colunas sem pivô, $6 - 3 = 3$. **Núcleo da transposta:** linhas que viraram zero, $4 - 3 = 1$.
>
> Confira as somas: $3 + 3 = 6$ colunas e $3 + 1 = 4$ linhas.

**9.** Na matriz do exercício 7, que condição $\vec{b}$ precisa cumprir para $A\vec{x} = \vec{b}$ ter solução?

> [!resposta] Ver a resolução
>
> O sistema tem solução quando $\vec{b}$ é mistura das colunas. Procure uma regra que todas as colunas cumprem.
>
> Olhe as linhas da matriz: $(1, 2, 1) + (2, 4, 3) = (3, 6, 4)$. A terceira é a soma das duas primeiras.
>
> Então, em cada coluna, a casa 3 é a casa 1 mais a casa 2, e qualquer mistura herda isso: $b_3 = b_1 + b_2$.
>
> O espaço coluna tem dimensão 2, e essa equação descreve um plano: é exatamente ele.
>
> Exemplo: $(1, 1, 2)$ serve, e $(1, 1, 5)$ não.

**10.** Escreva $\begin{pmatrix} 2 & 4 & 6 \\ 1 & 2 & 3 \end{pmatrix}$ como coluna vezes linha.

> [!resposta] Ver a resolução
>
> A primeira linha é $2(1, 2, 3)$ e a segunda é $1(1, 2, 3)$. Uma linha só, repetida com pesos 2 e 1.
>
> Ponha os pesos em uma coluna:
>
> $$
> \begin{pmatrix} 2 \\ 1 \end{pmatrix}\begin{pmatrix} 1 & 2 & 3 \end{pmatrix} = \begin{pmatrix} 2 & 4 & 6 \\ 1 & 2 & 3 \end{pmatrix}
> $$
>
> Confira uma casa: linha 1, coluna 3, $2 \cdot 3 = 6$. Toda matriz de posto 1 se escreve assim.

## Difícil

**11.** Qual é o posto de $\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & k \end{pmatrix}$, conforme $k$?

> [!resposta] Ver a resolução
>
> Escalone: $L_2 - 2L_1 = (2 - 2,\ 4 - 4,\ k - 6) = (0, 0, k - 6)$.
>
> Se $k = 6$, a linha é toda zero: um pivô, posto **1**.
>
> Se $k \ne 6$, há um segundo pivô na coluna 3: posto **2**.

**12.** $A$ é $5 \times 3$ com núcleo só no zero. Quantas soluções pode ter $A\vec{x} = \vec{b}$?

> [!resposta] Ver a resolução
>
> São 3 colunas e nulidade 0, então o posto é $3 - 0 = 3$.
>
> **Existir:** o espaço coluna tem dimensão 3 dentro de $\mathbb{R}^5$, que tem 5. Não enche, e alguns $\vec{b}$ ficam de fora: **nenhuma** solução.
>
> **Ser única:** se $A\vec{p} = \vec{b}$ e $A\vec{q} = \vec{b}$, então $A(\vec{p} - \vec{q}) = \vec{0}$. A diferença está no núcleo, que só tem o zero: $\vec{p} = \vec{q}$.
>
> Logo há **zero ou uma** solução, e nunca mais que isso.

**13.** Confira que o vetor do exercício 6 é perpendicular às duas linhas da matriz. Isso é sempre assim?

> [!resposta] Ver a resolução
>
> Multiplique casa com casa e some.
>
> Linha 1: $(-1) \cdot 1 + (-1) \cdot 2 + 1 \cdot 3 = -1 - 2 + 3 = 0$.
>
> Linha 2: $(-1) \cdot 0 + (-1) \cdot 1 + 1 \cdot 1 = 0$.
>
> **É sempre assim.** Cada casa de $A\vec{x}$ é uma linha de $A$ vezes $\vec{x}$. Dizer $A\vec{x} = \vec{0}$ é dizer que $\vec{x}$ tem produto zero com todas as linhas.
>
> E se é perpendicular às linhas, é perpendicular às misturas delas: núcleo e espaço linha são perpendiculares.

**14.** Monte uma matriz $2 \times 3$ cujo núcleo é a reta de $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> O núcleo é perpendicular às linhas. Então as duas linhas têm de ter produto zero com $(1, 1, 1)$, isto é, casas que somam zero.
>
> Escolha duas assim, sem ser uma múltipla da outra: $(1, -1, 0)$ e $(0, 1, -1)$.
>
> $$
> \begin{pmatrix} 1 & -1 & 0 \\ 0 & 1 & -1 \end{pmatrix}
> $$
>
> Confira o núcleo: $x - y = 0$ e $y - z = 0$ dão $x = y = z$. É a reta $t(1, 1, 1)$. Precisava de duas linhas independentes para a nulidade ser $3 - 2 = 1$.

**15.** $A$ é $3 \times 2$ e $B$ é $2 \times 3$. $AB$ pode ter inversa?

> [!resposta] Ver a resolução
>
> $AB$ é $3 \times 3$. Para ter inversa, o posto tem de ser 3.
>
> Cada coluna de $AB$ é $A$ vezes uma coluna de $B$, ou seja, uma mistura das colunas de $A$.
>
> $A$ tem só 2 colunas, e as misturas delas formam no máximo um plano. Então o posto de $AB$ é no máximo 2.
>
> $2 < 3$: **nunca** tem inversa. Passar por um corredor de 2 dimensões perde a terceira.

## Muito difícil

**16.** Mostre que $A^TA$ e $A$ têm o mesmo posto (números reais).

> [!resposta] Ver a resolução
>
> Mostre que as duas têm o mesmo núcleo.
>
> **De $A$ para $A^TA$:** se $A\vec{x} = \vec{0}$, multiplique por $A^T$: $A^TA\vec{x} = \vec{0}$.
>
> **De $A^TA$ para $A$:** se $A^TA\vec{x} = \vec{0}$, multiplique à esquerda por $\vec{x}^{\,T}$:
>
> $$
> \vec{x}^{\,T}A^TA\vec{x} = (A\vec{x})^T(A\vec{x}) = \lVert A\vec{x} \rVert^2 = 0
> $$
>
> Um vetor real de tamanho zero é o vetor zero: $A\vec{x} = \vec{0}$.
>
> Mesmo núcleo, logo mesma nulidade. As duas têm $n$ colunas, e posto é $n$ menos nulidade: **mesmo posto**. É o que faz os mínimos quadrados funcionarem.

**17.** $A$ e $B$ são $n \times n$ com $AB = 0$. Mostre que os postos somam no máximo $n$.

> [!resposta] Ver a resolução
>
> Escreva $B$ por colunas, $\vec{b}_1, \ldots, \vec{b}_n$. As colunas de $AB$ são $A\vec{b}_1, \ldots, A\vec{b}_n$.
>
> Como $AB = 0$, cada $A\vec{b}_j = \vec{0}$: toda coluna de $B$ está no **núcleo** de $A$.
>
> O espaço coluna de $B$ cabe dentro desse núcleo, então a dimensão dele não passa da nulidade:
>
> $$
> \text{posto}(B) \le n - \text{posto}(A)
> $$
>
> Passe para o outro lado: $\text{posto}(A) + \text{posto}(B) \le n$.
>
> Exemplo com $n = 2$: $A = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ e $B = \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}$ dão $AB = 0$, e $1 + 1 = 2$.

**18.** A matriz $n \times n$ com $a_{ij} = i + j$ parece cheia de informação. Qual é o posto?

> [!resposta] Ver a resolução
>
> Escreva a linha $i$: $(i + 1,\ i + 2,\ \ldots,\ i + n)$. Separe o $i$ do resto:
>
> $$
> i(1, 1, \ldots, 1) + (1, 2, \ldots, n)
> $$
>
> Todas as linhas são misturas de **dois** vetores fixos, então o posto é no máximo 2.
>
> As duas primeiras linhas, $(2, 3, \ldots)$ e $(3, 4, \ldots)$, não são múltiplas: $2 \cdot 4 - 3 \cdot 3 = -1 \ne 0$. O posto é pelo menos 2.
>
> Posto **2**, para qualquer $n \ge 2$. Em $3 \times 3$ o determinante já é zero.

**19.** Uma tabela de $1000 \times 1000$ tem posto 5. Quantos números bastam para guardá-la?

> [!resposta] Ver a resolução
>
> Posto 5 quer dizer que todas as colunas são misturas de 5 colunas. Guarde essas 5 em $U$ e as receitas das misturas em $V$: $A = UV$.
>
> $U$ é $1000 \times 5$: $5000$ números. $V$ é $5 \times 1000$: mais $5000$.
>
> Total: **10.000**. A tabela cheia tem $1000 \cdot 1000 = 1.000.000$.
>
> $\frac{10.000}{1.000.000} = 1\%$. É a ideia por trás dos sistemas de recomendação.

**20.** Mostre que vale sempre uma, e só uma: ou $A\vec{x} = \vec{b}$ tem solução, ou existe $\vec{y}$ com $A^T\vec{y} = \vec{0}$ e $\vec{y} \cdot \vec{b} = 1$. Use em $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$ e $\vec{b} = (1, 2)$.

> [!resposta] Ver a resolução
>
> **As duas juntas não podem.** Se $A\vec{x} = \vec{b}$ e $A^T\vec{y} = \vec{0}$:
>
> $$
> 1 = \vec{y} \cdot \vec{b} = \vec{y} \cdot A\vec{x} = A^T\vec{y} \cdot \vec{x} = 0
> $$
>
> Daria $1 = 0$.
>
> **Se a primeira falha, a segunda acontece.** Sem solução, $\vec{b}$ está fora do espaço coluna. Separe $\vec{b} = \vec{p} + \vec{r}$, com $\vec{p}$ no espaço coluna e $\vec{r} \ne \vec{0}$ perpendicular a ele.
>
> Ser perpendicular a toda coluna é $A^T\vec{r} = \vec{0}$. E $\vec{r} \cdot \vec{b} = \vec{r} \cdot \vec{p} + \vec{r} \cdot \vec{r} = \lVert \vec{r} \rVert^2 > 0$. Divida $\vec{r}$ por esse número, e o produto vira 1.
>
> **No exemplo:** o espaço coluna é a reta de $(1, 1)$. $\vec{p} = (1,5;\ 1,5)$ e $\vec{r} = (-0,5;\ 0,5)$, com $\lVert \vec{r} \rVert^2 = 0,5$. Então $\vec{y} = \frac{\vec{r}}{0,5} = (-1, 1)$.
>
> Confira: as colunas dão $-1 + 1 = 0$, e $\vec{y} \cdot \vec{b} = -1 + 2 = 1$. É um **atestado** de que o sistema é impossível.

## Errou algum? Volte aqui

- **1, 5, 7 e 9:** [Espaço coluna e espaço linha](/conceitos/espaco-coluna-e-espaco-linha)
- **3, 6 e 14:** [Núcleo de uma matriz](/conceitos/nucleo-de-uma-matriz)
- **2, 10, 11, 15, 16, 18 e 19:** [Posto de uma matriz](/conceitos/posto-de-uma-matriz)
- **4, 12 e 17:** [Teorema do posto e da nulidade](/conceitos/teorema-do-posto-e-da-nulidade)
- **8, 13 e 20:** [Os quatro subespaços fundamentais](/conceitos/quatro-subespacos-fundamentais)
