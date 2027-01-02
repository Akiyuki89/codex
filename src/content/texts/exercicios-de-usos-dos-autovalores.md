> [!analogia] A fila que se ajeita
>
> Três filas no mercado, e gente trocando de uma para outra o tempo todo. Depois de alguns minutos, o **tamanho** de cada fila quase não muda, embora as pessoas mudem. Esse equilíbrio é um autovetor: aplicar a regra mais uma vez dá a mesma coisa.

## Um exercício feito do começo ao fim

Uma cadeia que não está na lista: **todo mês, 10% dos clientes da loja A vão para a B, e 20% dos da B vão para a A. Em quanto cada loja estabiliza?**

```conta
O equilíbrio é um autovetor de valor 1
M = \begin{pmatrix} 0,9 & 0,2 \\ 0,1 & 0,8 \end{pmatrix} | cada coluna diz para onde vai quem está em uma loja; as colunas somam 1
M\vec{p} = \vec{p} | equilíbrio: aplicar a regra mais uma vez não muda nada
0,9a + 0,2b = a | a primeira linha, com $\vec{p} = (a, b)$
0,2b = 0,1a \Rightarrow a = 2b | passe o $0,9a$ e divida por $0,1$
2b + b = 1 \Rightarrow b = \tfrac{1}{3} | as partes somam 1, que é o total dos clientes
\vec{p} = \left(\tfrac{2}{3}, \tfrac{1}{3}\right) | a loja A fica com dois terços
0,9 \cdot \tfrac{2}{3} + 0,2 \cdot \tfrac{1}{3} = \tfrac{1,8 + 0,2}{3} = \tfrac{2}{3} | prova real: a parte da A não mudou
```

## Fácil

**1.** Que matriz leva $(F_n, F_{n-1})$ em $(F_{n+1}, F_n)$, na sequência de Fibonacci?

> [!resposta] Ver a resolução
>
> Escreva o que se quer em cada casa. Em cima: $F_{n+1} = 1 \cdot F_n + 1 \cdot F_{n-1}$. Embaixo: $F_n = 1 \cdot F_n + 0 \cdot F_{n-1}$.
>
> Os números que multiplicam são as linhas:
>
> $$
> \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}
> $$
>
> Teste com $(5, 3)$: dá $(8, 5)$, o próximo par.

**2.** Um sistema tem autovalores $0,5$ e $0,2$. Para onde vai?

> [!resposta] Ver a resolução
>
> Depois de $k$ passos, as partes são multiplicadas por $0,5^k$ e $0,2^k$.
>
> Em 10 passos, $0,5^{10} \approx 0,001$, e $0,2^{10}$ é menor ainda. As duas somem: tudo vai para **zero**.
>
> A regra: se todos os autovalores têm módulo menor que 1, o sistema morre.

**3.** Complete, para as colunas somarem 1: $\begin{pmatrix} 0,6 & ? \\ ? & 0,7 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Cada coluna diz para onde vão todos os que estavam em um estado, então as partes somam 1.
>
> Coluna 1: $1 - 0,6 = 0,4$. Coluna 2: $1 - 0,7 = 0,3$.
>
> $$
> \begin{pmatrix} 0,6 & 0,3 \\ 0,4 & 0,7 \end{pmatrix}
> $$

**4.** $x_{k+1} = 2x_k$, com $x_0 = 3$. Quanto é $x_k$?

> [!resposta] Ver a resolução
>
> Cada passo multiplica por 2: $x_1 = 2 \cdot 3$, $\ x_2 = 2 \cdot 2 \cdot 3$, e assim por diante.
>
> Depois de $k$ passos há $k$ fatores 2: $x_k = 3 \cdot 2^k$. Confira $x_3 = 3 \cdot 8 = 24$: a sequência é $3, 6, 12, 24$.

**5.** Um modo de vibração tem $\lambda = 9$. Quanto vale $\omega$?

> [!resposta] Ver a resolução
>
> Nas vibrações a equação é $x'' = -\lambda x$. Tente $x = \cos\omega t$: derivando duas vezes, $x'' = -\omega^2\cos\omega t$.
>
> Compare: $\omega^2 = \lambda = 9$, então $\omega = \sqrt{9} = 3$ radianos por segundo.

## Médio

**6.** Resolva $a_{n+1} = a_n + 2a_{n-1}$, com $a_0 = 0$ e $a_1 = 1$.

