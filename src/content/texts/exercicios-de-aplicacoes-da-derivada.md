> [!analogia] O topo do morro
>
> No escuro, andando em um morro, como saber que chegou ao topo? O chão fica **plano**. A derivada zero avisa isso. Mas o fundo do vale também é plano, então olhe se o chão subia antes e desce depois.

## Fácil

**1.** Onde $f(x) = x^2 - 8x + 5$ cresce?

> [!resposta] Ver a resolução
>
> $f'(x) = 2x - 8 > 0$, quando $x > 4$.

**2.** $f'(2) = 0$ e $f''(2) = 6$. O que há em $x = 2$?

> [!resposta] Ver a resolução
>
> Segunda derivada positiva: a curva é uma tigela. É um **mínimo** local.

**3.** Um carro tem posição $s(t) = t^3 - 6t^2 + 9t$ metros. Quando ele para?

> [!resposta] Ver a resolução
>
> $v(t) = 3t^2 - 12t + 9 = 3(t - 1)(t - 3)$
>
> Para em $t = 1$ e em $t = 3$ segundos.

**4.** Estime $\sqrt{26}$ com a reta tangente.

> [!resposta] Ver a resolução
>
> Perto dali, $\sqrt{25} = 5$. A inclinação de $\sqrt{x}$ em 25 é $\frac{1}{2 \cdot 5} = 0,1$.
>
> $5 + 0,1 \cdot 1 = 5,1$. O valor real é $5,099$.

**5.** O preço sobe, mas cada mês sobe menos que no anterior. Quais são os sinais de $P'$ e $P''$?

> [!resposta] Ver a resolução
>
> Sobe: $P' > 0$.
>
> A subida está perdendo força: $P'' < 0$.

## Médio

**6.** Ache o máximo e o mínimo de $f(x) = x^3 - 12x$ em $[-3, 5]$.

> [!resposta] Ver a resolução
>
> $f'(x) = 3x^2 - 12 = 0$: $x = \pm 2$.
>
> Compare críticos e pontas: $f(-3) = 9$, $f(-2) = 16$, $f(2) = -16$, $f(5) = 65$.
>
> Máximo **65**, na ponta. Mínimo **−16**, em $x = 2$.

**7.** Com 60 m de cerca, qual é o maior terreno retangular?

> [!resposta] Ver a resolução
>
> Lados $x$ e $30 - x$. Área $A = 30x - x^2$.
>
> $A' = 30 - 2x = 0$: $x = 15$.
>
> Um **quadrado** de 15 m: 225 m².

**8.** Ache as inflexões de $f(x) = x^4 - 6x^2$.

> [!resposta] Ver a resolução
>
> $f''(x) = 12x^2 - 12 = 0$: $x = \pm 1$.
>
> $f''$ troca de sinal nos dois. As inflexões são $(-1, -5)$ e $(1, -5)$.

**9.** Uma pedra na água faz um círculo cujo raio cresce 0,5 m/s. Com que rapidez cresce a área quando o raio é 4 m?

> [!resposta] Ver a resolução
>
> $A = \pi r^2$. Derive no tempo: $A' = 2\pi r \cdot r'$.
>
> $2\pi \cdot 4 \cdot 0,5 = 4\pi \approx 12,6$ m²/s

**10.** Faça um passo do método de Newton para $x^3 - 10 = 0$, começando em 2.

> [!resposta] Ver a resolução
>
> $x - \frac{x^3 - 10}{3x^2} = 2 - \frac{-2}{12} \approx 2,167$
>
> O valor real é $2,154$. Um passo já chegou perto.

## Difícil

**11.** De uma folha de 24 cm por 24 cm, corta-se um quadrado de lado $x$ em cada canto e dobra-se uma caixa sem tampa. Qual $x$ dá o maior volume?

> [!resposta] Ver a resolução
>
> $V = x(24 - 2x)^2$, com $0 < x < 12$.
>
> $V' = (24 - 2x)^2 - 4x(24 - 2x) = (24 - 2x)(24 - 6x)$
>
> Zera em $x = 12$ (caixa sem fundo) e em $x = 4$.
>
> $x = 4$ cm, com volume de **1.024 cm³**.

**12.** Uma lata cilíndrica fechada precisa ter 1 litro (1000 cm³). Que raio gasta menos metal?

> [!resposta] Ver a resolução
>
> $h = \frac{1000}{\pi r^2}$, e a área é $A = 2\pi r^2 + \frac{2000}{r}$.
>
> $A' = 4\pi r - \frac{2000}{r^2} = 0$: $r^3 = \frac{500}{\pi}$.
>
> $r \approx 5,42$ cm. A altura dá $10,84$: o **dobro** do raio.

**13.** Uma escada de 5 m escorrega. O pé se afasta da parede a 1 m/s. Com que rapidez o topo desce quando o pé está a 3 m?

> [!resposta] Ver a resolução
>
> $x^2 + y^2 = 25$. Com $x = 3$, $y = 4$.
>
> Derive no tempo: $2x \cdot x' + 2y \cdot y' = 0$.
>
> $y' = -\frac{3 \cdot 1}{4} = -0,75$. Desce a **0,75 m/s**.

