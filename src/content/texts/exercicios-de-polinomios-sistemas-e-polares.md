> [!analogia] A caixa de ferramentas
>
> Esta lista mistura cinco ferramentas. O treino mais importante é **escolher**: potência de uma soma, binômio. Duas incógnitas, sistema. Distância e direção, polares. “Chegar cada vez mais perto”, limite. Diga o nome da ferramenta antes de usar.

## Fácil

**1.** Abra $(x + 2)^3$.

> [!resposta] Ver a resolução
>
> Linha 3 do triângulo de Pascal: $1, 3, 3, 1$.
>
> $$
> x^3 + 3x^2 \cdot 2 + 3x \cdot 4 + 8 = x^3 + 6x^2 + 12x + 8
> $$

**2.** Qual é o resto da divisão de $x^3 + 2x - 5$ por $x - 2$?

> [!resposta] Ver a resolução
>
> Troque $x$ por 2: $8 + 4 - 5 = 7$.
>
> O resto é 7.

**3.** Resolva $\begin{cases} x + y = 10 \\ x - y = 4 \end{cases}$.

> [!resposta] Ver a resolução
>
> Some as duas: o $y$ some, e $2x = 14$. $x = 7$.
>
> $y = 3$. Confira: $7 - 3 = 4$.

**4.** Passe $(4;\ 90°)$ para coordenadas cartesianas.

> [!resposta] Ver a resolução
>
> $x = 4\cos 90° = 0$ e $y = 4\operatorname{sen} 90° = 4$.
>
> É o ponto $(0, 4)$: 4 passos direto para cima.

**5.** De quantos jeitos se escolhem 2 pessoas entre 8?

> [!resposta] Ver a resolução
>
> $\binom{8}{2} = \frac{8 \cdot 7}{2} = 28$

## Médio

**6.** Ache o coeficiente de $x^2$ em $(3x - 1)^4$.

> [!resposta] Ver a resolução
>
> Escolha o $3x$ em 2 dos 4 fatores: $\binom{4}{2} = 6$.
>
> $6 \cdot (3x)^2 \cdot (-1)^2 = 54x^2$
>
> Coeficiente **54**.

**7.** Divida $2x^3 - 3x^2 - 11x + 6$ por $x - 3$.

> [!resposta] Ver a resolução
>
> Briot-Ruffini com 3: desça o 2. $2 \cdot 3 - 3 = 3$. $3 \cdot 3 - 11 = -2$. $-2 \cdot 3 + 6 = 0$.
>
> $$
> 2x^2 + 3x - 2
> $$
>
> Resto 0: a divisão é exata.

**8.** Uma lanchonete vendeu 50 itens, entre sucos de R\$ 8 e salgados de R\$ 6, e recebeu R\$ 340. Quantos de cada?

> [!resposta] Ver a resolução
>
> $s + g = 50$ e $8s + 6g = 340$.
>
> Se tudo fosse salgado, daria $50 \cdot 6 = 300$. Faltam 40.
>
> Cada suco acrescenta 2: são 20 sucos e 30 salgados.

**9.** Passe $(-3, 3)$ para polares.

> [!resposta] Ver a resolução
>
> Distância: $\sqrt{9 + 9} = 3\sqrt{2} \approx 4,24$.
>
> Está no 2º quadrante. A calculadora, com $\arctg(-1)$, responde $-45°$, do lado errado.
>
> O ângulo certo é $180° - 45° = 135°$.
>
> $(3\sqrt{2};\ 135°)$

**10.** Calcule $\displaystyle\lim_{x \to 3} \frac{x^2 - 9}{x - 3}$.

> [!resposta] Ver a resolução
>
> Em $x = 3$ dá $\frac{0}{0}$: é sinal de que dá para simplificar.
>
> $\frac{(x - 3)(x + 3)}{x - 3} = x + 3$
>
> Chegando perto de 3, o resultado chega perto de **6**.

## Difícil

**11.** Quanto é a soma dos coeficientes de $(2x + 3y)^5$?

> [!resposta] Ver a resolução
>
> Não abra nada. Troque $x$ e $y$ por 1: cada termo vira só o seu coeficiente.
>
> $(2 + 3)^5 = 3125$

**12.** Um polinômio deixa resto 5 na divisão por $x - 1$ e resto 11 na divisão por $x - 3$. Qual é o resto na divisão por $(x - 1)(x - 3)$?

