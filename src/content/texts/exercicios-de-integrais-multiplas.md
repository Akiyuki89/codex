> [!analogia] Chuva no quintal
>
> Quanto choveu no quintal inteiro? Divida o chão em azulejos, veja a água em cima de cada um e some. A integral dupla é essa soma. A ordem não importa: somar fila por fila ou coluna por coluna dá a mesma água.

```figura
titulo: Varrer a região na vertical
plano: -0.4 2.6 -0.4 2.6
altura: 250
controle: a 0.1 2 1 0.1
leitura: em x = {a}, o y vai de 0 até {a}
poligono verde: 0 0 2 0 2 2
segmento ambar: a 0 a a
texto: 0.75 1.25 | y = x
```

## Um exercício feito do começo ao fim

Uma integral dupla são duas integrais comuns, uma dentro da outra. Faça primeiro a de **dentro**, com a outra letra parada. O que sobrar é uma integral de uma variável.

Calcule $\displaystyle\iint_R (x + 2y)\, dA$ no triângulo de cantos $(0, 0)$, $(2, 0)$ e $(2, 2)$.

```conta
De dentro para fora
0 \le x \le 2, \quad 0 \le y \le x | desenhe: o triângulo vai do chão até a reta $y = x$
\int_0^2 \int_0^x (x + 2y)\, dy\, dx | a de dentro é em $y$, e o limite dela pode ter $x$
\int_0^x (x + 2y)\, dy = \big[xy + y^2\big]_0^x | com $x$ parado: $x$ vira $xy$, e $2y$ vira $y^2$
= x \cdot x + x^2 = 2x^2 | troque $y$ por $x$; em $y = 0$ dá zero
\int_0^2 2x^2\, dx = \left[\frac{2x^3}{3}\right]_0^2 | sobrou uma integral comum, só com $x$
= \frac{2 \cdot 8}{3} = \frac{16}{3} \approx 5,33 | troque pelas pontas
```

Confira pela altura média. O triângulo tem área 2. O centro dele é a média dos cantos, $\left(\frac{4}{3}, \frac{2}{3}\right)$. Ali a função vale $\frac{4}{3} + \frac{4}{3} = \frac{8}{3}$, e como ela é um plano, essa é a altura média. Área vezes altura: $2 \cdot \frac{8}{3} = \frac{16}{3}$.

## Fácil

**1.** $\displaystyle\iint 6\, dA$ no retângulo $[0, 3] \times [0, 4]$

> [!resposta] Ver a resolução
>
> A função vale sempre 6: a figura é uma caixa de altura 6 em cima do retângulo.
>
> Área do chão:
>
> $$
> 3 \cdot 4 = 12
> $$
>
> Volume é área vezes altura:
>
> $$
> 12 \cdot 6 = 72
> $$
>
> Confira pela integral: a de dentro, $\int_0^4 6\, dy = 24$, e a de fora, $\int_0^3 24\, dx = 72$.

**2.** $\displaystyle\int_0^2 \int_0^3 xy\, dy\, dx$

> [!resposta] Ver a resolução
>
> **Dentro primeiro**, em $y$, com o $x$ parado. Ele sai como um número:
>
> $$
> \int_0^3 xy\, dy = x\left[\frac{y^2}{2}\right]_0^3 = x \cdot \frac{9}{2}
> $$
>
> **Agora a de fora**, em $x$. O $\frac{9}{2}$ sai:
>
> $$
> \frac{9}{2}\int_0^2 x\, dx = \frac{9}{2}\left[\frac{x^2}{2}\right]_0^2 = \frac{9}{2} \cdot 2 = 9
> $$
>
> O resultado é **9**.
>
> Confira na outra ordem: $\int_0^2 xy\, dx = 2y$, e $\int_0^3 2y\, dy = 9$.

**3.** $\displaystyle\int_0^1 \int_0^x 2\, dy\, dx$. Que região é essa?

> [!resposta] Ver a resolução
>
> **A região.** O $x$ vai de 0 a 1. Para cada $x$, o $y$ vai do chão, 0, até a reta $y = x$. É o triângulo de cantos $(0, 0)$, $(1, 0)$ e $(1, 1)$, com área:
>
> $$
> \frac{1 \cdot 1}{2} = \frac{1}{2}
> $$
>
> **O valor.** A altura é sempre 2:
>
> $$
> 2 \cdot \frac{1}{2} = 1
> $$
>
> Confira pela conta: dentro, $\int_0^x 2\, dy = 2x$. Fora, $\int_0^1 2x\, dx = \big[x^2\big]_0^1 = 1$.

