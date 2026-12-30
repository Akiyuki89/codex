> [!definicao]
>
> A **cicloide** é a curva traçada por um ponto da **borda** de uma roda de raio $r$ que rola sem escorregar:

$$
x = r(t - \operatorname{sen}t) \qquad y = r(1 - \cos t)
$$

> [!analogia] O chiclete no pneu
>
> Um chiclete gruda no pneu da bicicleta. Visto da calçada, ele não anda em círculos: sobe, avança, desce, encosta no chão, **para por um instante**, e sobe de novo. Faz arcos, um depois do outro.

```figura
titulo: Role a roda
plano: -1 13.5 -1 4
altura: igual
controle: g 0 12.5 4 0.1
leitura: a roda girou {g} rad e andou {g}
parametrica verde: t-sen(t) 1-cos(t) 0 12.6
circulo neutro: g 1 1
segmento lilas: g 1 g-sen(g) 1-cos(g)
ponto ambar: g-sen(g) 1-cos(g)
```

## De onde vem

### 1. O centro anda

rolou $t$ radianos: o chão passou $rt$. Centro em $(rt, r)$

### 2. O ponto gira em volta do centro

começa embaixo e vai para trás: $(-r\operatorname{sen}t,\; -r\cos t)$

### 3. Some

$x = rt - r\operatorname{sen}t$, $y = r - r\cos t$

É **translação mais giro**. Quase toda curva que rola sai assim.

> [!nao] O raio entra duas vezes
>
> O centro anda $rt$ porque a roda **não escorrega**: o arco que passou é igual ao chão percorrido. Se patinar, os dois se separam e a curva muda.

## Números que surpreendem

| De um arco | |
| --- | --- |
| largura | $2\pi r$ |
| altura | $2r$ |
| comprimento | $8r$ |
| área embaixo | $3\pi r^2$ |

O comprimento não tem $\pi$. A área é exatamente a de **três** rodas. Galileu, sem saber calcular, recortou a figura em metal e **pesou**: deu perto de 3, e ele desconfiou que não fosse exato. Era.

## Velocidade de cada parte da roda

O tamanho da velocidade é $2v\operatorname{sen}\frac{t}{2}$, com $v$ a velocidade da bicicleta. No chão, **zero**. No topo, $2v$.

> [!sim] O trem anda para trás
>
> Em um trem a 100 km/h, o ponto da roda no topo vai a 200, e o do contato está parado. E o trilho encosta **acima** da borda da roda: a beirada, que fica abaixo dele, anda para **trás** por um instante. Sempre há uma parte do trem voltando.

## A rampa mais rápida

Solte uma bolinha de $A$ até $B$, mais baixo e ao lado. Que rampa a leva mais depressa? A **reta** é a mais curta, e perde: a bolinha demora a embalar. A melhor é a cicloide **de cabeça para baixo**, que cai quase reto no começo.

```figura
titulo: A mais curta não é a mais rápida
plano: -1 4.6 -2.6 0.8
altura: igual
eixos: nenhum
passo: A reta: o caminho mais curto.
segmento neutro: 0 0 3.1416 -2
ponto ambar: 0 0 | A @ -0.3 0.3
ponto ambar: 3.1416 -2 | B @ 3.5 -2
passo: A cicloide: desce logo, ganha velocidade e chega primeiro.
segmento neutro: 0 0 3.1416 -2
parametrica verde: t-sen(t) cos(t)-1 0 3.1416
ponto ambar: 0 0 | A @ -0.3 0.3
ponto ambar: 3.1416 -2 | B @ 3.5 -2
```

Johann Bernoulli lançou o desafio em 1696. Newton o recebeu às 4 da tarde, resolveu antes de dormir e mandou sem assinar. Bernoulli disse: “reconheço o leão pela garra”.

E há mais: solte de **qualquer altura** dessa curva e o tempo até o fundo é o **mesmo**, $\pi\sqrt{\frac{r}{g}}$. Quem sai de mais alto anda mais e corre mais, na medida exata.

## Treine

**1.** Roda de raio 30 cm. Largura de um arco?

> [!resposta] Ver a resposta
>
> $60\pi \approx 188$ cm.

**2.** Quanto anda o chiclete em uma volta dessa roda?

> [!resposta] Ver a resposta
>
> $8 \cdot 30 = 240$ cm.

**3.** Onde está o ponto em $t = \pi$, com $r = 1$?

> [!resposta] Ver a resposta
>
> $(\pi, 2)$: o topo.
