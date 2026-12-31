> [!analogia] O boato mais forte
>
> Solte vários boatos em uma cidade. Todo dia cada um cresce um pouco, mas um deles cresce **mais rápido**. Em um mês, só se fala dele. O método da potência é isso: multiplique pela matriz várias vezes, e a direção do maior autovalor abafa as outras.

## Fácil

**1.** Uma linha da matriz é $(4, 1, -2)$, com o 4 na diagonal. Que disco ela dá?

> [!resposta] Ver a resolução
>
> Centro 4 e raio $1 + 2 = 3$: de 1 a 7.

**2.** Calcule o quociente de Rayleigh de $(0, 1)$ em $\begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $\frac{\vec{v} \cdot A\vec{v}}{\vec{v} \cdot \vec{v}} = 5$, a própria casa da diagonal.

**3.** Dê um passo do método da potência em $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$, a partir de $(1, 0)$.

> [!resposta] Ver a resolução
>
> $(1, 3)$, a primeira coluna.

**4.** Deixe $(6, 8)$ com tamanho 1. Por que se faz isso a cada passo?

> [!resposta] Ver a resolução
>
> $(0,6;\ 0,8)$.
>
> Sem isso, os números crescem ou encolhem até estourar a memória.

**5.** $A(1, 2) = (3,1;\ 5,9)$. Que autovalor parece ter ali?

> [!resposta] Ver a resolução
>
> Cada casa quase triplicou.
>
> Rayleigh: $\frac{3,1 + 11,8}{5} = 2,98$. Perto de **3**.

## Médio

**6.** Ache os discos de $\begin{pmatrix} 10 & 1 & 0 \\ 1 & 5 & 1 \\ 0 & 2 & -3 \end{pmatrix}$. A matriz tem inversa?

> [!resposta] Ver a resolução
>
> $[9, 11]$, $\ [3, 7]$ e $[-5, -1]$ (nas partes reais).
>
> Nenhum contém o zero: **tem**. E, como são separados, há um autovalor em cada um.

**7.** Faça os discos pelas **colunas** dessa matriz. O que melhora?

> [!resposta] Ver a resolução
>
> A transposta tem os mesmos autovalores. Raios das colunas: 1, 3 e 1.
>
> O terceiro fica em $[-4, -2]$, mais apertado que antes.

**8.** Em $\begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$, calcule o quociente de $(1, 1)$ e compare com o maior autovalor.

> [!resposta] Ver a resolução
>
> $\frac{2 + 1 + 1 + 5}{2} = 4,5$.
>
> Exato: $\frac{7 + \sqrt{13}}{2} \approx 5,30$. Rayleigh nunca passa dele.

**9.** Dê dois passos da potência nela, a partir de $(1, 1)$, e calcule o quociente.

> [!resposta] Ver a resolução
>
> $(1, 1) \to (3, 6)$, que é a direção $(1, 2)$. Depois $(1, 2) \to (4, 11)$.
>
> $A(4, 11) = (19, 59)$: $\frac{76 + 649}{137} \approx 5,29$.
>
> Dois passos e o erro já é de 0,01.

**10.** Os maiores autovalores são 10 e 8. Quantos passos para a segunda parte cair a um milésimo?

> [!resposta] Ver a resolução
>
> Cada passo multiplica a razão por $0,8$.
>
> $0,8^k < 0,001$: $k > \frac{\ln 0,001}{\ln 0,8} \approx 30,96$. **31** passos.

## Difícil

**11.** Em cada linha, o número da diagonal é maior que a soma dos módulos dos outros. Mostre que a matriz tem inversa.

> [!resposta] Ver a resolução
>
> Todo disco tem centro mais longe do zero do que o raio.
>
> Nenhum contém o zero, então 0 não é autovalor. Determinante diferente de zero.

**12.** Use a **inversa** para achar o menor autovalor de $\begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$. Dê um passo a partir de $(1, 0)$.

> [!resposta] Ver a resolução
>
> $A^{-1} = \frac{1}{9}\begin{pmatrix} 5 & -1 \\ -1 & 2 \end{pmatrix}$: leva $(1, 0)$ na direção $(5, -1)$.
>
> Rayleigh em $A$: $A(5, -1) = (9, 0)$, e $\frac{45}{26} \approx 1,73$.
>
> Exato: $\frac{7 - \sqrt{13}}{2} \approx 1,70$.

**13.** O método falha se o vetor inicial for perpendicular ao autovetor maior? E na prática?

> [!resposta] Ver a resolução
>
> Em conta exata, sim: aquela parte começa em zero e fica em zero.
>
> No computador, o arredondamento cria um tiquinho dela, que cresce e vence. Um raro caso em que o erro **ajuda**.

