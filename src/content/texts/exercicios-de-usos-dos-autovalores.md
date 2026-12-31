> [!analogia] A fila que se ajeita
>
> Três filas no mercado, e gente trocando de uma para outra o tempo todo. Depois de alguns minutos, o **tamanho** de cada fila quase não muda, embora as pessoas mudem. Esse equilíbrio é um autovetor: aplicar a regra mais uma vez dá a mesma coisa.

## Fácil

**1.** Que matriz leva $(F_n, F_{n-1})$ em $(F_{n+1}, F_n)$, na sequência de Fibonacci?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}$

**2.** Um sistema tem autovalores $0,5$ e $0,2$. Para onde vai?

> [!resposta] Ver a resolução
>
> Os dois somem com o tempo: tudo vai para **zero**.

**3.** Complete, para as colunas somarem 1: $\begin{pmatrix} 0,6 & ? \\ ? & 0,7 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 0,6 & 0,3 \\ 0,4 & 0,7 \end{pmatrix}$

**4.** $x_{k+1} = 2x_k$, com $x_0 = 3$. Quanto é $x_k$?

> [!resposta] Ver a resolução
>
> $3 \cdot 2^k$

**5.** Um modo de vibração tem $\lambda = 9$. Quanto vale $\omega$?

> [!resposta] Ver a resolução
>
> $\omega = \sqrt{\lambda} = 3$ radianos por segundo.

## Médio

**6.** Resolva $a_{n+1} = a_n + 2a_{n-1}$, com $a_0 = 0$ e $a_1 = 1$.

> [!resposta] Ver a resolução
>
> $\lambda^2 = \lambda + 2$: 2 e $-1$.
>
> $c_1 + c_2 = 0$ e $2c_1 - c_2 = 1$: $c_1 = \frac{1}{3}$.
>
> $a_n = \frac{2^n - (-1)^n}{3}$: $0, 1, 1, 3, 5, 11, \ldots$

**7.** Ache o estado estacionário de $\begin{pmatrix} 0,8 & 0,3 \\ 0,2 & 0,7 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $0,8a + 0,3b = a$ dá $3b = 2a$.
>
> Somando 1: $\left(\frac{3}{5}, \frac{2}{5}\right)$.

**8.** Nela, começando com tudo no primeiro estado, onde está depois de 2 passos?

> [!resposta] Ver a resolução
>
> $(1, 0) \to (0,8;\ 0,2) \to (0,7;\ 0,3)$.

**9.** Uma população tem autovalores $1,2$ e $0,7$. O que acontece a longo prazo?

> [!resposta] Ver a resolução
>
> A parte do $0,7$ some.
>
> Tudo cresce **20%** por ano, com as proporções do autovetor de $1,2$.

**10.** Todo dia sobram 40% do remédio no corpo e você toma mais 30 mg. Quanto há, no equilíbrio?

> [!resposta] Ver a resolução
>
> $x = 0,4x + 30$: $x = 50$ mg, logo depois de cada dose.

## Difícil

**11.** Na cadeia do exercício 7, escreva o primeiro estado depois de $k$ passos e veja quanto falta com $k = 5$.

> [!resposta] Ver a resolução
>
> Autovalores 1 e $0,5$ (traço 1,5).
>
> $0,6 + 0,4 \cdot 0,5^k$.
>
> Em $k = 5$: $0,6125$. A distância cai pela **metade** a cada passo.

**12.** Três páginas: A aponta para B e C, B aponta para C, e C aponta para A. Ache as notas (sem sorteio).

> [!resposta] Ver a resolução
>
> $a = c$, $\ b = \frac{a}{2}$ e $c = \frac{a}{2} + b$.
>
> $\left(\frac{2}{5}, \frac{1}{5}, \frac{2}{5}\right)$. A é tão importante quanto C, só porque C aponta para ela.

**13.** Duas massas iguais ligadas por molas dão $K = \begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$. Ache os modos e as frequências.

> [!resposta] Ver a resolução
>
> Autovalores 1, em $(1, 1)$, e 3, em $(1, -1)$.
>
> Juntas: $\omega = 1$. Uma contra a outra: $\omega = \sqrt{3}$, mais rápido, porque a mola do meio trabalha.

