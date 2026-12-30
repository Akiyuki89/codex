> [!definicao]
>
> Um **número complexo** tem duas partes, $a + bi$, em que $i$ é um número com $i^2 = -1$. Os reais moram em uma **linha**. Os complexos moram em um **plano**.

> [!analogia] Virar para o lado
>
> Na reta dos números, multiplicar por $-1$ é dar **meia-volta**: o 3 vai para o $-3$. Que ordem, dada **duas vezes**, dá meia-volta? “**Vire à esquerda**.” Esse quarto de volta é o $i$. Ao virar, você sai da linha, e é por isso que ninguém o achava andando só para a frente e para trás.

```figura
titulo: Multiplicar por i é girar 90 graus
plano: -4.2 4.2 -3.6 3.6
altura: igual
passo: Comece no 3, sobre a linha dos reais.
seta verde: 0 0 3 0 | 3 @ 3 0.6
passo: Vezes i: um quarto de volta. O 3 vira 3i.
seta neutro: 0 0 3 0
seta lilas: 0 0 0 3 | 3i @ 0.7 3
arco ambar: 0 0 1 0 90
passo: Vezes i de novo: meia-volta. 3i · i = −3, porque i² = −1.
seta neutro: 0 0 3 0
seta neutro: 0 0 0 3
seta ambar: 0 0 -3 0 | −3 @ -3 0.6
arco ambar: 0 0 1 90 180
passo: Quatro giros, e você volta ao começo: i⁴ = 1.
seta verde: 0 0 3 0 | 3 @ 3 0.6
seta lilas: 0 0 0 3 | 3i @ 0.7 3
seta ambar: 0 0 -3 0 | −3 @ -3 0.6
seta erro: 0 0 0 -3 | −3i @ 0.9 -3
```

## Para que inventar isso

A equação $x^2 + 1 = 0$ não tem solução real. Também já foi assim com $x + 3 = 0$, antes dos negativos, e com $2x = 1$, antes das frações. Cada vez, a saída foi **aumentar** os números.

$$
i^2 = -1 \qquad\qquad \sqrt{-9} = 3i
$$

O nome “imaginário” foi deboche na época e ficou. Eles são tão reais quanto os outros: sem eles, não se faz engenharia elétrica nem física quântica.

## As peças

$$
z = \verde{a} + \lilas{b}i
$$

- **$\verde{a}$:** a parte **real**, quanto andar para o lado.
- **$\lilas{b}$:** a parte **imaginária**, quanto subir.
- **$\bar{z} = a - bi$:** o **conjugado**, o espelho no eixo horizontal.
- **$\lvert z \rvert = \sqrt{a^2 + b^2}$:** o **módulo**, a distância até a origem. É Pitágoras.

Para $z = 3 + 4i$: conjugado $3 - 4i$ e módulo $\sqrt{9 + 16} = 5$.

## As contas

**Somar e subtrair:** parte com parte.

$$
(3 + 2i) + (1 - 5i) = 4 - 3i
$$

**Multiplicar:** distributiva, e no fim troque $i^2$ por $-1$.

$$
(3 + 2i)(1 + 4i) = 3 + 12i + 2i + 8\ambar{i^2} = 3 + 14i - 8 = -5 + 14i
$$

**Dividir:** multiplique em cima e embaixo pelo **conjugado** do de baixo. O $i$ some do denominador, porque $z \cdot \bar{z} = a^2 + b^2$.

$$
\frac{3 + 2i}{1 + i} = \frac{(3 + 2i)(1 - i)}{(1 + i)(1 - i)} = \frac{5 - i}{2} = \frac{5}{2} - \frac{1}{2}i
$$

**Potências de $i$:** repetem de quatro em quatro.

| $i^1$ | $i^2$ | $i^3$ | $i^4$ | $i^5$ |
| --- | --- | --- | --- | --- |
| $i$ | $-1$ | $-i$ | $1$ | $i$ |

Para $i^{2026}$, só importa o [resto](/conceitos/piso-teto-e-resto) por 4: $2026 = 4 \cdot 506 + 2$, então $i^{2026} = i^2 = -1$.

> [!nao] Não junte raízes de negativos
>
> $\sqrt{-4} \cdot \sqrt{-9}$ é $2i \cdot 3i = 6i^2 = -6$. Juntar antes daria $\sqrt{36} = 6$, errado. A regra $\sqrt{a}\sqrt{b} = \sqrt{ab}$ só vale sem negativos. Troque por $i$ **primeiro**.

## Equações que agora têm solução

