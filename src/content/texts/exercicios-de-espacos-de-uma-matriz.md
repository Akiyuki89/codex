> [!analogia] O moedor de café
>
> Uma matriz é uma máquina. O **espaço coluna** é tudo que pode sair dela. O **núcleo** é tudo que entra e some sem deixar rastro. O teorema do posto é a conta da máquina: o que entrou é o que saiu mais o que sumiu, em número de dimensões.

## Fácil

**1.** Qual é o espaço coluna de $\begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 0 & 0 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Misturas de $(1, 0, 0)$ e $(0, 1, 0)$: o **chão**, dentro do espaço.

**2.** Qual é o posto de $\begin{pmatrix} 1 & 2 \\ 3 & 6 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> A segunda linha é o triplo da primeira: **1**.

**3.** Ache o núcleo de $\begin{pmatrix} 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $x + y = 0$: a reta $(t, -t)$.

**4.** $A$ é $3 \times 5$ com posto 2. Qual é a nulidade?

> [!resposta] Ver a resolução
>
> $5 - 2 = 3$. Conte as **colunas**, e não as linhas.

**5.** $(2, 1)$ está no espaço coluna de $\begin{pmatrix} 1 & 3 \\ 2 & 6 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> As colunas estão na reta de $(1, 2)$. $(2, 1)$ não está nela: **não**.

## Médio

**6.** Ache o núcleo de $\begin{pmatrix} 1 & 2 & 3 \\ 0 & 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $z = t$, $y = -t$ e $x = 2t - 3t = -t$.
>
> Gerado por $(-1, -1, 1)$.

**7.** Ache o posto e uma base do espaço coluna de $\begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 3 \\ 3 & 6 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Escalone: $(1, 2, 1)$, $(0, 0, 1)$, $(0, 0, 0)$. Posto 2, com pivôs nas colunas 1 e 3.
>
> Pegue essas colunas na matriz **original**: $(1, 2, 3)$ e $(1, 3, 4)$.

**8.** $A$ é $4 \times 6$ de posto 3. Quais são as dimensões dos quatro subespaços?

> [!resposta] Ver a resolução
>
> Coluna 3, linha 3, núcleo $6 - 3 = 3$ e núcleo da transposta $4 - 3 = 1$.

**9.** Na matriz do exercício 7, que condição $\vec{b}$ precisa cumprir para $A\vec{x} = \vec{b}$ ter solução?

> [!resposta] Ver a resolução
>
> A terceira linha é a soma das duas primeiras.
>
> Então $b_3 = b_1 + b_2$. É o plano do espaço coluna.

**10.** Escreva $\begin{pmatrix} 2 & 4 & 6 \\ 1 & 2 & 3 \end{pmatrix}$ como coluna vezes linha.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 2 \\ 1 \end{pmatrix}\begin{pmatrix} 1 & 2 & 3 \end{pmatrix}$. Toda matriz de posto 1 é assim.

## Difícil

**11.** Qual é o posto de $\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & k \end{pmatrix}$, conforme $k$?

> [!resposta] Ver a resolução
>
> $L_2 - 2L_1 = (0, 0, k - 6)$.
>
> Posto 1 se $k = 6$; posto 2 nos outros casos.

**12.** $A$ é $5 \times 3$ com núcleo só no zero. Quantas soluções pode ter $A\vec{x} = \vec{b}$?

> [!resposta] Ver a resolução
>
> O posto é 3, e o espaço coluna não enche $\mathbb{R}^5$.
>
> Se $\vec{b}$ está nele, **uma**; se não, **nenhuma**. Duas, nunca: a diferença estaria no núcleo.

**13.** Confira que o vetor do exercício 6 é perpendicular às duas linhas da matriz. Isso é sempre assim?

> [!resposta] Ver a resolução
>
> $(-1, -1, 1) \cdot (1, 2, 3) = 0$ e $(-1, -1, 1) \cdot (0, 1, 1) = 0$.
>
> **Sempre**: $A\vec{x} = \vec{0}$ diz que cada linha vezes $\vec{x}$ é zero. Núcleo e espaço linha são perpendiculares.

