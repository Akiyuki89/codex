> [!analogia] A máquina de suco
>
> Função é uma máquina: entra uma fruta, sai um suco. Quase todo exercício daqui é uma destas perguntas: **o que pode entrar?** **o que sai?** **dá para voltar do suco à fruta?** Descubra qual delas está sendo feita, e metade do caminho está andado.

## Fácil

**1.** Com $f(x) = 2x^2 - 1$, calcule $f(3)$, $f(-3)$ e $f(0)$.

> [!resposta] Ver a resolução
>
> $f(3) = 2 \cdot 9 - 1 = 17$
>
> $f(-3) = 2 \cdot 9 - 1 = 17$, porque o quadrado apaga o sinal.
>
> $f(0) = -1$

**2.** “A cada aluno, a nota da prova.” É função? E “a cada nota, o aluno que tirou”?

> [!resposta] Ver a resolução
>
> A primeira **é**: cada aluno tem uma nota só.
>
> A segunda **não é**: vários alunos podem ter tirado 7. A máquina não saberia qual devolver.

**3.** Ache o domínio de $f(x) = \dfrac{5}{x - 3}$.

> [!resposta] Ver a resolução
>
> Não se divide por zero: $x - 3 \ne 0$.
>
> O domínio é todo número real, menos $x = 3$.

**4.** Uma reta tem $f(x) = -3x + 12$. Onde ela corta os dois eixos?

> [!resposta] Ver a resolução
>
> Eixo vertical: $x = 0$, e $f(0) = 12$. Ponto $(0, 12)$.
>
> Eixo horizontal: $-3x + 12 = 0$, então $x = 4$. Ponto $(4, 0)$.

**5.** O gráfico de $y = x^2$ desceu 5 unidades. Qual é a nova função?

> [!resposta] Ver a resolução
>
> Para descer, tire 5 do resultado inteiro.
>
> $$
> y = x^2 - 5
> $$

## Médio

**6.** Ache o domínio de $f(x) = \sqrt{x + 2} + \sqrt{5 - x}$.

> [!resposta] Ver a resolução
>
> As **duas** raízes precisam existir.
>
> $x + 2 \ge 0$ dá $x \ge -2$.
>
> $5 - x \ge 0$ dá $x \le 5$.
>
> O que serve para as duas: $-2 \le x \le 5$, ou $[-2, 5]$.

**7.** Com $f(x) = 4x + 1$ e $g(x) = x^2 - 2$, ache $f(g(3))$ e a fórmula de $g(f(x))$.

> [!resposta] Ver a resolução
>
> De dentro para fora: $g(3) = 9 - 2 = 7$ e $f(7) = 29$.
>
> Agora $f$ entra em $g$:
>
> $$
> g(f(x)) = (4x + 1)^2 - 2 = 16x^2 + 8x - 1
> $$

**8.** Ache a inversa de $f(x) = \dfrac{2x - 1}{3}$ e confira com um número.

> [!resposta] Ver a resolução
>
> Escreva $y = \frac{2x - 1}{3}$ e isole o $x$.
>
> $3y = 2x - 1$, então $x = \frac{3y + 1}{2}$.
>
> $$
> f^{-1}(x) = \frac{3x + 1}{2}
> $$
>
> Confira: $f(5) = 3$ e $f^{-1}(3) = 5$. Voltou.

**9.** Classifique como par, ímpar ou nenhuma das duas: $f(x) = x^3 + x$, $\ g(x) = x^4 + 3$, $\ h(x) = x^2 + x$.

> [!resposta] Ver a resolução
>
> Troque $x$ por $-x$ e veja o que acontece.
>
> $f(-x) = -x^3 - x = -f(x)$: **ímpar**.
>
> $g(-x) = x^4 + 3 = g(x)$: **par**.
>
> $h(-x) = x^2 - x$. Não é $h(x)$ nem $-h(x)$: **nenhuma**.

**10.** O estacionamento cobra R\$ 10 pela primeira hora e R\$ 6 por hora a mais. Escreva o preço para $t$ horas inteiras, com $t \ge 1$. Quanto custam 5 horas?

> [!resposta] Ver a resolução
>
> A primeira hora já está nos R\$ 10. Sobram $t - 1$ horas.
>
> $$
> P(t) = 10 + 6(t - 1) = 6t + 4
> $$
>
> $P(5) = 34$. São R\$ 34.

## Difícil

**11.** A imagem de $f(x) = x^2 - 6x + 11$ é qual?

> [!resposta] Ver a resolução
>
> Complete o quadrado: $x^2 - 6x + 9$ é $(x - 3)^2$, e sobram 2.
>
> $$
> f(x) = (x - 3)^2 + 2
> $$
>
> Um quadrado nunca é negativo. O menor valor é 2, em $x = 3$.
>
> Imagem: $[2, \infty)$.

**12.** O ponto $(6, 4)$ está no gráfico de $f$. Que ponto está no gráfico de $y = -f(2x) + 1$?

