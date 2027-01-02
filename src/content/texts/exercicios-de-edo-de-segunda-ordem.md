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

## Um exercício feito do começo ao fim

A solução completa tem duas partes: a **homogênea**, com o lado direito zerado, e uma **particular**, que dá conta do lado direito. As condições do começo entram por último, com tudo somado.

Resolva $y'' - y' - 2y = 4x$, com $y(0) = 5$ e $y'(0) = -3$.

```conta
As duas partes
r^2 - r - 2 = 0 | zere o lado direito e troque cada derivada por uma potência de $r$
(r - 2)(r + 1) = 0 | dois números de soma 1 e produto $-2$: são $2$ e $-1$
y_h = C_1e^{2x} + C_2e^{-x} | duas raízes reais: uma exponencial para cada
y_p = Ax + B | o lado direito é uma reta, então chute uma reta **completa**
0 - A - 2(Ax + B) = 4x | derive ($y_p' = A$, $y_p'' = 0$) e ponha na equação
-2A = 4, \quad -A - 2B = 0 | compare o que tem $x$ e o que não tem
A = -2, \quad B = 1 | então $y_p = -2x + 1$
```

```conta
As condições do começo
y = C_1e^{2x} + C_2e^{-x} - 2x + 1 | some as duas partes antes de usar o começo
y(0) = C_1 + C_2 + 1 = 5 | as exponenciais valem 1 em $x = 0$
y' = 2C_1e^{2x} - C_2e^{-x} - 2 | derive a solução inteira
y'(0) = 2C_1 - C_2 - 2 = -3 | segunda condição
C_1 + C_2 = 4, \quad 2C_1 - C_2 = -1 | arrume: é um sistema de duas contas
3C_1 = 3 \;\Rightarrow\; C_1 = 1, \; C_2 = 3 | some as duas: o $C_2$ cancela
y = e^{2x} + 3e^{-x} - 2x + 1 | a solução
```

Confira em $x = 0$. $y'' = 4e^{2x} + 3e^{-x}$ vale 7. Então $y'' - y' - 2y = 7 + 3 - 10 = 0$, que é $4 \cdot 0$.

## Fácil

**1.** $y'' - 5y' + 6y = 0$

> [!resposta] Ver a resolução
>
> O palpite $y = e^{rx}$ troca cada derivada por um $r$: $y''$ vira $r^2$, $y'$ vira $r$ e $y$ vira 1.
>
> $$
> r^2 - 5r + 6 = 0
> $$
>
> Dois números que somam 5 e multiplicados dão 6: **2** e **3**.
>
> $$
> (r - 2)(r - 3) = 0
> $$
>
> Duas raízes reais dão duas exponenciais, cada uma com a sua constante:
>
> $$
> y = C_1e^{2x} + C_2e^{3x}
> $$
>
> Confira com $e^{2x}$: $4e^{2x} - 10e^{2x} + 6e^{2x} = 0$.

**2.** $y'' + 16y = 0$

> [!resposta] Ver a resolução
>
> Troque derivadas por potências de $r$. Não há $y'$, então não há o termo do meio:
>
> $$
> r^2 + 16 = 0 \quad \Rightarrow \quad r^2 = -16 \quad \Rightarrow \quad r = \pm 4i
> $$
>
> Raízes sem parte real são balanço puro. O 4 é a velocidade do balanço:
>
> $$
> y = C_1\cos 4x + C_2\sen 4x
> $$
>
> Confira com $\cos 4x$: a segunda derivada é $-16\cos 4x$, e $-16\cos 4x + 16\cos 4x = 0$.

**3.** $y'' - 4y' + 4y = 0$

> [!resposta] Ver a resolução
>
> $$
> r^2 - 4r + 4 = 0 \quad \Rightarrow \quad (r - 2)^2 = 0
> $$
>
> A raiz 2 aparece **duas vezes**. Só ela daria uma função, $e^{2x}$, e uma equação de segunda ordem precisa de duas.
>
> A segunda é a primeira vezes $x$:
>
> $$
> y = (C_1 + C_2x)e^{2x}
> $$
>
> Confira o $xe^{2x}$. $y' = (1 + 2x)e^{2x}$ e $y'' = (4 + 4x)e^{2x}$. Na equação: $4 + 4x - 4 - 8x + 4x = 0$.

**4.** Uma massa de 2 kg em uma mola de $k = 8$ N/m. Qual é o período?

