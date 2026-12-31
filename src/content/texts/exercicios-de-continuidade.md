> [!analogia] O lápis e o papel
>
> Contínua é a curva que você desenha **sem tirar o lápis do papel**. Tirou o lápis porque faltou um pontinho? Dá para consertar. Tirou porque pulou de andar? Não dá. Tirou porque a curva subiu sem fim? Também não.

## Fácil

**1.** $f(x) = x^3 - 4x + 1$ é contínua em quais pontos?

> [!resposta] Ver a resolução
>
> Em **todos**. Polinômio nunca quebra.

**2.** Onde $f(x) = \dfrac{x}{x - 7}$ não é contínua?

> [!resposta] Ver a resolução
>
> Só onde o de baixo zera: $x = 7$.

**3.** $\displaystyle\lim_{x \to 4} f(x) = 9$ e $f(4) = 2$. $f$ é contínua em 4?

> [!resposta] Ver a resolução
>
> O caminho leva ao 9, mas o ponto está no 2.
>
> **Não** é contínua. É uma quebra que se conserta: bastava $f(4) = 9$.

**4.** O preço de uma corrida sobe R\$ 0,50 de cada vez, no taxímetro. Essa função é contínua?

> [!resposta] Ver a resolução
>
> **Não.** Ela pula de um valor a outro, sem passar pelos do meio. É uma quebra de salto.

**5.** Uma criança tinha 90 cm aos 3 anos e 130 cm aos 8. Teve 1 metro exato em algum momento?

> [!resposta] Ver a resolução
>
> Ninguém cresce aos pulos: a altura é contínua.
>
> 100 fica entre 90 e 130. **Sim**, pelo teorema do valor intermediário.

## Médio

**6.** Ache $k$ para $f$ ser contínua: $f(x) = \begin{cases} kx + 2, & x \le 3 \\ x^2 - 1, & x > 3 \end{cases}$

> [!resposta] Ver a resolução
>
> À esquerda e no ponto: $3k + 2$. À direita: $9 - 1 = 8$.
>
> $3k + 2 = 8$, então $k = 2$.

**7.** Classifique as quebras de $f(x) = \dfrac{x^2 - 4}{x^2 - 5x + 6}$.

> [!resposta] Ver a resolução
>
> Fatore: $\frac{(x - 2)(x + 2)}{(x - 2)(x - 3)}$.
>
> Em $x = 2$, o fator corta: é um **buraco**, na altura $\frac{4}{-1} = -4$.
>
> Em $x = 3$, não corta: é uma **parede**, quebra infinita.

**8.** Mostre que $x^3 + x - 1 = 0$ tem solução entre 0 e 1.

> [!resposta] Ver a resolução
>
> Chame de $f(x) = x^3 + x - 1$. É contínua.
>
> $f(0) = -1$, abaixo de zero. $f(1) = 1$, acima.
>
> Para ir de um ao outro sem tirar o lápis, passa pelo **zero**.

