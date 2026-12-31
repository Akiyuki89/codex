> [!analogia] A régua gasta
>
> Meça a altura de um andar subtraindo a altura do prédio com e sem ele. Um erro de 10 cm em 100 m é nada; em 3 m, é muito. O computador guarda uns 16 algarismos, o que é ótimo, até você **subtrair** dois números quase iguais e ficar só com a sujeira do fim.

## Fácil

**1.** Por que, no computador, $0,1 + 0,2$ não dá exatamente $0,3$?

> [!resposta] Ver a resolução
>
> Em binário, $0,1$ é uma dízima infinita, como $\frac{1}{3}$ em decimal.
>
> Ele guarda um pedaço, e os cortes somados aparecem lá na 17ª casa.

**2.** Ache as normas 1 e infinito de $\begin{pmatrix} 1 & -3 \\ 2 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Norma 1, a maior soma de **coluna**: $\max(3, 7) = 7$.
>
> Norma infinito, a maior soma de **linha**: $\max(4, 6) = 6$.

**3.** Qual é o número de condição de $\begin{pmatrix} 100 & 0 \\ 0 & 1 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Maior esticão sobre o menor: $\frac{100}{1} = 100$.

**4.** Com 6 algarismos, quanto dá $1.000.000 + 0,5$?

> [!resposta] Ver a resolução
>
> $1.000.000$: o meio não cabe. Somar algo pequeno demais não faz nada.

**5.** Qual é o número de condição de uma rotação?

> [!resposta] Ver a resolução
>
> Ela não estica nada: **1**, o melhor possível.

## Médio

**6.** Reescreva $\sqrt{x + 1} - \sqrt{x}$ para $x$ enorme, sem perder algarismos.

> [!resposta] Ver a resolução
>
> Multiplique em cima e embaixo pela soma: $\frac{1}{\sqrt{x + 1} + \sqrt{x}}$.
>
> Sumiu a subtração.

**7.** Resolva $x^2 - 1000x + 1 = 0$. Como achar a raiz pequena com segurança?

> [!resposta] Ver a resolução
>
> A grande: $\approx 999,999$.
>
> A pequena, por Bhaskara, é $1000 - 999,998$ dividido por 2: cancelamento.
>
> Use o produto das raízes: $\frac{1}{999,999} \approx 0,001000001$.

**8.** Ache o número de condição (norma infinito) de $\begin{pmatrix} 1 & 1 \\ 1 & 1,001 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Inversa: $1000\begin{pmatrix} 1,001 & -1 \\ -1 & 1 \end{pmatrix}$, de norma $2001$. A da matriz é $2,001$.
>
> $2,001 \cdot 2001 \approx 4004$

**9.** Nela, resolva para $\vec{b} = (2;\ 2,001)$ e para $(2;\ 2,002)$.

> [!resposta] Ver a resolução
>
> A primeira: $(1, 1)$. A segunda: $(0, 2)$.
>
> Mexer na **quarta** casa do dado mudou tudo na resposta. As retas são quase paralelas.

**10.** Some um número grande com mil números pequenos. Em que ordem é melhor?

> [!resposta] Ver a resolução
>
> Dos **pequenos** para o grande: eles se juntam antes e ganham tamanho para serem notados.

## Difícil

**11.** Quanto, no máximo, $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ pode esticar um vetor?

> [!resposta] Ver a resolução
>
> É a norma 2, o maior valor singular: $\sqrt{45} \approx 6,71$ vezes.

**12.** No sistema do exercício 9, com $\vec{b} = (2;\ 2,001)$, alguém respondeu $(2, 0)$. Qual é o resíduo? E o erro?

> [!resposta] Ver a resolução
>
> $A(2, 0) = (2, 2)$: resíduo de $0,001$. Parece ótimo.
>
> Mas a resposta é $(1, 1)$: erro de **1** em cada casa.
>
> Conferir pelo resíduo só funciona se o número de condição é pequeno.

**13.** Com 3 algarismos, resolva $0,0001x + y = 1$ e $x + y = 2$, sem trocar as linhas. Depois, trocando.

> [!resposta] Ver a resolução
>
> Sem trocar: multiplicador 10.000. $y - 10.000y = 2 - 10.000$ vira $y = 1$, e aí $x = 0$. **Errado!**
>
> Trocando: o multiplicador é $0,0001$; $y = 1$ e $x = 1$. Certo.
>
> Dividir por um pivô minúsculo infla o erro.

