> [!analogia] A rede de pesca
>
> Fluxo é quanta água passa por uma rede. Rede de frente para o rio: passa muita. De lado: nada. Se a rede é um **saco fechado**, o que sai menos o que entra é o que brota lá dentro. Isso é Gauss, em uma frase.

```figura
titulo: O ângulo da rede muda o fluxo
plano: -3 3 -2 2
altura: 230
eixos: nenhum
controle: g 0 90 30 15
leitura: rede girada {g}°: passa {100*cos(g*pi/180)}% da água
seta verde: -2.6 1 -1.4 1
seta verde: -2.6 0 -1.4 0
seta verde: -2.6 -1 -1.4 -1
segmento ambar: 1.3*sen(g*pi/180) 0-1.3*cos(g*pi/180) 0-1.3*sen(g*pi/180) 1.3*cos(g*pi/180)
seta lilas: 0 0 1.2*cos(g*pi/180) 1.2*sen(g*pi/180)
```

## Fácil

**1.** Fluxo de $(0, 0, 5)$, para cima, por um quadrado horizontal de lado 2.

> [!resposta] Ver a resolução
>
> De frente: $5 \cdot 4 = 20$

**2.** E se o quadrado estiver em pé?

> [!resposta] Ver a resolução
>
> O campo passa de lado: **0**.

**3.** Fluxo de $(3x, y, z)$ para fora de uma caixa de volume 4.

> [!resposta] Ver a resolução
>
> Gauss: divergente $3 + 1 + 1 = 5$. $5 \cdot 4 = 20$

**4.** $\displaystyle\iint_S 2\, dS$ em uma esfera de raio 3.

> [!resposta] Ver a resolução
>
> Duas vezes a área: $2 \cdot 4\pi \cdot 9 = 72\pi$

**5.** Qual é a borda de uma tigela? E a de uma bola?

> [!resposta] Ver a resolução
>
> Da tigela: o **círculo** de cima. Da bola: **não tem** borda.

## Médio

**6.** Parametrize o cone $z = \sqrt{x^2 + y^2}$, com $0 \le z \le 2$, e ache a área.

> [!resposta] Ver a resolução
>
> $(u\cos v, u\operatorname{sen} v, u)$, com $0 \le u \le 2$.
>
> O tamanho do produto vetorial é $u\sqrt{2}$.
>
> $2\pi\int_0^2 \sqrt{2}\,u\, du = 4\sqrt{2}\,\pi$

**7.** Fluxo de $(x, y, 0)$ para fora da **lateral** do cilindro de raio 2 e altura 5.

> [!resposta] Ver a resolução
>
> Na lateral, o campo aponta direto para fora, com tamanho 2.
>
> $2 \cdot (2\pi \cdot 2 \cdot 5) = 40\pi$

**8.** Confira o exercício 7 com Gauss.

> [!resposta] Ver a resolução
>
> Divergente 2, volume $\pi \cdot 4 \cdot 5 = 20\pi$: total $40\pi$.
>
> Nas tampas, o campo é paralelo a elas: passa zero. Tudo sai pela lateral. Confere.

**9.** Use Stokes: circulação de $(-y, x, z)$ no círculo de raio 3, no chão, anti-horário.

> [!resposta] Ver a resolução
>
> Rotacional: $(0, 0, 2)$.
>
> Pelo disco: $2 \cdot 9\pi = 18\pi$

**10.** Área do pedaço do plano $z = 5 - x - y$ em cima do quadrado $[0, 1] \times [0, 1]$.

> [!resposta] Ver a resolução
>
> O fator é $\sqrt{1 + z_x^2 + z_y^2} = \sqrt{3}$.
>
> Área: $\sqrt{3} \approx 1,73$

## Difícil

**11.** Fluxo de $(x^3, y^3, z^3)$ para fora da esfera de raio 1.

> [!resposta] Ver a resolução
>
> Divergente: $3(x^2 + y^2 + z^2) = 3\rho^2$.
>
> Esféricas: $\int_0^1 3\rho^2 \cdot \rho^2\, d\rho \cdot 4\pi = \frac{3}{5} \cdot 4\pi = \frac{12\pi}{5}$

**12.** Fluxo do **rotacional** de $\vec{F} = (y, 0, 0)$ pela meia esfera de cima, de raio 1, para fora.

> [!resposta] Ver a resolução
>
> Stokes: só importa a borda. Troque a meia esfera pelo disco do chão.
>
> Rotacional: $(0, 0, -1)$. Pelo disco: $-1 \cdot \pi = -\pi$

**13.** Fluxo de $(0, 0, z)$ para fora da meia esfera de cima, de raio 1, **sem** o chão.

