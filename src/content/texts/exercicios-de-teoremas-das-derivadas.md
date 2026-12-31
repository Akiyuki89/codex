> [!analogia] O radar de velocidade média
>
> Você passou pelo radar A às 14 h e pelo B, a 60 km, às 14h30. Média: 120 km/h. Mesmo sem ninguém ver, em **algum instante** o velocímetro marcou exatamente 120. É o teorema do valor médio, e é assim que a multa por média funciona.

```figura
titulo: Em algum ponto, a tangente é paralela à reta
plano: -0.4 4.4 -0.8 4.8
altura: 240
curva neutro: x^2/4
segmento ambar: 0 0 4 4
curva verde: x-1
ponto verde: 2 1 | c @ 2.3 0.55
ponto ambar: 0 0
ponto ambar: 4 4
```

## Aquecimento

**1.** Ache os pontos críticos de $f(x) = x^2 - 10x + 3$.

> [!resposta] Ver a resolução
>
> $f'(x) = 2x - 10 = 0$, em $x = 5$.

**2.** $f'(3) = 0$. Então $f$ tem um topo ou um fundo em $x = 3$?

> [!resposta] Ver a resolução
>
> **Nem sempre.** Em $f(x) = (x - 3)^3$, a derivada zera em 3, e a curva só faz uma pausa na subida.

**3.** Rolle vale para $f(x) = x^2 - 4x$ em $[0, 4]$? Ache o $c$.

> [!resposta] Ver a resolução
>
> É polinômio, e $f(0) = f(4) = 0$. Vale.
>
> $f'(c) = 2c - 4 = 0$, então $c = 2$.

**4.** Um corredor fez 10 km em 50 minutos. Em algum instante a velocidade dele foi exatamente 12 km/h?

> [!resposta] Ver a resolução
>
> Média: $\frac{10}{50/60} = 12$ km/h.
>
> **Sim**, pelo teorema do valor médio.

**5.** $\displaystyle\lim_{x \to 0} \frac{e^x - 1}{x}$

> [!resposta] Ver a resolução
>
> $\frac{0}{0}$: derive em cima e embaixo, **separados**.
>
> $\frac{e^x}{1} \to 1$

## Para firmar

**6.** Ache o $c$ do valor médio para $f(x) = x^3$ em $[0, 3]$.

> [!resposta] Ver a resolução
>
> Média: $\frac{27 - 0}{3} = 9$.
>
> $3c^2 = 9$, então $c = \sqrt{3} \approx 1,73$. (O $-\sqrt{3}$ fica fora do intervalo.)

**7.** Ache os pontos críticos de $f(x) = x + \dfrac{9}{x}$.

> [!resposta] Ver a resolução
>
> $f'(x) = 1 - \frac{9}{x^2} = 0$: $x = 3$ ou $x = -3$.
>
> $x = 0$ não conta: nem faz parte do domínio.

**8.** $\displaystyle\lim_{x \to \infty} \frac{\ln x}{x}$

> [!resposta] Ver a resolução
>
> $\frac{\infty}{\infty}$: L'Hôpital.
>
> $\frac{1/x}{1} = \frac{1}{x} \to 0$
>
> O logaritmo perde para a reta.

**9.** $\displaystyle\lim_{x \to 0} \frac{x - \operatorname{sen} x}{x^3}$

> [!resposta] Ver a resolução
>
> L'Hôpital três vezes, conferindo $\frac{0}{0}$ a cada uma.
>
> $\frac{1 - \cos x}{3x^2} \to \frac{\operatorname{sen} x}{6x} \to \frac{\cos x}{6}$
>
> Resposta: $\frac{1}{6}$.

**10.** Por que Rolle não vale para $f(x) = \lvert x \rvert$ em $[-1, 1]$, se $f(-1) = f(1)$?

> [!resposta] Ver a resolução
>
> Falta uma condição: ser derivável por dentro.
>
> Em $x = 0$ há um bico. De fato, a derivada só vale $-1$ ou $1$, nunca zero.

## Desafio

**11.** Mostre que $x^3 + 3x + 1 = 0$ tem **uma única** raiz real.

> [!resposta] Ver a resolução
>
> Existe: $f(-1) = -3$ e $f(0) = 1$, trocou de sinal.
>
> Se houvesse duas, Rolle daria um ponto com $f' = 0$ entre elas.
>
> Mas $f'(x) = 3x^2 + 3$ é sempre positiva. Contradição: é **uma só**.

**12.** $\displaystyle\lim_{x \to 0^+} x\ln x$

> [!resposta] Ver a resolução
>
> $0 \cdot (-\infty)$: transforme em fração, $\frac{\ln x}{1/x}$.
>
> L'Hôpital: $\frac{1/x}{-1/x^2} = -x \to 0$

**13.** Use o valor médio para mostrar que $\lvert \operatorname{sen} a - \operatorname{sen} b \rvert \le \lvert a - b \rvert$.

> [!resposta] Ver a resolução
>
> $\operatorname{sen} a - \operatorname{sen} b = \cos c \cdot (a - b)$, para algum $c$ entre eles.
>
> $\lvert \cos c \rvert \le 1$. Então o lado esquerdo nunca passa do direito.

**14.** Ache o erro: $\displaystyle\lim_{x \to 1} \frac{x^2 + 1}{x + 1} = \lim_{x \to 1} \frac{2x}{1} = 2$.

> [!resposta] Ver a resolução
>
> Troque $x$ por 1: dá $\frac{2}{2} = 1$, sem indeterminação nenhuma.
>
> L'Hôpital **não podia** ser usado. O limite certo é **1**.

**15.** $\displaystyle\lim_{x \to 0^+} x^x$

> [!resposta] Ver a resolução
>
> $0^0$: passe logaritmo. $\ln y = x\ln x$, que vai para 0 (exercício 12).
>
> Se $\ln y \to 0$, então $y \to e^0 = 1$.

## Errou algum? Volte aqui

- **1, 2 e 7:** [Pontos críticos e o teorema de Fermat](/conceitos/teorema-de-fermat-e-pontos-criticos)
- **3, 10 e 11:** [Teorema de Rolle](/conceitos/teorema-de-rolle)
- **4, 6 e 13:** [Teorema do valor médio](/conceitos/teorema-do-valor-medio)
- **5, 8, 9, 12, 14 e 15:** [Regra de L'Hôpital](/conceitos/regra-de-lhopital)