> [!resposta] Ver a resolução
>
> A frequência de uma mola é a raiz de $k$ sobre a massa:
>
> $$
> \omega = \sqrt{\frac{k}{m}} = \sqrt{\frac{8}{2}} = \sqrt{4} = 2
> $$
>
> São 2 radianos por segundo. Uma volta completa tem $2\pi$ radianos:
>
> $$
> T = \frac{2\pi}{\omega} = \frac{2\pi}{2} = \pi \approx 3,14 \text{ s}
> $$
>
> De onde vem: $2x'' + 8x = 0$ dá $x'' = -4x$, e quem cumpre isso é $\cos 2t$.

**5.** Que chute você faria para $y'' + 3y = 5x^2$?

> [!resposta] Ver a resolução
>
> O chute copia o **tipo** do lado direito. $5x^2$ é um polinômio de grau 2, então chute um polinômio de grau 2 completo:
>
> $$
> y_p = Ax^2 + Bx + C
> $$
>
> Por que completo, se só há $x^2$? Porque ao derivar aparecem graus menores, e eles precisam de alguém para cancelar.
>
> Confira levando até o fim: $2A + 3Ax^2 + 3Bx + 3C = 5x^2$. Então $A = \frac{5}{3}$, $B = 0$ e $C = -\frac{2A}{3} = -\frac{10}{9}$. O $C$ fez falta.

## Médio

**6.** $y'' + 2y' + 5y = 0$, $y(0) = 1$, $y'(0) = -1$

> [!resposta] Ver a resolução
>
> **As raízes:** $r^2 + 2r + 5 = 0$.
>
> $$
> r = \frac{-2 \pm \sqrt{4 - 20}}{2} = \frac{-2 \pm 4i}{2} = -1 \pm 2i
> $$
>
> A parte real, $-1$, vai na exponencial. A outra, 2, é a velocidade do balanço:
>
> $$
> y = e^{-x}(C_1\cos 2x + C_2\sen 2x)
> $$
>
> **$y(0) = 1$:** a exponencial e o cosseno valem 1, e o seno, 0. Então $C_1 = 1$.
>
> **$y'(0) = -1$:** pela regra do produto, em $x = 0$ a derivada é $-C_1 + 2C_2$:
>
> $$
> -1 + 2C_2 = -1 \quad \Rightarrow \quad C_2 = 0
> $$
>
> $$
> y = e^{-x}\cos 2x
> $$
>
> Um balanço que vai se acalmando.

**7.** Ache uma solução particular de $y'' - y = 3e^{2x}$.

> [!resposta] Ver a resolução
>
> O lado direito é $3e^{2x}$. Chute o mesmo tipo, com um número a descobrir:
>
> $$
> y_p = Ae^{2x} \qquad y_p'' = 4Ae^{2x}
> $$
>
> Ponha na equação:
>
> $$
> 4Ae^{2x} - Ae^{2x} = 3e^{2x}
> $$
>
> Divida por $e^{2x}$:
>
> $$
> 3A = 3 \quad \Rightarrow \quad A = 1
> $$
>
> $$
> y_p = e^{2x}
> $$
>
> O chute serviu porque $e^{2x}$ não é solução da homogênea, que tem $e^x$ e $e^{-x}$.
>
> Confira: $4e^{2x} - e^{2x} = 3e^{2x}$.

**8.** Massa 1, mola $k = 25$. Qual freio $c$ é o crítico? E com $c = 6$, balança?

> [!resposta] Ver a resolução
>
> A equação é $x'' + cx' + 25x = 0$, e a característica, $r^2 + cr + 25 = 0$.
>
> **Freio crítico** é a fronteira entre balançar e não balançar: o discriminante é zero.
>
> $$
> c^2 - 4 \cdot 25 = 0 \quad \Rightarrow \quad c^2 = 100 \quad \Rightarrow \quad c = 10
> $$
>
> **Com $c = 6$:** é menor que 10, então **balança**. Veja as raízes:
>
> $$
> r = \frac{-6 \pm \sqrt{36 - 100}}{2} = \frac{-6 \pm 8i}{2} = -3 \pm 4i
> $$
>
> O 4 é o balanço, e o $-3$ faz ele diminuir.

**9.** Resolva $y'' + y' = 2$.

> [!resposta] Ver a resolução
>
> **A homogênea:** $r^2 + r = r(r + 1) = 0$, com raízes $0$ e $-1$. Como $e^{0x} = 1$:
>
> $$
> y_h = C_1 + C_2e^{-x}
> $$
>
> **A particular.** O lado direito é constante, e o chute natural seria uma constante. Mas constante já é solução da homogênea: daria $0 = 2$. Multiplique por $x$:
>
> $$
> y_p = Ax \qquad y_p' = A \qquad y_p'' = 0
> $$
>
> $$
> 0 + A = 2 \quad \Rightarrow \quad A = 2
> $$
>
> **Some as duas:**
>
> $$
> y = C_1 + C_2e^{-x} + 2x
> $$
>
> Confira: $y' = -C_2e^{-x} + 2$ e $y'' = C_2e^{-x}$. Somam 2.

