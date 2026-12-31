> [!analogia] Andar de olhos fechados
>
> Você olha para onde vai o caminho, fecha os olhos, dá um passo reto e abre de novo. É o método de **Euler**. Passos curtos: quase não sai da trilha. Passos longos: cai no mato. O **Runge-Kutta** espia quatro vezes antes de cada passo.

```figura
titulo: Euler com passos menores
plano: -0.15 2.15 -0.5 8
altura: 250
controle: n 1 10 2 1
leitura: {n} passos: {(1+2/n)^n}. O exato é 7,39
curva neutro: exp(x) 0 2
curva verde: (1+2/n)^piso(x*n/2)*(1+x-2/n*piso(x*n/2)) 0 2
ponto verde: 2 (1+2/n)^n
ponto lilas: 2 7.389
```

## Aquecimento

**1.** $y' = x + y$, $y(0) = 1$, $h = 0,1$. Dê um passo de Euler.

> [!resposta] Ver a resolução
>
> Inclinação em $(0, 1)$: 1.
>
> $1 + 0,1 \cdot 1 = 1,1$

**2.** Dê o segundo passo do exercício 1.

> [!resposta] Ver a resolução
>
> Inclinação em $(0,1;\ 1,1)$: $1,2$.
>
> $1,1 + 0,1 \cdot 1,2 = 1,22$

**3.** Quantos passos de $h = 0,05$ vão de $x = 0$ a $x = 2$?

> [!resposta] Ver a resolução
>
> $\frac{2}{0,05} = 40$ passos

**4.** Quantas vezes o RK4 olha a inclinação em cada passo? E o Euler?

> [!resposta] Ver a resolução
>
> RK4: **4**. Euler: **1**.

**5.** Euler com $h = 0,1$ errou $0,06$. Qual erro esperar com $h = 0,05$?

> [!resposta] Ver a resolução
>
> Metade do passo, metade do erro: cerca de $0,03$.

## Para firmar

**6.** $y' = -2y$, $y(0) = 1$. Use Euler com $h = 0,5$ até $x = 1$. Compare com o exato.

> [!resposta] Ver a resolução
>
> Cada passo multiplica por $1 - 2 \cdot 0,5 = 0$: dá **0**.
>
> O exato é $e^{-2} \approx 0,135$. O passo está grande demais.

**7.** Dê um passo de Heun em $y' = x + y$, $y(0) = 1$, $h = 0,1$. O exato é $1,1103$.

> [!resposta] Ver a resolução
>
> $k_1 = 1$. Vá até $1,1$: $k_2 = 0,1 + 1,1 = 1,2$.
>
> Média: $1,1$. $1 + 0,1 \cdot 1,1 = 1,11$
>
> Euler tinha dado $1,1$: o erro caiu umas 30 vezes.

**8.** O RK4 errou $0,0032$ com $h = 0,2$. Que erro esperar com $h = 0,1$?

> [!resposta] Ver a resolução
>
> Metade do passo divide por $2^4 = 16$: $0,0002$.

**9.** Dê um passo de RK4 em $y' = y$, $y(0) = 1$, $h = 1$.

> [!resposta] Ver a resolução
>
> $k_1 = 1$, $k_2 = 1,5$, $k_3 = 1,75$, $k_4 = 2,75$.
>
> $1 + \frac{1 + 3 + 3,5 + 2,75}{6} \approx 2,7083$
>
> $e = 2,7183$. Um passo **enorme**, e o erro é só $0,01$.

**10.** Em $y' = -y$, a curva exata fica acima ou abaixo de Euler?

> [!resposta] Ver a resolução
>
> $y = e^{-x}$ é uma tigela: curva acima de suas tangentes.
>
> Euler anda pela tangente, então fica **abaixo** do exato.

## Desafio

**11.** Em $y' = -100y$, para que passos Euler explode?

> [!resposta] Ver a resolução
>
> Cada passo multiplica por $1 - 100h$.
>
> Para encolher: $\lvert 1 - 100h \rvert < 1$, ou $h < 0,02$.
>
> Acima disso, os valores crescem e trocam de sinal, enquanto a solução real vai a zero.

**12.** Euler implícito usa a inclinação do **fim**: $y_1 = y_0 + h \cdot f(y_1)$. Resolva para $y' = -100y$. Explode?

> [!resposta] Ver a resolução
>
> $y_1 = y_0 - 100hy_1$, então $y_1 = \frac{y_0}{1 + 100h}$.
>
> Divide sempre por um número maior que 1: **nunca explode**, com qualquer passo. O preço é resolver uma equação por passo.

**13.** Uma conta com $h$ deu $2,40$ e, com $\frac{h}{2}$, $2,46$, por Euler. Qual é uma estimativa melhor?

> [!resposta] Ver a resolução
>
> O erro cai pela metade. A diferença $0,06$ é metade do primeiro erro.
>
> Falta mais $0,06$: $2,46 + 0,06 = 2,52$. É a extrapolação de Richardson.

**14.** Simule uma mola $x'' = -x$ com Euler, de $x = 1$, $v = 0$, $h = 0,1$. A energia $x^2 + v^2$ se mantém?

> [!resposta] Ver a resolução
>
> $x_1 = x + 0,1v$ e $v_1 = v - 0,1x$.
>
> $x_1^2 + v_1^2 = (1 + 0,01)(x^2 + v^2)$: **cresce 1% por passo**.
>
> A mola de mentira balança cada vez mais. Por isso jogos usam a velocidade **nova** para mover o $x$.

**15.** Você precisa de erro $10^{-8}$. Com $h = 0,1$, Euler errou $10^{-2}$ e RK4, $10^{-6}$. Quantas vezes diminuir o passo em cada um?

> [!resposta] Ver a resolução
>
> Euler: o erro acompanha $h$. Precisa de $10^6$: **um milhão** de vezes.
>
> RK4: o erro acompanha $h^4$. Precisa de 100: $100^{1/4} \approx 3,2$ vezes.
>
> Olhar 4 vezes por passo sai muito barato.

## Errou algum? Volte aqui

- **1, 2, 3, 5, 6, 10, 11, 12, 13 e 14:** [Método de Euler](/conceitos/metodo-de-euler)
- **4, 7, 8, 9 e 15:** [Método de Runge-Kutta](/conceitos/runge-kutta)
