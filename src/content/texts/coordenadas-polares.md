> [!definicao]
>
> As **coordenadas polares** localizam um ponto com uma **distância** ao centro, $r$, e uma **direção**, o ângulo $\theta$. As cartesianas, $(x, y)$, usam dois deslocamentos: para o lado e para cima.

> [!analogia] Duas maneiras de explicar o caminho
>
> “Ande três quadras para o leste e quatro para o norte” é cartesiano. “Vire-se **para lá** e ande cinco quadras em linha reta” é polar. O radar de um navio fala assim: há algo a 5 km, na direção de 53 graus.

```figura
titulo: O mesmo ponto, dois endereços
plano: -2.2 7.2 -1.2 5.6
altura: igual
passo: Cartesiano: 3 para o lado e 4 para cima.
seta verde: 0 0 3 0
seta lilas: 3 0 3 4
ponto ambar: 3 4 | (3, 4) @ 4.2 4.4
passo: Polar: vire 53,1° e ande 5 em linha reta.
arco ambar: 0 0 1 0 53.13 | 53,1° @ 2 0.75
seta ambar: 0 0 3 4 | 5 @ 1 2.4
ponto ambar: 3 4
passo: Os dois se ligam por um triângulo retângulo.
poligono neutro: 0 0 3 0 3 4
arco ambar: 0 0 1 0 53.13 | 53,1° @ 2 0.75
segmento ambar: 0 0 3 4 | 5 @ 1 2.4
ponto ambar: 3 4
```

## Ir e voltar

**De polar para cartesiano**, sem susto:

$$
x = r\cos \theta \qquad\qquad y = r\operatorname{sen} \theta
$$

O ponto $(4;\ 60°)$: $x = 4 \cdot \frac{1}{2} = 2$ e $y = 4 \cdot \frac{\sqrt{3}}{2} \approx 3,46$.

**De cartesiano para polar**, com atenção:

$$
r = \sqrt{x^2 + y^2} \qquad\qquad \tg \theta = \frac{y}{x}
$$

O ponto $(-1, 1)$: $r = \sqrt{2}$ e $\tg \theta = -1$. A calculadora diz $-45°$, mas o ponto está no **segundo quadrante**. O certo é $135°$.

> [!atencao] Desenhe antes de confiar no ângulo
>
> A [arco tangente](/conceitos/funcoes-trigonometricas-inversas) só responde ângulos do lado direito. Se $x$ é negativo, some $180°$.

## Um ponto, muitos nomes

No cartesiano, cada ponto tem um endereço. No polar, infinitos:

$$
(2;\ 30°) = (2;\ 390°) = (2;\ -330°) = (-2;\ 210°)
$$

As voltas inteiras não mudam a direção. E um $r$ **negativo** quer dizer: vire-se para $\theta$ e ande **de costas**.

O centro é um caso extremo: $r = 0$ com qualquer ângulo.

## Curvas que ficam simples

Uma equação polar costuma ser $r = f(\theta)$: gire e, em cada direção, ande a distância que a fórmula manda.

| Figura | Polar | Cartesiano |
| --- | --- | --- |
| círculo de raio 3 | $r = 3$ | $x^2 + y^2 = 9$ |
| reta pelo centro | $\theta = 45°$ | $y = x$ |
| espiral | $r = \theta$ | nem tente |

```figura
titulo: Quatro desenhos, quatro fórmulas curtas
plano: -4.2 4.2 -3.4 3.4
altura: igual
marcas: 0 0
passo: r = 3: a distância nunca muda. Círculo.
parametrica verde: 3*cos(t) 3*sen(t) 0 2*pi
passo: r = θ/6: quanto mais gira, mais longe. Espiral.
parametrica lilas: t/6*cos(t) t/6*sen(t) 0 6*pi
passo: r = 1,5 + 1,5 cos θ: o cardioide, em forma de coração.
parametrica erro: (1.5+1.5*cos(t))*cos(t) (1.5+1.5*cos(t))*sen(t) 0 2*pi
passo: r = 3 cos 2θ: a rosácea de quatro pétalas.
parametrica ambar: 3*cos(2*t)*cos(t) 3*cos(2*t)*sen(t) 0 2*pi
```

