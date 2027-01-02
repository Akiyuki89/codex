> [!definicao]
>
> O **ciclo trigonométrico** é um círculo de **raio 1**. Ao girar um ângulo $\theta$ a partir da direita, você para em um ponto. O endereço desse ponto é $(\cos \theta, \operatorname{sen} \theta)$: **quanto foi para o lado** e **quanto subiu**.

> [!analogia] A roda-gigante
>
> Você entra pela direita, na altura do eixo, e ela gira. O **seno** é a sua **altura** em relação ao eixo: positiva em cima, negativa embaixo. O **cosseno** é o quanto você está para a **direita**. No topo: altura máxima, nenhum desvio. Seno 1, cosseno 0.

```figura
titulo: Gire o ponto e acompanhe as duas medidas
plano: -1.7 1.7 -1.4 1.4
altura: igual
marcas: 0 0
controle: graus 0 360 40 5
leitura: cos = {cos(graus*pi/180)}   sen = {sen(graus*pi/180)}
circulo neutro: 0 0 1
segmento verde: 0 0 cos(graus*pi/180) 0
segmento lilas: cos(graus*pi/180) 0 cos(graus*pi/180) sen(graus*pi/180)
segmento neutro: 0 0 cos(graus*pi/180) sen(graus*pi/180)
arco ambar: 0 0 0.22 0 graus
ponto ambar: cos(graus*pi/180) sen(graus*pi/180)
```

A linha **verde**, deitada, é o cosseno. A **lilás**, em pé, é o seno.

## O problema que ele resolve

Pela definição do triângulo, o seno é “oposto sobre hipotenusa”. Mas em um triângulo retângulo não cabe um ângulo de $120°$. Então $\operatorname{sen} 120°$ não existe?

Existe, com uma definição maior, que **concorda** com a antiga e vai além dela. Em vez de triângulo, um **giro**.

## Por que os dois jeitos concordam

```figura
titulo: O triângulo mora dentro do círculo
plano: -0.4 1.8 -0.35 1.3
altura: igual
marcas: 0 0
passo: Um ponto no círculo, no ângulo de 50°.
arco neutro: 0 0 1 0 90
segmento neutro: 0 0 cos(5*pi/18) sen(5*pi/18) | 1 @ 0.24 0.48
ponto ambar: cos(5*pi/18) sen(5*pi/18)
passo: Desça até o chão. Aparece um triângulo retângulo de hipotenusa 1.
arco neutro: 0 0 1 0 90
poligono verde: 0 0 cos(5*pi/18) 0 cos(5*pi/18) sen(5*pi/18)
texto neutro: 0.24 0.48 | 1
ponto ambar: cos(5*pi/18) sen(5*pi/18)
passo: Dividir por 1 não muda nada: o oposto é o seno, e o adjacente, o cosseno.
arco neutro: 0 0 1 0 90
segmento neutro: 0 0 cos(5*pi/18) sen(5*pi/18) | 1 @ 0.24 0.48
segmento verde: 0 0 cos(5*pi/18) 0 | cos @ 0.32 -0.14
segmento lilas: cos(5*pi/18) 0 cos(5*pi/18) sen(5*pi/18) | sen @ 0.84 0.35
ponto ambar: cos(5*pi/18) sen(5*pi/18)
```

$$
\operatorname{sen} \theta = \frac{\lilas{\text{oposto}}}{1} = \lilas{\text{altura do ponto}} \qquad \cos \theta = \frac{\verde{\text{adjacente}}}{1} = \verde{\text{desvio para o lado}}
$$

Foi por isso que se escolheu raio **1**: a divisão desaparece.

```conta
O ponto de $60°$
\cos 60° = \frac{1}{2} \quad \operatorname{sen} 60° = \frac{\sqrt{3}}{2} | os valores do triângulo
\left(\frac{1}{2},\ \frac{\sqrt{3}}{2}\right) \approx (0,5;\ 0,87) | é o endereço do ponto: meio para o lado, 0,87 para cima
\left(\frac{1}{2}\right)^2 + \left(\frac{\sqrt{3}}{2}\right)^2 = \frac{1}{4} + \frac{3}{4} = 1 | prova: ele está mesmo no círculo de raio 1
```

## As regras do jogo

1. Comece sempre na **direita**, no ponto $(1, 0)$.
2. Ângulo **positivo** gira ao **contrário** do relógio.
3. Ângulo **negativo** gira no sentido do relógio.
4. Leia o ponto: primeiro o cosseno, depois o seno.

