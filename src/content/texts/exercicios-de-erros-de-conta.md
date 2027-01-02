> [!analogia] A régua gasta
>
> Meça a altura de um andar subtraindo a altura do prédio com e sem ele. Um erro de 10 cm em 100 m é nada; em 3 m, é muito. O computador guarda uns 16 algarismos, o que é ótimo, até você **subtrair** dois números quase iguais e ficar só com a sujeira do fim.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **ache o número de condição de $A = \begin{pmatrix} 3 & 1 \\ 2 & 1 \end{pmatrix}$ na norma infinito.** Ele diz quantas vezes um erro no dado pode crescer na resposta.

```conta
Norma da matriz vezes norma da inversa
\lVert A \rVert_\infty = \max(3 + 1,\ 2 + 1) = 4 | norma infinito: a maior soma de módulos em uma **linha**
\det A = 3 - 2 = 1 | para inverter, comece pelo determinante
A^{-1} = \begin{pmatrix} 1 & -1 \\ -2 & 3 \end{pmatrix} | troque a diagonal, mude os sinais e divida por 1
\lVert A^{-1} \rVert_\infty = \max(1 + 1,\ 2 + 3) = 5 | módulos: o sinal não conta
\kappa = 4 \cdot 5 = 20 | um erro de 1% no dado pode virar até **20%** na resposta
```

## Fácil

**1.** Por que, no computador, $0,1 + 0,2$ não dá exatamente $0,3$?

> [!resposta] Ver a resolução
>
> O computador guarda números em base 2. Nela, $0,1$ é uma dízima, $0,000110011\ldots$, como $\frac{1}{3} = 0,333\ldots$ em decimal.
>
> Ele corta a dízima depois de uns 16 algarismos, e guarda um número um tiquinho diferente de $0,1$. O mesmo com $0,2$ e com $0,3$.
>
> Na soma, os dois cortes se juntam e dão $0,30000000000000004$. O corte do $0,3$ é outro, e os dois não batem na 17ª casa.

**2.** Ache as normas 1 e infinito de $\begin{pmatrix} 1 & -3 \\ 2 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> **Norma 1**, a maior soma de **coluna**, com módulos: $1 + 2 = 3$ e $3 + 4 = 7$. Dá **7**.
>
> **Norma infinito**, a maior soma de **linha**: $1 + 3 = 4$ e $2 + 4 = 6$. Dá **6**.

**3.** Qual é o número de condição de $\begin{pmatrix} 100 & 0 \\ 0 & 1 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> É o maior esticão dividido pelo menor. Essa matriz estica 100 vezes em $x$ e 1 vez em $y$:
>
> $$
> \kappa = \frac{100}{1} = 100
> $$
>
> Um erro pequeno no dado pode crescer até 100 vezes, em proporção, na resposta.

**4.** Com 6 algarismos, quanto dá $1.000.000 + 0,5$?

> [!resposta] Ver a resolução
>
> Com 6 algarismos, perto de um milhão os números guardáveis são $1.000.000$ e $1.000.010$: o degrau é 10.
>
> A soma exata, $1.000.000,5$, fica entre eles e é arredondada para o mais perto: $1.000.000$.
>
> O meio sumiu. Somar algo pequeno demais não faz nada.

**5.** Qual é o número de condição de uma rotação?

> [!resposta] Ver a resolução
>
> Girar não muda tamanho: o maior esticão é 1, e o menor também.
>
> $\kappa = \frac{1}{1} = 1$, o melhor possível. Erros passam por uma rotação sem crescer.

## Médio

**6.** Reescreva $\sqrt{x + 1} - \sqrt{x}$ para $x$ enorme, sem perder algarismos.

> [!resposta] Ver a resolução
>
> O problema é subtrair dois números quase iguais. Multiplique em cima e embaixo pela **soma** das raízes, para usar $(a - b)(a + b) = a^2 - b^2$:
>
> $$
> \frac{(x + 1) - x}{\sqrt{x + 1} + \sqrt{x}} = \frac{1}{\sqrt{x + 1} + \sqrt{x}}
> $$
>
> Agora só há soma. Com $x = 10^6$: $\frac{1}{1000,0005 + 1000} \approx 0,0005$, com todos os algarismos certos.

**7.** Resolva $x^2 - 1000x + 1 = 0$. Como achar a raiz pequena com segurança?

