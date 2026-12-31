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

## Aquecimento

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

## Para firmar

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

## Desafio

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

## Errou algum? Volte aqui

- **6 e 10:** [Superfícies paramétricas e sua área](/conceitos/superficies-parametricas)
- **4:** [Integrais de superfície](/conceitos/integrais-de-superficie)
- **1, 2, 7 e 15:** [Fluxo de um campo por uma superfície](/conceitos/fluxo-de-um-campo)
- **5:** [Os grandes teoremas são um só](/conceitos/um-teorema-so)
- **9 e 12:** [Teorema de Stokes](/conceitos/teorema-de-stokes)
- **3, 8, 11, 13 e 14:** [Teorema da divergência, ou de Gauss](/conceitos/teorema-de-gauss)