> [!resposta] Ver a resolução
>
> Tente $a_n = \lambda^n$. A regra vira $\lambda^{n+1} = \lambda^n + 2\lambda^{n-1}$. Divida por $\lambda^{n-1}$:
>
> $$
> \lambda^2 - \lambda - 2 = 0
> $$
>
> Soma 1 e produto $-2$: $\lambda = 2$ e $\lambda = -1$. A solução geral é $a_n = c_1 2^n + c_2(-1)^n$.
>
> Use o começo. $a_0 = 0$: $c_1 + c_2 = 0$. $\ a_1 = 1$: $2c_1 - c_2 = 1$. Some as duas: $3c_1 = 1$, então $c_1 = \frac{1}{3}$ e $c_2 = -\frac{1}{3}$.
>
> $$
> a_n = \frac{2^n - (-1)^n}{3}
> $$
>
> Prova real em $n = 4$: $\frac{16 - 1}{3} = 5$. Pela regra: $0, 1, 1, 3, 5$.

**7.** Ache o estado estacionário de $\begin{pmatrix} 0,8 & 0,3 \\ 0,2 & 0,7 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Estacionário é $M\vec{p} = \vec{p}$. A primeira linha: $0,8a + 0,3b = a$.
>
> Passe o $0,8a$: $0,3b = 0,2a$, ou seja, $3b = 2a$. Então $b = \frac{2a}{3}$.
>
> As partes somam 1: $a + \frac{2a}{3} = \frac{5a}{3} = 1$, logo $a = \frac{3}{5}$ e $b = \frac{2}{5}$.
>
> Prova real: $0,8 \cdot 0,6 + 0,3 \cdot 0,4 = 0,48 + 0,12 = 0,6$.

**8.** Nela, começando com tudo no primeiro estado, onde está depois de 2 passos?

> [!resposta] Ver a resolução
>
> **Passo 1:** $(1, 0)$ vira a primeira coluna, $(0,8;\ 0,2)$.
>
> **Passo 2:** $0,8 \cdot 0,8 + 0,3 \cdot 0,2 = 0,64 + 0,06 = 0,7$. Embaixo: $0,2 \cdot 0,8 + 0,7 \cdot 0,2 = 0,16 + 0,14 = 0,3$.
>
> $(0,7;\ 0,3)$, e soma 1. Já está indo para $(0,6;\ 0,4)$.

**9.** Uma população tem autovalores $1,2$ e $0,7$. O que acontece a longo prazo?

> [!resposta] Ver a resolução
>
> Escreva a população nos dois autovetores. Depois de $k$ anos, ela é $c_1 \cdot 1,2^k\vec{v}_1 + c_2 \cdot 0,7^k\vec{v}_2$.
>
> $0,7^k$ vai a zero: em 10 anos, $0,7^{10} \approx 0,03$. Enquanto isso, $1,2^{10} \approx 6,2$.
>
> Sobra a primeira parte. Tudo cresce **20%** por ano, com as proporções do autovetor de $1,2$.

**10.** Todo dia sobram 40% do remédio no corpo e você toma mais 30 mg. Quanto há, no equilíbrio?

> [!resposta] Ver a resolução
>
> No equilíbrio, o que há depois de uma dose é igual ao que havia depois da anterior. Chame de $x$: no dia seguinte sobram $0,4x$, e entram 30.
>
> $$
> x = 0,4x + 30
> $$
>
> Passe o $0,4x$: $0,6x = 30$, então $x = \frac{30}{0,6} = 50$ mg, logo depois de cada dose.
>
> Prova real: $0,4 \cdot 50 = 20$, e $20 + 30 = 50$.

## Difícil

**11.** Na cadeia do exercício 7, escreva o primeiro estado depois de $k$ passos e veja quanto falta com $k = 5$.

> [!resposta] Ver a resolução
>
> Os autovalores somam o traço, $1,5$, e um deles é 1. O outro é $0,5$.
>
> O primeiro estado tem a forma $a_k = 0,6 + c \cdot 0,5^k$: o equilíbrio mais uma parte que some. Em $k = 0$ tudo está ali, $a_0 = 1$, então $c = 0,4$.
>
> $$
> a_k = 0,6 + 0,4 \cdot 0,5^k
> $$
>
> Prova real em $k = 2$: $0,6 + 0,1 = 0,7$, como no exercício 8.
>
> Em $k = 5$: $0,5^5 = \frac{1}{32}$, e $a_5 = 0,6 + 0,0125 = 0,6125$. Faltam $0,0125$. A distância cai pela **metade** a cada passo.

**12.** Três páginas: A aponta para B e C, B aponta para C, e C aponta para A. Ache as notas (sem sorteio).

