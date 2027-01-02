> [!definicao]
>
> O gráfico da **tangente** não é uma onda. São **ramos iguais**, um ao lado do outro. Cada um vem lá de baixo, sobe sempre e dispara ao chegar perto de uma **parede** que ele nunca toca.

> [!analogia] O elevador sem teto
>
> Você entra no elevador, e ele sobe, cada vez mais rápido, sem nunca chegar a um último andar. De repente, a porta abre, e você está de volta no subsolo mais fundo, pronto para subir de novo. É assim que a tangente se comporta ao passar de $90°$.

```figura
titulo: Do raio que gira à curva que dispara
plano: -pi/2-0.3 3*pi/2+0.3 -4 4
altura: 260
marcas: pi/4 1
passo: Em 0 vale 0. Em 45°, que é π/4, vale 1.
curva verde: tan(x) -0.9 0.9
ponto ambar: 0 0
ponto ambar: pi/4 1
passo: Perto de 90°, dispara. Em 90° há uma parede.
curva verde: tan(x) -1.32 1.32
tracejado lilas: pi/2 -4 pi/2 4
tracejado lilas: -pi/2 -4 -pi/2 4
passo: Do outro lado da parede, recomeça lá de baixo e repete tudo.
curva verde: tan(x) -1.32 1.32
curva verde: tan(x) pi-1.32 pi+1.32
tracejado lilas: pi/2 -4 pi/2 4
tracejado lilas: -pi/2 -4 -pi/2 4
tracejado lilas: 3*pi/2 -4 3*pi/2 4
```

## Por que há paredes

A tangente é uma divisão:

$$
\tg x = \frac{\operatorname{sen} x}{\cos x}
$$

Quando o **cosseno** chega perto de zero, divide-se por um número minúsculo, e o resultado fica enorme. Quando ele **é** zero, a divisão não existe.

| $x$ | $80°$ | $89°$ | $89,9°$ | $90°$ |
| --- | --- | --- | --- | --- |
| $\tg x$ | $5,7$ | $57$ | $573$ | não existe |

```conta
A linha de $89°$, aberta
\operatorname{sen} 89° \approx 0,99985 | quase 1
\cos 89° \approx 0,01745 | quase 0
\tg 89° \approx \frac{0,99985}{0,01745} \approx 57,3 | dividir por um número 57 vezes menor que 1
```

As paredes são as **assíntotas verticais**, as mesmas das [funções racionais](/conceitos/funcoes-racionais). Ficam em todo lugar em que o cosseno zera:

$$
x = \frac{\pi}{2} + k\pi
$$

## Por que o sinal vira

Logo **antes** de $90°$, seno e cosseno são positivos, e a tangente é enorme e **positiva**. Logo **depois**, o cosseno fica negativo, e ela é enorme e **negativa**. A função não passa pelo zero no caminho. Ela salta: $\tg 89° \approx 57$ e $\tg 91° = \frac{0,99985}{-0,01745} \approx -57$.

## Por que repete tão cedo

O seno e o cosseno precisam de uma volta inteira. A tangente, só de **meia**: $\pi$.

Meia volta troca o sinal dos dois, e na divisão os sinais se cancelam. Pela [reta do ciclo](/conceitos/arcos-congruos), é ainda mais claro: a tangente mede a **inclinação** do raio, e o raio prolongado para trás tem a mesma inclinação.

## O retrato

| | Tangente | Seno |
| --- | --- | --- |
| período | $\pi$ | $2\pi$ |
| valores | todos os reais | de $-1$ a $1$ |
| domínio | tudo, menos as paredes | tudo |
| zeros | $0, \pi, 2\pi, \ldots$ | $0, \pi, 2\pi, \ldots$ |
| amplitude | não tem | $1$ |

Os zeros são os **mesmos**: uma divisão só dá zero quando o de **cima** é zero.

> [!nao] “A tangente vai de menos infinito a mais infinito sem parar”
>
> Dentro de **um** ramo, sim. Mas ela não cresce em todo o domínio: ao cruzar a parede, cai. $\tg 45° = 1$, e $\tg 135° = -1$.

## Desenhar um ramo em um minuto

1. Trace as paredes em $-\frac{\pi}{2}$ e $\frac{\pi}{2}$.
2. Marque o zero no meio.
3. A meio caminho de cada parede, marque $-1$ e $1$.
4. Ligue os três pontos e dispare rente às paredes.
5. Copie a cada $\pi$.

## Com ajustes

Em $y = A\operatorname{tg}(Bx) + D$, os botões são os da [onda](/conceitos/amplitude-periodo-e-fase), com duas diferenças: o período é $\frac{\pi}{\lvert B \rvert}$, e o $A$ não é amplitude, só deixa os ramos mais ou menos íngremes.

$$
y = \tg(2x) \;\Rightarrow\; \text{período } \frac{\pi}{2} \qquad\qquad y = \tg\frac{x}{3} \;\Rightarrow\; \text{período } 3\pi
$$

```conta
As paredes e o período de $\tg(2x)$
2x = \frac{\pi}{2} + k\pi | há parede quando o **de dentro** chega a $\frac{\pi}{2}$
x = \frac{\pi}{4} + k\frac{\pi}{2} | divida tudo por 2
\frac{3\pi}{4} - \frac{\pi}{4} = \frac{\pi}{2} | de uma parede à seguinte: o período
```

Em $\tg\frac{x}{3}$, $B = \frac{1}{3}$, e $\pi \div \frac{1}{3} = 3\pi$.

## Indo mais fundo: a sombra e o fim da tarde

O comprimento da sombra de um poste de altura $h$, com o sol a um ângulo $\theta$ do horizonte, é:

$$
\text{sombra} = \frac{h}{\tg \theta}
$$

Ela sai de $\tg\theta = \frac{h}{\text{sombra}}$: o poste é o oposto, e a sombra, o adjacente.

Ao meio-dia, com o sol alto, a tangente é enorme, e a sombra, minúscula. No fim da tarde, $\theta$ vai para zero, a tangente também, e a sombra **dispara**. Um poste de 5 m, com o sol a $45°$, faz sombra de $\frac{5}{1} = 5$ m. A $5°$, de $\frac{5}{0,0875} \approx 57$ m. A $1°$, de $\frac{5}{0,01746} \approx 286$ m.

É a parede do gráfico, vista no chão da rua.

## Treine

**1.** Onde ficam as paredes de $y = \tg x$ entre $0$ e $4\pi$?

> [!resposta] Ver a resposta
>
> Em $\frac{\pi}{2} + k\pi$. Com $k = 0, 1, 2, 3$: **$\frac{\pi}{2}$, $\frac{3\pi}{2}$, $\frac{5\pi}{2}$ e $\frac{7\pi}{2}$**.
>
> Com $k = 4$, $\frac{9\pi}{2} = 4,5\pi$ já passou de $4\pi$.

**2.** Qual é o período de $y = \tg(4x)$?

> [!resposta] Ver a resposta
>
> O período da tangente é $\frac{\pi}{\lvert B \rvert}$, com $B = 4$.
>
> **$\frac{\pi}{4}$**: cabem quatro ramos onde havia um.

**3.** Existe algum $x$ com $\tg x = 1000$?

> [!resposta] Ver a resposta
>
> **Sim.** A tangente assume todos os valores.
>
> $x = \arctg 1000 \approx 1,5698$ rad.
>
> Em graus, cerca de **$89,94°$**: bem perto da parede.
