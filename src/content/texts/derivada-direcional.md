> [!definicao]
>
> A **derivada direcional** é a inclinação do terreno quando se anda na direção de um vetor **unitário** $\vec{u} = (u_1, u_2)$:

$$
D_{\vec{u}} f = f_x\, u_1 + f_y\, u_2 = \nabla f \cdot \vec{u}
$$

> [!analogia] A trilha na encosta
>
> Você está no meio de uma encosta. Para cima, é íngreme. Para o lado, é plano. Na diagonal, é um meio-termo. O terreno é um só, e a inclinação **depende de para onde você anda**. As parciais só contam duas direções: leste e norte. A direcional conta todas as outras.

```figura
titulo: Gire a direção e veja a inclinação mudar
plano: -3.2 3.2 -2.6 2.6
altura: igual
marcas: 1 1
controle: angulo 0 360 90 5
leitura: inclinação na direção {angulo}°: {0.8*cos(angulo*pi/180)+0.6*sen(angulo*pi/180)}
nivel neutro: 0.8*x+0.6*y -2 -1 0 1 2
seta lilas: 0 0 1.6 1.2 | subida máxima @ 1.55 1.75
seta verde: 0 0 1.7*cos(angulo*pi/180) 1.7*sen(angulo*pi/180)
ponto ambar: 0 0
```

As linhas cinza são curvas de nível. Andando **ao longo** delas, a inclinação é zero.

## Usar

**$f(x, y) = x^2 y$, em $(2, 3)$, na direção de $(3, 4)$.**

### 1. Parciais no ponto

$f_x = 2xy = 12$ e $f_y = x^2 = 4$

### 2. Vetor de tamanho 1

$\frac{(3, 4)}{5} = (0,6;\; 0,8)$

### 3. Multiplique e some

$12 \cdot 0,6 + 4 \cdot 0,8$

### 4. Resultado

$10,4$

> [!nao] Esquecer de dividir pelo tamanho
>
> Com $(3, 4)$ direto, daria 52, cinco vezes mais. A inclinação é “quanto sobe por **1 metro** andado”. O vetor precisa medir 1.

## De onde vem

Andar na direção $\vec{u}$ é seguir a reta $(a + tu_1,\; b + tu_2)$. A altura vira uma função de $t$, e a [regra da cadeia](/conceitos/regra-da-cadeia-em-varias-variaveis) dá:

$$
\frac{d}{dt} f(a + tu_1, b + tu_2) = f_x u_1 + f_y u_2
$$

## Os casos especiais

| Direção | $\vec{u}$ | Resultado |
| --- | --- | --- |
| leste | $(1, 0)$ | $f_x$ |
| norte | $(0, 1)$ | $f_y$ |
| oeste | $(-1, 0)$ | $-f_x$ |
| ângulo $\theta$ | $(\cos\theta, \operatorname{sen}\theta)$ | $f_x\cos\theta + f_y\operatorname{sen}\theta$ |

Direção oposta, sinal oposto: a subida de quem vai é a descida de quem volta.

## “Em direção ao ponto”

**De $(1, 1)$ em direção a $(4, 5)$.** O vetor é a diferença: $(3, 4)$. Depois, divida por 5. Não use as coordenadas do destino como se fossem a direção.

## Em três dimensões

Igual, com uma parcela a mais: $D_{\vec{u}} f = f_x u_1 + f_y u_2 + f_z u_3$. Se $f$ é a temperatura em uma sala, é quantos graus por metro você sente ao se mover para aquele lado.

> [!atencao] Precisa ser diferenciável
>
> A fórmula vale quando há [plano tangente](/conceitos/plano-tangente). Em um bico, cada direção pode ter uma inclinação que as parciais não preveem.

## Indo mais fundo: duas medidas bastam

Pare e veja o tamanho do que aconteceu. Existem **infinitas** direções, cada uma com a sua inclinação. E bastam **duas** medidas para saber todas. O motivo é o plano tangente: perto do ponto, o terreno é uma prancha, e uma prancha fica determinada por duas inclinações.

E elas nem precisam ser leste e norte. Quaisquer duas direções diferentes servem. Em $(1, 1)$, alguém mediu inclinação 7 na direção $(0,6;\; 0,8)$ e 1 na direção $(0,8;\; -0,6)$. Então $0,6 f_x + 0,8 f_y = 7$ e $0,8 f_x - 0,6 f_y = 1$: um [sistema](/conceitos/sistemas-de-equacoes) que dá $f_x = 5$ e $f_y = 5$. A partir daí, qualquer outra direção sai de graça.

É assim que câmeras acham as bordas em uma foto. Medem a variação de brilho em duas direções e deduzem, em cada ponto, para que lado a imagem muda mais.

## Treine

**1.** $f = 3x + 4y$, na direção de $(1, 0)$.

> [!resposta] Ver a resposta
>
> 3.

**2.** $f = xy$, em $(2, 1)$, na direção de $(1, 1)$.

> [!resposta] Ver a resposta
>
> Parciais $(1, 2)$, unitário $\frac{(1, 1)}{\sqrt{2}}$: $\frac{3}{\sqrt{2}}$.

**3.** Em um ponto, $f_x = 0$ e $f_y = 0$. Qual é a inclinação para o nordeste?

> [!resposta] Ver a resposta
>
> Zero, como em todas as direções.
