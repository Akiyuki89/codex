> [!definicao]
>
> O **rotacional** mede, em cada ponto, quanto o campo **faz girar**. No plano, é um número. No espaço, um vetor que aponta no **eixo** do giro:

$$
\operatorname{rot} \vec{F} = Q_x - P_y
$$

$$
\operatorname{rot} \vec{F} = \nabla \times \vec{F} = \begin{pmatrix} R_y - Q_z \\ P_z - R_x \\ Q_x - P_y \end{pmatrix}
$$

> [!analogia] A rodinha de pás
>
> Solte no rio uma rodinha com quatro pás, livre para girar. Se a água empurra as pás dos dois lados por igual, ela só é **carregada**. Se de um lado a água corre mais, a rodinha **roda**. O rotacional é o quanto ela roda. Repare: a pergunta não é se a rodinha anda, nem se o rio faz curva. É se ela gira **em torno de si mesma**.

```figura
titulo: Do espalhar ao girar, com um só controle
plano: -2.6 2.6 -2.1 2.1
altura: igual
controle: a 0 180 90 15
leitura: divergente {2*cos(a*pi/180)}   rotacional {2*sen(a*pi/180)}
campo lilas: cos(a*pi/180)*x-sen(a*pi/180)*y sen(a*pi/180)*x+cos(a*pi/180)*y 0.65
circulo ambar: 0 0 0.9
```

Em 0°, só espalha. Em 90°, só gira. Em 180°, só recolhe. No meio, faz os dois: uma espiral.

## Calcular no plano

**$\vec{F} = (-y, x)$:** $Q_x - P_y = 1 - (-1) = 2$. Gira no sentido anti-horário, igual em toda parte.

| Sinal | Giro |
| --- | --- |
| positivo | anti-horário |
| negativo | horário |
| zero | não gira |

## Calcular no espaço

Um determinante ajuda a não errar a ordem:

$$
\nabla \times \vec{F} = \begin{vmatrix} \vec{i} & \vec{j} & \vec{k} \\ \partial_x & \partial_y & \partial_z \\ P & Q & R \end{vmatrix}
$$

**$\vec{F} = (yz,\, x^2,\, xy)$.**

### 1. Primeira

$R_y - Q_z = x - 0 = x$

### 2. Segunda

$P_z - R_x = y - y = 0$

### 3. Terceira

$Q_x - P_y = 2x - z$

### 4. Junte

$\operatorname{rot} \vec{F} = (x,\, 0,\, 2x - z)$

> [!nao] Errar o sinal do meio
>
> A segunda componente é $P_z - R_x$, com $P$ primeiro. É o erro mais comum. Pense no ciclo $x \to y \to z \to x$.

> [!sim] Regra da mão direita
>
> Feche os dedos da mão direita no sentido do giro. O **polegar** aponta para onde o vetor rotacional aponta.

## O rio reto que gira

```figura
titulo: Água reta, mais rápida em cima: a rodinha gira
plano: -2.6 2.6 -1.7 1.7
altura: igual
passo: O campo é (y; 0): todas as setas são horizontais.
campo verde: y 0 0.6
passo: Em cima empurra para a direita; embaixo, para a esquerda.
campo neutro: y 0 0.6
circulo ambar: 0 0 0.6
segmento ambar: -0.6 0 0.6 0
segmento ambar: 0 -0.6 0 0.6
seta verde: -0.3 1.05 0.7 1.05
seta verde: 0.3 -1.05 -0.7 -1.05
passo: Rotacional −1: gira no sentido horário.
circulo ambar: 0 0 0.6
segmento ambar: -0.42 -0.42 0.42 0.42
segmento ambar: -0.42 0.42 0.42 -0.42
arco lilas: 0 0 0.95 20 110
seta lilas: 0.93 0.4 0.93 0.15
```

Nenhuma linha de corrente faz curva, e ainda assim $\operatorname{rot} = 0 - 1 = -1$. É o que acontece perto da margem de um rio, onde a água é freada.

## O redemoinho que não gira

O campo $\left(\frac{-y}{r^2}, \frac{x}{r^2}\right)$ dá voltas em torno do centro e, fora dele, tem rotacional **zero**. A rodinha é levada em círculos, mas mantém as pás sempre apontadas para os mesmos lados, como as cabines de uma roda-gigante. A curva da trajetória puxa para um lado, e a queda de velocidade longe do centro compensa.

| Campo | Trajetória | Rotacional |
| --- | --- | --- |
| $(y, 0)$ | reta | $-1$ |
| $(-y, x)$ | círculo | $2$ |
| $\frac{(-y, x)}{r^2}$ | círculo | $0$ |

## Ligação com os conservativos

Se $\vec{F} = \nabla f$, o rotacional é **zero**, pelo [teorema de Schwarz](/conceitos/derivadas-parciais-de-segunda-ordem). E, em regiões sem furos, vale a volta: rotacional zero garante que o campo é [conservativo](/conceitos/campos-conservativos).

> [!atencao] Rotacional e divergente são independentes
>
> Um campo pode ter os dois, um só ou nenhum. Um mede **espalhar**, o outro, **girar**.

## Indo mais fundo: a lenda do ralo da pia

Dizem que a água gira para um lado no hemisfério norte e para o outro no sul. Para **furacões**, é verdade. A própria Terra girando tem um rotacional, e em uma tempestade de centenas de quilômetros, por dias, ele comanda. E na pia? O giro da Terra é de uma volta por **dia**. Qualquer torcidinha da água ao abrir a torneira é milhares de vezes mais forte. Quem decide é a pia.

Mas o efeito existe. Em 1962, Ascher Shapiro, do MIT, encheu um tanque de quase dois metros de largura, cobriu e deixou a água **parada por um dia inteiro**, até sumir qualquer movimento. Então abriu um ralo minúsculo, com todo o cuidado. Depois de vários minutos, a água começou a girar, sempre no sentido anti-horário. Pesquisadores repetiram na Austrália: horário. A lenda é verdadeira para quem tem um tanque enorme e muita paciência.

## Treine

**1.** Rotacional no plano de $(y^2,\, 3x)$.

> [!resposta] Ver a resposta
>
> $3 - 2y$.

**2.** Rotacional de $(x, y, z)$.

> [!resposta] Ver a resposta
>
> $(0, 0, 0)$: só espalha.

**3.** Rotacional de $(0,\, 0,\, xy)$.

> [!resposta] Ver a resposta
>
> $(x,\, -y,\, 0)$.
