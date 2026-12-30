> [!definicao]
>
> A circunferência de centro $(a, b)$ e raio $r$ é percorrida por

$$
x = a + r\cos t \qquad y = b + r\operatorname{sen}t
$$

com $t$ de $0$ a $2\pi$.

> [!analogia] O ponteiro do relógio
>
> A [equação comum](/conceitos/equacao-reduzida-da-circunferencia) é um porteiro: você mostra um ponto, e ele diz se está na lista. A paramétrica é um **ponteiro**: você diz a hora, e ele mostra onde está. Para desenhar, o ponteiro é muito melhor.

```figura
titulo: O ângulo escolhe o ponto
plano: -1.6 7.6 -2 5
altura: igual
controle: g 0 360 50 5
leitura: t = {g}°: x = 3 + 2,5·cos t = {3+2.5*cos(g*pi/180)}, y = 1,5 + 2,5·sen t = {1.5+2.5*sen(g*pi/180)}
circulo neutro: 3 1.5 2.5
segmento lilas: 3 1.5 3+2.5*cos(g*pi/180) 1.5
segmento lilas: 3+2.5*cos(g*pi/180) 1.5 3+2.5*cos(g*pi/180) 1.5+2.5*sen(g*pi/180)
seta verde: 3 1.5 3+2.5*cos(g*pi/180) 1.5+2.5*sen(g*pi/180)
ponto ambar: 3+2.5*cos(g*pi/180) 1.5+2.5*sen(g*pi/180)
```

## De uma forma para a outra

**Paramétrica para comum.** $x = 3 + 2,5\cos t$, $y = 1,5 + 2,5\operatorname{sen}t$.

### 1. Isole

$\cos t = \frac{x - 3}{2,5}$ e $\operatorname{sen}t = \frac{y - 1,5}{2,5}$

### 2. Use sen² + cos² = 1

$(x - 3)^2 + (y - 1,5)^2 = 6,25$

**Comum para paramétrica.** $(x + 1)^2 + (y - 4)^2 = 9$: centro $(-1, 4)$, raio 3. $x = -1 + 3\cos t$, $y = 4 + 3\operatorname{sen}t$.

> [!nao] Raio, não raio ao quadrado
>
> De $= 9$, o que entra é $3$.

> [!nao] O ângulo é visto do centro
>
> $t = 90°$ é o ponto mais alto **da roda**, e não o ponto a 90° visto da origem dos eixos.

## Arcos

Meia roda de cima: $t$ de $0$ a $\pi$. Um quarto: até $\frac{\pi}{2}$. A forma comum não consegue fazer isso sem remendo. É como todo programa de desenho guarda um arco: centro, raio, ângulo inicial e final.

## Movimento

Troque $t$ por $\omega t$, com $t$ em segundos. $\omega$ é a **velocidade angular**: quantos radianos por segundo.

**Roda-gigante de raio 10 m, centro a 12 m do chão, uma volta por minuto, saindo de baixo.** Altura:

$$
h = 12 - 10\cos\left(\frac{2\pi t}{60}\right)
$$

Em $t = 0$: 2 m. Em 15 s: 12 m. Em 30 s: 22 m, no topo ✓.

A [derivada](/conceitos/o-que-e-a-derivada) da posição é $(-r\omega\operatorname{sen}\omega t,\; r\omega\cos\omega t)$: **perpendicular** ao raio, de tamanho $r\omega$. Solte a pedra da funda e ela sai pela tangente.

## Pontos igualmente espaçados

Os 6 cantos de um hexágono: $t = 0°, 60°, 120°, \dots$ Os 12 números do relógio: de 30 em 30. Qualquer polígono regular de $n$ lados é a roda com $t = \frac{360°}{n}k$.

## Sem seno nem cosseno

$$
x = \frac{1 - u^2}{1 + u^2} \qquad y = \frac{2u}{1 + u^2}
$$

também percorre a roda de raio 1, todos os pontos menos $(-1, 0)$, só com as quatro operações. Com $u = \frac{1}{2}$: $\left(\frac{3}{5}, \frac{4}{5}\right)$.

> [!sim] De brinde, Pitágoras
>
> $u = \frac{1}{2}$ deu $3, 4, 5$. $u = \frac{2}{3}$ dá $\left(\frac{5}{13}, \frac{12}{13}\right)$: o triângulo $5, 12, 13$. Cada fração gera um triângulo retângulo de lados inteiros, e **todos** saem assim. Os babilônios tinham tabelas deles.

## Treine

**1.** Paramétricas da roda de centro $(0, 2)$ e raio 5.

> [!resposta] Ver a resposta
>
> $x = 5\cos t$, $y = 2 + 5\operatorname{sen}t$.

**2.** Que curva é $x = 4 + \cos t$, $y = \operatorname{sen}t$, com $t$ de $0$ a $\pi$?

> [!resposta] Ver a resposta
>
> **Meia** circunferência de cima, centro $(4, 0)$, raio 1.

**3.** Os cantos do quadrado inscrito na roda de raio 1, começando em $t = 45°$.

> [!resposta] Ver a resposta
>
> $\left(\pm\frac{\sqrt{2}}{2}, \pm\frac{\sqrt{2}}{2}\right)$.
