> [!definicao]
>
> Se $\vec{F} = \nabla f$, e a curva $C$ vai de $A$ até $B$:

$$
\int_C \nabla f \cdot d\vec{r} = f(B) - f(A)
$$

É o [teorema fundamental do cálculo](/conceitos/teorema-fundamental-do-calculo), agora em curvas.

> [!analogia] Subir a montanha
>
> Você sai da base, a 200 m, e chega ao mirante, a 900 m. Quanto subiu, no saldo? **700 m.** Tanto faz se foi pela trilha curta, pela estrada em zigue-zague ou se deu três voltas no lago. O saldo só enxerga a altitude da chegada e a da partida.

```figura
titulo: Dois caminhos no mesmo morro
plano: -3.2 3.2 -2.2 2.2
altura: igual
nivel neutro: 3-0.4*x^2-0.8*y^2 -1 0 0.6 1.2 1.8 2.4 2.9
ponto lilas: -2 -1 | A: altura 0,6 @ -1.7 -1.6
ponto lilas: 1 1 | B: altura 1,8 @ 1.8 1.5
passo: Direto: 1,8 − 0,6 = 1,2.
segmento verde: -2 -1 1 1
passo: Com voltas: 1,2 também.
parametrica ambar: -2+3*t -1+2*t+1.1*sen(pi*t) 0 1
passo: Subindo além de B e descendo no fim: ainda 1,2.
parametrica erro: -2+3*t+1.2*sen(pi*t) -1+2*t-1.2*sen(pi*t) 0 1
```

## Usar

**$\vec{F} = (2xy,\, x^2 + 1)$, por qualquer caminho de $(0, 0)$ a $(1, 2)$.**

### 1. É conservativo?

$P_y = 2x = Q_x$. Sim

### 2. Ache o potencial

$f = x^2 y + y$

### 3. Chegada

$f(1, 2) = 2 + 2 = 4$

### 4. Menos a partida

$4 - f(0, 0) = 4$

**Conferindo pelo caminho difícil,** com $\vec{r} = (t, 2t)$: $\int_0^1 \big(4t^2 + 2(t^2 + 1)\big)\, dt = \int_0^1 (6t^2 + 2)\, dt = 4$. Igual.

## De onde vem

Ande pela curva e olhe a altura a cada instante: $h(t) = f(\vec{r}(t))$. Pela [regra da cadeia](/conceitos/regra-da-cadeia-em-varias-variaveis):

$$
h'(t) = \nabla f \cdot \vec{r}\,'(t)
$$

É **exatamente** o que está dentro da integral de linha. Então ela vale $h(b) - h(a)$. Acabou a prova.

## O que sai de graça

| Situação | Resultado |
| --- | --- |
| curva fechada | $0$ |
| curva horrível | troque por uma reta |
| ir e voltar | se cancelam |

> [!sim] Quando a curva for assustadora
>
> Uma espiral com $e^{\operatorname{sen} t}$? Desconfie: o exercício quer que você teste se o campo é conservativo e olhe só as **pontas**.

> [!nao] Usar em campo não conservativo
>
> Para $(y, 2x)$, não existe $f$, e a resposta [depende do caminho](/conceitos/integral-de-linha-de-um-campo-vetorial). Faça o teste primeiro.

> [!atencao] Partida menos chegada?
>
> Chegada **menos** partida, como na integral comum: o de cima menos o de baixo.

## Na física: a velocidade no fim da rampa

Sem atrito, o trabalho da gravidade vira velocidade. Descendo uma altura $h$, com qualquer formato de rampa:

$$
mgh = \frac{mv^2}{2} \qquad\Rightarrow\qquad v = \sqrt{2gh}
$$

De 20 m de altura: $\sqrt{2 \cdot 9,8 \cdot 20} \approx 19,8$ m/s, ou 71 km/h. Reta, curva ou em espiral, a velocidade no fim é a **mesma**. O que muda é o **tempo**.

## Indo mais fundo: pilhas, voltagem e o passarinho no fio

A **voltagem** é um potencial. O campo elétrico parado é conservativo, então cada ponto de um circuito tem uma “altura elétrica”, e uma pilha de 1,5 V diz que o polo positivo está 1,5 mais alto que o negativo. O caminho do fio não importa, só os dois pontos.

É por isso que o passarinho pousa tranquilo em um fio de alta tensão. Os dois pés estão quase na **mesma altura elétrica**. Chegada menos partida: praticamente zero, e quase nenhuma corrente passa por ele. O perigo é encostar ao mesmo tempo no fio e em algo ligado ao chão: aí a diferença é de milhares de volts. A frase “em volta fechada, dá zero”, aplicada a circuitos, é a **lei das malhas** de Kirchhoff, com que se projeta todo circuito eletrônico.

## Treine

**1.** $f = xy^2$. Trabalho de $\nabla f$ de $(1, 1)$ a $(2, 3)$.

> [!resposta] Ver a resposta
>
> $18 - 1 = 17$.

**2.** $\oint \nabla f \cdot d\vec{r}$ em um círculo.

> [!resposta] Ver a resposta
>
> Zero.

**3.** $\int_C 2x\, dx + 2y\, dy$ de $(0, 0)$ a $(3, 4)$, por um caminho qualquer.

> [!resposta] Ver a resposta
>
> $f = x^2 + y^2$: 25.