## A flor que você controla

```figura
titulo: r = 3 cos(kθ): conte as pétalas
plano: -4.2 4.2 -3.4 3.4
altura: igual
marcas: 0 0
controle: k 1 7 3 1
leitura: r = 3 cos({k}θ)
parametrica verde: 3*cos(k*t)*cos(t) 3*cos(k*t)*sen(t) 0 2*pi
```

Com $k$ **ímpar**, são $k$ pétalas. Com $k$ **par**, são $2k$. Com 1, é um círculo só. O motivo é o $r$ negativo: com $k$ ímpar, a segunda metade do giro, andando de costas, passa **por cima** das mesmas pétalas. Com $k$ par, desenha outras, nos espaços vazios.

## Traçar à mão

**$r = 2 + 2\cos \theta$**, um cardioide:

1. Faça uma tabela com ângulos fáceis: $0°$ dá 4, $90°$ dá 2, $180°$ dá 0, $270°$ dá 2.
2. Marque cada um: vire para o ângulo e ande $r$.
3. Procure simetria. O cosseno não muda se o ângulo troca de sinal, então a metade de baixo espelha a de cima.
4. Ligue na **ordem dos ângulos**.

## Trocar a equação de sistema

Use $x = r\cos\theta$, $y = r\operatorname{sen}\theta$ e $r^2 = x^2 + y^2$.

**O que é $r = 4\cos \theta$?** Multiplique os dois lados por $r$:

$$
r^2 = 4r\cos\theta \quad\Rightarrow\quad x^2 + y^2 = 4x \quad\Rightarrow\quad (x - 2)^2 + y^2 = 4
$$

Um círculo de raio 2 com centro em $(2, 0)$. O último passo foi [completar o quadrado](/conceitos/equacoes-do-segundo-grau).

## Quando usar qual

| Use polar | Use cartesiano |
| --- | --- |
| há um **centro** natural | há uma **grade** natural |
| giros, órbitas, ondas em círculo | ruas, tabelas, telas |
| radar, antena, câmera que gira | planta de casa |

## Indo mais fundo: distância e área

**Distância** entre $(r_1, \theta_1)$ e $(r_2, \theta_2)$. Os dois raios e o vão entre eles formam um triângulo: é a [lei dos cossenos](/conceitos/lei-dos-cossenos).

$$
d^2 = r_1^2 + r_2^2 - 2r_1r_2\cos(\theta_1 - \theta_2)
$$

**Área.** No cartesiano, fatia-se a figura em retângulos. No polar, em **fatias de pizza**. Uma fatia fininha, de ângulo $\Delta\theta$ em radianos, tem área $\frac{1}{2}r^2\Delta\theta$. Some todas:

$$
\text{área} \approx \sum \frac{1}{2} r^2 \, \Delta\theta
$$

Com fatias cada vez mais finas, a soma vira uma integral. Para o círculo, $r$ não muda, e os ângulos somam $2\pi$: $\frac{1}{2}r^2 \cdot 2\pi = \pi r^2$. A fórmula conhecida.

## Treine

**1.** Passe $(6;\ 150°)$ para cartesiano.

> [!resposta] Ver a resposta
>
> $x = 6 \cdot \left(-\frac{\sqrt{3}}{2}\right) = -3\sqrt{3}$ e $y = 6 \cdot \frac{1}{2} = 3$.

**2.** Passe $(0, -5)$ para polar.

> [!resposta] Ver a resposta
>
> $r = 5$ e a direção é para baixo: $270°$. Aqui $\frac{y}{x}$ nem existe, e o desenho resolve.

**3.** Quantas pétalas tem $r = \cos(6\theta)$?

> [!resposta] Ver a resposta
>
> O 6 é par: $2 \cdot 6 = 12$ pétalas.
