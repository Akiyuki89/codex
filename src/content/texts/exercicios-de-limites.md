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

## Um exercício feito do começo ao fim

Este exemplo junta os dois passos que mais aparecem: **reconhecer** o zero sobre zero e **limpar** a fração até ele ir embora.

Calcule $\displaystyle\lim_{x \to 4} \frac{x - 4}{\sqrt{x} - 2}$.

```conta
Limpar o zero sobre zero
\frac{4 - 4}{\sqrt{4} - 2} = \frac{0}{0} | troque primeiro: deu o aviso de que há algo para cortar
\frac{x - 4}{\sqrt{x} - 2} \cdot \frac{\sqrt{x} + 2}{\sqrt{x} + 2} | multiplique por 1, escrito com o **mesmo par** e o sinal trocado
= \frac{(x - 4)(\sqrt{x} + 2)}{(\sqrt{x})^2 - 2^2} | embaixo: $(a - b)(a + b) = a^2 - b^2$, e a raiz some
= \frac{(x - 4)(\sqrt{x} + 2)}{x - 4} | $(\sqrt{x})^2 = x$ e $2^2 = 4$
= \sqrt{x} + 2 | corte $(x - 4)$: pode, porque $x$ chega perto de 4 mas não é 4
\lim_{x \to 4}(\sqrt{x} + 2) = 2 + 2 = 4 | agora a troca direta funciona
```

Confira chegando perto pelos dois lados. Em $x = 4,01$ a fração vale $4,0025$. Em $x = 3,99$, vale $3,9975$. As duas apontam para o 4.

## Fácil

**1.** $\displaystyle\lim_{x \to 3} (2x^2 - 5x + 1)$

> [!resposta] Ver a resolução
>
> É um polinômio: só há multiplicação, soma e subtração. Nada pode dar errado, então o limite é o valor no próprio ponto. Troque $x$ por 3:
>
> $$
> 2 \cdot 3^2 - 5 \cdot 3 + 1
> $$
>
> Primeiro a potência, depois as multiplicações:
>
> $$
> 2 \cdot 9 - 15 + 1 = 18 - 15 + 1 = 4
> $$
>
> O limite é **4**.
>
> Confira perto dali: em $x = 3,01$ dá $4,07$, colado no 4.

**2.** $\displaystyle\lim_{x \to 2} \frac{x + 6}{x^2}$

> [!resposta] Ver a resolução
>
> Antes de trocar, olhe o de baixo. Em $x = 2$ ele vale $2^2 = 4$, que não é zero. Não há perigo, então troque direto:
>
> $$
> \frac{2 + 6}{2^2} = \frac{8}{4} = 2
> $$
>
> O limite é **2**.

**3.** Perto de $x = 1$, pela esquerda, $f$ se aproxima de 5. Pela direita, de 7. Quanto é $\displaystyle\lim_{x \to 1} f(x)$?

> [!resposta] Ver a resolução
>
> O limite só existe quando os **dois lados** levam ao mesmo lugar.
>
> $$
> \lim_{x \to 1^-} f(x) = 5 \qquad \lim_{x \to 1^+} f(x) = 7
> $$
>
> O sinal $-$ quer dizer “vindo da esquerda”, e o $+$, “vindo da direita”.
>
> $5 \ne 7$: cada lado aponta para um lugar. O limite **não existe**.
>
> Não vale tirar a média nem escolher um dos dois. No desenho, a curva dá um salto de altura 2 em $x = 1$.

**4.** Com $\lim f = 6$ e $\lim g = -2$, quanto é $\lim \dfrac{f}{g}$ e $\lim (f - g)$?

> [!resposta] Ver a resolução
>
> Quando os dois limites existem, dá para fazer a conta com eles, como se fossem números. Na divisão, só é preciso que o de baixo não seja zero, e $-2$ não é.
>
> $$
> \lim \frac{f}{g} = \frac{\lim f}{\lim g} = \frac{6}{-2} = -3
> $$
>
> Na subtração, cuidado com o sinal. Tirar um número negativo é somar:
>
> $$
> \lim (f - g) = 6 - (-2) = 6 + 2 = 8
> $$

**5.** $\displaystyle\lim_{x \to \infty} \frac{5}{x}$

> [!resposta] Ver a resolução
>
> Troque $x$ por números cada vez maiores e veja o que acontece:
>
> $$
> \frac{5}{10} = 0,5 \qquad \frac{5}{1000} = 0,005
> $$
>
> $$
> \frac{5}{1.000.000} = 0,000005
> $$
>
> São 5 pizzas divididas por cada vez mais gente. A fatia fica tão pequena quanto você quiser, sem nunca ser negativa.
>
> O limite é **0**.

