> [!analogia] Traduzir, resolver, traduzir de volta
>
> Um problema em japonês. Você traduz para o português, resolve e traduz a resposta. **Laplace** é o tradutor: a equação com derivadas vira uma conta de escola. **Fourier** é outro tradutor: transforma um som em uma lista de notas.

```figura
titulo: Senos somados viram uma onda quadrada
plano: -0.2 6.5 -1.5 1.5
altura: 240
controle: n 1 12 2 1
leitura: {n} notas somadas
curva verde: 4/pi*soma(sen((2*k-1)*x)/(2*k-1),1,n)
segmento neutro: 0 1 3.1416 1
segmento neutro: 3.1416 -1 6.2832 -1
```

## Fácil

**1.** $\mathcal{L}\{5\}$ e $\mathcal{L}\{e^{3t}\}$

> [!resposta] Ver a resolução
>
> $\frac{5}{s}$ e $\frac{1}{s - 3}$

**2.** $\mathcal{L}\{2t + \operatorname{sen} 4t\}$

> [!resposta] Ver a resolução
>
> $\frac{2}{s^2} + \frac{4}{s^2 + 16}$

**3.** Que função tem transformada $\dfrac{6}{s + 2}$?

> [!resposta] Ver a resolução
>
> $6e^{-2t}$

**4.** A série de Fourier de $f(x) = x^3$, em $[-\pi, \pi]$, tem senos ou cossenos?

> [!resposta] Ver a resolução
>
> $x^3$ é ímpar: só **senos**.

**5.** $u = e^{-t}\operatorname{sen} x$ resolve a equação do calor $u_t = u_{xx}$?

> [!resposta] Ver a resolução
>
> $u_t = -u$ e $u_{xx} = -u$. **Sim.**

## Médio

**6.** Resolva $y' + 3y = 0$, $y(0) = 7$, por Laplace.

> [!resposta] Ver a resolução
>
> $sY - 7 + 3Y = 0$, então $Y = \frac{7}{s + 3}$.
>
> $y = 7e^{-3t}$

**7.** Ache a inversa de $\dfrac{s + 7}{s^2 + 4s + 3}$.

> [!resposta] Ver a resolução
>
> Frações parciais: $\frac{s + 7}{(s + 1)(s + 3)} = \frac{3}{s + 1} - \frac{2}{s + 3}$
>
> $3e^{-t} - 2e^{-3t}$

**8.** $\mathcal{L}\{e^{2t}\cos 3t\}$

> [!resposta] Ver a resolução
>
> $\cos 3t$ dá $\frac{s}{s^2 + 9}$. Multiplicar por $e^{2t}$ troca $s$ por $s - 2$.
>
> $\frac{s - 2}{(s - 2)^2 + 9}$

**9.** Ache o $b_1$ da onda quadrada: $f = 1$ em $(0, \pi)$ e $f = -1$ em $(-\pi, 0)$.

> [!resposta] Ver a resolução
>
> $b_1 = \frac{1}{\pi}\int_{-\pi}^{\pi} f\operatorname{sen} x\, dx = \frac{2}{\pi}\int_0^{\pi}\operatorname{sen} x\, dx = \frac{4}{\pi} \approx 1,27$

**10.** Uma força de tamanho 1 liga em $t = 5$. Escreva com o degrau e ache a transformada.

> [!resposta] Ver a resolução
>
> $u(t - 5)$
>
> $\frac{e^{-5s}}{s}$

## Difícil

**11.** Resolva $y'' + 3y' + 2y = 2$, $y(0) = 0$, $y'(0) = 0$, por Laplace.

> [!resposta] Ver a resolução
>
> $Y = \frac{2}{s(s + 1)(s + 2)} = \frac{1}{s} - \frac{2}{s + 1} + \frac{1}{s + 2}$
>
> $y = 1 - 2e^{-t} + e^{-2t}$
>
> Confira: $y(0) = 0$, e a longo prazo vai para 1.

**12.** Uma barra tem $u(x, 0) = 3\operatorname{sen} x + \operatorname{sen} 5x$, com $u_t = u_{xx}$. Ache $u(x, t)$. O que sobra depois de um tempo?

> [!resposta] Ver a resolução
>
> Cada onda some no seu ritmo, $e^{-n^2 t}$:
>
> $u = 3e^{-t}\operatorname{sen} x + e^{-25t}\operatorname{sen} 5x$
>
> A apertada some 25 vezes mais rápido. Sobra só a onda **larga**: o calor alisa.

**13.** Use a onda quadrada em $x = \frac{\pi}{2}$ para achar $1 - \frac{1}{3} + \frac{1}{5} - \cdots$