> [!resposta] Ver a resolução
>
> Por Bhaskara, $\Delta = 1.000.000 - 4 = 999.996$, e $\sqrt{\Delta} \approx 999,998$.
>
> **A grande** é uma soma, sem perigo: $\frac{1000 + 999,998}{2} = 999,999$.
>
> **A pequena** seria $\frac{1000 - 999,998}{2}$: os primeiros algarismos se cancelam, e sobra a sujeira do fim.
>
> Use outra informação. O produto das raízes é $\frac{c}{a} = 1$:
>
> $$
> x_2 = \frac{1}{999,999} \approx 0,001000001
> $$
>
> Trocou uma subtração perigosa por uma divisão segura.

**8.** Ache o número de condição (norma infinito) de $\begin{pmatrix} 1 & 1 \\ 1 & 1,001 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> **Norma da matriz:** linhas $1 + 1 = 2$ e $1 + 1,001 = 2,001$. Fica $2,001$.
>
> **Inversa:** o determinante é $1,001 - 1 = 0,001$. Dividir por ele é multiplicar por 1000:
>
> $$
> 1000M[1,001 -1; -1 1]
> $$
>
> **Norma dela:** $1000(1,001 + 1) = 2001$.
>
> $$
> \kappa = 2,001 \cdot 2001 \approx 4004
> $$
>
> O determinante pequeno, aqui, é sinal de linhas quase paralelas.

**9.** Nela, resolva para $\vec{b} = (2;\ 2,001)$ e para $(2;\ 2,002)$.

> [!resposta] Ver a resolução
>
> Subtraia as equações: $(x + 1,001y) - (x + y) = 0,001y$.
>
> **Primeiro caso:** $0,001y = 2,001 - 2 = 0,001$, então $y = 1$ e $x = 2 - 1 = 1$. Resposta $(1, 1)$.
>
> **Segundo caso:** $0,001y = 0,002$, então $y = 2$ e $x = 0$. Resposta $(0, 2)$.
>
> O dado mudou $0,001$, e cada casa da resposta mudou 1: mil vezes mais. As retas são quase paralelas, e um empurrão pequeno leva o cruzamento para longe.

**10.** Some um número grande com mil números pequenos. Em que ordem é melhor?

> [!resposta] Ver a resolução
>
> Exemplo com 6 algarismos: um milhão mais mil vezes $0,5$.
>
> **Do grande para os pequenos:** $1.000.000 + 0,5 \to 1.000.000$. Mil vezes, e nada mudou.
>
> **Dos pequenos para o grande:** os mil somam $500$, e $1.000.000 + 500$ vira $1.000.500$, a resposta certa.
>
> Comece pelos **pequenos**: eles se juntam antes e ganham tamanho para serem notados.

## Difícil

**11.** Quanto, no máximo, $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ pode esticar um vetor?

> [!resposta] Ver a resolução
>
> O maior esticão é a norma 2, o maior valor singular. Ele é a raiz do maior autovalor de $A^TA$:
>
> $$
> A^TA = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}
> $$
>
> O maior autovalor é $25 + 20 = 45$. Esticão máximo: $\sqrt{45} \approx 6,71$ vezes.
>
> Acontece em $(1, 1)$, que vira $(3, 9)$: $\frac{\sqrt{90}}{\sqrt{2}} = \sqrt{45}$.

**12.** No sistema do exercício 9, com $\vec{b} = (2;\ 2,001)$, alguém respondeu $(2, 0)$. Qual é o resíduo? E o erro?

> [!resposta] Ver a resolução
>
> **Resíduo** é o que falta na equação. $A(2, 0) = (2,\ 2)$, e o pedido era $(2;\ 2,001)$:
>
> $$
> (2;\ 2,001) - (2;\ 2) = (0;\ 0,001)
> $$
>
> Parece ótimo.
>
> **Erro** é a distância até a resposta certa: $(2, 0) - (1, 1) = (1, -1)$. Errou **1** em cada casa.
>
> Com $\kappa \approx 4000$, resíduo pequeno não garante erro pequeno. Conferir pelo resíduo só funciona se o número de condição é pequeno.

**13.** Com 3 algarismos, resolva $0,0001x + y = 1$ e $x + y = 2$, sem trocar as linhas. Depois, trocando.