## Médio

**6.** $\displaystyle\lim_{x \to 5} \frac{x^2 - 7x + 10}{x - 5}$

> [!resposta] Ver a resolução
>
> Troque direto: $\frac{25 - 35 + 10}{5 - 5} = \frac{0}{0}$. É o aviso: há um fator que zera em cima e embaixo.
>
> Fatore o de cima. Dois números com soma 7 e produto 10: são 5 e 2.
>
> $$
> x^2 - 7x + 10 = (x - 5)(x - 2)
> $$
>
> Ponha na fração e corte o $(x - 5)$:
>
> $$
> \frac{(x - 5)(x - 2)}{x - 5} = x - 2
> $$
>
> Agora troque $x$ por 5: $5 - 2 = 3$.
>
> O limite é **3**.
>
> Confira com $x = 5,1$: $\frac{26,01 - 35,7 + 10}{0,1} = \frac{0,31}{0,1} = 3,1$.

**7.** $\displaystyle\lim_{x \to 0} \frac{\sqrt{x + 25} - 5}{x}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{\sqrt{25} - 5}{0} = \frac{0}{0}$. Com raiz, o truque é multiplicar em cima e embaixo pelo mesmo par com o sinal trocado, $\sqrt{x + 25} + 5$.
>
> Em cima aparece $(a - b)(a + b) = a^2 - b^2$, e a raiz some:
>
> $$
> (\sqrt{x + 25})^2 - 5^2 = x + 25 - 25 = x
> $$
>
> A fração fica:
>
> $$
> \frac{x}{x(\sqrt{x + 25} + 5)} = \frac{1}{\sqrt{x + 25} + 5}
> $$
>
> O $x$ de cima cortou com o de baixo, e era ele que dava o zero. Agora troque $x$ por 0:
>
> $$
> \frac{1}{\sqrt{25} + 5} = \frac{1}{10}
> $$
>
> Confira com $x = 0,1$: $\frac{\sqrt{25,1} - 5}{0,1} \approx 0,0999$.

**8.** $\displaystyle\lim_{x \to \infty} \frac{3x^2 - x + 4}{6x^2 + 9}$

> [!resposta] Ver a resolução
>
> Em cima e embaixo crescem sem parar. Para comparar, divida **tudo** pela maior potência, $x^2$. Dividir os dois pelo mesmo número não muda a fração:
>
> $$
> \frac{\frac{3x^2}{x^2} - \frac{x}{x^2} + \frac{4}{x^2}}{\frac{6x^2}{x^2} + \frac{9}{x^2}} = \frac{3 - \frac{1}{x} + \frac{4}{x^2}}{6 + \frac{9}{x^2}}
> $$
>
> Com $x$ enorme, $\frac{1}{x}$, $\frac{4}{x^2}$ e $\frac{9}{x^2}$ vão para zero. Sobra:
>
> $$
> \frac{3 - 0 + 0}{6 + 0} = \frac{3}{6} = \frac{1}{2}
> $$
>
> O limite é **$\frac{1}{2}$**: só os termos de maior grau contam.
>
> Confira com $x = 100$: $\frac{29904}{60009} \approx 0,498$.

**9.** $\displaystyle\lim_{x \to 2^+} \frac{x + 1}{x - 2}$ e $\displaystyle\lim_{x \to 2^-} \frac{x + 1}{x - 2}$

> [!resposta] Ver a resolução
>
> Em $x = 2$, o de cima vale $2 + 1 = 3$, e o de baixo vale 0. Número dividido por quase zero dá algo enorme. Falta saber o **sinal**.
>
> **Pela direita**, $x$ é um pouco maior que 2. Por exemplo, $x = 2,001$:
>
> $$
> \frac{3,001}{0,001} = 3001
> $$
>
> Positivo e enorme: o limite é **$+\infty$**.
>
> **Pela esquerda**, $x$ é um pouco menor que 2. Por exemplo, $x = 1,999$:
>
> $$
> \frac{2,999}{-0,001} = -2999
> $$
>
> Negativo e enorme: o limite é **$-\infty$**.
>
> A reta $x = 2$ é uma parede que a curva nunca toca: uma assíntota vertical.