**14.** Esboce $f(x) = \dfrac{x^2}{x^2 - 4}$: assíntotas, críticos e onde cresce.

> [!resposta] Ver a resolução
>
> Verticais: $x = 2$ e $x = -2$. Horizontal: $y = 1$.
>
> $f'(x) = \frac{-8x}{(x^2 - 4)^2}$. Zera em $x = 0$, com $f(0) = 0$.
>
> Para $x < 0$, $f' > 0$: cresce. Para $x > 0$: decresce.
>
> Entre as paredes, um morrinho com topo na origem. Fora delas, a curva fica acima de 1.

**15.** Você está em um barco a 3 km da praia reta. Quer chegar a um ponto 8 km adiante na praia. Rema a 4 km/h e anda a 5 km/h. Onde desembarcar?

> [!resposta] Ver a resolução
>
> Desembarque a $x$ km: $T = \frac{\sqrt{9 + x^2}}{4} + \frac{8 - x}{5}$.
>
> $T' = \frac{x}{4\sqrt{9 + x^2}} - \frac{1}{5} = 0$, ou $5x = 4\sqrt{9 + x^2}$.
>
> $25x^2 = 144 + 16x^2$: $x = 4$.
>
> A **4 km** do ponto mais próximo. Tempo: $1,25 + 0,8 = 2,05$ h.

## Muito difícil

**16.** Um corredor de 3 m de largura vira em ângulo reto para outro de 1,5 m. Qual é o maior cano que passa deitado?

> [!resposta] Ver a resolução
>
> Tocando a quina, com ângulo $\theta$: $L = \frac{3}{\operatorname{sen}\theta} + \frac{1,5}{\cos\theta}$. O cano precisa caber no **menor** valor de $L$.
>
> $L' = 0$ dá $\tg^3\theta = 2$: $\theta \approx 51,6°$.
>
> $L = (3^{2/3} + 1,5^{2/3})^{3/2} \approx 6,24$ m

**17.** Um cone de papel é feito cortando uma fatia de um disco de raio $R$. Que altura dá o maior volume?

> [!resposta] Ver a resolução
>
> A geratriz é $R$: $r^2 = R^2 - h^2$.
>
> $V = \frac{\pi}{3}(R^2 - h^2)h$, e $V' = 0$ dá $R^2 = 3h^2$.
>
> $h = \frac{R}{\sqrt{3}} \approx 0,577R$

**18.** Água entra a 2 m³/min em um tanque em forma de cone com a ponta para baixo, de 4 m de altura e 2 m de raio em cima. Com que rapidez o nível sobe quando tem 1 m? E com 3 m?

> [!resposta] Ver a resolução
>
> $r = \frac{h}{2}$, então $V = \frac{\pi h^3}{12}$ e $V' = \frac{\pi h^2}{4}h'$.
>
> $h' = \frac{8}{\pi h^2}$.
>
> Com 1 m: $2,55$ m/min. Com 3 m: $0,28$ m/min. Nove vezes mais devagar.

**19.** A luz anda a $v_1$ no ar e $v_2$ na água. Mostre que o caminho mais rápido cumpre $\frac{\operatorname{sen}\theta_1}{v_1} = \frac{\operatorname{sen}\theta_2}{v_2}$.

> [!resposta] Ver a resolução
>
> Alturas $a$ e $b$, distância horizontal $d$, entrando na água em $x$.
>
> $T = \frac{\sqrt{a^2 + x^2}}{v_1} + \frac{\sqrt{b^2 + (d - x)^2}}{v_2}$
>
> $T' = \frac{x}{v_1\sqrt{a^2 + x^2}} - \frac{d - x}{v_2\sqrt{b^2 + (d - x)^2}} = 0$
>
> As frações são os **senos** dos ângulos. É a lei de Snell.

**20.** O método de Newton em $f(x) = \sqrt[3]{x}$, começando em $x = 1$, vai para onde?

> [!resposta] Ver a resolução
>
> $x - \frac{x^{1/3}}{\frac{1}{3}x^{-2/3}} = x - 3x = -2x$.
>
> $1 \to -2 \to 4 \to -8 \to \cdots$: **foge**, dobrando.
>
> Na raiz, a tangente fica em pé, e o método aponta para longe.

## Errou algum? Volte aqui

- **1:** [Crescimento, decrescimento e o sinal da derivada](/conceitos/crescimento-e-decrescimento)
- **2 e 6:** [Máximos e mínimos](/conceitos/maximos-e-minimos)
- **5 e 8:** [Concavidade e ponto de inflexão](/conceitos/concavidade-e-ponto-de-inflexao)
- **3:** [Posição, velocidade e aceleração](/conceitos/velocidade-e-aceleracao)
- **4:** [Aproximação linear e diferencial](/conceitos/aproximacao-linear)
- **7, 11, 12, 15, 16, 17 e 19:** [Problemas de otimização](/conceitos/problemas-de-otimizacao)
- **9, 13 e 18:** [Taxas relacionadas](/conceitos/taxas-relacionadas)
- **10 e 20:** [Método de Newton para achar raízes](/conceitos/metodo-de-newton)
- **14:** [Esboçar gráficos com derivadas](/conceitos/esbocar-graficos-com-derivadas)