**4.** $\displaystyle\iiint 1\, dV$ em uma bola de raio 2

> [!resposta] Ver a resolução
>
> Integrar 1 é somar o volume de todos os pedacinhos. O total é o volume da própria bola.
>
> $$
> V = \frac{4}{3}\pi R^3
> $$
>
> Com $R = 2$, $R^3 = 8$:
>
> $$
> \frac{4}{3}\pi \cdot 8 = \frac{32\pi}{3} \approx 33,5
> $$
>
> Confira por esféricas: $\int_0^2 \rho^2\, d\rho \cdot 4\pi = \frac{8}{3} \cdot 4\pi = \frac{32\pi}{3}$.

**5.** Em polares, quanto vale $dA$?

> [!resposta] Ver a resolução
>
> Em polares, um pedacinho de chão é um retalho entre dois círculos e duas direções. Veja os lados dele.
>
> **Para fora**, ele mede $dr$.
>
> **Em volta**, ele é um arco. Arco é raio vezes ângulo: $r\, d\theta$.
>
> Multiplique os dois lados:
>
> $$
> dA = r\, dr\, d\theta
> $$
>
> O $r$ existe porque, com o mesmo ângulo, os pedacinhos longe do centro são mais largos.
>
> Confira com o disco de raio 1: com o $r$, $\int_0^{2\pi}\int_0^1 r\, dr\, d\theta = 2\pi \cdot \frac{1}{2} = \pi$, a área certa. Sem ele daria $2\pi$.

## Médio

**6.** Troque a ordem de $\displaystyle\int_0^4 \int_{\sqrt{y}}^{2} f\, dx\, dy$.

> [!resposta] Ver a resolução
>
> Leia a região nos limites atuais. O $y$ vai de 0 a 4. Para cada $y$, o $x$ vai de $\sqrt{y}$ até 2.
>
> **As bordas.** $x = \sqrt{y}$ é o mesmo que $y = x^2$, com $x$ positivo. A outra é a reta em pé $x = 2$.
>
> **O desenho.** É a região embaixo da parábola $y = x^2$, do chão até ela, de $x = 0$ a $x = 2$. O canto de cima é $(2, 4)$.
>
> **Agora varra na vertical.** O $x$ vai de 0 a 2. Para cada $x$, o $y$ vai do chão até a parábola:
>
> $$
> \int_0^2 \int_0^{x^2} f\, dy\, dx
> $$
>
> Ao trocar a ordem, os limites também mudam.
>
> Confira com $f = 1$, que dá a área. Nova: $\int_0^2 x^2\, dx = \frac{8}{3}$. Antiga: $\int_0^4 (2 - \sqrt{y})\, dy = 8 - \frac{16}{3} = \frac{8}{3}$.

**7.** $\displaystyle\iint_R \sqrt{x^2 + y^2}\, dA$ no disco de raio 3

> [!resposta] Ver a resolução
>
> Há um disco na região e $x^2 + y^2$ na função: polares. $\sqrt{x^2 + y^2} = r$ e $dA = r\, dr\, d\theta$.
>
> O disco de raio 3 é $r$ de 0 a 3 e $\theta$ de 0 a $2\pi$:
>
> $$
> \int_0^{2\pi}\int_0^3 r \cdot r\, dr\, d\theta
> $$
>
> **Dentro:**
>
> $$
> \int_0^3 r^2\, dr = \left[\frac{r^3}{3}\right]_0^3 = 9
> $$
>
> **Fora**, 9 é constante e a volta mede $2\pi$:
>
> $$
> 9 \cdot 2\pi = 18\pi \approx 56,5
> $$
>
> Confira a média: dividido pela área, $9\pi$, dá 2. É a distância média até o centro, menor que o raio 3.

**8.** Volume embaixo de $z = 4 - x^2 - y^2$ e acima do chão.

> [!resposta] Ver a resolução
>
> **Onde encosta no chão?** Com $z = 0$: $x^2 + y^2 = 4$, o círculo de raio 2.
>
> Em polares, a altura é $4 - r^2$:
>
> $$
> \int_0^{2\pi}\int_0^2 (4 - r^2)\, r\, dr\, d\theta
> $$
>
> **Dentro**, abra o produto:
>
> $$
> \int_0^2 (4r - r^3)\, dr = \left[2r^2 - \frac{r^4}{4}\right]_0^2 = 8 - 4 = 4
> $$
>
> **Fora:**
>
> $$
> 4 \cdot 2\pi = 8\pi \approx 25,1
> $$
>
> Confira: o cilindro que contém a cúpula tem raio 2 e altura 4, com volume $16\pi$. Um paraboloide ocupa a metade do seu cilindro.

