> [!definicao]
>
> A **rosácea** é a curva de equação [polar](/conceitos/coordenadas-polares)

$$
r = a\cos(k\theta)
$$

> [!analogia] O radar que respira
>
> Um ponteiro gira, e a luz na ponta entra e sai: longe, perto, no centro, longe de novo. Cada vez que ela vai e volta, desenha uma **pétala**. O $k$ é quantas vezes ela respira a cada volta do ponteiro.

```figura
titulo: Mude o k e conte
plano: -4 4 -3.4 3.4
altura: igual
eixos: nenhum
controle: k 1 8 3 1
leitura: k = {k}
circulo neutro: 0 0 3
parametrica verde: 3*cos(k*t)*cos(t) 3*cos(k*t)*sen(t) 0 6.2832
```

## A regra das pétalas

| $k$ | Pétalas |
| --- | --- |
| ímpar | $k$ |
| par | $2k$ |

$k = 3$: três. $k = 4$: **oito**. $k = 5$: cinco. $k = 1$: um círculo só. Não existe rosácea inteira com 6 pétalas, nem com 2.

## Por que o par dobra

$r$ fica **negativo** em metade do tempo, e raio negativo é andar para **trás**: o ponto aparece do lado oposto.

### 1. Volte meio giro

$\theta + 180°$

### 2. Com k ímpar

$\cos(k\theta + 180°k) = -\cos k\theta$

### 3. Raio trocado, lado trocado

é o **mesmo ponto**: a segunda meia-volta repete a primeira

### 4. Com k par

o raio não troca: aparecem pétalas novas

> [!nao] Raio negativo não se joga fora
>
> Quem despreza os $r < 0$ desenha metade da flor em $k$ par. E em $k$ ímpar nem percebe, porque o resto era repetição.

## Desenhar na mão

**$r = 4\cos 2\theta$.**

### 1. Pontas

$\cos = \pm 1$: $\theta = 0°, 90°, 180°, 270°$

### 2. Volta ao centro

$\cos = 0$: $45°, 135°, 225°, 315°$

### 3. Uma pétala entre cada dois zeros

quatro pétalas, nos eixos

Com **seno** no lugar do cosseno, a mesma flor girada de $\frac{90°}{k}$.

## A área não liga para o k

Área total com $k$ ímpar: $\frac{\pi a^2}{4}$. Com $k$ par: $\frac{\pi a^2}{2}$. Mil pétalas finas ocupam o mesmo que três gordas: um **quarto** do círculo em volta (ou metade, se par).

## Com k fracionário

$k = \frac{p}{q}$ desenha flores com pétalas que se sobrepõem, e pode levar várias voltas até fechar. Com $k$ irracional, não fecha nunca, e aos poucos cobre um disco.

```figura
titulo: k = 2/3 precisa de três voltas
plano: -4 4 -3.4 3.4
altura: igual
eixos: nenhum
controle: g 0.2 18.8 18.8 0.2
leitura: ponteiro girou {g/6.2832} voltas
parametrica verde: 3*cos(2*t/3)*cos(t) 3*cos(2*t/3)*sen(t) 0 g
```

> [!sim] Flor é cicloide
>
> $2\cos(k\theta)\cos\theta = \cos((k + 1)\theta) + \cos((k - 1)\theta)$. Uma rosácea é a soma de dois giros: um desenho de [espirógrafo](/conceitos/epicicloides-e-hipocicloides) em que o furo está à mesma distância do centro. Dá para fazer com o brinquedo.

## Treine

**1.** Pétalas de $r = 2\cos 7\theta$.

> [!resposta] Ver a resposta
>
> $7$, de tamanho 2.

**2.** Quer 12 pétalas. Que $k$?

> [!resposta] Ver a resposta
>
> $6$.

**3.** Área de $r = 4\cos 3\theta$.

> [!resposta] Ver a resposta
>
> $\frac{16\pi}{4} = 4\pi$.
