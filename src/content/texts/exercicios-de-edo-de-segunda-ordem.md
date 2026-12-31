> [!analogia] O amortecedor do carro
>
> Passe em uma lombada. Amortecedor gasto: o carro balança e balança (raízes complexas). Duro demais: volta devagar, sem balançar (duas raízes reais). No ponto certo: volta depressa e não balança (raiz dupla). Três comportamentos, uma equação.

```figura
titulo: Mexa no freio da mola
plano: -0.3 12.3 -1.15 1.25
altura: 230
controle: c 0 1.8 0.4 0.2
leitura: freio c = {c}
curva verde: exp(0-c*x/2)*(cos(raiz(1-c^2/4)*x)+c/2/raiz(1-c^2/4)*sen(raiz(1-c^2/4)*x)) 0 12.3
curva neutro: exp(0-c*x/2) 0 12.3
```

## Aquecimento

**1.** $y'' - 5y' + 6y = 0$

> [!resposta] Ver a resolução
>
> $r^2 - 5r + 6 = 0$: $r = 2$ e $r = 3$.
>
> $y = C_1 e^{2x} + C_2 e^{3x}$

**2.** $y'' + 16y = 0$

> [!resposta] Ver a resolução
>
> $r^2 = -16$: $r = \pm 4i$.
>
> $y = C_1\cos 4x + C_2\operatorname{sen} 4x$

**3.** $y'' - 4y' + 4y = 0$

> [!resposta] Ver a resolução
>
> $(r - 2)^2 = 0$, raiz dupla: o segundo ganha um $x$.
>
> $y = (C_1 + C_2 x)e^{2x}$

**4.** Uma massa de 2 kg em uma mola de $k = 8$ N/m. Qual é o período?

> [!resposta] Ver a resolução
>
> $\omega = \sqrt{\frac{8}{2}} = 2$
>
> $T = \frac{2\pi}{2} = \pi \approx 3,14$ s

**5.** Que chute você faria para $y'' + 3y = 5x^2$?

> [!resposta] Ver a resolução
>
> Polinômio de grau 2, **completo**: $Ax^2 + Bx + C$.

## Para firmar

**6.** $y'' + 2y' + 5y = 0$, $y(0) = 1$, $y'(0) = -1$

> [!resposta] Ver a resolução
>
> $r = -1 \pm 2i$: $y = e^{-x}(C_1\cos 2x + C_2\operatorname{sen} 2x)$.
>
> $C_1 = 1$. $y'(0) = -C_1 + 2C_2 = -1$, então $C_2 = 0$.
>
> $y = e^{-x}\cos 2x$

**7.** Ache uma solução particular de $y'' - y = 3e^{2x}$.

> [!resposta] Ver a resolução
>
> Chute $Ae^{2x}$: $4A - A = 3$, então $A = 1$.
>
> $y_p = e^{2x}$

**8.** Massa 1, mola $k = 25$. Qual freio $c$ é o crítico? E com $c = 6$, balança?

> [!resposta] Ver a resolução
>
> Crítico: $c = 2\sqrt{km} = 10$.
>
> $6 < 10$: **balança**, cada vez menos. $r = -3 \pm 4i$.

**9.** Resolva $y'' + y' = 2$.

> [!resposta] Ver a resolução
>
> Homogênea: $r = 0$ e $r = -1$, então $C_1 + C_2 e^{-x}$.
>
> Constante já está na homogênea: chute $Ax$. Dá $A = 2$.
>
> $y = C_1 + C_2 e^{-x} + 2x$

**10.** Escreva $x'' + 4x' + 3x = 0$ como sistema e ache os autovalores.

> [!resposta] Ver a resolução
>
> Com $v = x'$: $x' = v$ e $v' = -3x - 4v$.
>
> $\lambda^2 + 4\lambda + 3 = 0$: $-1$ e $-3$. São as mesmas raízes. Tudo vai para o zero.

## Desafio

**11.** $y'' + 4y = \cos 2x$. O que acontece com o tempo?

> [!resposta] Ver a resolução
>
> $\cos 2x$ já é da homogênea: chute $x(A\cos 2x + B\operatorname{sen} 2x)$.
>
> $A = 0$ e $B = \frac{1}{4}$: $y_p = \frac{x\operatorname{sen} 2x}{4}$.
>
> O $x$ na frente faz a oscilação **crescer sem parar**: é a ressonância.

**12.** Resolva $y'' + y = \dfrac{1}{\cos x}$ por variação de parâmetros.

> [!resposta] Ver a resolução
>
> $y_1 = \cos x$, $y_2 = \operatorname{sen} x$, Wronskiano 1.
>
> $u_1' = -\operatorname{sen} x \cdot \frac{1}{\cos x}$ dá $u_1 = \ln\lvert\cos x\rvert$.
>
> $u_2' = 1$ dá $u_2 = x$.
>
> $y_p = \cos x\ln\lvert\cos x\rvert + x\operatorname{sen} x$

**13.** Um pêndulo de 1 m tem período de cerca de 2 s. Que comprimento dá 1 s?

> [!resposta] Ver a resolução
>
> $T = 2\pi\sqrt{\frac{L}{g}}$: o período cresce com a **raiz** do comprimento.
>
> Metade do período pede $\frac{1}{4}$ do comprimento: 25 cm.

**14.** O sistema $x' = y$, $y' = x$ tem que retrato na origem? Que ponto de partida cai no zero?

> [!resposta] Ver a resolução
>
> $\lambda^2 = 1$: $1$ e $-1$. Sinais opostos: **sela**.
>
> Só quem está na direção do autovalor $-1$, a reta $y = -x$, chega à origem. Todos os outros fogem.

**15.** Para que valores de $c$ a solução de $y'' + cy' + 9y = 0$ vai a zero **sem** cruzar o zero infinitas vezes?

> [!resposta] Ver a resolução
>
> Ir a zero: $c > 0$.
>
> Não balançar: raízes reais, $c^2 - 36 \ge 0$, então $c \ge 6$.
>
> Resposta: $c \ge 6$.

## Errou algum? Volte aqui

- **1, 2, 3 e 6:** [Equações lineares homogêneas de segunda ordem](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem)
- **4, 8, 13 e 15:** [Massa, mola e amortecimento](/conceitos/massa-mola-e-amortecimento)
- **5, 7 e 9:** [Coeficientes a determinar](/conceitos/coeficientes-a-determinar)
- **12:** [Variação de parâmetros](/conceitos/variacao-de-parametros)
- **11:** [Oscilação forçada e ressonância](/conceitos/ressonancia)
- **10 e 14:** [Sistemas de equações diferenciais](/conceitos/sistemas-de-equacoes-diferenciais)
