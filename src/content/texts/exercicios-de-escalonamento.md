> [!analogia] A escada
>
> Escalonar é arrumar as equações em **escada**: a primeira tem todas as letras, a segunda perde uma, a última tem só uma. Daí é descer pelo corrimão ao contrário: a de baixo já dá a resposta, que ajuda a de cima, e assim até o topo.

## Fácil

**1.** Em $\begin{pmatrix} 1 & 2 \\ 3 & 7 \end{pmatrix}$, que jogada zera o 3?

> [!resposta] Ver a resolução
>
> $L_2 \to L_2 - 3L_1$. A segunda linha vira $(0, 1)$.

**2.** Resolva $x + 2y - z = 3$, $\ y + z = 4$, $\ 3z = 6$.

> [!resposta] Ver a resolução
>
> De baixo para cima: $z = 2$, $y = 2$ e $x = 3 - 4 + 2 = 1$.

**3.** Quantos pivôs tem $\begin{pmatrix} 1 & 5 & 2 \\ 0 & 0 & 3 \\ 0 & 0 & 0 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> O primeiro número diferente de zero de cada linha: 1 e 3. **Dois.**

**4.** No fim do escalonamento apareceu a linha $(0\ \ 0 \mid 5)$. O que ela diz?

> [!resposta] Ver a resolução
>
> $0 = 5$. O sistema é **impossível**.

**5.** Quantas soluções tem $x + y = 0$ e $2x + 2y = 0$?

> [!resposta] Ver a resolução
>
> A segunda é a primeira dobrada. Sobra uma equação para duas letras: **infinitas**, $(t, -t)$.

## Médio

**6.** Resolva $x - y = 1$ e $2x + 3y = 12$.

> [!resposta] Ver a resolução
>
> $L_2 - 2L_1$: $5y = 10$, então $y = 2$.
>
> $x = 3$. Confira: $6 + 6 = 12$.

**7.** Resolva $x + y + z = 6$, $\ 2x - y + z = 3$, $\ x + 2y - z = 2$.

> [!resposta] Ver a resolução
>
> $L_2 - 2L_1$: $-3y - z = -9$. $L_3 - L_1$: $y - 2z = -4$.
>
> Troque as duas e zere: $-7z = -21$, então $z = 3$.
>
> $y = 2$ e $x = 1$.

**8.** Leve $\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 7 \end{pmatrix}$ à forma reduzida.

> [!resposta] Ver a resolução
>
> $L_2 - 2L_1$: $(0, 0, 1)$.
>
> $L_1 - 3L_2$: $\begin{pmatrix} 1 & 2 & 0 \\ 0 & 0 & 1 \end{pmatrix}$.
>
> A segunda coluna não tem pivô.

**9.** Ache todas as soluções de $x + y + 2z = 5$ e $y - z = 1$.

> [!resposta] Ver a resolução
>
> $z$ é livre: $z = t$.
>
> $y = 1 + t$ e $x = 5 - (1 + t) - 2t = 4 - 3t$.
>
> $(4 - 3t,\ 1 + t,\ t)$

**10.** Um sistema homogêneo tem 3 equações e 5 letras. O que dá para garantir?

> [!resposta] Ver a resolução
>
> No máximo 3 pivôs, então sobram **pelo menos 2** letras livres.
>
> Há sempre infinitas soluções, além da nula.

## Difícil

**11.** Discuta $x + ky = 1$ e $kx + y = 1$, conforme $k$.

> [!resposta] Ver a resolução
>
> $L_2 - kL_1$: $(1 - k^2)y = 1 - k$.
>
> $k \ne \pm 1$: uma solução, $x = y = \frac{1}{1 + k}$.
>
> $k = 1$: $0 = 0$, infinitas. $k = -1$: $0 = 2$, nenhuma.

**12.** Resolva $x + y = 3$, $\ y + z = 5$, $\ z + w = 7$, $\ w + x = 5$.

> [!resposta] Ver a resolução
>
> Com $x = t$: $y = 3 - t$, $z = 2 + t$, $w = 5 - t$.
>
> A última: $5 - t + t = 5$. Vale sempre: **infinitas**.
>
> As quatro não são independentes: a 1ª mais a 3ª é igual à 2ª mais a 4ª.

**13.** Que condição $a$, $b$ e $c$ precisam cumprir para $x + y = a$, $\ y - z = b$, $\ x + z = c$ ter solução?