**$x^2 - 4x + 13 = 0$**. O delta é $16 - 52 = -36$. Antes, fim de papo. Agora:

$$
x = \frac{4 \pm \sqrt{-36}}{2} = \frac{4 \pm 6i}{2} = 2 \pm 3i
$$

As soluções vêm em par conjugado, sempre que os coeficientes são reais.

## A forma polar: tamanho e direção

Em vez de “ande $a$, suba $b$”, diga “vire um ângulo $\theta$ e ande $r$”:

$$
z = r(\cos \theta + i\operatorname{sen} \theta)
$$

com $r = \lvert z \rvert$, e $\theta$, o **argumento**, medido a partir da direita. Para $1 + i$: $r = \sqrt{2}$ e $\theta = 45°$.

E então acontece a mágica. Ao **multiplicar**, os tamanhos se multiplicam e os **ângulos se somam**:

$$
z_1 \cdot z_2 = r_1r_2\big(\cos(\theta_1 + \theta_2) + i\operatorname{sen}(\theta_1 + \theta_2)\big)
$$

```figura
titulo: Gire e estique: z vezes (1 + i)
plano: -4 4.4 -1.2 4.6
altura: igual
passo: z tem tamanho 2 e ângulo de 30°.
seta verde: 0 0 2*cos(pi/6) 1 | z @ 2.1 1.2
arco neutro: 0 0 0.8 0 30
passo: O número 1 + i tem tamanho 1,41 e ângulo de 45°.
seta neutro: 0 0 2*cos(pi/6) 1 | z @ 2.1 1.2
seta lilas: 0 0 1 1 | 1 + i @ 0.7 1.6
passo: O produto tem tamanho 2,83 e ângulo de 75°: 30 + 45.
seta neutro: 0 0 2*cos(pi/6) 1 | z @ 2.1 1.2
seta neutro: 0 0 1 1
seta ambar: 0 0 2*raiz(2)*cos(5*pi/12) 2*raiz(2)*sen(5*pi/12) | produto @ 1.2 3.2
arco ambar: 0 0 0.6 0 75
```

Repetindo, sai a **fórmula de De Moivre**:

$$
z^n = r^n\big(\cos(n\theta) + i\operatorname{sen}(n\theta)\big)
$$

**Exemplo.** $(1 + i)^{10}$: tamanho $(\sqrt{2})^{10} = 32$, e ângulo $450°$, o mesmo que $90°$. Resultado: $32i$. Sem ela, seriam nove multiplicações.

## Indo mais fundo: Euler e a igualdade mais bonita

A soma de ângulos na multiplicação lembra os **expoentes**: $b^x \cdot b^y = b^{x+y}$. Não é acaso. Euler mostrou que:

$$
e^{i\theta} = \cos \theta + i\operatorname{sen} \theta
$$

Com $\theta = \pi$, meia-volta, chega-se a $-1$:

$$
e^{i\pi} + 1 = 0
$$

Cinco números fundamentais, $e$, $i$, $\pi$, 1 e 0, em uma linha.

E ela paga contas. Escreva $e^{i(a + b)} = e^{ia} \cdot e^{ib}$ e abra os dois lados. A parte real de um lado é igual à parte real do outro, e a imaginária, à imaginária:

$$
\cos(a + b) = \cos a \cos b - \operatorname{sen} a \operatorname{sen} b
$$

$$
\operatorname{sen}(a + b) = \operatorname{sen} a \cos b + \cos a \operatorname{sen} b
$$

São as fórmulas de [seno e cosseno da soma](/conceitos/identidades-trigonometricas), de graça.

As $n$ raízes de um número também ganham um desenho: ficam **igualmente espaçadas** em um círculo. As três raízes cúbicas de 1 estão em $0°$, $120°$ e $240°$, um triângulo perfeito.

## Treine

**1.** Calcule $(2 - i)^2$ e $\lvert 5 - 12i \rvert$.

> [!resposta] Ver a resposta
>
> $4 - 4i + i^2 = 3 - 4i$. E $\sqrt{25 + 144} = 13$.

**2.** Resolva $x^2 + 2x + 5 = 0$.

> [!resposta] Ver a resposta
>
> $\Delta = -16$, então $x = \frac{-2 \pm 4i}{2} = -1 \pm 2i$.

**3.** Por qual número multiplicar para girar um ponto $60°$ sem mudar a distância à origem?

> [!resposta] Ver a resposta
>
> Pelo de tamanho 1 e ângulo $60°$: $\cos 60° + i\operatorname{sen} 60° = \frac{1}{2} + \frac{\sqrt{3}}{2}i$.