**10.** Escreva $x'' + 4x' + 3x = 0$ como sistema e ache os autovalores.

> [!resposta] Ver a resolução
>
> Dê um nome à velocidade: $v = x'$. Então $x'' = v'$, e a equação vira:
>
> $$
> v' = -3x - 4v
> $$
>
> O sistema, com a matriz que o representa:
>
> $$
> \begin{pmatrix} x' \\ v' \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ -3 & -4 \end{pmatrix}\begin{pmatrix} x \\ v \end{pmatrix}
> $$
>
> **Os autovalores.** O determinante de $A - \lambda I$:
>
> $$
> (0 - \lambda)(-4 - \lambda) - 1 \cdot (-3) = \lambda^2 + 4\lambda + 3 = 0
> $$
>
> $$
> (\lambda + 1)(\lambda + 3) = 0
> $$
>
> São **$-1$** e **$-3$**, as mesmas raízes da equação característica. Os dois são negativos: tudo vai para o zero.

## Difícil

**11.** $y'' + 4y = \cos 2x$. O que acontece com o tempo?

> [!resposta] Ver a resolução
>
> A homogênea tem $r = \pm 2i$: $\cos 2x$ e $\sen 2x$. O lado direito é **um deles**. O chute comum daria zero, então multiplique por $x$:
>
> $$
> y_p = x(A\cos 2x + B\sen 2x)
> $$
>
> **Derive duas vezes.** Chame o parêntese de $w$. Pela regra do produto, $(xw)'' = 2w' + xw''$. E $w'' = -4w$:
>
> $$
> y_p'' = 2w' - 4xw
> $$
>
> **Ponha na equação.** O $-4xw$ cancela com $4y_p = 4xw$:
>
> $$
> 2w' = -4A\sen 2x + 4B\cos 2x = \cos 2x
> $$
>
> Então $A = 0$ e $B = \frac{1}{4}$:
>
> $$
> y_p = \frac{x\sen 2x}{4}
> $$
>
> **Com o tempo,** o $x$ na frente faz o balanço **crescer sem parar**: é a **ressonância**. A força empurra sempre no ritmo natural, como quem empurra um balanço na hora certa.

**12.** Resolva $y'' + y = \dfrac{1}{\cos x}$ por variação de parâmetros.

> [!resposta] Ver a resolução
>
> O chute não serve, porque $\frac{1}{\cos x}$ não é polinômio, exponencial nem seno. Use **variação de parâmetros**.
>
> **A homogênea:** $y_1 = \cos x$ e $y_2 = \sen x$.
>
> **O Wronskiano:**
>
> $$
> W = y_1y_2' - y_2y_1' = \cos^2 x + \sen^2 x = 1
> $$
>
> Procure $y_p = u_1y_1 + u_2y_2$, com $g = \frac{1}{\cos x}$:
>
> $$
> u_1' = -\frac{y_2\,g}{W} = -\frac{\sen x}{\cos x} \qquad u_2' = \frac{y_1\,g}{W} = 1
> $$
>
> **Integre.** Na primeira, em cima está a derivada do de baixo:
>
> $$
> u_1 = \ln\lvert\cos x\rvert \qquad u_2 = x
> $$
>
> **Monte:**
>
> $$
> y_p = \cos x\,\ln\lvert\cos x\rvert + x\sen x
> $$
>
> Some a homogênea:
>
> $$
> y = C_1\cos x + C_2\sen x + y_p
> $$
>
> Confira em $x = 0$: $y_p = 0$ e $y_p'' = 1$, e $\frac{1}{\cos 0} = 1$.

**13.** Um pêndulo de 1 m tem período de cerca de 2 s. Que comprimento dá 1 s?

> [!resposta] Ver a resolução
>
> O período de um pêndulo de balanço pequeno:
>
> $$
> T = 2\pi\sqrt{\frac{L}{g}}
> $$
>
> O $L$ está dentro de uma **raiz**. Multiplicar $L$ por 4 só dobra o $T$. Ao contrário, para cortar $T$ pela metade, $L$ tem de ser dividido por 4:
>
> $$
> \sqrt{\frac{1}{4}} = \frac{1}{2}
> $$
>
> $$
> L = \frac{1 \text{ m}}{4} = 25 \text{ cm}
> $$
>
> Confira: $2\pi\sqrt{\frac{0,25}{9,8}} \approx 2\pi \cdot 0,16 \approx 1,0$ s.

