> [!analogia] Chegar perto da porta sem entrar
>
> O limite pergunta **para onde você está indo**, e não onde está. Dá para saber em que porta alguém vai parar só vendo o caminho, mesmo que a porta esteja trancada. Quando a conta direta travar (zero sobre zero), olhe o caminho: valores cada vez mais perto.

```figura
titulo: O buraco não impede o limite
plano: -0.6 4.4 -0.6 5.6
altura: 240
controle: h 0.1 1.8 1.5 0.1
leitura: x = {2-h}: altura {4-h}. x = {2+h}: altura {4+h}
curva verde: x+2
ponto ambar: 2-h 4-h
ponto ambar: 2+h 4+h
aberto neutro: 2 4
```

## Fácil

**1.** $\displaystyle\lim_{x \to 3} (2x^2 - 5x + 1)$

> [!resposta] Ver a resolução
>
> Polinômio não tem armadilha: troque $x$ por 3.
>
> $18 - 15 + 1 = 4$

**2.** $\displaystyle\lim_{x \to 2} \frac{x + 6}{x^2}$

> [!resposta] Ver a resolução
>
> O de baixo vale 4, e não zero. Pode trocar direto.
>
> $\frac{8}{4} = 2$

**3.** Perto de $x = 1$, pela esquerda, $f$ se aproxima de 5. Pela direita, de 7. Quanto é $\displaystyle\lim_{x \to 1} f(x)$?

> [!resposta] Ver a resolução
>
> Cada lado aponta para um lugar.
>
> O limite **não existe**.

**4.** Com $\lim f = 6$ e $\lim g = -2$, quanto é $\lim \dfrac{f}{g}$ e $\lim (f - g)$?

> [!resposta] Ver a resolução
>
> $\frac{6}{-2} = -3$ e $6 - (-2) = 8$.

**5.** $\displaystyle\lim_{x \to \infty} \frac{5}{x}$

> [!resposta] Ver a resolução
>
> Cinco pizzas divididas por cada vez mais gente.
>
> A fatia vai para **0**.

## Médio

**6.** $\displaystyle\lim_{x \to 5} \frac{x^2 - 7x + 10}{x - 5}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{0}{0}$. Fatore o de cima: $(x - 5)(x - 2)$.
>
> Corte $(x - 5)$: sobra $x - 2$.
>
> Em $x = 5$: **3**.

**7.** $\displaystyle\lim_{x \to 0} \frac{\sqrt{x + 25} - 5}{x}$

> [!resposta] Ver a resolução
>
> $\frac{0}{0}$, com raiz. Multiplique em cima e embaixo por $\sqrt{x + 25} + 5$.
>
> $$
> \frac{x + 25 - 25}{x(\sqrt{x + 25} + 5)} = \frac{1}{\sqrt{x + 25} + 5}
> $$
>
> Em $x = 0$: $\frac{1}{10}$.

**8.** $\displaystyle\lim_{x \to \infty} \frac{3x^2 - x + 4}{6x^2 + 9}$

> [!resposta] Ver a resolução
>
> Divida tudo por $x^2$, o maior grau.
>
> $\frac{3 - \frac{1}{x} + \frac{4}{x^2}}{6 + \frac{9}{x^2}}$: as frações pequenas somem.
>
> $\frac{3}{6} = \frac{1}{2}$

**9.** $\displaystyle\lim_{x \to 2^+} \frac{x + 1}{x - 2}$ e $\displaystyle\lim_{x \to 2^-} \frac{x + 1}{x - 2}$

> [!resposta] Ver a resolução
>
> Em cima vai para 3. Embaixo vai para 0.
>
> Pela direita, embaixo é positivo e minúsculo: $+\infty$.
>
> Pela esquerda, é negativo e minúsculo: $-\infty$.
>
> $x = 2$ é uma assíntota vertical.

**10.** $\displaystyle\lim_{x \to 0} \frac{\operatorname{sen} 5x}{x}$

> [!resposta] Ver a resolução
>
> O limite pronto é $\frac{\operatorname{sen} u}{u} \to 1$, com o **mesmo** $u$ em cima e embaixo.
>
> $$
> 5 \cdot \frac{\operatorname{sen} 5x}{5x} \to 5 \cdot 1 = 5
> $$

## Difícil

**11.** $\displaystyle\lim_{x \to 0} x^2 \operatorname{sen}\frac{1}{x}$

> [!resposta] Ver a resolução
>
> O seno fica maluco perto de zero, mas nunca sai de $[-1, 1]$.
>
> $$
> -x^2 \le x^2 \operatorname{sen}\frac{1}{x} \le x^2
> $$
>
> Os dois lados vão para 0. O do meio, espremido, também: **0**.

**12.** $\displaystyle\lim_{x \to 0} \frac{1 - \cos x}{x^2}$