> [!resposta] Ver a resolução
>
> Por dentro: $2x$ precisa valer 6, então $x = 3$.
>
> Por fora: o valor 4 vira $-4 + 1 = -3$.
>
> O ponto é $(3, -3)$.

**13.** Ache $a$ para a função emendar em $x = 2$, sem salto: $f(x) = \begin{cases} ax + 1, & x < 2 \\ x^2 + 3, & x \ge 2 \end{cases}$

> [!resposta] Ver a resolução
>
> Os dois pedaços precisam chegar ao mesmo valor em $x = 2$.
>
> O de baixo dá $4 + 3 = 7$. O de cima dá $2a + 1$.
>
> $2a + 1 = 7$, então $a = 3$.

**14.** $f(x) = \dfrac{x}{x - 1}$. Calcule $f(f(x))$. O que isso diz sobre a inversa?

> [!resposta] Ver a resolução
>
> Troque cada $x$ de $f$ pela própria $f$.
>
> $$
> \frac{\frac{x}{x - 1}}{\frac{x}{x - 1} - 1} = \frac{\frac{x}{x - 1}}{\frac{1}{x - 1}} = x
> $$
>
> Aplicar duas vezes devolve o começo. Então $f$ é a **própria inversa**. Vale para $x \ne 1$.

**15.** $f$ é par e $g$ é ímpar. O produto $f(x) \cdot g(x)$ é par ou ímpar? Prove.

> [!resposta] Ver a resolução
>
> Chame o produto de $h$ e troque o sinal da entrada.
>
> $$
> h(-x) = f(-x) \cdot g(-x) = f(x) \cdot (-g(x)) = -h(x)
> $$
>
> É **ímpar**. Exemplo: $x^2$ é par, $x$ é ímpar, e $x^3$ é ímpar.

## Muito difícil

**16.** $f(x + 1) = x^2 + 4x$. Ache $f(x)$.

> [!resposta] Ver a resolução
>
> Chame a entrada de $u = x + 1$. Então $x = u - 1$.
>
> $f(u) = (u - 1)^2 + 4(u - 1) = u^2 + 2u - 3$
>
> $f(x) = x^2 + 2x - 3$. Confira: $f(1) = 0$, e com $x = 0$ na original também dá 0.

**17.** Mostre que toda função é a soma de uma par com uma ímpar. Faça com $f(x) = x^3 + 2x^2 - 5$.

> [!resposta] Ver a resolução
>
> $P(x) = \frac{f(x) + f(-x)}{2}$ é par, e $I(x) = \frac{f(x) - f(-x)}{2}$ é ímpar. A soma é $f$.
>
> Aqui: $P = 2x^2 - 5$ e $I = x^3$.

**18.** Ache o domínio de $f(x) = \sqrt{\dfrac{x - 1}{4 - x}}$.

> [!resposta] Ver a resolução
>
> A fração não pode ser negativa, e $x \ne 4$.
>
> Os dois do mesmo sinal: $x \ge 1$ e $x < 4$. Os dois negativos: $x \le 1$ e $x > 4$, impossível.
>
> Domínio: $[1, 4[$.

**19.** $f(x) = x^2 - 4x$ não tem inversa na reta toda. Corte o domínio em $x \ge 2$ e ache-a.

> [!resposta] Ver a resolução
>
> $y = (x - 2)^2 - 4$, então $(x - 2)^2 = y + 4$.
>
> Como $x \ge 2$, só a raiz positiva: $x = 2 + \sqrt{y + 4}$.
>
> $f^{-1}(x) = 2 + \sqrt{x + 4}$, para $x \ge -4$.

**20.** $f$ cumpre $f(x + y) = f(x) + f(y)$ para todos os números, e $f(2) = 6$. Quanto valem $f(0)$, $f(10)$ e $f\left(\frac{1}{2}\right)$?

> [!resposta] Ver a resolução
>
> $f(0) = f(0) + f(0)$, então $f(0) = 0$.
>
> $f(10) = 5 \cdot f(2) = 30$.
>
> $f(2)$ é $f\left(\frac{1}{2}\right)$ somado 4 vezes: $\frac{6}{4} = 1,5$.
>
> Ela se comporta como $3x$.

## Errou algum? Volte aqui

- **1, 2 e 20:** [O que é uma função](/conceitos/o-que-e-uma-funcao-matematica)
- **3, 6, 11 e 18:** [Domínio, contradomínio e imagem](/conceitos/dominio-contradominio-e-imagem)
- **4:** [Ler e desenhar gráficos](/conceitos/ler-e-desenhar-graficos)
- **7 e 16:** [Função composta](/conceitos/funcao-composta)
- **8, 14 e 19:** [Função inversa](/conceitos/funcao-inversa)
- **9, 15 e 17:** [Funções pares e ímpares](/conceitos/funcoes-pares-e-impares)
- **5 e 12:** [Deslocar, esticar e refletir gráficos](/conceitos/deslocar-esticar-e-refletir-graficos)
- **10 e 13:** [Funções por partes](/conceitos/funcoes-por-partes)