> [!resposta] Ver a resolução
>
> O divisor tem grau 2, então o resto é do tipo $ax + b$.
>
> Em $x = 1$ e $x = 3$, o divisor zera e sobra só o resto: $a + b = 5$ e $3a + b = 11$.
>
> $2a = 6$: $a = 3$ e $b = 2$.
>
> Resto: $3x + 2$.

**13.** Para que valores de $k$ o sistema $\begin{cases} x + ky = 1 \\ kx + 4y = 2 \end{cases}$ tem uma solução só?

> [!resposta] Ver a resolução
>
> As retas não podem ter a mesma inclinação: $1 \cdot 4 - k \cdot k \ne 0$.
>
> $k \ne 2$ e $k \ne -2$.
>
> Com $k = 2$, a segunda é o dobro da primeira: infinitas soluções. Com $k = -2$, são paralelas: nenhuma.

**14.** Que figura é $r = 6\cos\theta$, em polares?

> [!resposta] Ver a resolução
>
> Multiplique por $r$: $r^2 = 6r\cos\theta$.
>
> Troque: $x^2 + y^2 = 6x$, ou $(x - 3)^2 + y^2 = 9$.
>
> É um **círculo** de centro $(3, 0)$ e raio 3, que passa pela origem.

**15.** Calcule $\displaystyle\lim_{x \to \infty} \left(\sqrt{x^2 + 6x} - x\right)$.

> [!resposta] Ver a resolução
>
> Parece “infinito menos infinito”, que não diz nada. Multiplique e divida por $\sqrt{x^2 + 6x} + x$.
>
> $$
> \frac{x^2 + 6x - x^2}{\sqrt{x^2 + 6x} + x} = \frac{6x}{\sqrt{x^2 + 6x} + x}
> $$
>
> Para $x$ enorme, embaixo é quase $2x$. O limite é **3**.

## Muito difícil

**16.** Resolva o sistema $\begin{cases} x + y = 5 \\ x^2 + y^2 = 13 \end{cases}$.

> [!resposta] Ver a resolução
>
> $(x + y)^2 = 25 = 13 + 2xy$, então $xy = 6$.
>
> Soma 5 e produto 6: 2 e 3.
>
> $(2, 3)$ e $(3, 2)$.

**17.** Qual é o termo sem $x$ em $\left(x^2 + \dfrac{1}{x}\right)^9$?

> [!resposta] Ver a resolução
>
> Termo geral: $\binom{9}{k}(x^2)^{9 - k} \cdot x^{-k}$, com expoente $18 - 3k$.
>
> Zero em $k = 6$: $\binom{9}{6} = 84$.

**18.** Ache $a$ e $b$ para $x^4 + ax^2 + b$ ser divisível por $x^2 + x + 1$.

> [!resposta] Ver a resolução
>
> O outro fator tem de ser $x^2 - x + b$, para sumir com o $x^3$.
>
> Multiplique: $x^4 + bx^2 + (b - 1)x + b$.
>
> Sem termo em $x$: $b = 1$. Então $a = 1$.
>
> $x^4 + x^2 + 1 = (x^2 + x + 1)(x^2 - x + 1)$

**19.** Um navio está em $(10;\ 30°)$, em polares, e um farol em $(6;\ 90°)$. Que distância há entre eles?

> [!resposta] Ver a resolução
>
> As distâncias ao centro são dois lados, e o ângulo entre eles é $60°$. Lei dos cossenos.
>
> $100 + 36 - 2 \cdot 60 \cdot 0,5 = 76$
>
> $\sqrt{76} \approx 8,72$

**20.** As raízes de $x^3 - 6x^2 + 11x - 6 = 0$ são $a$, $b$ e $c$. Sem achá-las, calcule $a^2 + b^2 + c^2$.

> [!resposta] Ver a resolução
>
> Pelas relações de Girard: $a + b + c = 6$ e $ab + ac + bc = 11$.
>
> $(a + b + c)^2 = a^2 + b^2 + c^2 + 2(ab + ac + bc)$
>
> $36 - 22 = 14$. (As raízes são 1, 2 e 3: $1 + 4 + 9 = 14$.)

## Errou algum? Volte aqui

- **1, 5, 6, 11 e 17:** [Binômio de Newton](/conceitos/binomio-de-newton)
- **2, 7, 12, 18 e 20:** [Divisão de polinômios](/conceitos/divisao-de-polinomios)
- **3, 8, 13 e 16:** [Sistemas de equações](/conceitos/sistemas-de-equacoes)
- **4, 9, 14 e 19:** [Coordenadas polares](/conceitos/coordenadas-polares)
- **10 e 15:** [A ideia de limite](/conceitos/a-ideia-de-limite)