**9.** Área entre $y = x^2$ e $y = \sqrt{x}$ com integral dupla.

> [!resposta] Ver a resolução
>
> **Os cruzamentos.** $x^2 = \sqrt{x}$. Eleve ao quadrado: $x^4 = x$, com $x = 0$ e $x = 1$.
>
> **Quem está em cima?** Em $x = 0,25$: a raiz dá $0,5$, e o quadrado, $0,0625$. A raiz.
>
> Área é a integral dupla de 1:
>
> $$
> \int_0^1\int_{x^2}^{\sqrt{x}} 1\, dy\, dx
> $$
>
> **Dentro**, integrar 1 dá o tamanho do intervalo:
>
> $$
> \sqrt{x} - x^2
> $$
>
> **Fora:**
>
> $$
> \int_0^1 (x^{1/2} - x^2)\, dx = \left[\frac{2}{3}x^{3/2} - \frac{x^3}{3}\right]_0^1
> $$
>
> $$
> = \frac{2}{3} - \frac{1}{3} = \frac{1}{3}
> $$
>
> Confira: a figura cabe no quadrado de área 1, e deixa de fora dois pedaços iguais, também de $\frac{1}{3}$ cada.

**10.** Ache o jacobiano de $x = u + v$, $y = u - v$. O que ele diz sobre as áreas?

> [!resposta] Ver a resolução
>
> O jacobiano é o determinante das parciais. Ache as quatro:
>
> $$
> x_u = 1 \qquad x_v = 1 \qquad y_u = 1 \qquad y_v = -1
> $$
>
> Monte e calcule, diagonal menos diagonal:
>
> $$
> \begin{vmatrix} 1 & 1 \\ 1 & -1 \end{vmatrix} = 1 \cdot (-1) - 1 \cdot 1 = -2
> $$
>
> O **tamanho** é 2: cada pedacinho de área em $(u, v)$ fica com o **dobro** da área em $(x, y)$. O sinal de menos só avisa que a figura foi virada, como no espelho.
>
> Confira com o quadrado $0 \le u, v \le 1$, de área 1. Os cantos vão para $(0, 0)$, $(1, 1)$, $(2, 0)$ e $(1, -1)$: um quadrado de lado $\sqrt{2}$, com área 2.

## Difícil

**11.** $\displaystyle\int_0^1 \int_x^1 e^{y^2}\, dy\, dx$

> [!resposta] Ver a resolução
>
> Nessa ordem, a primeira conta seria $\int e^{y^2}\, dy$, que não tem antiderivada com as funções comuns. **Troque a ordem.**
>
> **A região:** $x$ de 0 a 1, e $y$ de $x$ até 1. É o triângulo acima da reta $y = x$. Varrendo ao contrário: $y$ de 0 a 1, e $x$ de 0 até $y$.
>
> $$
> \int_0^1\int_0^y e^{y^2}\, dx\, dy
> $$
>
> **Dentro**, em $x$, o $e^{y^2}$ é um número parado:
>
> $$
> e^{y^2} \cdot \big[x\big]_0^y = y\,e^{y^2}
> $$
>
> Apareceu o $y$ que faltava. **Fora**, substitua $u = y^2$, com $y\, dy = \frac{du}{2}$:
>
> $$
> \int_0^1 y\,e^{y^2}\, dy = \frac{1}{2}\int_0^1 e^u\, du = \frac{e - 1}{2} \approx 0,859
> $$
>
> Confira o tamanho: a região tem área $\frac{1}{2}$, e a função vai de 1 a $e$. O resultado tem de estar entre $0,5$ e $1,36$. Está.

**12.** Calcule $\displaystyle\int_{-\infty}^{\infty} e^{-x^2}\, dx$.