**9.** $f(x) = x^2$ tem máximo no intervalo $]{-1}, 2[$, sem as pontas? E em $[-1, 2]$?

> [!resposta] Ver a resolução
>
> Sem as pontas: chega perto de 4, mas nunca alcança. **Não** tem máximo.
>
> Com as pontas: máximo 4, em $x = 2$.
>
> Weierstrass garante só no intervalo **fechado**.

**10.** Que valor dar a $f(0)$ para $f(x) = \dfrac{\operatorname{sen} 3x}{x}$ ficar contínua em 0?

> [!resposta] Ver a resolução
>
> O valor do limite: $\frac{\operatorname{sen} 3x}{x} \to 3$.
>
> $f(0) = 3$

## Difícil

**11.** Ache $a$ e $b$ para $f$ ser contínua em todo lugar: $f(x) = \begin{cases} 2, & x \le -1 \\ ax + b, & -1 < x < 3 \\ -2, & x \ge 3 \end{cases}$

> [!resposta] Ver a resolução
>
> Emendas: em $-1$, $-a + b = 2$. Em $3$, $3a + b = -2$.
>
> Subtraia: $4a = -4$, então $a = -1$ e $b = 1$.

**12.** Use bissecção para achar a raiz de $x^3 + x - 1$ entre 0 e 1, com dois cortes.

> [!resposta] Ver a resolução
>
> Meio: $f(0,5) = -0,375$, negativo. A raiz está entre $0,5$ e $1$.
>
> Meio: $f(0,75) \approx 0,172$, positivo. A raiz está entre $0,5$ e $0,75$.
>
> O valor certo é $0,682\ldots$

**13.** $f(x) = \dfrac{1}{x}$ vale $-1$ em $x = -1$ e $1$ em $x = 1$. Então passa por zero no meio?

> [!resposta] Ver a resolução
>
> **Não.** O teorema exige função contínua no intervalo todo, e ela quebra em $x = 0$.
>
> Ela pula de $-\infty$ para $+\infty$ sem passar pelo zero.

**14.** Mostre que $\cos x = x$ tem solução.

> [!resposta] Ver a resolução
>
> Leve tudo para um lado: $g(x) = \cos x - x$. É contínua.
>
> $g(0) = 1$, positivo. $g\left(\frac{\pi}{2}\right) = -\frac{\pi}{2}$, negativo.
>
> Trocou de sinal: há solução entre $0$ e $\frac{\pi}{2}$. (É perto de $0,739$.)

**15.** Existe agora, na linha do Equador, um par de pontos opostos com a mesma temperatura. Por quê?

> [!resposta] Ver a resolução
>
> Chame de $D$ a temperatura de um ponto menos a do ponto oposto.
>
> Dê meia volta: os dois pontos trocam de lugar, e $D$ vira $-D$.
>
> Se $D$ era positivo, ficou negativo. A temperatura não pula, então, no caminho, $D$ passou por **zero**. Ali as duas são iguais.

## Muito difícil

**16.** $f(x) = x$ se $x$ é racional, e $f(x) = 0$ se é irracional. Onde ela é contínua?

> [!resposta] Ver a resolução
>
> Perto de qualquer $a \ne 0$, há racionais com valor perto de $a$ e irracionais com valor 0: ela pula sem parar.
>
> Em $0$, os dois tipos de valor vão para 0.
>
> Contínua **só em zero**. Um ponto só!

**17.** Mostre que todo polinômio de grau ímpar tem pelo menos uma raiz real.

> [!resposta] Ver a resolução
>
> Para $x$ enorme, só o maior grau manda. Com grau ímpar, um lado vai para $+\infty$ e o outro para $-\infty$.
>
> Então há um ponto com valor negativo e outro com positivo.
>
> Polinômio é contínuo: passa pelo zero.

**18.** $f$ é contínua em $[0, 1]$, e todos os valores dela estão em $[0, 1]$. Mostre que existe $c$ com $f(c) = c$.

> [!resposta] Ver a resolução
>
> Seja $g(x) = f(x) - x$.
>
> $g(0) = f(0) \ge 0$ e $g(1) = f(1) - 1 \le 0$.
>
> Trocou de sinal (ou já é zero em uma ponta): existe $c$ com $g(c) = 0$.
>
> Mexa o café: algum ponto da superfície volta ao lugar de antes.

**19.** Quantos cortes de bissecção bastam para achar uma raiz em um intervalo de tamanho 4 com erro menor que $10^{-6}$?

> [!resposta] Ver a resolução
>
> Depois de $n$ cortes, o tamanho é $\frac{4}{2^n}$.
>
> $2^n > 4 \cdot 10^6$: $n > 21,93$. São **22** cortes.

**20.** Uma mesa quadrada de 4 pernas iguais balança em um chão torto. Mostre que basta girá-la para firmar.

> [!resposta] Ver a resolução
>
> Três pernas sempre tocam. Seja $h(\theta)$ a folga de um par de pernas opostas menos a do outro par.
>
> Girando $90°$, os pares trocam de lugar: $h$ vira $-h$.
>
> O chão não tem degraus, então $h$ é contínua e passa por **zero**: nesse ângulo, as quatro tocam.

## Errou algum? Volte aqui

- **1, 2, 6, 10, 11 e 16:** [Continuidade de uma função](/conceitos/funcao-continua)
- **3, 4 e 7:** [Tipos de descontinuidade](/conceitos/tipos-de-descontinuidade)
- **5, 8, 12, 13, 14, 15, 17, 18, 19 e 20:** [Teorema do valor intermediário](/conceitos/teorema-do-valor-intermediario)
- **9:** [Teorema de Weierstrass: máximo e mínimo garantidos](/conceitos/teorema-de-weierstrass)