> [!atencao] A ordem é alfabética
>
> No par $(x, y)$, o **c**osseno vem antes do **s**eno. Trocar os dois é o erro mais comum aqui.

## Os quatro pontos cardeais

| Ângulo | Onde você está | $\cos$ | $\operatorname{sen}$ |
| --- | --- | --- | --- |
| $0°$ | direita | $1$ | $0$ |
| $90°$ | topo | $0$ | $1$ |
| $180°$ | esquerda | $-1$ | $0$ |
| $270°$ | fundo | $0$ | $-1$ |

Não decore. **Imagine-se na roda** e leia: “estou no topo: não estou para nenhum lado, e subi tudo”.

O ponto nunca sai do círculo. Por isso, para qualquer ângulo:

$$
-1 \le \operatorname{sen} \theta \le 1 \qquad\qquad -1 \le \cos \theta \le 1
$$

## E a tangente

Encoste uma reta em pé no lado direito do círculo, no ponto $(1, 0)$. Prolongue o raio até ela. A **altura em que ele bate** é a tangente.

```conta
Por que essa altura é a tangente
\frac{t}{1} = \frac{\operatorname{sen}\theta}{\cos\theta} | o triângulo pequeno e o grande têm os mesmos ângulos
t = \frac{\operatorname{sen}\theta}{\cos\theta} = \tg\theta | dividir por 1 não muda nada
\theta = 45°: \; t = \frac{0,707}{0,707} = 1 | com $45°$, bate na altura 1
```

```figura
titulo: A tangente é lida na reta encostada
plano: -1.5 2.4 -1.3 1.9
altura: igual
marcas: 0 0
controle: graus 0 60 35 5
leitura: tg {graus}° = {tan(graus*pi/180)}
circulo neutro: 0 0 1
segmento neutro: 1 -1.2 1 1.8
segmento ambar: 0 0 1 tan(graus*pi/180)
segmento lilas: 1 0 1 tan(graus*pi/180)
ponto verde: cos(graus*pi/180) sen(graus*pi/180)
ponto lilas: 1 tan(graus*pi/180)
```

Perto de $90°$, o raio fica quase em pé e bate cada vez mais alto. **Em** $90°$, ele é paralelo à reta e nunca bate. É a versão desenhada de “$\tg 90°$ não existe”.

## Indo mais fundo: simetrias que se veem

O círculo se dobra ao meio de vários jeitos, e cada dobra é uma igualdade.

- **Dobre no eixo deitado:** o ângulo $-\theta$ é o espelho de $\theta$. Mesmo lado, altura trocada.

$$
\cos(-\theta) = \cos \theta \qquad\qquad \operatorname{sen}(-\theta) = -\operatorname{sen} \theta
$$

- **Dobre no eixo em pé:** o ângulo $180° - \theta$ tem a mesma altura, do outro lado.

$$
\operatorname{sen}(180° - \theta) = \operatorname{sen} \theta \qquad\qquad \cos(180° - \theta) = -\cos \theta
$$

Com números: $\operatorname{sen} 150° = \operatorname{sen} 30° = \frac{1}{2}$ e $\cos 150° = -\cos 30° = -\frac{\sqrt{3}}{2}$.

- **Dobre na diagonal:** troca o para-o-lado pelo para-cima. É a igualdade $\cos \theta = \operatorname{sen}(90° - \theta)$.

## Treine

**1.** Em que ponto do círculo está o ângulo $-90°$?

> [!resposta] Ver a resposta
>
> Um quarto de volta no sentido do relógio: o **fundo**, $(0, -1)$.

**2.** Existe um ângulo com $\cos \theta = 1,3$?

> [!resposta] Ver a resposta
>
> **Não.** O cosseno é o desvio de um ponto do círculo de raio 1, e nunca passa de 1.
>
> Se fosse $1,3$, o ponto estaria a pelo menos $1,3$ do centro, fora do círculo.

**3.** Para que ângulos entre $0°$ e $360°$ o seno e o cosseno são iguais?

> [!resposta] Ver a resposta
>
> Quando se sobe tanto quanto se vai para o lado: $\operatorname{sen} 45° = \cos 45° = \frac{\sqrt{2}}{2}$.
>
> Do lado oposto, $45° + 180° = 225°$, os dois valem $-\frac{\sqrt{2}}{2}$.
>
> **$45°$ e $225°$**.
