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

```conta
Os pontos principais, com $r = 1$
t = 0: \quad (0 - 0,\; 1 - 1) = (0, 0) | no chão
t = \frac{\pi}{2}: \quad \left(\tfrac{\pi}{2} - 1,\; 1 - 0\right) \approx (0,57;\; 1) | um quarto de volta: na altura do centro
t = \pi: \quad (\pi - 0,\; 1 + 1) = (\pi, 2) | meia volta: no topo
t = 2\pi: \quad (2\pi, 0) | uma volta: no chão outra vez
```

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

Por que o comprimento é $8r$? Some os pedacinhos de caminho. Cada um é a hipotenusa do quanto andou de lado e para cima:

```conta
O comprimento de um arco
x' = r(1 - \cos t) \qquad y' = r\operatorname{sen}t | derive as duas equações
(x')^2 + (y')^2 = r^2(1 - 2\cos t + \cos^2 t + \operatorname{sen}^2 t) | Pitágoras, ao quadrado
= r^2(2 - 2\cos t) | porque $\cos^2 t + \operatorname{sen}^2 t = 1$
= 4r^2\operatorname{sen}^2\frac{t}{2} | porque $1 - \cos t = 2\operatorname{sen}^2\frac{t}{2}$
L = \int_0^{2\pi}2r\operatorname{sen}\frac{t}{2}\,dt | tire a raiz e some
L = \left[-4r\cos\frac{t}{2}\right]_0^{2\pi} | a antiderivada do seno, com o 2 da metade
L = 4r + 4r = 8r | em $2\pi$ vale $+4r$, em 0 vale $-4r$
```

E a área:

```conta
A área de três rodas
\text{Área} = \int y\,dx = \int_0^{2\pi}r(1 - \cos t) \cdot r(1 - \cos t)\,dt | altura vezes o passinho $dx = x'\,dt$
= r^2\int_0^{2\pi}(1 - 2\cos t + \cos^2 t)\,dt | abra o quadrado
\int_0^{2\pi}1\,dt = 2\pi \qquad \int_0^{2\pi}2\cos t\,dt = 0 | o cosseno sobe e desce igual
\int_0^{2\pi}\cos^2 t\,dt = \pi | a média de $\cos^2 t$ é meio
\text{Área} = r^2(2\pi + \pi) = 3\pi r^2 | três rodas
```

## Velocidade de cada parte da roda

O tamanho da velocidade é $2v\operatorname{sen}\frac{t}{2}$, com $v$ a velocidade da bicicleta. No chão, **zero**. No topo, $2v$.

```conta
De onde vem
\sqrt{(x')^2 + (y')^2} = 2r\operatorname{sen}\frac{t}{2} | a conta do comprimento, por radiano de giro
v = r \text{ por radiano} | o centro anda $r$ a cada radiano
\text{velocidade} = 2v\operatorname{sen}\frac{t}{2} | troque o $r$ pelo $v$
t = 0: \quad 2v \cdot 0 = 0 | no chão, parado
t = \pi: \quad 2v \cdot 1 = 2v | no topo, o dobro da bicicleta
```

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

```conta
O tempo da cicloide, saindo do alto
v = \sqrt{2gy} | a bolinha que caiu $y$ tem essa velocidade
y = r(1 - \cos t) = 2r\operatorname{sen}^2\frac{t}{2} | o quanto caiu, na cicloide virada
v = 2\sqrt{gr}\,\operatorname{sen}\frac{t}{2} | ponha $y$ na raiz
\text{passo} = 2r\operatorname{sen}\frac{t}{2}\,dt | o pedacinho de caminho, já calculado
\text{tempo} = \frac{\text{passo}}{v} = \sqrt{\frac{r}{g}}\,dt | os senos cancelam
T = \int_0^{\pi}\sqrt{\frac{r}{g}}\,dt = \pi\sqrt{\frac{r}{g}} | do alto ($t = 0$) ao fundo ($t = \pi$)
```

Compare com a reta, de $(0, 0)$ até $\pi r$ de lado e $2r$ abaixo, com $r = 1$ m e $g = 9,8$:

```conta
A reta perde
L = \sqrt{\pi^2 + 2^2} \approx 3,72 | o comprimento da rampa reta
\text{aceleração} = g \cdot \frac{2}{L} | a gravidade, diminuída pela inclinação
T = \sqrt{\frac{2L}{g \cdot 2/L}} = \frac{L}{\sqrt{g}} | de $L = \frac{1}{2} \cdot \text{aceleração} \cdot T^2$
T \approx \frac{3,72}{3,13} \approx 1,19 \text{ s} | pela reta
T \approx \frac{3,14}{3,13} \approx 1,00 \text{ s} | pela cicloide: **chega antes**
```

## Treine

**1.** Roda de raio 30 cm. Largura de um arco?

> [!resposta] Ver a resposta
>
> A largura é uma volta da roda: $2\pi r = 2\pi \cdot 30$.
>
> $= 60\pi \approx 188$ cm.

**2.** Quanto anda o chiclete em uma volta dessa roda?

> [!resposta] Ver a resposta
>
> O comprimento do arco é $8r$.
>
> $8 \cdot 30 = 240$ cm.
>
> Mais que os 188 cm que a bicicleta andou.

**3.** Onde está o ponto em $t = \pi$, com $r = 1$?

> [!resposta] Ver a resposta
>
> $x = \pi - \operatorname{sen}\pi = \pi - 0 = \pi$.
>
> $y = 1 - \cos\pi = 1 + 1 = 2$.
>
> $(\pi, 2)$: o topo.
