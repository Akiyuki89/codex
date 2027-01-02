> [!definicao]
>
> Se a curva fechada $C$ é a **borda** da superfície $S$:

$$
\oint_C \vec{F} \cdot d\vec{r} = \iint_S (\nabla \times \vec{F}) \cdot \vec{n}\, dS
$$

> [!analogia] O aro e a película de sabão
>
> Mergulhe um aro na água com sabão: forma-se uma película plana. **Sopre** de leve: ela incha e vira uma cúpula. Sopre mais: vira quase uma bolha. A película mudou completamente. O **aro** é o mesmo. O teorema diz que o fluxo do rotacional é o mesmo em todas essas formas, porque depende só do aro.

```figura
titulo: O mesmo aro, muitas películas
plano: -2.7 2.7 -1.4 3
altura: igual
eixos: nenhum
controle: sopro 0 2.6 1 0.1
leitura: a borda não muda, e o fluxo do rotacional também não
superficie3 lilas: 1.7*sen(u)*cos(v) 1.7*sen(u)*sen(v) sopro*cos(u) 0 pi/2 0 2*pi
curva3 ambar: 1.7*cos(t) 1.7*sen(t) 0 0 2*pi
```

## De onde vem

É a ideia do [teorema de Green](/conceitos/teorema-de-green), com a folha entortada. Divida a superfície em azulejos. Cada um tem o seu giro. Nas emendas, os giros vizinhos se **cancelam**. Só sobra a borda.

```conta
Do azulejo à superfície inteira
\text{volta em 1 azulejo} \approx (\nabla \times \vec{F}) \cdot \vec{n}\; \Delta S | o giro visto no plano do azulejo, vezes a área: é Green em miniatura
\text{soma das voltas} \approx \sum (\nabla \times \vec{F}) \cdot \vec{n}\; \Delta S | some todos os azulejos
\text{soma das voltas} = \oint_C \vec{F} \cdot d\vec{r} | cada emenda é percorrida nos dois sentidos e cancela: sobra a borda
\oint_C \vec{F} \cdot d\vec{r} = \iint_S (\nabla \times \vec{F}) \cdot \vec{n}\, dS | com azulejos cada vez menores, o “quase” vira igual
```

Quando a superfície é plana, no chão, Stokes **é** Green:

```conta
Stokes no plano
\vec{n} = (0, 0, 1) | a normal do chão aponta para cima
(\nabla \times \vec{F}) \cdot \vec{n} = Q_x - P_y | só a terceira casa do rotacional sobrevive
\oint_C P\, dx + Q\, dy = \iint_D (Q_x - P_y)\, dA | é a fórmula de Green
```

## Usar: conferir dos dois lados

**$\vec{F} = (-y,\, x,\, z)$, borda: círculo de raio 2 em $z = 0$.**

### 1. Rotacional

$(0, 0, 2)$

### 2. Superfície mais simples

O disco, com $\vec{n} = (0, 0, 1)$

### 3. Fluxo

$2 \cdot 4\pi = 8\pi$

### 4. Pela borda

$\int_0^{2\pi} (4\operatorname{sen}^2 t + 4\cos^2 t)\, dt = 8\pi$

```conta
Lado 1: a volta na borda
\vec{r}(t) = (2\cos t,\; 2\operatorname{sen} t,\; 0) | o círculo de raio 2 no chão, com $t$ de 0 a $2\pi$
\vec{r}\,' = (-2\operatorname{sen} t,\; 2\cos t,\; 0) | a velocidade
\vec{F} = (-2\operatorname{sen} t,\; 2\cos t,\; 0) | $(-y, x, z)$ nos pontos da curva
\vec{F} \cdot \vec{r}\,' = 4\operatorname{sen}^2 t + 4\cos^2 t = 4 | multiplique casa por casa e some
\int_0^{2\pi} 4\, dt = 8\pi | a circulação
```

```conta
Lado 2: o rotacional pelo disco
R_y - Q_z = 0 - 0 = 0 | $z$ não tem $y$; $x$ não tem $z$
P_z - R_x = 0 - 0 = 0 | o mesmo na segunda casa
Q_x - P_y = 1 - (-1) = 2 | $x$ em $x$ e $-y$ em $y$
(0, 0, 2) \cdot (0, 0, 1) = 2 | rotacional vezes a normal do disco
\iint_S 2\, dS = 2 \cdot \pi \cdot 2^2 = 8\pi | o **mesmo** número
```

E se o enunciado der uma cúpula com essa mesma borda? Faça com $z = 4 - x^2 - y^2$, que encosta no chão no círculo de raio 2:

```conta
Lado 2, pela cúpula
\vec{n}\, dS = (-g_x,\; -g_y,\; 1)\, dA = (2x,\; 2y,\; 1)\, dA | a normal de um gráfico, para cima
(0, 0, 2) \cdot (2x, 2y, 1) = 2 | só a terceira casa conta
\iint_D 2\, dA = 2 \cdot 4\pi = 8\pi | a sombra é o mesmo disco: o resultado não mudou
```

## Dois jeitos de fugir da conta

| Problema | Fuga |
| --- | --- |
| circulação difícil | faça o fluxo do rotacional |
| fluxo de rotacional difícil | faça a borda |
| superfície feia | troque por outra, de mesma borda |

**$\oint (y + \operatorname{sen} x)\, dx + (z^2 + \cos y)\, dy + x^3\, dz$** em uma curva: $\operatorname{sen} x$ e $\cos y$ somem no rotacional.