**14.** O sistema $x' = y$, $y' = x$ tem que retrato na origem? Que ponto de partida cai no zero?

> [!resposta] Ver a resolução
>
> A matriz do sistema é $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$. Os autovalores:
>
> $$
> (-\lambda)(-\lambda) - 1 = \lambda^2 - 1 = 0 \quad \Rightarrow \quad \lambda = 1 \;\text{ e }\; \lambda = -1
> $$
>
> Um positivo, que afasta, e um negativo, que aproxima: é uma **sela**.
>
> **Quem chega ao zero?** Só quem anda na direção do autovalor $-1$. Nela, a velocidade é a posição com o sinal trocado:
>
> $$
> (y, x) = -(x, y) \quad \Rightarrow \quad y = -x
> $$
>
> Só os pontos da reta **$y = -x$**. Qualquer outro tem um pouco da direção do $1$, e essa parte cresce até mandar em tudo.
>
> Confira: começando em $(1, -1)$, a solução é $(e^{-t}, -e^{-t})$. Derivando, $x' = -e^{-t} = y$.

**15.** Para que valores de $c$ a solução de $y'' + cy' + 9y = 0$ vai a zero **sem** cruzar o zero infinitas vezes?

> [!resposta] Ver a resolução
>
> São duas exigências. Olhe a característica, $r^2 + cr + 9 = 0$.
>
> **Ir a zero.** As raízes têm de ter parte real negativa. A soma delas é $-c$, e o produto, 9, positivo. Isso pede $c > 0$.
>
> **Não balançar.** As raízes têm de ser reais. O discriminante não pode ser negativo:
>
> $$
> c^2 - 36 \ge 0 \quad \Rightarrow \quad c \ge 6
> $$
>
> (O $c \le -6$ fica fora pela primeira exigência.)
>
> As duas juntas: **$c \ge 6$**.
>
> Confira. Com $c = 6$, $r = -3$ duas vezes: volta sem balançar. Com $c = 2$, $r = -1 \pm i\sqrt{8}$: balança. Com $c = 10$, $r = -1$ e $r = -9$: volta, mais devagar.

## Muito difícil

**16.** Resolva $y'' - 2y' + y = e^x$.

> [!resposta] Ver a resolução
>
> **A homogênea:**
>
> $$
> r^2 - 2r + 1 = (r - 1)^2 = 0
> $$
>
> Raiz dupla 1: $y_h = (C_1 + C_2x)e^x$.
>
> **O chute.** $Ae^x$ já é da homogênea. $Axe^x$ também. Suba mais um degrau:
>
> $$
> y_p = Ax^2e^x
> $$
>
> **Derive**, pela regra do produto:
>
> $$
> y_p' = A(x^2 + 2x)e^x
> $$
>
> $$
> y_p'' = A(x^2 + 4x + 2)e^x
> $$
>
> **Ponha na equação** e divida por $Ae^x$:
>
> $$
> (x^2 + 4x + 2) - 2(x^2 + 2x) + x^2 = 2
> $$
>
> O $x^2$ e o $x$ cancelaram. Sobra $2A = 1$, então $A = \frac{1}{2}$.
>
> $$
> y = \left(C_1 + C_2x + \frac{x^2}{2}\right)e^x
> $$

**17.** Resolva $x^2y'' - 2y = 0$, para $x > 0$. Tente $y = x^r$.

> [!resposta] Ver a resolução
>
> Cada derivada vem com a mesma potência de $x$ na frente. Por isso uma potência serve de palpite: $y = x^r$.
>
> $$
> y'' = r(r - 1)x^{r - 2}
> $$
>
> O $x^2$ da frente devolve os dois graus:
>
> $$
> r(r - 1)x^r - 2x^r = 0
> $$
>
> Divida por $x^r$, que não é zero:
>
> $$
> r^2 - r - 2 = 0 \quad \Rightarrow \quad (r - 2)(r + 1) = 0
> $$
>
> $r = 2$ ou $r = -1$:
>
> $$
> y = C_1x^2 + \frac{C_2}{x}
> $$
>
> Confira as duas. $x^2$: $x^2 \cdot 2 - 2x^2 = 0$. $\frac{1}{x}$: $x^2 \cdot \frac{2}{x^3} - \frac{2}{x} = 0$.
>
> É uma equação de Euler.