> [!resposta] Ver a resolução
>
> Cada página divide a sua nota entre os links que tem. A nota de uma página é a soma do que chega.
>
> Em A chega tudo de C: $a = c$. Em B chega metade de A: $b = \frac{a}{2}$. Em C chega a outra metade de A e tudo de B: $c = \frac{a}{2} + b$.
>
> Confira que as três combinam: $c = \frac{a}{2} + \frac{a}{2} = a$.
>
> Somando 1: $a + \frac{a}{2} + a = \frac{5a}{2} = 1$, então $a = \frac{2}{5}$.
>
> Notas: $\left(\frac{2}{5}, \frac{1}{5}, \frac{2}{5}\right)$. A é tão importante quanto C, porque C aponta só para ela.

**13.** Duas massas iguais ligadas por molas dão $K = \begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$. Ache os modos e as frequências.

> [!resposta] Ver a resolução
>
> Traço 4 e determinante 3: $\lambda^2 - 4\lambda + 3 = 0$, com raízes 1 e 3.
>
> $\lambda = 1$: $x - y = 0$, vetor $(1, 1)$. As massas andam **juntas**, e $\omega = \sqrt{1} = 1$.
>
> $\lambda = 3$: $-x - y = 0$, vetor $(1, -1)$. Uma **contra** a outra, e $\omega = \sqrt{3} \approx 1,73$.
>
> A segunda é mais rápida porque nela a mola do meio estica e puxa. Na primeira, a mola do meio nem trabalha.

**14.** Uma espécie tem jovens e adultos: cada adulto tem 4 filhotes, cada jovem gera 1, e metade dos jovens vira adulto. A matriz é $\begin{pmatrix} 1 & 4 \\ 0,5 & 0 \end{pmatrix}$. Ache o crescimento e a proporção.

> [!resposta] Ver a resolução
>
> Traço 1 e determinante $1 \cdot 0 - 4 \cdot 0,5 = -2$:
>
> $$
> \lambda^2 - \lambda - 2 = 0
> $$
>
> Soma 1 e produto $-2$: $\lambda = 2$ e $\lambda = -1$. O maior em módulo manda: a população **dobra** por ano.
>
> **Proporção:** o autovetor de 2. A segunda linha diz $0,5j = 2a$, então $j = 4a$: $(4, 1)$.
>
> Há 4 jovens para cada adulto. Prova real: $(4 + 4,\ 2 + 0) = (8, 2) = 2(4, 1)$.

**15.** Mostre que toda matriz com colunas que somam 1 tem o autovalor 1.

> [!resposta] Ver a resolução
>
> Multiplique a linha $(1, 1, \ldots, 1)$ por $M$. Cada casa do resultado é a soma de uma coluna, que é 1:
>
> $$
> (1, \ldots, 1)M = (1, \ldots, 1)
> $$
>
> Transponha: $M^T(1, \ldots, 1)^T = (1, \ldots, 1)^T$. Então 1 é autovalor de $M^T$.
>
> $M$ e $M^T$ têm os mesmos autovalores, porque $\det(M - \lambda I)$ não muda ao transpor. Logo 1 é autovalor de $M$.
>
> Exemplo: no exercício 7, traço $1,5$ e determinante $0,5$, e $1 - 1,5 + 0,5 = 0$.

## Muito difícil

**16.** Com a matriz de Fibonacci, mostre que $F_{n+1}F_{n-1} - F_n^2 = (-1)^n$.

> [!resposta] Ver a resolução
>
> Seja $A = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}$. Com $F_0 = 0$, $F_1 = 1$ e $F_2 = 1$, $A = \begin{pmatrix} F_2 & F_1 \\ F_1 & F_0 \end{pmatrix}$.
>
> Suponha que $A^n = \begin{pmatrix} F_{n+1} & F_n \\ F_n & F_{n-1} \end{pmatrix}$ e multiplique por $A$. Linha 1: $F_{n+1} + F_n = F_{n+2}$ e $F_{n+1}$. Linha 2: $F_n + F_{n-1} = F_{n+1}$ e $F_n$. É a mesma forma com $n + 1$: vale sempre.
>
> Agora o determinante. De um lado, $F_{n+1}F_{n-1} - F_n^2$. Do outro, a potência:
>
> $$
> \det(A^n) = (\det A)^n = (0 - 1)^n = (-1)^n
> $$
>
> Os dois são iguais. Teste com $n = 6$: $13 \cdot 5 - 8^2 = 65 - 64 = 1$.

**17.** Ache $F_{20}$ sabendo só $F_9 = 34$, $F_{10} = 55$ e $F_{11} = 89$.