> [!resposta] Ver a resolução
>
> Feche com o chão. Gauss: divergente 1, volume $\frac{2\pi}{3}$.
>
> No chão, $z = 0$: o campo é zero, e o fluxo também.
>
> Resposta: $\frac{2\pi}{3}$

**14.** Uma carga no centro de um cubo manda fluxo total 12 para fora. Quanto passa por uma face?

> [!resposta] Ver a resolução
>
> As 6 faces são iguais, vistas do centro: $\frac{12}{6} = 2$. Simetria também é método.

**15.** Fluxo de $\dfrac{(x, y, z)}{r^3}$ para fora da esfera de raio $R$. Por que não depende de $R$?

> [!resposta] Ver a resolução
>
> Na esfera, o campo aponta para fora com tamanho $\frac{1}{R^2}$. Área: $4\pi R^2$.
>
> O fluxo é $4\pi$, sempre: a força enfraquece na mesma medida em que a área cresce.
>
> Gauss direto daria 0 e estaria **errado**: o campo não existe no centro.

## Muito difícil

**16.** Ache o fluxo de $(x + e^{yz},\ y + \operatorname{sen}(xz),\ z^2)$ para fora do cilindro $x^2 + y^2 \le 1$, $0 \le z \le 2$.

> [!resposta] Ver a resolução
>
> Divergente: $1 + 1 + 2z$. As partes feias somem, porque não dependem da própria letra.
>
> $\iiint (2 + 2z)\, dV = \pi\int_0^2 (2 + 2z)\, dz = \pi(4 + 4) = 8\pi$

**17.** Mostre que o volume de um sólido é $\displaystyle\frac{1}{3}\iint_S (x, y, z) \cdot \vec{n}\, dS$. Use isso para achar o volume da bola a partir da área dela.

> [!resposta] Ver a resolução
>
> O divergente de $(x, y, z)$ é 3: por Gauss, o fluxo é $3V$.
>
> Na esfera, $(x, y, z) \cdot \vec{n} = R$. O fluxo é $R \cdot 4\pi R^2$.
>
> $V = \frac{4}{3}\pi R^3$. A bola é feita de cones finos, com base na casca.

**18.** Ache a área da parte do paraboloide $z = x^2 + y^2$ abaixo de $z = 2$.

> [!resposta] Ver a resolução
>
> $dS = \sqrt{1 + 4x^2 + 4y^2}\, dA$, no disco de raio $\sqrt{2}$.
>
> Polares: $2\pi\int_0^{\sqrt{2}} r\sqrt{1 + 4r^2}\, dr = \frac{\pi}{6}\left(9^{3/2} - 1\right)$
>
> $\frac{26\pi}{6} = \frac{13\pi}{3} \approx 13,6$

**19.** Use Stokes: circulação de $(z, x, y)$ no triângulo $(1, 0, 0) \to (0, 1, 0) \to (0, 0, 1) \to (1, 0, 0)$.

> [!resposta] Ver a resolução
>
> O rotacional de $(z, x, y)$ é $(1, 1, 1)$.
>
> O triângulo está no plano $x + y + z = 1$, com normal $\frac{(1, 1, 1)}{\sqrt{3}}$ e área $\frac{\sqrt{3}}{2}$.
>
> $\sqrt{3} \cdot \frac{\sqrt{3}}{2} = \frac{3}{2}$

**20.** Um corpo de forma qualquer está mergulhado na água. A pressão é $p = \rho g h$, com $h$ a profundidade. Mostre que o empurrão para cima é o peso da água que caberia no lugar dele.

> [!resposta] Ver a resolução
>
> A força em cada pedacinho é $-p\,\vec{n}\, dS$. A parte vertical é o fluxo de $(0, 0, -p)$ para fora.
>
> Com $z$ para cima, $p = -\rho g z$ (a superfície é $z = 0$). O campo é $(0, 0, \rho g z)$, com divergente $\rho g$.
>
> Gauss: força $= \rho g V$. É Arquimedes, para qualquer formato.

## Errou algum? Volte aqui

- **6 e 10:** [Superfícies paramétricas e sua área](/conceitos/superficies-parametricas)
- **4 e 18:** [Integrais de superfície](/conceitos/integrais-de-superficie)
- **1, 2, 7 e 15:** [Fluxo de um campo por uma superfície](/conceitos/fluxo-de-um-campo)
- **5:** [Os grandes teoremas são um só](/conceitos/um-teorema-so)
- **9, 12 e 19:** [Teorema de Stokes](/conceitos/teorema-de-stokes)
- **3, 8, 11, 13, 14, 16, 17 e 20:** [Teorema da divergência, ou de Gauss](/conceitos/teorema-de-gauss)