> [!resposta] Ver a resolução
>
> **Sem trocar.** O multiplicador é $\frac{1}{0,0001} = 10.000$. $L_2 - 10.000L_1$ dá $(1 - 10.000)y = 2 - 10.000$.
>
> Com 3 algarismos, $-9999 \to -10.000$ e $-9998 \to -10.000$. Fica $y = 1$.
>
> Na primeira: $0,0001x = 1 - 1 = 0$, e $x = 0$. **Errado**: confira na segunda, $0 + 1 \ne 2$.
>
> **Trocando.** Agora o pivô é 1, e o multiplicador é $0,0001$: $(1 - 0,0001)y = 1 - 0,0002$. Arredondado, $y = 1$.
>
> Na linha de cima: $x = 2 - 1 = 1$. Certo: a resposta exata é $x \approx 1,0001$ e $y \approx 0,9999$.
>
> Dividir por um pivô minúsculo infla o erro. Por isso os programas trocam as linhas.

**14.** $\kappa = 10^5$ e a conta tem 16 algarismos. Quantos são confiáveis?

> [!resposta] Ver a resolução
>
> O erro de arredondamento começa perto de $10^{-16}$. O número de condição o multiplica por até $10^5$:
>
> $$
> 10^{-16} \cdot 10^5 = 10^{-11}
> $$
>
> O erro relativo fica perto de $10^{-11}$: cerca de **11** algarismos confiáveis. A regra de bolso é $16 - 5$.

**15.** Para achar a variância, uma pessoa usou “média dos quadrados menos quadrado da média” em números perto de $10^9$. Por que deu negativo?

> [!resposta] Ver a resolução
>
> A média dos quadrados é perto de $(10^9)^2 = 10^{18}$, e o quadrado da média também. A variância, a diferença, é perto de 1.
>
> Com 16 algarismos, um número como $10^{18}$ é guardado com erro de uns $100$. A diferença de dois deles é só arredondamento, e pode até sair negativa.
>
> **Conserto:** tire a média **antes**. Os desvios são números pequenos, como $-1$, $0$ e $2$, e os quadrados deles saem exatos.
>
> Exemplo: $10^9$, $10^9 + 1$ e $10^9 + 2$. Os desvios são $-1, 0, 1$, e a variância é $\frac{2}{3}$.

## Muito difícil

**16.** $I_n = \displaystyle\int_0^1 \frac{x^n}{x + 5}\, dx$ cumpre $I_n = \frac{1}{n} - 5I_{n-1}$. Por que calcular de $I_0$ até $I_{25}$ dá um absurdo? Como consertar?

> [!resposta] Ver a resolução
>
> Seja $e_0$ o erro ao guardar $I_0 = \ln 1,2$, perto de $10^{-17}$. Em cada passo, o $\frac{1}{n}$ é certo, e o erro é multiplicado por $-5$:
>
> $$
> e_{25} = (-5)^{25}e_0
> $$
>
> $5^{25} \approx 3 \cdot 10^{17}$. O erro chega a umas unidades, e $I_{25}$ de verdade é menor que $0,01$. A resposta é só erro.
>
> **Conserto.** Isole $I_{n-1}$ na mesma fórmula:
>
> $$
> I_{n-1} = \frac{1}{5}\left(\frac{1}{n} - I_n\right)
> $$
>
> Andando **para trás**, o erro se divide por 5 a cada passo. Comece em $I_{40} \approx 0$. O chute erra menos de $0,005$, e em 15 passos isso é dividido por $5^{15} \approx 3 \cdot 10^{10}$.
>
> A mesma fórmula, na direção certa.

**17.** A matriz com $a_{ij} = \frac{1}{i + j - 1}$ (de Hilbert) aparece ao ajustar polinômios em $[0, 1]$. Com $10 \times 10$, $\kappa \approx 10^{13}$. Por quê?

> [!resposta] Ver a resolução
>
> De onde vem: $\int_0^1 x^{i-1} \cdot x^{j-1}\, dx = \int_0^1 x^{i+j-2}\, dx = \frac{1}{i + j - 1}$. É a matriz de Gram de $1, x, \ldots, x^9$.
>
> Em $[0, 1]$, compare $x^8$ e $x^9$. O cosseno entre eles é o produto interno dividido pelos tamanhos:
>
> $$
> \frac{1/18}{\sqrt{1/17}\sqrt{1/19}} = \frac{\sqrt{323}}{18} \approx 0,998
> $$
>
> O ângulo é de uns $3°$: são quase a **mesma** curva. Colunas quase paralelas dão $\kappa$ enorme.
>
> Troque a base por polinômios ortogonais, e a matriz de Gram vira quase a identidade, com $\kappa$ perto de 1. O problema não era a matemática, e sim as réguas escolhidas.

