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

```conta
A conta inteira
f_x = 2xy = 2 \cdot 2 \cdot 3 = 12 | em $x$, com $y$ parado, e depois o ponto $(2, 3)$
f_y = x^2 = 2^2 = 4 | em $y$, com $x$ parado
\lVert (3, 4) \rVert = \sqrt{9 + 16} = 5 | o tamanho do vetor da direção
\vec{u} = \left(\frac{3}{5},\; \frac{4}{5}\right) = (0,6;\ 0,8) | divida por 5: agora mede 1, pois $0,36 + 0,64 = 1$
D_{\vec{u}} f = 12 \cdot 0,6 + 4 \cdot 0,8 | produto escalar do gradiente com a direção
= 7,2 + 3,2 = 10,4 | sobe 10,4 por metro andado
```

Prova, andando de verdade $0,01$ nessa direção: $f(2,006;\ 3,008) = 12,1043$. Antes era $f(2, 3) = 12$. Subiu $0,1043$ em $0,01$: inclinação $10,43$.

> [!nao] Esquecer de dividir pelo tamanho
>
> Com $(3, 4)$ direto, daria 52, cinco vezes mais. A inclinação é “quanto sobe por **1 metro** andado”. O vetor precisa medir 1.

## De onde vem

Andar na direção $\vec{u}$ é seguir a reta $(a + tu_1,\; b + tu_2)$. A altura vira uma função de $t$, e a [regra da cadeia](/conceitos/regra-da-cadeia-em-varias-variaveis) dá:

```conta
Da reta até a fórmula
x = a + t u_1 \qquad y = b + t u_2 | saia de $(a, b)$ e ande $t$ metros na direção $\vec{u}$
g(t) = f(a + t u_1,\; b + t u_2) | a altura ao longo da caminhada: só depende de $t$
g'(t) = f_x \cdot x'(t) + f_y \cdot y'(t) | regra da cadeia: dois caminhos
x'(t) = u_1 \qquad y'(t) = u_2 | $a$ e $b$ são constantes
g'(0) = f_x\, u_1 + f_y\, u_2 | no ponto de partida, $t = 0$
```

Como $\vec{u}$ mede 1, andar $t$ no vetor é andar $t$ **metros** no chão. Por isso o tamanho 1 é obrigatório.

## Os casos especiais

| Direção | $\vec{u}$ | Resultado |
| --- | --- | --- |
| leste | $(1, 0)$ | $f_x$ |
| norte | $(0, 1)$ | $f_y$ |
| oeste | $(-1, 0)$ | $-f_x$ |
| ângulo $\theta$ | $(\cos\theta, \operatorname{sen}\theta)$ | $f_x\cos\theta + f_y\operatorname{sen}\theta$ |

Direção oposta, sinal oposto: a subida de quem vai é a descida de quem volta.

## “Em direção ao ponto”

```conta
De $(1, 1)$ em direção a $(4, 5)$, com $f = x^2 + y$
(4, 5) - (1, 1) = (3, 4) | destino menos partida: o caminho a andar
\vec{u} = \frac{(3, 4)}{5} = (0,6;\ 0,8) | divida pelo tamanho, $\sqrt{9 + 16} = 5$
\nabla f(1, 1) = (2x,\; 1) = (2, 1) | as parciais no ponto de **partida**
D_{\vec{u}} f = 2 \cdot 0,6 + 1 \cdot 0,8 = 2 | multiplique e some
```

Não use as coordenadas do destino como se fossem a direção.

## Em três dimensões

Igual, com uma parcela a mais: $D_{\vec{u}} f = f_x u_1 + f_y u_2 + f_z u_3$. Se $f$ é a temperatura em uma sala, é quantos graus por metro você sente ao se mover para aquele lado.

> [!atencao] Precisa ser diferenciável
>
> A fórmula vale quando há [plano tangente](/conceitos/plano-tangente). Em um bico, cada direção pode ter uma inclinação que as parciais não preveem.

## Indo mais fundo: duas medidas bastam

Pare e veja o tamanho do que aconteceu. Existem **infinitas** direções, cada uma com a sua inclinação. E bastam **duas** medidas para saber todas. O motivo é o plano tangente: perto do ponto, o terreno é uma prancha, e uma prancha fica determinada por duas inclinações.

E elas nem precisam ser leste e norte. Quaisquer duas direções diferentes servem. Em $(1, 1)$, alguém mediu inclinação 7 na direção $(0,6;\; 0,8)$ e 1 na direção $(0,8;\; -0,6)$. Isso monta um [sistema](/conceitos/sistemas-de-equacoes):

```conta
Descobrir as parciais a partir de duas medidas
0,6 f_x + 0,8 f_y = 7 | a primeira medida
0,8 f_x - 0,6 f_y = 1 | a segunda medida
0,36 f_x + 0,48 f_y = 4,2 | a primeira vezes 0,6
0,64 f_x - 0,48 f_y = 0,8 | a segunda vezes 0,8: o $f_y$ ficou com sinais opostos
f_x = 5 | some as duas: $0,36 + 0,64 = 1$ e $4,2 + 0,8 = 5$
0,8 f_y = 7 - 0,6 \cdot 5 = 4 \Rightarrow f_y = 5 | volte à primeira e divida por 0,8
```

A partir daí, qualquer outra direção sai de graça.

É assim que câmeras acham as bordas em uma foto. Medem a variação de brilho em duas direções e deduzem, em cada ponto, para que lado a imagem muda mais.

## Treine

**1.** $f = 3x + 4y$, na direção de $(1, 0)$.

> [!resposta] Ver a resposta
>
> $\nabla f = (3, 4)$, e $(1, 0)$ já mede 1.
>
> $3 \cdot 1 + 4 \cdot 0$ = **3**. É a própria $f_x$.

**2.** $f = xy$, em $(2, 1)$, na direção de $(1, 1)$.

> [!resposta] Ver a resposta
>
> $f_x = y = 1$ e $f_y = x = 2$.
>
> O vetor $(1, 1)$ mede $\sqrt{2}$, então $\vec{u} = \left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}\right)$.
>
> $$
> 1 \cdot \frac{1}{\sqrt{2}} + 2 \cdot \frac{1}{\sqrt{2}} = \frac{3}{\sqrt{2}}
> $$
>
> Cerca de **2,12**.

**3.** Em um ponto, $f_x = 0$ e $f_y = 0$. Qual é a inclinação para o nordeste?

> [!resposta] Ver a resposta
>
> $0 \cdot u_1 + 0 \cdot u_2 = 0$, seja qual for o $\vec{u}$.
>
> **Zero**, para o nordeste e para todas as outras direções.