**10.** $\displaystyle\lim_{x \to 0} \frac{\operatorname{sen} 5x}{x}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{\sen 0}{0} = \frac{0}{0}$. Aqui entra um limite que já vem pronto:
>
> $$
> \lim_{u \to 0} \frac{\sen u}{u} = 1
> $$
>
> Ele só vale quando o que está dentro do seno é **igual** ao que está embaixo. Aqui dentro está $5x$ e embaixo está $x$. Multiplique em cima e embaixo por 5:
>
> $$
> \frac{\sen 5x}{x} = \frac{5\sen 5x}{5x} = 5 \cdot \frac{\sen 5x}{5x}
> $$
>
> Agora são iguais. Com $x$ indo a 0, $5x$ também vai:
>
> $$
> 5 \cdot 1 = 5
> $$
>
> O limite é **5**.
>
> Confira com $x = 0,01$: $\frac{\sen 0,05}{0,01} \approx 4,998$.

## Difícil

**11.** $\displaystyle\lim_{x \to 0} x^2 \operatorname{sen}\frac{1}{x}$

> [!resposta] Ver a resolução
>
> Perto de zero, $\frac{1}{x}$ fica gigante e o seno balança sem parar. Ele sozinho não tem limite. Mas ele nunca sai do intervalo de $-1$ a $1$:
>
> $$
> -1 \le \sen\frac{1}{x} \le 1
> $$
>
> Multiplique tudo por $x^2$. Como $x^2$ é positivo, os sinais não viram:
>
> $$
> -x^2 \le x^2\sen\frac{1}{x} \le x^2
> $$
>
> Veja as duas pontas com $x$ indo a 0: $-x^2 \to 0$ e $x^2 \to 0$.
>
> O do meio está espremido entre duas coisas que vão para 0. Ele não tem para onde fugir: o limite é **0**.
>
> É o **teorema do confronto**. Confira com $x = 0,01$: o valor não passa de $0,01^2 = 0,0001$.

**12.** $\displaystyle\lim_{x \to 0} \frac{1 - \cos x}{x^2}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{1 - 1}{0} = \frac{0}{0}$. Use o mesmo truque do par trocado, com $1 + \cos x$:
>
> $$
> \frac{(1 - \cos x)(1 + \cos x)}{x^2(1 + \cos x)} = \frac{1 - \cos^2 x}{x^2(1 + \cos x)}
> $$
>
> Pela relação fundamental, $1 - \cos^2 x = \sen^2 x$:
>
> $$
> = \frac{\sen^2 x}{x^2(1 + \cos x)}
> $$
>
> Separe em pedaços conhecidos:
>
> $$
> = \left(\frac{\sen x}{x}\right)^2 \cdot \frac{1}{1 + \cos x}
> $$
>
> O primeiro vai para $1^2 = 1$. No segundo, $\cos 0 = 1$, então vai para $\frac{1}{1 + 1} = \frac{1}{2}$.
>
> $$
> 1 \cdot \frac{1}{2} = \frac{1}{2}
> $$
>
> Confira com $x = 0,1$: $\frac{1 - 0,995004}{0,01} \approx 0,4996$.

**13.** Ache $a$ para existir $\displaystyle\lim_{x \to 1} f(x)$, com $f(x) = \begin{cases} x^2 + a, & x < 1 \\ 4x - 1, & x > 1 \end{cases}$

> [!resposta] Ver a resolução
>
> Para o limite existir, os dois lados precisam levar ao mesmo lugar.
>
> **Pela esquerda** vale o primeiro pedaço. Troque $x$ por 1:
>
> $$
> 1^2 + a = 1 + a
> $$
>
> **Pela direita** vale o segundo:
>
> $$
> 4 \cdot 1 - 1 = 3
> $$
>
> Iguale os dois:
>
> $$
> 1 + a = 3 \quad \Rightarrow \quad a = 2
> $$
>
> Confira: com $a = 2$, pela esquerda dá $1 + 2 = 3$, e pela direita, $3$.

**14.** $\displaystyle\lim_{x \to \infty} \left(1 + \frac{3}{x}\right)^{2x}$

> [!resposta] Ver a resolução
>
> O de dentro vai para 1 e o expoente vai para infinito. “1 elevado a infinito” não vale 1: o de dentro é sempre um pouco maior que 1, e multiplicar isso muitas vezes faz crescer.
>
> O limite pronto é:
>
> $$
> \lim_{x \to \infty}\left(1 + \frac{k}{x}\right)^x = e^k
> $$
>
> Aqui $k = 3$, mas o expoente é $2x$, e não $x$. Separe, porque potência de potência multiplica os expoentes:
>
> $$
> \left(1 + \frac{3}{x}\right)^{2x} = \left[\left(1 + \frac{3}{x}\right)^{x}\right]^2
> $$
>
> O colchete vai para $e^3$. Falta o quadrado:
>
> $$
> (e^3)^2 = e^6 \approx 403,4
> $$
>
> Confira com $x = 1000$: $1,003^{2000} \approx 399,8$, a caminho de 403.