**14.** $\kappa = 10^5$ e a conta tem 16 algarismos. Quantos são confiáveis?

> [!resposta] Ver a resolução
>
> Perdem-se uns 5: cerca de **11**.

**15.** Para achar a variância, uma pessoa usou “média dos quadrados menos quadrado da média” em números perto de $10^9$. Por que deu negativo?

> [!resposta] Ver a resolução
>
> Os dois termos são perto de $10^{18}$, e a variância é perto de 1.
>
> Com 16 algarismos, a diferença é só arredondamento.
>
> Tire a média **antes** e depois eleve ao quadrado.

## Muito difícil

**16.** $I_n = \displaystyle\int_0^1 \frac{x^n}{x + 5}\, dx$ cumpre $I_n = \frac{1}{n} - 5I_{n-1}$. Por que calcular de $I_0$ até $I_{25}$ dá um absurdo? Como consertar?

> [!resposta] Ver a resolução
>
> O erro de $I_0$ é multiplicado por $-5$ a cada passo: $5^{25} \approx 3 \cdot 10^{17}$ vezes.
>
> Ande **para trás**: $I_{n-1} = \frac{1}{5}\left(\frac{1}{n} - I_n\right)$. Agora o erro se divide por 5.
>
> Comece em $I_{40} \approx 0$, e o chute errado some sozinho. A mesma fórmula, na direção certa.

**17.** A matriz com $a_{ij} = \frac{1}{i + j - 1}$ (de Hilbert) aparece ao ajustar polinômios em $[0, 1]$. Com $10 \times 10$, $\kappa \approx 10^{13}$. Por quê?

> [!resposta] Ver a resolução
>
> Ela é a matriz de Gram de $1, x, x^2, \ldots, x^9$.
>
> Em $[0, 1]$, $x^8$ e $x^9$ são quase a **mesma** curva: colunas quase paralelas.
>
> Troque a base por polinômios ortogonais, e $\kappa$ cai para perto de 1. O problema não era a matemática, e sim as réguas escolhidas.

**18.** Como somar um milhão de números sem que o erro cresça com a quantidade?

> [!resposta] Ver a resolução
>
> Guarde, a cada soma, o que se perdeu: $t = s + x$, e o perdido é $(t - s) - x$.
>
> Desconte esse troco do próximo número.
>
> É a soma de **Kahan**: o erro final é como o de uma conta só.

**19.** $\lVert A \rVert < 1$. Mostre que $I - A$ tem inversa e dê um limite para o tamanho dela.

> [!resposta] Ver a resolução
>
> $I + A + A^2 + \cdots$ converge, porque $\lVert A^k \rVert \le \lVert A \rVert^k$: é uma PG.
>
> $(I - A)(I + A + \cdots + A^k) = I - A^{k+1} \to I$.
>
> O tamanho não passa de $\frac{1}{1 - \lVert A \rVert}$.

**20.** Mostre de onde vem o número de condição: se $\vec{b}$ muda em $\delta\vec{b}$, então $\dfrac{\lVert \delta\vec{x} \rVert}{\lVert \vec{x} \rVert} \le \kappa\, \dfrac{\lVert \delta\vec{b} \rVert}{\lVert \vec{b} \rVert}$.

> [!resposta] Ver a resolução
>
> $\delta\vec{x} = A^{-1}\delta\vec{b}$: $\lVert \delta\vec{x} \rVert \le \lVert A^{-1} \rVert \lVert \delta\vec{b} \rVert$.
>
> $\vec{b} = A\vec{x}$: $\lVert \vec{b} \rVert \le \lVert A \rVert \lVert \vec{x} \rVert$, ou $\frac{1}{\lVert \vec{x} \rVert} \le \frac{\lVert A \rVert}{\lVert \vec{b} \rVert}$.
>
> Multiplique as duas: aparece $\kappa = \lVert A \rVert \lVert A^{-1} \rVert$.

## Errou algum? Volte aqui

- **1, 4, 6, 7, 10, 13, 15, 16 e 18:** [Erros de arredondamento](/conceitos/erros-de-arredondamento)
- **2, 11 e 19:** [Normas de matrizes](/conceitos/normas-de-matrizes)
- **3, 5, 8, 9, 12, 14, 17 e 20:** [Número de condição: quando o erro cresce](/conceitos/numero-de-condicao)