```conta
Por que os pedaços feios somem
P = y + \operatorname{sen} x, \quad Q = z^2 + \cos y, \quad R = x^3 | as três casas do campo
R_y - Q_z = 0 - 2z = -2z | $x^3$ não tem $y$; em $z$, o $\cos y$ é constante
P_z - R_x = 0 - 3x^2 = -3x^2 | $P$ não tem $z$
Q_x - P_y = 0 - 1 = -1 | $Q$ não tem $x$; em $y$, o $\operatorname{sen} x$ é constante
\nabla \times \vec{F} = (-2z,\; -3x^2,\; -1) | sobrou só potência
```

## A orientação

**Regra da mão direita:** dedos no sentido da curva, polegar na direção da normal. Ou: andando pela borda, de cabeça para a normal, a superfície fica à sua **esquerda**.

```figura
titulo: Dedos na curva, polegar na normal
plano: -2.4 2.4 -1.2 2.2
altura: igual
eixos: nenhum
passo: Borda anti-horária, vista de cima: normal para cima.
superficie3 neutro: u*cos(v) u*sen(v) 0 0 1.6 0 2*pi
curva3 verde: 1.6*cos(t) 1.6*sen(t) 0 0 2*pi
seta3 verde: 1.55 0.4 0 1.35 0.95 0
seta3 verde: -1.55 -0.4 0 -1.35 -0.95 0
seta3 ambar: 0 0 0 0 0 1.6 | n
passo: Borda horária: normal para baixo.
superficie3 neutro: u*cos(v) u*sen(v) 0 0 1.6 0 2*pi
curva3 lilas: 1.6*cos(t) 1.6*sen(t) 0 0 2*pi
seta3 lilas: 1.35 0.95 0 1.55 0.4 0
seta3 lilas: -1.35 -0.95 0 -1.55 -0.4 0
seta3 ambar: 0 0 0 0 0 -1.2 | n
```

> [!nao] Aplicar no campo, e não no rotacional
>
> O fluxo é do **rotacional** de $\vec{F}$. O fluxo de $\vec{F}$ mesmo não tem ligação com a borda.

> [!nao] Campo com furo na superfície
>
> O campo tem de existir em toda a superfície escolhida. Se houver um ponto ruim no meio do disco, desvie dele com uma cúpula.

## Superfície fechada

Uma esfera não tem borda. Então o fluxo de **qualquer** rotacional por ela é **zero**.

```conta
Cortar a esfera no equador
\iint_{\text{cima}} (\nabla \times \vec{F}) \cdot \vec{n}\, dS = \oint_C \vec{F} \cdot d\vec{r} | a metade de cima tem o equador como borda, anti-horário
\iint_{\text{baixo}} (\nabla \times \vec{F}) \cdot \vec{n}\, dS = -\oint_C \vec{F} \cdot d\vec{r} | na de baixo, a normal para fora aponta para baixo: o sentido inverte
\text{total} = 0 | some as duas metades
```

Combina com a identidade $\nabla \cdot (\nabla \times \vec{F}) = 0$ das [propriedades do nabla](/conceitos/propriedades-do-operador-nabla).

## Indo mais fundo: de onde vem a luz da tomada

Em 1831, **Faraday** descobriu que, ao mover um ímã perto de uma espira de fio, surge corrente nela. O que conta é a **variação do fluxo magnético** pela superfície que a espira cerca:

$$
\oint_C \vec{E} \cdot d\vec{r} = -\frac{d}{dt}\iint_S \vec{B} \cdot \vec{n}\, dS
$$

Do lado esquerdo, uma circulação: o empurrão elétrico em uma volta do fio. Mas qual superfície $S$? A espira é só um aro, e há infinitas películas com aquela borda. O teorema de Stokes responde: **qualquer uma**. Sem ele, a lei nem faria sentido. Uma usina hidrelétrica é isso em tamanho gigante: a água gira ímãs, o fluxo varia, e a volta no fio acende a sua casa. Aplicando Stokes ao lado esquerdo, a lei vira $\nabla \times \vec{E} = -\frac{\partial \vec{B}}{\partial t}$, uma das quatro equações de Maxwell.

## Treine

**1.** Circulação de $(-3y,\, 3x,\, 0)$ no círculo de raio 1, no chão.

> [!resposta] Ver a resposta
>
> Terceira casa do rotacional: $Q_x - P_y = 3 - (-3) = 6$. As outras são zero.
>
> Pelo disco de raio 1: $6 \cdot \pi \cdot 1^2$ = **$6\pi$**.
>
> Pela borda: $(-3\operatorname{sen} t, 3\cos t) \cdot (-\operatorname{sen} t, \cos t) = 3$, e $3 \cdot 2\pi = 6\pi$. Confere.

**2.** Fluxo do rotacional de um campo pela esfera inteira.

> [!resposta] Ver a resposta
>
> A esfera é fechada: não tem borda, e a integral de linha é sobre uma curva vazia.
>
> **Zero**.

**3.** $\oint \nabla f \cdot d\vec{r}$, por Stokes.

> [!resposta] Ver a resposta
>
> $$
> \oint \nabla f \cdot d\vec{r} = \iint_S (\nabla \times \nabla f) \cdot \vec{n}\, dS
> $$
>
> O rotacional de um gradiente é o vetor zero.
>
> A integral de zero é **zero**. Bate com o teorema fundamental: volta fechada, saldo nenhum.