> [!resposta] Ver a resolução
>
> Sozinha, essa integral não sai. O truque é multiplicá-la por ela mesma. Chame de $I$ e use outra letra na segunda cópia:
>
> $$
> I^2 = \int_{-\infty}^{\infty} e^{-x^2}\, dx \cdot \int_{-\infty}^{\infty} e^{-y^2}\, dy
> $$
>
> O produto vira uma integral dupla no plano todo, e os expoentes se somam:
>
> $$
> I^2 = \iint e^{-(x^2 + y^2)}\, dA
> $$
>
> Agora há $x^2 + y^2$: polares. O $r$ do $dA$ é o que salva a conta.
>
> $$
> I^2 = \int_0^{2\pi}\int_0^{\infty} e^{-r^2}\, r\, dr\, d\theta
> $$
>
> **Dentro**, com $u = r^2$ e $r\, dr = \frac{du}{2}$:
>
> $$
> \frac{1}{2}\int_0^{\infty} e^{-u}\, du = \frac{1}{2} \cdot 1 = \frac{1}{2}
> $$
>
> **Fora:** $2\pi \cdot \frac{1}{2} = \pi$. Então $I^2 = \pi$, e $I$ é positiva:
>
> $$
> I = \sqrt{\pi} \approx 1,77
> $$
>
> Confira pelo desenho: o sino tem altura 1 no meio e largura de uns 2 na parte alta. Uma área de $1,77$ faz sentido.

**13.** Volume dentro do cone $z = \sqrt{x^2 + y^2}$ e embaixo de $z = 3$.

> [!resposta] Ver a resolução
>
> O cone é $z = r$. Por cima, há a tampa $z = 3$. Eles se encontram em $r = 3$.
>
> Em cilíndricas, a altura da coluna em cada $r$ é “a tampa menos o cone”: $3 - r$.
>
> $$
> \int_0^{2\pi}\int_0^3 (3 - r)\, r\, dr\, d\theta
> $$
>
> **Dentro:**
>
> $$
> \int_0^3 (3r - r^2)\, dr = \left[\frac{3r^2}{2} - \frac{r^3}{3}\right]_0^3 = \frac{27}{2} - 9 = \frac{9}{2}
> $$
>
> **Fora:**
>
> $$
> 2\pi \cdot \frac{9}{2} = 9\pi
> $$
>
> Confira pela fórmula do cone, com raio 3 e altura 3: $\frac{1}{3}\pi \cdot 9 \cdot 3 = 9\pi$.

**14.** Uma bola de raio 1 tem densidade igual à distância até o centro. Qual é a massa?

> [!resposta] Ver a resolução
>
> Massa é densidade vezes volume, somada em todos os pedacinhos. A densidade é $\rho$, a distância até o centro. Use esféricas:
>
> $$
> dV = \rho^2\sen\varphi\, d\rho\, d\varphi\, d\theta
> $$
>
> $$
> \int_0^{2\pi}\int_0^{\pi}\int_0^1 \rho \cdot \rho^2\sen\varphi\, d\rho\, d\varphi\, d\theta
> $$
>
> As três letras estão separadas. Faça uma de cada vez e multiplique.
>
> **Em $\rho$:** $\int_0^1 \rho^3\, d\rho = \frac{1}{4}$.
>
> **Em $\varphi$:** $\int_0^{\pi} \sen\varphi\, d\varphi = \big[-\cos\varphi\big]_0^{\pi} = 1 + 1 = 2$.
>
> **Em $\theta$:** $2\pi$.
>
> $$
> \frac{1}{4} \cdot 2 \cdot 2\pi = \pi
> $$
>
> A massa é **$\pi$**.
>
> Confira: dividida pelo volume, $\frac{4\pi}{3}$, a densidade média é $\frac{3}{4}$. Faz sentido que passe de $\frac{1}{2}$: há mais bola perto da casca.

**15.** Dois amigos chegam, cada um, em um minuto ao acaso entre 0 e 60. Um espera o outro por 15 minutos. Qual é a chance de se encontrarem?

> [!resposta] Ver a resolução
>
> Chame de $x$ o minuto em que um chega e de $y$ o do outro. Cada par $(x, y)$ é um ponto em um quadrado de 60 por 60, e todos são igualmente prováveis. Então chance é área dividida por área.
>
> **Tudo:** $60 \cdot 60 = 3600$.
>
> **O encontro** acontece se a diferença é de no máximo 15 minutos: $\lvert x - y \rvert \le 15$. No quadrado, é uma faixa em torno da diagonal $y = x$.
>
> É melhor contar o que fica **fora**: dois triângulos nos cantos. Em um deles, $y > x + 15$. Os catetos medem $60 - 15 = 45$:
>
> $$
> 2 \cdot \frac{45 \cdot 45}{2} = 2025
> $$
>
> A faixa:
>
> $$
> 3600 - 2025 = 1575
> $$
>
> $$
> \frac{1575}{3600} = 0,4375
> $$
>
> Cerca de **44%**.
>
> Confira nos extremos: esperando 0 minutos, fora seria $60^2 = 3600$, e a chance, 0. Esperando 60, fora seria 0, e a chance, 100%.