> [!resposta] Ver a resolução
>
> $1 = \frac{4}{\pi}\left(\operatorname{sen}\frac{\pi}{2} + \frac{\operatorname{sen}\frac{3\pi}{2}}{3} + \cdots\right) = \frac{4}{\pi}\left(1 - \frac{1}{3} + \frac{1}{5} - \cdots\right)$
>
> A soma vale $\frac{\pi}{4}$.

**14.** Um sistema tem $Y = \dfrac{1}{s^2 + 2s + 10}$. Sem inverter, ele balança? Se acalma?

> [!resposta] Ver a resolução
>
> Polos: $s = -1 \pm 3i$.
>
> Parte imaginária 3: **balança**. Parte real $-1$: **se acalma**.
>
> A inversa é $\frac{1}{3}e^{-t}\operatorname{sen} 3t$.

**15.** Uma corda de violão presa nas pontas tem comprimento $L$. Você encurta para $\frac{L}{2}$. O que acontece com a nota?

> [!resposta] Ver a resolução
>
> As ondas que cabem têm frequência $\frac{n c}{2L}$.
>
> Metade do comprimento: frequência **dobra**. A nota sobe uma **oitava**.

## Muito difícil

**16.** Ache $\mathcal{L}\{t\operatorname{sen} t\}$ sem fazer integral.

> [!resposta] Ver a resolução
>
> Multiplicar por $t$ é derivar em $s$ e trocar o sinal.
>
> $-\frac{d}{ds}\left(\frac{1}{s^2 + 1}\right) = \frac{2s}{(s^2 + 1)^2}$

**17.** Resolva $y'' + y = \delta(t - \pi)$, com $y(0) = 0$ e $y'(0) = 1$. O $\delta$ é uma martelada em $t = \pi$, com transformada $e^{-\pi s}$.

> [!resposta] Ver a resolução
>
> $(s^2 + 1)Y - 1 = e^{-\pi s}$, então $Y = \frac{1}{s^2 + 1} + \frac{e^{-\pi s}}{s^2 + 1}$.
>
> Antes de $\pi$: $y = \operatorname{sen} t$. Depois, soma $\operatorname{sen}(t - \pi) = -\operatorname{sen} t$.
>
> Dá **zero** para sempre. A martelada na hora certa parou o balanço.

**18.** A série de Fourier de $f(x) = x^2$ em $[-\pi, \pi]$ é $\dfrac{\pi^2}{3} + 4\displaystyle\sum_{n=1}^{\infty} \frac{(-1)^n}{n^2}\cos nx$. Que soma aparece em $x = 0$?

> [!resposta] Ver a resolução
>
> $0 = \frac{\pi^2}{3} + 4\left(-1 + \frac{1}{4} - \frac{1}{9} + \cdots\right)$
>
> $1 - \frac{1}{4} + \frac{1}{9} - \frac{1}{16} + \cdots = \frac{\pi^2}{12}$

**19.** Ache $\displaystyle\int_0^{\infty} \frac{\operatorname{sen} t}{t}\, dt$ usando a transformada.

> [!resposta] Ver a resolução
>
> Dividir por $t$ é integrar em $s$: $\mathcal{L}\left\{\frac{\operatorname{sen} t}{t}\right\} = \int_s^{\infty} \frac{d\sigma}{\sigma^2 + 1} = \frac{\pi}{2} - \arctg s$.
>
> A integral pedida é a transformada com $s \to 0$.
>
> $\frac{\pi}{2}$

**20.** A temperatura do chão varia no ano como $\cos(\omega t)$. A uma profundidade $x$, ela é $e^{-ax}\cos(\omega t - ax)$. Ache $a$ em $u_t = ku_{xx}$. O que acontece na profundidade $\frac{\pi}{a}$?

> [!resposta] Ver a resolução
>
> $u_t = -\omega e^{-ax}\operatorname{sen}(\omega t - ax)$ e $u_{xx} = -2a^2e^{-ax}\operatorname{sen}(\omega t - ax)$.
>
> Então $\omega = 2ka^2$ e $a = \sqrt{\frac{\omega}{2k}}$.
>
> Em $x = \frac{\pi}{a}$, o cosseno está ao contrário: lá embaixo é “inverno” quando em cima é verão, com só 4% da variação. Boa adega.

## Errou algum? Volte aqui

- **1, 2 e 3:** [Transformada de Laplace](/conceitos/transformada-de-laplace)
- **7, 8, 10, 16 e 19:** [Propriedades da transformada de Laplace](/conceitos/propriedades-da-transformada-de-laplace)
- **6, 11, 14 e 17:** [Resolver equações com Laplace](/conceitos/resolver-equacoes-com-laplace)
- **4, 9, 13 e 18:** [Séries de Fourier](/conceitos/series-de-fourier)
- **5, 12, 15 e 20:** [Equações diferenciais parciais: calor e onda](/conceitos/equacoes-diferenciais-parciais)