> [!resposta] Ver a resolução
>
> $A^{20} = A^{10}A^{10}$. Com a forma do exercício 16:
>
> $$
> \begin{pmatrix} F_{11} & F_{10} \\ F_{10} & F_9 \end{pmatrix}^2
> $$
>
> A casa $(1, 2)$ do resultado é $F_{20}$. Linha 1 com coluna 2:
>
> $$
> F_{20} = F_{11}F_{10} + F_{10}F_9 = F_{10}(F_{11} + F_9)
> $$
>
> $$
> = 55 \cdot (89 + 34) = 55 \cdot 123 = 6765
> $$
>
> Um salto de 10 para 20 em uma conta. Dobrando assim, $F_{1.000.000}$ sai em cerca de 20 passos, porque $2^{20} \approx 1$ milhão.

**18.** O PageRank usa 85% de links e 15% de sorteio. Quantas voltas para o erro cair a um milionésimo? Importa o tamanho da internet?

> [!resposta] Ver a resolução
>
> O erro é a parte dos outros autovalores. O maior deles não passa de $0,85$, então o erro cai como $0,85^k$.
>
> Queremos $0,85^k < 10^{-6}$. Tire logaritmo e divida por $\ln 0,85$, que é negativo:
>
> $$
> k > \frac{\ln 10^{-6}}{\ln 0,85} = \frac{-13,8}{-0,1625} \approx 85
> $$
>
> São umas **85 voltas**.
>
> O número de páginas não aparece na conta: o tamanho da internet **não importa** para o número de voltas, só o $0,85$. Foi o que tornou a ideia possível.

**19.** Uma pessoa passeia ao acaso por uma rede, escolhendo qualquer vizinho. Mostre que, a longo prazo, o tempo em cada ponto é proporcional ao número de vizinhos. Teste com um triângulo 1, 2, 3 e um ponto 4 preso ao 3.

> [!resposta] Ver a resolução
>
> Seja $d_i$ o número de vizinhos do ponto $i$ e $D$ a soma de todos. Teste o palpite $\pi_i = \frac{d_i}{D}$.
>
> Quem está em $i$ vai para cada vizinho com chance $\frac{1}{d_i}$. Some o que chega em $j$, vindo dos vizinhos dele:
>
> $$
> \sum_{i \sim j} \frac{d_i}{D} \cdot \frac{1}{d_i} = \sum_{i \sim j} \frac{1}{D} = \frac{d_j}{D}
> $$
>
> O $d_i$ cancelou, e sobraram $d_j$ parcelas iguais a $\frac{1}{D}$. Deu $\pi_j$ de novo: é o **equilíbrio**.
>
> **Exemplo.** Os graus são 2, 2, 3 e 1, com soma 8: $\frac{2}{8}, \frac{2}{8}, \frac{3}{8}, \frac{1}{8}$.
>
> Prova real no ponto 3: chega $\frac{2}{8} \cdot \frac{1}{2} + \frac{2}{8} \cdot \frac{1}{2} + \frac{1}{8} \cdot 1 = \frac{3}{8}$.

**20.** Um cavalo pula ao acaso no tabuleiro de xadrez, saindo de um canto. Em média, quantos lances até voltar ao canto?

> [!resposta] Ver a resolução
>
> As casas são os pontos da rede, e os pulos possíveis são as ligações. Conte as saídas de cada casa.
>
> Saídas: 4 cantos com 2; 8 casas com 3; 20 com 4; 16 com 6; e 16 com 8.
>
> $$
> 8 + 24 + 80 + 96 + 128 = 336
> $$
>
> Pelo exercício anterior, a fração do tempo no canto é $\frac{2}{336} = \frac{1}{168}$.
>
> Estar ali em 1 de cada 168 lances quer dizer que, em média, a volta demora **168** lances.

## Errou algum? Volte aqui

- **1, 6, 16 e 17:** [Fibonacci com matrizes](/conceitos/fibonacci-com-matrizes)
- **2, 4, 9 e 10:** [Sistemas que evoluem passo a passo](/conceitos/sistemas-dinamicos-discretos)
- **3, 7, 8, 11, 15, 19 e 20:** [Cadeias de Markov](/conceitos/cadeias-de-markov)
- **14:** [Matrizes positivas e Perron-Frobenius](/conceitos/teorema-de-perron-frobenius)
- **12 e 18:** [PageRank como autovetor](/conceitos/pagerank-como-autovetor)
- **5 e 13:** [Modos de vibração](/conceitos/modos-de-vibracao)