## Muito difícil

**16.** $\displaystyle\iint_R (x + y)^2\, dA$ no quadrado de cantos $(1, 0)$, $(0, 1)$, $(-1, 0)$ e $(0, -1)$.

> [!resposta] Ver a resolução
>
> O quadrado está em pé, sobre uma ponta. As bordas são inclinadas, e isso daria limites difíceis. Veja as equações delas: $x + y = 1$, $x + y = -1$, $x - y = 1$ e $x - y = -1$. Os nomes certos estão aí:
>
> $$
> u = x + y \qquad v = x - y
> $$
>
> A região vira um quadrado comum: $-1 \le u \le 1$ e $-1 \le v \le 1$.
>
> **O fator de área.** Isole as letras antigas: $x = \frac{u + v}{2}$ e $y = \frac{u - v}{2}$. O jacobiano:
>
> $$
> \frac{1}{2} \cdot \left(-\frac{1}{2}\right) - \frac{1}{2} \cdot \frac{1}{2} = -\frac{1}{2}
> $$
>
> O tamanho é $\frac{1}{2}$: $dA = \frac{1}{2}\, du\, dv$.
>
> **A integral.** $(x + y)^2$ é $u^2$:
>
> $$
> \frac{1}{2}\int_{-1}^{1}\int_{-1}^{1} u^2\, du\, dv
> $$
>
> Em $u$: $\left[\frac{u^3}{3}\right]_{-1}^{1} = \frac{2}{3}$. Em $v$: o tamanho é 2.
>
> $$
> \frac{1}{2} \cdot \frac{2}{3} \cdot 2 = \frac{2}{3}
> $$
>
> Confira a área pelo mesmo caminho: $\frac{1}{2} \cdot 2 \cdot 2 = 2$. O quadrado tem lado $\sqrt{2}$ e área 2.

**17.** Ache o volume do que é comum à bola $x^2 + y^2 + z^2 \le 4$ e ao cone $z \ge \sqrt{x^2 + y^2}$.

> [!resposta] Ver a resolução
>
> É uma casquinha com uma calota de sorvete em cima. Tudo tem centro na origem: esféricas.
>
> **O cone.** $z = \sqrt{x^2 + y^2}$ quer dizer altura igual à distância do eixo. Isso é um ângulo $\varphi = 45°$ com o eixo $z$. Dentro dele, $\varphi$ vai de 0 a $\frac{\pi}{4}$.
>
> **A bola:** $\rho$ de 0 a 2. **A volta:** $\theta$ de 0 a $2\pi$.
>
> $$
> \int_0^{2\pi}\int_0^{\pi/4}\int_0^2 \rho^2\sen\varphi\, d\rho\, d\varphi\, d\theta
> $$
>
> As letras estão separadas. Uma de cada vez:
>
> Em $\rho$: $\frac{2^3}{3} = \frac{8}{3}$.
>
> Em $\varphi$: $\big[-\cos\varphi\big]_0^{\pi/4} = 1 - \frac{\sqrt{2}}{2} \approx 0,293$.
>
> Em $\theta$: $2\pi$.
>
> $$
> \frac{8}{3} \cdot 0,293 \cdot 2\pi \approx 4,91
> $$
>
> Confira: a bola inteira mede $\frac{32\pi}{3} \approx 33,5$. A casquinha ocupa uns 15% dela.

**18.** Qual é a distância média de um ponto sorteado em um disco de raio $R$ até o centro? E até a **borda**?

> [!resposta] Ver a resolução
>
> Média é a integral dividida pela área do disco, $\pi R^2$. Em polares, a distância até o centro é $r$:
>
> $$
> \frac{1}{\pi R^2}\int_0^{2\pi}\int_0^R r \cdot r\, dr\, d\theta
> $$
>
> **Dentro:** $\int_0^R r^2\, dr = \frac{R^3}{3}$. **Fora:** vezes $2\pi$.
>
> $$
> \frac{1}{\pi R^2} \cdot \frac{2\pi R^3}{3} = \frac{2R}{3}
> $$
>
> Até o **centro**, a média é $\frac{2R}{3}$.
>
> **Até a borda**, a distância é o que falta para $R$: $R - r$. A média de uma diferença é a diferença das médias:
>
> $$
> R - \frac{2R}{3} = \frac{R}{3}
> $$
>
> Não deu $\frac{R}{2}$ porque há mais espaço longe do centro. O anel de fora, de $\frac{R}{2}$ até $R$, tem $\frac{3}{4}$ da área do disco.