> [!resposta] Ver a resolução
>
> Primeira menos segunda: $x + z = a - b$.
>
> Compare com a terceira: $c = a - b$. Cumprida, há infinitas.

**14.** $(1, 2, 0)$ e $(3, 1, 1)$ resolvem $A\vec{x} = \vec{b}$. Ache mais uma solução e uma de $A\vec{x} = \vec{0}$.

> [!resposta] Ver a resolução
>
> A diferença, $(2, -1, 1)$, resolve o homogêneo: $\vec{b} - \vec{b} = \vec{0}$.
>
> Some de novo: $(5, 0, 2)$ resolve o original.
>
> Toda solução é uma particular mais uma do homogêneo.

**15.** Resolva $\frac{1}{x} + \frac{1}{y} = 5$ e $\frac{2}{x} - \frac{1}{y} = 1$.

> [!resposta] Ver a resolução
>
> Não é linear em $x$ e $y$, mas é em $u = \frac{1}{x}$ e $v = \frac{1}{y}$.
>
> $u + v = 5$ e $2u - v = 1$: $u = 2$ e $v = 3$.
>
> $x = \frac{1}{2}$ e $y = \frac{1}{3}$

## Muito difícil

**16.** Discuta $x + y + z = 1$, $\ x + 2y + 3z = 2$, $\ x + 3y + az = b$, conforme $a$ e $b$.

> [!resposta] Ver a resolução
>
> Tire a primeira das outras: $y + 2z = 1$ e $2y + (a - 1)z = b - 1$.
>
> Mais um passo: $(a - 5)z = b - 3$.
>
> $a \ne 5$: uma solução. $a = 5$ e $b = 3$: infinitas. $a = 5$ e $b \ne 3$: nenhuma.

**17.** Prove que um sistema linear nunca tem **exatamente** duas soluções.

> [!resposta] Ver a resolução
>
> Sejam $\vec{p}$ e $\vec{q}$ soluções diferentes.
>
> O ponto do meio também serve: $A\frac{\vec{p} + \vec{q}}{2} = \frac{\vec{b} + \vec{b}}{2} = \vec{b}$.
>
> Aliás, serve toda a reta que passa por elas: são infinitas.

**18.** Uma barra tem uma ponta a 0 °C e outra a 100 °C. Em 3 pontos igualmente espaçados no meio, cada temperatura é a média das vizinhas. Ache-as. Por que nenhuma passa de 100?

> [!resposta] Ver a resolução
>
> $2a = 0 + b$, $\ 2b = a + c$, $\ 2c = b + 100$.
>
> $b = 2a$, $c = 3a$ e $6a = 2a + 100$: $25$, $50$ e $75$.
>
> Se a maior estivesse no meio, seria a média de duas que não passam dela: só se as três fossem iguais, e assim até a ponta. A maior está sempre na **borda**.

**19.** Escalonar $n$ equações custa cerca de $\frac{2n^3}{3}$ contas. Quantas para $n = 1000$? E se $n$ dobrar?

> [!resposta] Ver a resolução
>
> $\frac{2 \cdot 10^9}{3} \approx 670$ milhões: menos de 1 segundo em um computador comum.
>
> Com $n$ dobrado, $2^3 = 8$ vezes mais.
>
> Por isso os sistemas gigantes pedem outros métodos.

**20.** Discuta $kx + y + z = 1$, $\ x + ky + z = k$, $\ x + y + kz = k^2$.

> [!resposta] Ver a resolução
>
> O determinante é $(k - 1)^2(k + 2)$. Fora de $1$ e $-2$: uma solução.
>
> $k = 1$: as três viram $x + y + z = 1$, infinitas (um plano).
>
> $k = -2$: some as três, $0 = 1 - 2 + 4 = 3$. Nenhuma.

## Errou algum? Volte aqui

- **1:** [Operações elementares](/conceitos/operacoes-elementares)
- **2, 6, 7, 15 e 19:** [Escalonamento](/conceitos/escalonamento)
- **3 e 8:** [Forma escalonada reduzida](/conceitos/forma-escalonada-reduzida)
- **4, 5, 9, 12, 13, 17 e 18:** [Sistemas com uma, nenhuma ou infinitas soluções](/conceitos/quantas-solucoes-tem-um-sistema)
- **10 e 14:** [Sistemas homogêneos](/conceitos/sistemas-homogeneos)
- **11, 16 e 20:** [Sistemas com parâmetro](/conceitos/sistemas-com-parametro)