**18.** Como somar um milhão de números sem que o erro cresça com a quantidade?

> [!resposta] Ver a resolução
>
> O erro nasce quando um número pequeno entra em uma soma grande e perde as últimas casas. Guarde essa perda.
>
> Some: $t = s + x$. O que entrou de verdade foi $t - s$. O perdido é $c = (t - s) - x$.
>
> No próximo número, desconte: some $x - c$ no lugar de $x$.
>
> Exemplo com 4 algarismos: $s = 1000$ e $x = 0,4$. $t = 1000$, e $c = 0 - 0,4 = -0,4$. O próximo $0,4$ entra como $0,8$, e $1000,8$ arredonda para $1001$. Nada se perdeu.
>
> É a soma de **Kahan**: o erro final é como o de uma conta só.

**19.** $\lVert A \rVert < 1$. Mostre que $I - A$ tem inversa e dê um limite para o tamanho dela.

> [!resposta] Ver a resolução
>
> Teste a PG de matrizes, $S_k = I + A + A^2 + \cdots + A^k$. Distribua, e quase tudo cancela:
>
> $$
> (I - A)S_k = I - A^{k+1}
> $$
>
> Como $\lVert A^{k+1} \rVert \le \lVert A \rVert^{k+1}$ e $\lVert A \rVert < 1$, a potência vai a zero. No limite, $(I - A)S = I$: a **inversa** existe, e é a soma toda.
>
> **Tamanho.** A norma da soma não passa da soma das normas:
>
> $$
> \lVert S \rVert \le 1 + \lVert A \rVert + \lVert A \rVert^2 + \cdots = \frac{1}{1 - \lVert A \rVert}
> $$
>
> Exemplo com número: $A = 0,5$ dá $\frac{1}{1 - 0,5} = 2$, que é $1 + 0,5 + 0,25 + \cdots$.

**20.** Mostre de onde vem o número de condição: se $\vec{b}$ muda em $\delta\vec{b}$, então $\dfrac{\lVert \delta\vec{x} \rVert}{\lVert \vec{x} \rVert} \le \kappa\, \dfrac{\lVert \delta\vec{b} \rVert}{\lVert \vec{b} \rVert}$.

> [!resposta] Ver a resolução
>
> **Passo 1.** $A(\vec{x} + \delta\vec{x}) = \vec{b} + \delta\vec{b}$. Tire $A\vec{x} = \vec{b}$: sobra $A\,\delta\vec{x} = \delta\vec{b}$, ou $\delta\vec{x} = A^{-1}\delta\vec{b}$.
>
> A norma é o maior esticão possível, então:
>
> $$
> \lVert \delta\vec{x} \rVert \le \lVert A^{-1} \rVert \lVert \delta\vec{b} \rVert
> $$
>
> **Passo 2.** De $\vec{b} = A\vec{x}$ vem $\lVert \vec{b} \rVert \le \lVert A \rVert \lVert \vec{x} \rVert$. Divida pelos dois tamanhos:
>
> $$
> \frac{1}{\lVert \vec{x} \rVert} \le \frac{\lVert A \rVert}{\lVert \vec{b} \rVert}
> $$
>
> **Passo 3.** Multiplique as duas desigualdades, que só têm números positivos:
>
> $$
> \frac{\lVert \delta\vec{x} \rVert}{\lVert \vec{x} \rVert} \le \lVert A \rVert \lVert A^{-1} \rVert \frac{\lVert \delta\vec{b} \rVert}{\lVert \vec{b} \rVert}
> $$
>
> O número que apareceu é $\kappa = \lVert A \rVert \lVert A^{-1} \rVert$. No exercício 9: erro de $0,05\%$ no dado e de $100\%$ na resposta, e $0,0005 \cdot 4004 \approx 2$, dentro do limite.

## Errou algum? Volte aqui

- **1, 4, 6, 7, 10, 13, 15, 16 e 18:** [Erros de arredondamento](/conceitos/erros-de-arredondamento)
- **2, 11 e 19:** [Normas de matrizes](/conceitos/normas-de-matrizes)
- **3, 5, 8, 9, 12, 14, 17 e 20:** [Número de condição: quando o erro cresce](/conceitos/numero-de-condicao)