**14.** Uma espécie tem jovens e adultos: cada adulto tem 4 filhotes, cada jovem gera 1, e metade dos jovens vira adulto. A matriz é $\begin{pmatrix} 1 & 4 \\ 0,5 & 0 \end{pmatrix}$. Ache o crescimento e a proporção.

> [!resposta] Ver a resolução
>
> $\lambda^2 - \lambda - 2 = 0$: 2 e $-1$.
>
> A população **dobra** por ano.
>
> Autovetor de 2: $(4, 1)$. Há 4 jovens para cada adulto.

**15.** Mostre que toda matriz com colunas que somam 1 tem o autovalor 1.

> [!resposta] Ver a resolução
>
> Some as linhas: $(1, \ldots, 1)$ vezes $M$ dá $(1, \ldots, 1)$.
>
> Então 1 é autovalor de $M^T$, que tem os mesmos autovalores de $M$.

## Muito difícil

**16.** Com a matriz de Fibonacci, mostre que $F_{n+1}F_{n-1} - F_n^2 = (-1)^n$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^n = \begin{pmatrix} F_{n+1} & F_n \\ F_n & F_{n-1} \end{pmatrix}$, por indução.
>
> O determinante da potência é a potência do determinante: $(-1)^n$.
>
> Teste com $n = 6$: $13 \cdot 5 - 64 = 1$.

**17.** Ache $F_{20}$ sabendo só $F_9 = 34$, $F_{10} = 55$ e $F_{11} = 89$.

> [!resposta] Ver a resolução
>
> Eleve a matriz ao quadrado: a casa de fora da diagonal dá $F_{2n} = F_n(F_{n+1} + F_{n-1})$.
>
> $55 \cdot (89 + 34) = 55 \cdot 123 = 6765$.
>
> Dobrando assim, $F_{1.000.000}$ sai em 20 passos.

**18.** O PageRank usa 85% de links e 15% de sorteio. Quantas voltas para o erro cair a um milionésimo? Importa o tamanho da internet?

> [!resposta] Ver a resolução
>
> O segundo autovalor não passa de $0,85$: o erro cai como $0,85^k$.
>
> $k \approx \frac{\ln 10^{-6}}{\ln 0,85} \approx 85$.
>
> **Não importa** o tamanho, só o $0,85$. Foi o que tornou a ideia possível.

**19.** Uma pessoa passeia ao acaso por uma rede, escolhendo qualquer vizinho. Mostre que, a longo prazo, o tempo em cada ponto é proporcional ao número de vizinhos. Teste com um triângulo 1, 2, 3 e um ponto 4 preso ao 3.

> [!resposta] Ver a resolução
>
> Suponha $\pi_i = \frac{d_i}{D}$, com $D$ a soma dos graus. Chega em $j$: $\sum_{i \sim j} \frac{d_i}{D} \cdot \frac{1}{d_i} = \frac{d_j}{D}$. Bate!
>
> No exemplo, graus 2, 2, 3 e 1, com soma 8: $\frac{2}{8}, \frac{2}{8}, \frac{3}{8}, \frac{1}{8}$.

**20.** Um cavalo pula ao acaso no tabuleiro de xadrez, saindo de um canto. Em média, quantos lances até voltar ao canto?

> [!resposta] Ver a resolução
>
> Use o exercício anterior. O canto tem 2 saídas, e a soma das saídas de todas as casas é 336.
>
> Fração do tempo no canto: $\frac{2}{336} = \frac{1}{168}$.
>
> O tempo médio de volta é o inverso: **168** lances.

## Errou algum? Volte aqui

- **1, 6, 16 e 17:** [Fibonacci com matrizes](/conceitos/fibonacci-com-matrizes)
- **2, 4, 9 e 10:** [Sistemas que evoluem passo a passo](/conceitos/sistemas-dinamicos-discretos)
- **3, 7, 8, 11, 15, 19 e 20:** [Cadeias de Markov](/conceitos/cadeias-de-markov)
- **14:** [Matrizes positivas e Perron-Frobenius](/conceitos/teorema-de-perron-frobenius)
- **12 e 18:** [PageRank como autovetor](/conceitos/pagerank-como-autovetor)
- **5 e 13:** [Modos de vibração](/conceitos/modos-de-vibracao)