> [!resposta] Ver a resolução
>
> Multiplique em cima e embaixo por $1 + \cos x$. Em cima vira $1 - \cos^2 x = \operatorname{sen}^2 x$.
>
> $$
> \left(\frac{\operatorname{sen} x}{x}\right)^2 \cdot \frac{1}{1 + \cos x} \to 1 \cdot \frac{1}{2}
> $$
>
> Resposta: $\frac{1}{2}$.

**13.** Ache $a$ para existir $\displaystyle\lim_{x \to 1} f(x)$, com $f(x) = \begin{cases} x^2 + a, & x < 1 \\ 4x - 1, & x > 1 \end{cases}$

> [!resposta] Ver a resolução
>
> Pela esquerda: $1 + a$. Pela direita: $3$.
>
> Precisam ser iguais: $a = 2$.

**14.** $\displaystyle\lim_{x \to \infty} \left(1 + \frac{3}{x}\right)^{2x}$

> [!resposta] Ver a resolução
>
> É do tipo $1^\infty$: não vale 1. O limite pronto é $\left(1 + \frac{k}{x}\right)^x \to e^k$.
>
> O expoente $2x$ eleva isso ao quadrado: $(e^3)^2 = e^6 \approx 403$

**15.** Prove pela definição que $\displaystyle\lim_{x \to 2} (3x + 1) = 7$.

> [!resposta] Ver a resolução
>
> Alguém dá um erro permitido $\varepsilon$. Você responde com uma distância $\delta$.
>
> O erro é $\lvert 3x + 1 - 7 \rvert = 3\lvert x - 2 \rvert$.
>
> Para ele ser menor que $\varepsilon$, basta $\lvert x - 2 \rvert < \frac{\varepsilon}{3}$.
>
> Escolha $\delta = \frac{\varepsilon}{3}$. Funciona para qualquer $\varepsilon$, então está provado.

## Muito difícil

**16.** $\displaystyle\lim_{x \to 0} \frac{\tg x - \operatorname{sen} x}{x^3}$

> [!resposta] Ver a resolução
>
> $\tg x - \operatorname{sen} x = \tg x(1 - \cos x)$.
>
> Separe em limites conhecidos: $\frac{\tg x}{x} \cdot \frac{1 - \cos x}{x^2} \to 1 \cdot \frac{1}{2}$.
>
> Resposta: $\frac{1}{2}$.

**17.** $\displaystyle\lim_{x \to 1} \frac{\sqrt[3]{x} - 1}{\sqrt{x} - 1}$

> [!resposta] Ver a resolução
>
> Troque $x = u^6$, para sumir com as duas raízes: $\frac{u^2 - 1}{u^3 - 1}$.
>
> $\frac{(u - 1)(u + 1)}{(u - 1)(u^2 + u + 1)} \to \frac{2}{3}$

**18.** $\displaystyle\lim_{x \to -\infty} \frac{\sqrt{4x^2 + 1}}{x - 3}$

> [!resposta] Ver a resolução
>
> Para $x$ negativo, $\sqrt{x^2} = -x$. É aqui que quase todo mundo erra.
>
> $\frac{-x\sqrt{4 + \frac{1}{x^2}}}{x(1 - \frac{3}{x})} \to -2$

**19.** Ache $a$ e $b$ para $\displaystyle\lim_{x \to 2} \frac{x^2 + ax + b}{x - 2} = 7$.

> [!resposta] Ver a resolução
>
> O de cima precisa zerar em 2, senão explode: $4 + 2a + b = 0$.
>
> Então ele é $(x - 2)(x + c)$, e o limite é $2 + c = 7$: $c = 5$.
>
> $(x - 2)(x + 5) = x^2 + 3x - 10$: $a = 3$, $b = -10$.

**20.** Um polígono regular de $n$ lados está dentro de um círculo de raio 1. Mostre, com limite, que o perímetro vai para $2\pi$.

> [!resposta] Ver a resolução
>
> Cada lado mede $2\operatorname{sen}\frac{\pi}{n}$. Perímetro: $2n\operatorname{sen}\frac{\pi}{n}$.
>
> Escreva como $2\pi \cdot \frac{\operatorname{sen}(\pi/n)}{\pi/n}$.
>
> Com $n \to \infty$, $\frac{\pi}{n} \to 0$, e a fração vai para 1. Sobra $2\pi$. Arquimedes fez isso com 96 lados.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 17 e 19:** [Como calcular limites: substituir, fatorar e racionalizar](/conceitos/calcular-limites)
- **3 e 13:** [Limites laterais](/conceitos/limites-laterais)
- **4:** [Propriedades dos limites](/conceitos/propriedades-dos-limites)
- **5, 8 e 18:** [Limites no infinito e assíntotas horizontais](/conceitos/limites-no-infinito)
- **9:** [Limites infinitos e assíntotas verticais](/conceitos/limites-infinitos)
- **10, 12, 14, 16 e 20:** [Limites fundamentais: sen x / x e o número e](/conceitos/limites-fundamentais)
- **11:** [Teorema do confronto](/conceitos/teorema-do-confronto)
- **15:** [Definição formal de limite: épsilon e delta](/conceitos/definicao-formal-de-limite)
