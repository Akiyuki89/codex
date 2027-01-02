> [!definicao]
>
> O **comprimento** da curva $y = f(x)$, de $a$ até $b$, é:

$$
L = \int_a^b \sqrt{1 + \big[f'(x)\big]^2}\, dx
$$

> [!analogia] O barbante no mapa
>
> Para medir uma estrada cheia de curvas no mapa, ponha um **barbante** em cima dela. Depois, estique e meça na régua. Sem barbante? Marque pontos na estrada e some os segmentos retos entre eles. Quanto mais pontos, mais perto do barbante.

```figura
titulo: Mais segmentos, mais perto da curva
plano: -0.4 6.6 -0.4 4.6
altura: 270
controle: n 1 20 2 1
leitura: {n} segmentos: {soma(raiz((6/n)^2+(1.6*sen(6*k/n)-1.6*sen(6*(k-1)/n))^2),1,n)}
trapezios neutro: 2.2+1.6*sen(x) 0 6 n
curva verde: 2.2+1.6*sen(x) 0 6
```

## De onde vem

Ande $dx$ para o lado. A curva sobe $dy$. O pedacinho de curva é quase reto: é a **hipotenusa**.

```figura
titulo: Pitágoras em miniatura
plano: -0.5 5.4 -0.8 4
altura: igual
eixos: nenhum
poligono neutro: 0.5 0 4.5 0 4.5 3
segmento verde: 0.5 0 4.5 3 | pedacinho @ 1.5 1.75
segmento ambar: 0.5 0 4.5 0 | dx @ 2.5 -0.45
segmento lilas: 4.5 0 4.5 3 | dy @ 4.95 1.5
```

```conta
Do triângulo à fórmula
ds^2 = dx^2 + dy^2 | Pitágoras: $ds$ é o pedacinho de curva
ds = \sqrt{dx^2\left(1 + \frac{dy^2}{dx^2}\right)} | ponha $dx^2$ em evidência dentro da raiz
ds = \sqrt{1 + \left(\frac{dy}{dx}\right)^2}\, dx | a raiz de $dx^2$ é $dx$, e sai
L = \int_a^b \sqrt{1 + [f'(x)]^2}\, dx | $\frac{dy}{dx}$ é a derivada; some todos os pedacinhos
```

Com números: se em um ponto a derivada é $0,75$, andar $0,1$ para o lado faz subir $0,075$. O pedacinho mede $\sqrt{0,1^2 + 0,075^2} = 0,125$. Pela fórmula: $\sqrt{1 + 0,5625} \cdot 0,1 = 1,25 \cdot 0,1$. O mesmo.

## Usar

**$y = \frac{2}{3}x^{\frac{3}{2}}$, de 0 a 3.**

```conta
Preparar a raiz
f'(x) = \frac{2}{3} \cdot \frac{3}{2}x^{\frac{1}{2}} = \sqrt{x} | o expoente desce, e as frações cancelam
1 + [f'(x)]^2 = 1 + (\sqrt{x})^2 = 1 + x | o quadrado desfaz a raiz
```

```conta
Integrar de 0 a 3
L = \int_0^3 \sqrt{1 + x}\, dx = \int_1^4 u^{\frac{1}{2}}\, du | $u = 1 + x$: os limites viram 1 e 4
= \left[\frac{2}{3}u^{\frac{3}{2}}\right]_1^4 | some 1 ao expoente e divida por $\frac{3}{2}$
= \frac{2}{3}(8 - 1) | $4^{\frac{3}{2}} = (\sqrt{4})^3 = 8$
= \frac{14}{3} \approx 4,67 | o comprimento da curva
```

**Confira o bom senso:** a linha reta entre as pontas $(0, 0)$ e $(3,\; 3,46)$ mede $\sqrt{3^2 + 3,46^2} = \sqrt{21} \approx 4,58$. A curva tem de ser um pouco **maior**. É.

## A má notícia

Este exemplo foi escolhido a dedo. Para quase todas as curvas, a raiz impede a fórmula. Até $y = x^3$ não tem resposta com funções comuns. Use a [integração numérica](/conceitos/integracao-numerica): o comprimento de $y = \operatorname{sen} x$, de 0 a $\pi$, dá $3,820$.

```conta
Chegar perto com Simpson e 4 fatias
g(x) = \sqrt{1 + \cos^2 x} | a derivada do seno é o cosseno
h = \frac{\pi}{4} | quatro fatias de 0 a $\pi$
g:\; 1,414;\ 1,225;\ 1;\ 1,225;\ 1,414 | os valores em 0°, 45°, 90°, 135° e 180°
1,414 + 4 \cdot 1,225 + 2 \cdot 1 + 4 \cdot 1,225 + 1,414 = 14,63 | pesos 1, 4, 2, 4, 1
\frac{h}{3} \cdot 14,63 \approx 3,83 | só 0,01 acima do valor certo
```

## Curvas paramétricas

Se a curva é dada por $x(t)$ e $y(t)$, a conta fica mais natural. É velocidade vezes tempo:

$$
L = \int_{t_0}^{t_1} \sqrt{x'(t)^2 + y'(t)^2}\, dt
$$

```conta
De onde vem, e a volta do círculo
ds = \sqrt{dx^2 + dy^2} = \sqrt{x'(t)^2 + y'(t)^2}\, dt | agora os dois lados dependem de $t$: ponha $dt^2$ em evidência
x = r\cos t \qquad y = r\sen t | o círculo de raio $r$, com $t$ de 0 a $2\pi$
x' = -r\sen t \qquad y' = r\cos t | derive os dois
\sqrt{r^2\sen^2 t + r^2\cos^2 t} = \sqrt{r^2} = r | $\operatorname{sen}^2 + \cos^2 = 1$
L = \int_0^{2\pi} r\, dt = 2\pi r | a volta do círculo, **provada**
```

> [!nao] Esquecer de elevar a derivada
>
> É $1 + (f')^2$. E a raiz não separa: $\sqrt{1 + (f')^2} \neq 1 + f'$. Com $f' = 3$: $\sqrt{10} \approx 3,16$, e não 4.

> [!atencao] O resultado nunca é menor que a reta
>
> A distância em linha reta entre as pontas é o mínimo possível. Se o seu $L$ ficou abaixo, há erro.

## Indo mais fundo: quanto mede o litoral?

Meça a costa de um país com uma régua de 100 km: dá um valor. Com uma de 10 km, você entra nas baías, e dá **mais**. Com uma de 1 metro, contorna cada pedra, e dá muito mais. O número **não para** de crescer.

Nas curvas do Cálculo, isso não acontece: quando se amplia, elas ficam **retas**, e a medida se estabiliza. O litoral não fica reto nunca. Sempre há mais detalhe. O matemático **Benoît Mandelbrot** partiu dessa pergunta, em 1967, para falar de formas com dimensão **quebrada**, entre a linha e a superfície: os **fractais**. “Qual é o comprimento do litoral?” não tem resposta. Tem resposta “com qual régua?”.

## Treine

**1.** Comprimento de $y = 3x + 1$, de 0 a 2.

> [!resposta] Ver a resposta
>
> $f'(x) = 3$, e $1 + 3^2 = 10$.
>
> $$
> \int_0^2 \sqrt{10}\, dx = 2\sqrt{10} \approx 6,32
> $$
>
> Confere com Pitágoras: a reta anda 2 para o lado e sobe 6, e $\sqrt{4 + 36} = \sqrt{40} = 2\sqrt{10}$.

**2.** Monte, sem resolver, o comprimento de $y = x^2$, de 0 a 1.

> [!resposta] Ver a resposta
>
> $f'(x) = 2x$, e $(2x)^2 = 4x^2$.
>
> $$
> \int_0^1 \sqrt{1 + 4x^2}\, dx
> $$
>
> Por Simpson, dá perto de **1,479**. Bom senso: a reta entre $(0, 0)$ e $(1, 1)$ mede $1,414$, um pouco menos.

**3.** Um ponto anda com $x = 3t$ e $y = 4t$, de $t = 0$ a $5$. Quanto andou?

> [!resposta] Ver a resposta
>
> $x' = 3$ e $y' = 4$. A velocidade é $\sqrt{3^2 + 4^2} = \sqrt{25} = 5$.
>
> $$
> \int_0^5 5\, dt = 25
> $$
>
> Confere: andou 15 para o lado e 20 para cima, e $\sqrt{225 + 400} = 25$.