**19.** $\displaystyle\int_0^1\int_0^1 \frac{1}{1 - xy}\, dx\, dy$ vira uma série famosa. Qual?

> [!resposta] Ver a resolução
>
> A fração tem a cara da geométrica, $\frac{1}{1 - q} = 1 + q + q^2 + \cdots$, com $q = xy$:
>
> $$
> \frac{1}{1 - xy} = \sum_{n=0}^{\infty} (xy)^n = \sum_{n=0}^{\infty} x^ny^n
> $$
>
> Integre cada termo no quadrado. $x$ e $y$ estão separados, então são duas integrais comuns:
>
> $$
> \int_0^1 x^n\, dx \cdot \int_0^1 y^n\, dy = \frac{1}{n + 1} \cdot \frac{1}{n + 1} = \frac{1}{(n + 1)^2}
> $$
>
> Some para $n = 0, 1, 2, \ldots$:
>
> $$
> 1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \cdots
> $$
>
> É a soma dos inversos dos quadrados, que Euler calculou:
>
> $$
> = \frac{\pi^2}{6} \approx 1,645
> $$
>
> (A função explode no canto $(1, 1)$, mas todos os termos são positivos, e por isso pode-se somar termo a termo.)

**20.** Qual é o volume da bola de raio 1 em **quatro** dimensões?

> [!resposta] Ver a resolução
>
> Repita a ideia do pão fatiado, com uma dimensão a mais. A bola é $x^2 + y^2 + z^2 + w^2 \le 1$.
>
> **A fatia.** Fixe $w$. Sobra $x^2 + y^2 + z^2 \le 1 - w^2$: uma bola comum, de raio $\sqrt{1 - w^2}$. O volume dela:
>
> $$
> \frac{4\pi}{3}(1 - w^2)^{3/2}
> $$
>
> **Some as fatias**, de $-1$ a $1$:
>
> $$
> \frac{4\pi}{3}\int_{-1}^{1}(1 - w^2)^{3/2}\, dw
> $$
>
> Troque $w = \sen t$, com $dw = \cos t\, dt$. Como $1 - \sen^2 t = \cos^2 t$, a potência vira $\cos^3 t$:
>
> $$
> \frac{4\pi}{3}\int_{-\pi/2}^{\pi/2} \cos^4 t\, dt
> $$
>
> Baixe o expoente com $\cos^2 t = \frac{1 + \cos 2t}{2}$, duas vezes:
>
> $$
> \cos^4 t = \frac{3}{8} + \frac{\cos 2t}{2} + \frac{\cos 4t}{8}
> $$
>
> Nesse intervalo, os dois cossenos dão zero. Sobra $\frac{3}{8} \cdot \pi$:
>
> $$
> \frac{4\pi}{3} \cdot \frac{3\pi}{8} = \frac{\pi^2}{2} \approx 4,93
> $$
>
> Confira a sequência, com raio 1: a reta mede 2, o disco, $3,14$, a bola, $4,19$, e a de quatro dimensões, $4,93$.

## Errou algum? Volte aqui

- **1, 2 e 19:** [Integrais duplas](/conceitos/integrais-duplas)
- **6 e 11:** [Teorema de Fubini: a ordem não importa](/conceitos/teorema-de-fubini)
- **3 e 9:** [Integrais duplas em regiões gerais](/conceitos/integrais-duplas-em-regioes-gerais)
- **5, 7, 8, 12 e 18:** [Integrais duplas em coordenadas polares](/conceitos/integrais-duplas-em-coordenadas-polares)
- **4 e 20:** [Integrais triplas](/conceitos/integrais-triplas)
- **13, 14 e 17:** [Integrais em coordenadas cilíndricas e esféricas](/conceitos/coordenadas-cilindricas-e-esfericas)
- **10 e 16:** [Jacobiano e mudança de variáveis](/conceitos/jacobiano)
- **15:** [Para que servem as integrais múltiplas](/conceitos/aplicacoes-de-integrais-multiplas)