**15.** Prove pela definição que $\displaystyle\lim_{x \to 2} (3x + 1) = 7$.

> [!resposta] Ver a resolução
>
> A definição é um desafio. Alguém escolhe um erro permitido, $\varepsilon$, tão pequeno quanto quiser. Você responde com uma distância $\delta$: sempre que $x$ estiver a menos de $\delta$ do 2, o resultado estará a menos de $\varepsilon$ do 7.
>
> Comece pelo erro no resultado:
>
> $$
> \lvert (3x + 1) - 7 \rvert = \lvert 3x - 6 \rvert
> $$
>
> Ponha o 3 em evidência:
>
> $$
> = 3\lvert x - 2 \rvert
> $$
>
> O erro é sempre 3 vezes a distância de $x$ até 2. Queremos que ele seja menor que $\varepsilon$:
>
> $$
> 3\lvert x - 2 \rvert < \varepsilon \quad \Leftrightarrow \quad \lvert x - 2 \rvert < \frac{\varepsilon}{3}
> $$
>
> Então responda com $\delta = \frac{\varepsilon}{3}$.
>
> Agora a prova, no sentido certo: se $\lvert x - 2 \rvert < \frac{\varepsilon}{3}$, o erro é $3\lvert x - 2 \rvert < 3 \cdot \frac{\varepsilon}{3} = \varepsilon$. Funciona para **qualquer** $\varepsilon$. Está provado.
>
> Veja com número: para erro menor que $0,03$, use $\delta = 0,01$. Em $x = 2,009$, dá $7,027$, e o erro é $0,027$.

## Muito difícil

**16.** $\displaystyle\lim_{x \to 0} \frac{\tg x - \operatorname{sen} x}{x^3}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{0}{0}$. Escreva a tangente como seno sobre cosseno. Como $\sen x = \tg x \cdot \cos x$:
>
> $$
> \tg x - \sen x = \tg x - \tg x\cos x
> $$
>
> $$
> = \tg x\,(1 - \cos x)
> $$
>
> Divida por $x^3$, repartindo em $x$ e $x^2$, para aparecerem limites conhecidos:
>
> $$
> \frac{\tg x\,(1 - \cos x)}{x^3} = \frac{\tg x}{x} \cdot \frac{1 - \cos x}{x^2}
> $$
>
> O primeiro: $\frac{\tg x}{x} = \frac{\sen x}{x} \cdot \frac{1}{\cos x} \to 1 \cdot 1 = 1$.
>
> O segundo é o exercício 12: vai para $\frac{1}{2}$.
>
> $$
> 1 \cdot \frac{1}{2} = \frac{1}{2}
> $$
>
> Confira com $x = 0,1$: $\frac{0,100335 - 0,099833}{0,001} \approx 0,50$.

**17.** $\displaystyle\lim_{x \to 1} \frac{\sqrt[3]{x} - 1}{\sqrt{x} - 1}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{1 - 1}{1 - 1} = \frac{0}{0}$. Há uma raiz cúbica e uma quadrada. Para as duas sumirem juntas, escolha $x = u^6$, porque 6 é múltiplo de 3 e de 2:
>
> $$
> \sqrt[3]{u^6} = u^2 \qquad \sqrt{u^6} = u^3
> $$
>
> Quando $x$ vai a 1, $u$ também vai a 1. O limite vira:
>
> $$
> \lim_{u \to 1} \frac{u^2 - 1}{u^3 - 1}
> $$
>
> Fatore os dois. Em cima, diferença de quadrados. Embaixo, diferença de cubos:
>
> $$
> \frac{(u - 1)(u + 1)}{(u - 1)(u^2 + u + 1)} = \frac{u + 1}{u^2 + u + 1}
> $$
>
> Cortado o $(u - 1)$, troque $u$ por 1:
>
> $$
> \frac{1 + 1}{1 + 1 + 1} = \frac{2}{3}
> $$
>
> Confira com $x = 1,1$: $\frac{1,03228 - 1}{1,04881 - 1} \approx 0,661$.

**18.** $\displaystyle\lim_{x \to -\infty} \frac{\sqrt{4x^2 + 1}}{x - 3}$