**14.** Monte uma matriz $2 \times 3$ cujo núcleo é a reta de $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> As linhas têm de ser perpendiculares a $(1, 1, 1)$ e independentes.
>
> $\begin{pmatrix} 1 & -1 & 0 \\ 0 & 1 & -1 \end{pmatrix}$ serve.

**15.** $A$ é $3 \times 2$ e $B$ é $2 \times 3$. $AB$ pode ter inversa?

> [!resposta] Ver a resolução
>
> $AB$ é $3 \times 3$, mas o posto não passa do de $A$, que é no máximo 2. **Nunca.**
>
> Passar por um corredor de 2 dimensões perde a terceira.

## Muito difícil

**16.** Mostre que $A^TA$ e $A$ têm o mesmo posto (números reais).

> [!resposta] Ver a resolução
>
> Se $A\vec{x} = \vec{0}$, então $A^TA\vec{x} = \vec{0}$.
>
> Se $A^TA\vec{x} = \vec{0}$, então $\vec{x}^{\,T}A^TA\vec{x} = \lVert A\vec{x} \rVert^2 = 0$, e $A\vec{x} = \vec{0}$.
>
> Mesmo núcleo e mesmo número de colunas: mesmo posto. É o que faz os mínimos quadrados funcionarem.

**17.** $A$ e $B$ são $n \times n$ com $AB = 0$. Mostre que os postos somam no máximo $n$.

> [!resposta] Ver a resolução
>
> $AB = 0$ diz que toda coluna de $B$ está no **núcleo** de $A$.
>
> Então posto de $B \le$ nulidade de $A = n - $ posto de $A$.
>
> Passe para o outro lado.

**18.** A matriz $n \times n$ com $a_{ij} = i + j$ parece cheia de informação. Qual é o posto?

> [!resposta] Ver a resolução
>
> Cada linha é $i \cdot (1, 1, \ldots, 1) + (1, 2, \ldots, n)$.
>
> Todas são misturas de **dois** vetores: posto 2, para qualquer $n \ge 2$.

**19.** Uma tabela de $1000 \times 1000$ tem posto 5. Quantos números bastam para guardá-la?

> [!resposta] Ver a resolução
>
> $A = UV$, com $U$ de $1000 \times 5$ e $V$ de $5 \times 1000$.
>
> $5000 + 5000 = 10.000$, em vez de um milhão: **1%**.
>
> É a ideia por trás dos sistemas de recomendação.

**20.** Mostre que vale sempre uma, e só uma: ou $A\vec{x} = \vec{b}$ tem solução, ou existe $\vec{y}$ com $A^T\vec{y} = \vec{0}$ e $\vec{y} \cdot \vec{b} = 1$. Use em $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$ e $\vec{b} = (1, 2)$.

> [!resposta] Ver a resolução
>
> As duas juntas: $1 = \vec{y} \cdot \vec{b} = \vec{y} \cdot A\vec{x} = A^T\vec{y} \cdot \vec{x} = 0$. Impossível.
>
> Se não há solução, $\vec{b}$ tem uma parte fora do espaço coluna, perpendicular a ele: essa parte, na escala certa, é $\vec{y}$.
>
> No exemplo: $\vec{y} = (-1, 1)$, com $\vec{y} \cdot \vec{b} = 1$. É um **atestado** de que o sistema é impossível.

## Errou algum? Volte aqui

- **1, 5, 7 e 9:** [Espaço coluna e espaço linha](/conceitos/espaco-coluna-e-espaco-linha)
- **3, 6 e 14:** [Núcleo de uma matriz](/conceitos/nucleo-de-uma-matriz)
- **2, 10, 11, 15, 16, 18 e 19:** [Posto de uma matriz](/conceitos/posto-de-uma-matriz)
- **4, 12 e 17:** [Teorema do posto e da nulidade](/conceitos/teorema-do-posto-e-da-nulidade)
- **8, 13 e 20:** [Os quatro subespaços fundamentais](/conceitos/quatro-subespacos-fundamentais)