**14.** Faça um passo do algoritmo QR em $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}$ e $R = \frac{1}{\sqrt{5}}\begin{pmatrix} 5 & 4 \\ 0 & 3 \end{pmatrix}$.
>
> $RQ = \frac{1}{5}\begin{pmatrix} 14 & 3 \\ 3 & 6 \end{pmatrix} = \begin{pmatrix} 2,8 & 0,6 \\ 0,6 & 1,2 \end{pmatrix}$.
>
> Fora da diagonal caiu de 1 para 0,6, e a diagonal vai para 3 e 1.

**15.** Você achou o maior autovalor de $A = \begin{pmatrix} 2 & 2 \\ 2 & 5 \end{pmatrix}$: 6, com $\vec{u} = \frac{(1, 2)}{\sqrt{5}}$. Como tirar ele do caminho para achar o próximo?

> [!resposta] Ver a resolução
>
> Subtraia a sombra: $A - 6\vec{u}\vec{u}^{\,T} = \begin{pmatrix} 0,8 & -0,4 \\ -0,4 & 0,2 \end{pmatrix}$.
>
> Nela, $\vec{u}$ tem autovalor 0, e o resto não mudou. O traço, 1, é o outro autovalor.
>
> Chama-se **deflação**.

## Muito difícil

**16.** Em uma simétrica, o vetor está errado em 1%. Quanto erra o quociente de Rayleigh? Teste em $\begin{pmatrix} 5 & 0 \\ 0 & 1 \end{pmatrix}$ com $(1;\ 0,01)$.

> [!resposta] Ver a resolução
>
> $\frac{5 + 0,0001}{1 + 0,0001} \approx 4,9996$: erro relativo de 0,008%.
>
> O erro do valor é o **quadrado** do erro do vetor, porque no topo a curva é plana.
>
> Autovalor sai barato; autovetor custa mais.

**17.** Como achar as raízes de $x^3 - 6x^2 + 11x - 6$ com um programa de autovalores?

> [!resposta] Ver a resolução
>
> Monte $\begin{pmatrix} 6 & -11 & 6 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}$. Em $(x^2, x, 1)$, a primeira linha dá $6x^2 - 11x + 6$, que é $x^3$ nas raízes.
>
> Então $(x^2, x, 1)$ é autovetor, com autovalor $x$: 1, 2 e 3.
>
> É assim que os programas acham raízes de polinômios: pelo **algoritmo QR**.

**18.** Em uma rede de amigos, mostre que o maior autovalor da matriz de adjacência fica entre a **média** e o **máximo** do número de amigos.

> [!resposta] Ver a resolução
>
> Rayleigh em $(1, 1, \ldots, 1)$: soma de todas as casas dividida por $n$, que é a média. O maior autovalor é pelo menos isso.
>
> Gershgorin: discos com centro 0 e raio igual ao número de amigos. Não passa do máximo.
>
> Duas ferramentas, uma de cada lado.

**19.** Rode a potência em $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ a partir de $(1, 0)$. O que acontece? Conserte.

> [!resposta] Ver a resolução
>
> $(1, 0) \to (0, 1) \to (1, 0)$: **pisca** para sempre. Os autovalores são 1 e $-1$, do mesmo tamanho.
>
> Some $I$: os autovalores viram 2 e 0, com os mesmos autovetores.
>
> $(1, 0) \to (1, 1)$, e pronto.

**20.** Prove o teorema de Gershgorin.

> [!resposta] Ver a resolução
>
> Seja $A\vec{v} = \lambda\vec{v}$, e $v_i$ a casa de **maior** módulo.
>
> Linha $i$: $(\lambda - a_{ii})v_i = \sum_{j \ne i} a_{ij}v_j$.
>
> Divida por $v_i$: cada $\frac{\lvert v_j \rvert}{\lvert v_i \rvert} \le 1$. Então $\lvert \lambda - a_{ii} \rvert \le \sum_{j \ne i} \lvert a_{ij} \rvert$.
>
> O autovalor está no disco da linha $i$.

## Errou algum? Volte aqui

- **1, 6, 7, 11 e 20:** [Círculos de Gershgorin](/conceitos/circulos-de-gershgorin)
- **2, 5, 8, 16 e 18:** [Quociente de Rayleigh](/conceitos/quociente-de-rayleigh)
- **3, 4, 9, 10, 12, 13, 15 e 19:** [Método da potência](/conceitos/metodo-da-potencia)
- **14 e 17:** [Algoritmo QR](/conceitos/algoritmo-qr)