> [!resposta] Ver a resolução
>
> Aqui o $x$ vai para $-\infty$: é **negativo**. Isso muda a raiz. A raiz quadrada nunca dá negativo, então $\sqrt{x^2} = \lvert x \rvert$, e para $x$ negativo isso é $-x$. Com $x = -5$: $\sqrt{25} = 5 = -(-5)$.
>
> Ponha $x^2$ em evidência dentro da raiz e tire-o dela:
>
> $$
> \sqrt{4x^2 + 1} = \sqrt{x^2\left(4 + \frac{1}{x^2}\right)} = -x\sqrt{4 + \frac{1}{x^2}}
> $$
>
> Embaixo, ponha $x$ em evidência:
>
> $$
> x - 3 = x\left(1 - \frac{3}{x}\right)
> $$
>
> Divida e corte o $x$. O sinal de menos fica:
>
> $$
> \frac{-\sqrt{4 + \frac{1}{x^2}}}{1 - \frac{3}{x}} \to \frac{-\sqrt{4}}{1} = -2
> $$
>
> O limite é **$-2$**.
>
> Confira o sinal: em cima há uma raiz, positiva, e embaixo um número negativo. Tem de dar negativo. Com $x = -1000$: $\frac{2000}{-1003} \approx -1,994$.

**19.** Ache $a$ e $b$ para $\displaystyle\lim_{x \to 2} \frac{x^2 + ax + b}{x - 2} = 7$.

> [!resposta] Ver a resolução
>
> O de baixo vai para 0. Se o de cima fosse para outro número, a fração explodiria. Para o limite ser 7, o de cima também precisa dar **zero** em $x = 2$:
>
> $$
> 4 + 2a + b = 0
> $$
>
> Se ele zera em 2, tem o fator $(x - 2)$. Chame o outro de $(x + c)$:
>
> $$
> \frac{(x - 2)(x + c)}{x - 2} = x + c
> $$
>
> O limite é o valor disso em $x = 2$, e tem de ser 7:
>
> $$
> 2 + c = 7 \quad \Rightarrow \quad c = 5
> $$
>
> Abra para achar $a$ e $b$:
>
> $$
> (x - 2)(x + 5) = x^2 + 5x - 2x - 10 = x^2 + 3x - 10
> $$
>
> Resposta: **$a = 3$ e $b = -10$**.
>
> Confira a primeira condição: $4 + 2 \cdot 3 - 10 = 0$.

**20.** Um polígono regular de $n$ lados está dentro de um círculo de raio 1. Mostre, com limite, que o perímetro vai para $2\pi$.

> [!resposta] Ver a resolução
>
> **O lado.** Ligue o centro às duas pontas de um lado. Forma um triângulo com dois lados iguais a 1 e ângulo $\frac{2\pi}{n}$ no centro. Corte-o ao meio: sobra um triângulo retângulo com hipotenusa 1 e ângulo $\frac{\pi}{n}$. Metade do lado é o cateto oposto, $\sen\frac{\pi}{n}$. Então:
>
> $$
> \text{lado} = 2\sen\frac{\pi}{n}
> $$
>
> **O perímetro.** São $n$ lados:
>
> $$
> P_n = 2n\sen\frac{\pi}{n}
> $$
>
> **O limite.** Faça aparecer $\frac{\sen u}{u}$, com $u = \frac{\pi}{n}$. Multiplique e divida por $\frac{\pi}{n}$:
>
> $$
> P_n = 2n \cdot \frac{\pi}{n} \cdot \frac{\sen\frac{\pi}{n}}{\frac{\pi}{n}} = 2\pi \cdot \frac{\sen\frac{\pi}{n}}{\frac{\pi}{n}}
> $$
>
> Com $n$ crescendo, $\frac{\pi}{n}$ vai a 0, e a fração vai a 1. Sobra $2\pi \cdot 1 = 2\pi$, o comprimento do círculo.
>
> Confira: com $n = 6$, $12\sen 30° = 6$. Com $n = 96$, dá $6,282$, e $2\pi \approx 6,283$. Arquimedes parou justamente em 96 lados.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 17 e 19:** [Como calcular limites: substituir, fatorar e racionalizar](/conceitos/calcular-limites)
- **3 e 13:** [Limites laterais](/conceitos/limites-laterais)
- **4:** [Propriedades dos limites](/conceitos/propriedades-dos-limites)
- **5, 8 e 18:** [Limites no infinito e assíntotas horizontais](/conceitos/limites-no-infinito)
- **9:** [Limites infinitos e assíntotas verticais](/conceitos/limites-infinitos)
- **10, 12, 14, 16 e 20:** [Limites fundamentais: sen x / x e o número e](/conceitos/limites-fundamentais)
- **11:** [Teorema do confronto](/conceitos/teorema-do-confronto)
- **15:** [Definição formal de limite: épsilon e delta](/conceitos/definicao-formal-de-limite)