**18.** Um túnel reto atravessa a Terra pelo centro. Dentro dela, a gravidade é proporcional à distância ao centro. Quanto tempo leva a queda até o outro lado? Raio 6.371 km, $g = 9,8$.

> [!resposta] Ver a resolução
>
> Chame de $x$ a distância ao centro. Na superfície, $x = R$, a gravidade é $g$. Dentro, ela é proporcional a $x$: vale $\frac{g}{R}x$. E puxa sempre para o centro, contra $x$:
>
> $$
> x'' = -\frac{g}{R}x
> $$
>
> É a equação de uma **mola**, com $\omega = \sqrt{\frac{g}{R}}$. O período, ida e volta:
>
> $$
> T = 2\pi\sqrt{\frac{R}{g}} = 2\pi\sqrt{\frac{6371000}{9,8}}
> $$
>
> $$
> \approx 2\pi \cdot 806 \approx 5066 \text{ s}
> $$
>
> Ir até o outro lado é **meio** período:
>
> $$
> \frac{5066}{2} = 2533 \text{ s} \approx 42 \text{ min}
> $$
>
> Confira as unidades: metro dividido por metro por segundo ao quadrado dá segundo ao quadrado, e a raiz, segundo.

**19.** Um sistema massa-mola perde metade da amplitude a cada 10 balanços. A equação é $x'' + cx' + 4x = 0$, com $c$ pequeno. Estime $c$.

> [!resposta] Ver a resolução
>
> **Como a amplitude cai.** As raízes são $r = -\frac{c}{2} \pm \ldots$, e a parte real vai na exponencial:
>
> $$
> \text{amplitude} \propto e^{-ct/2}
> $$
>
> **Quanto dura cada balanço.** Com $c$ pequeno, quase não atrasa. Sem freio, $\omega = \sqrt{4} = 2$:
>
> $$
> T \approx \frac{2\pi}{2} = \pi \approx 3,14 \text{ s}
> $$
>
> Dez balanços: $t \approx 10\pi \approx 31,4$ s.
>
> **A metade.**
>
> $$
> e^{-c \cdot 10\pi/2} = \frac{1}{2} \quad \Rightarrow \quad 5\pi c = \ln 2
> $$
>
> $$
> c = \frac{0,693}{15,7} \approx 0,044
> $$
>
> Confira a suposição: $c^2 = 0,002$ é mínimo perto de $4 \cdot 4 = 16$. O período quase não muda mesmo.

**20.** Coelhos e raposas: $x' = x(3 - y)$ e $y' = y(x - 2)$. Ache os equilíbrios e descreva o que acontece perto do que tem os dois vivos.

> [!resposta] Ver a resolução
>
> **Equilíbrios.** As duas derivadas zeram juntas:
>
> $$
> x(3 - y) = 0 \qquad y(x - 2) = 0
> $$
>
> Se $x = 0$, a segunda dá $y = 0$. Se $y = 3$, a segunda dá $x = 2$. São **$(0, 0)$** e **$(2, 3)$**.
>
> **Perto de $(2, 3)$.** Meça a distância até ele: $u = x - 2$ e $v = y - 3$. Então $3 - y = -v$ e $x - 2 = u$:
>
> $$
> u' = -(2 + u)v \approx -2v
> $$
>
> $$
> v' = (3 + v)u \approx 3u
> $$
>
> Os produtos $uv$ são pequenos demais e saem.
>
> **Junte as duas.** Derive a primeira:
>
> $$
> u'' = -2v' = -6u
> $$
>
> É uma mola, com $\omega = \sqrt{6}$: **gira** em volta do equilíbrio, com período
>
> $$
> T = \frac{2\pi}{\sqrt{6}} \approx 2,57
> $$
>
> Em palavras: muitos coelhos, depois muitas raposas, depois poucos coelhos, depois poucas raposas, e de novo.
>
> Confira o sentido: com mais coelhos que o equilíbrio, $u > 0$ e $v' > 0$: as raposas aumentam.

## Errou algum? Volte aqui

- **1, 2, 3, 6 e 17:** [Equações lineares homogêneas de segunda ordem](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem)
- **4, 8, 13, 15, 18 e 19:** [Massa, mola e amortecimento](/conceitos/massa-mola-e-amortecimento)
- **5, 7, 9 e 16:** [Coeficientes a determinar](/conceitos/coeficientes-a-determinar)
- **12:** [Variação de parâmetros](/conceitos/variacao-de-parametros)
- **11:** [Oscilação forçada e ressonância](/conceitos/ressonancia)
- **10, 14 e 20:** [Sistemas de equações diferenciais](/conceitos/sistemas-de-equacoes-diferenciais)
