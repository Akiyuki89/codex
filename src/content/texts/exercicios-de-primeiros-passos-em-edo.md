> [!analogia] O mapa sem o caminho
>
> Uma equação diferencial é um mapa de setas: em cada lugar, ela diz **para onde ir**, mas não diz de onde você saiu. Com o ponto de partida, as setas mostram o caminho inteiro. Sem ele, há uma família de caminhos.

```figura
titulo: Siga as setas
plano: -0.3 5.3 -1.4 5.4
altura: 250
controle: p -1 5 1 0.5
leitura: começando em {p}, a curva vai para 2
direcoes neutro: 2-y 0.5
tracejado ambar: 0 2 5.3 2
curva verde: 2+(p-2)*exp(-x) 0 5.3
ponto verde: 0 p
```

## Fácil

**1.** Qual é a ordem de $y'' + 3(y')^4 = x^5$?

> [!resposta] Ver a resolução
>
> A **maior derivada** é a segunda: ordem 2. As potências não contam.

**2.** $y = x^2 + 1$ resolve $y' = 2x$, com $y(0) = 1$?

> [!resposta] Ver a resolução
>
> $y' = 2x$, certo. $y(0) = 1$, certo. **Sim.**

**3.** Resolva $y' = 6x^2$, com $y(1) = 5$.

> [!resposta] Ver a resolução
>
> Integre: $y = 2x^3 + C$.
>
> $5 = 2 + C$, então $C = 3$. $y = 2x^3 + 3$

**4.** Em $y' = x - y$, qual é a inclinação em $(4, 1)$?

> [!resposta] Ver a resolução
>
> $4 - 1 = 3$: a curva que passa ali sobe forte.

**5.** Quais são os equilíbrios de $y' = y(3 - y)$?

> [!resposta] Ver a resolução
>
> Onde $y' = 0$: $y = 0$ e $y = 3$.

## Médio

**6.** Quais equilíbrios do exercício 5 são estáveis?

> [!resposta] Ver a resolução
>
> Entre 0 e 3, $y' > 0$: sobe, foge do 0 e vai para o 3.
>
> Acima de 3, $y' < 0$: desce para o 3.
>
> $y = 3$ é **estável** e $y = 0$, **instável**.

**7.** Para que valor de $k$ a função $y = e^{kx}$ resolve $y' + 4y = 0$?

> [!resposta] Ver a resolução
>
> $ke^{kx} + 4e^{kx} = 0$. $e^{kx}$ nunca é zero: $k = -4$.

**8.** Mostre que $y = Ce^{-x} + 2$ resolve $y' = 2 - y$, para qualquer $C$.

> [!resposta] Ver a resolução
>
> $y' = -Ce^{-x}$
>
> $2 - y = 2 - Ce^{-x} - 2 = -Ce^{-x}$. Iguais.
>
> Cada $C$ é um ponto de partida diferente.

**9.** Escreva como equação: “a velocidade com que o boato se espalha é proporcional ao número de quem sabe vezes o de quem não sabe”, em uma escola de 500.

> [!resposta] Ver a resolução
>
> Com $B$ pessoas sabendo: $B' = kB(500 - B)$.

**10.** Na equação $y' = y^2$, uma solução pode cruzar a reta $y = 0$?

> [!resposta] Ver a resolução
>
> $y = 0$ também é solução.
>
> Duas soluções não se cruzam, porque em cada ponto passa **uma só**. Quem começa positivo fica positivo.

## Difícil

**11.** Um tanque tem 100 L de água pura. Entram 2 L por minuto com 3 g de sal por litro, e sai o mesmo tanto da mistura. Escreva a equação do sal.

> [!resposta] Ver a resolução
>
> Entra: $2 \cdot 3 = 6$ g por minuto.
>
> Sai: a mistura tem $\frac{S}{100}$ g por litro, e saem 2 L: $\frac{S}{50}$.
>
> $S' = 6 - \frac{S}{50}$, com $S(0) = 0$. O equilíbrio é 300 g.

**12.** Mostre que $y' = 3y^{\frac{2}{3}}$, com $y(0) = 0$, tem duas soluções. Que condição falhou?

> [!resposta] Ver a resolução
>
> $y = 0$ serve. $y = x^3$ também: $y' = 3x^2 = 3(x^3)^{\frac{2}{3}}$.
>
> O teorema pede que a derivada de $3y^{2/3}$ em $y$ seja contínua. Ela é $\frac{2}{y^{1/3}}$, que explode em $y = 0$.

**13.** $y' = y - y^3$. Ache os equilíbrios e diga para onde vai quem começa em $0,1$ e em $-0,1$.

> [!resposta] Ver a resolução
>
> $y(1 - y^2) = 0$: $-1$, $0$ e $1$.
>
> Em $0,1$: $y' > 0$, sobe até **1**. Em $-0,1$: $y' < 0$, desce até **−1**.
>
> Um empurrãozinho no zero decide o futuro.

**14.** Ache a equação diferencial da família de círculos $x^2 + y^2 = C$.

> [!resposta] Ver a resolução
>
> Derive para sumir com o $C$: $2x + 2y \cdot y' = 0$.
>
> $y' = -\frac{x}{y}$

**15.** E a família de curvas que cruza todos esses círculos em ângulo reto?

> [!resposta] Ver a resolução
>
> Perpendicular: inverta e troque o sinal. $y' = \frac{y}{x}$.
>
> As soluções são $y = Cx$: as **retas que saem do centro**. Faz sentido: são os raios.

## Muito difícil

**16.** Que curvas têm a tangente, em cada ponto, passando também por $(0, 1)$?

> [!resposta] Ver a resolução
>
> A inclinação até $(0, 1)$ é $\frac{y - 1}{x}$. Então $y' = \frac{y - 1}{x}$.
>
> Separe: $\ln\lvert y - 1 \rvert = \ln\lvert x \rvert + c$.
>
> $y = 1 + Cx$: as próprias **retas** que passam pelo ponto. Faz sentido!

**17.** $y' = y^2$, $y(0) = 1$. Até que $x$ a solução existe?

> [!resposta] Ver a resolução
>
> Separe: $-\frac{1}{y} = x - 1$, então $y = \frac{1}{1 - x}$.
>
> Em $x = 1$, ela vai para o infinito.
>
> Existe só para $x < 1$. A equação é bem-comportada, mas a solução **explode** em tempo finito.

**18.** Um aquecedor segue $y' = a - y^2$. Conforme $a$ passa de negativo a positivo, o que acontece com os equilíbrios?

> [!resposta] Ver a resolução
>
> $y^2 = a$. Com $a < 0$, nenhum: $y$ cai sem parar.
>
> Com $a = 0$, um só, meio estável.
>
> Com $a > 0$, dois: $\sqrt{a}$ estável e $-\sqrt{a}$ instável.
>
> Os equilíbrios **nascem em par**. Isso se chama bifurcação.

**19.** Sem resolver, mostre que a solução de $y' = \operatorname{sen}(y)$, com $y(0) = 1$, nunca passa de $\pi$.

> [!resposta] Ver a resolução
>
> $y = \pi$ é solução constante, porque $\operatorname{sen}\pi = 0$.
>
> Pela unicidade, duas soluções não se tocam. Quem começa em 1 fica preso entre as constantes $0$ e $\pi$.
>
> Ali $\operatorname{sen} y > 0$: ela sobe sempre e se aproxima de $\pi$, sem chegar.

**20.** Neva sem parar, no mesmo ritmo, desde antes do meio-dia. Um limpador sai às 12 h e anda 2 km na primeira hora e 1 km na segunda. A velocidade é inversamente proporcional à altura da neve. A que horas começou a nevar?

> [!resposta] Ver a resolução
>
> Começou $T$ horas antes do meio-dia. A altura cresce com $t + T$, então $x' = \frac{k}{t + T}$.
>
> Primeira hora: $k\ln\frac{1 + T}{T} = 2$. Segunda: $k\ln\frac{2 + T}{1 + T} = 1$.
>
> $\frac{1 + T}{T} = \left(\frac{2 + T}{1 + T}\right)^2$ dá $T^2 + T - 1 = 0$: $T \approx 0,618$ h.
>
> Perto das **11h23**.

## Errou algum? Volte aqui

- **1, 2, 3, 7, 8, 9, 11, 14, 15, 16 e 20:** [O que é uma equação diferencial](/conceitos/o-que-e-uma-equacao-diferencial)
- **4, 5, 6, 13 e 18:** [Campo de direções](/conceitos/campo-de-direcoes)
- **10, 12, 17 e 19:** [Teorema de existência e unicidade](/conceitos/teorema-de-existencia-e-unicidade)
