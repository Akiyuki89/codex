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

## Aquecimento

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

## Para firmar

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

## Desafio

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

## Errou algum? Volte aqui

- **1, 2, 3, 7, 8, 9, 11, 14 e 15:** [O que é uma equação diferencial](/conceitos/o-que-e-uma-equacao-diferencial)
- **4, 5, 6 e 13:** [Campo de direções](/conceitos/campo-de-direcoes)
- **10 e 12:** [Teorema de existência e unicidade](/conceitos/teorema-de-existencia-e-unicidade)
