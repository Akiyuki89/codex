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

É a ideia do [teorema de Green](/conceitos/teorema-de-green), com a folha entortada. Divida a superfície em azulejos. Cada um tem o seu giro. Nas emendas, os giros vizinhos se **cancelam**. Só sobra a borda. Quando a superfície é plana, no chão, Stokes **é** Green.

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

Se o enunciado desse uma cúpula complicada com essa borda, a resposta seria a mesma.

## Dois jeitos de fugir da conta

| Problema | Fuga |
| --- | --- |
| circulação difícil | faça o fluxo do rotacional |
| fluxo de rotacional difícil | faça a borda |
| superfície feia | troque por outra, de mesma borda |

**$\oint (y + \operatorname{sen} x)\, dx + (z^2 + \cos y)\, dy + x^3\, dz$** em uma curva: $\operatorname{sen} x$ e $\cos y$ somem no rotacional, que é $(-2z,\, -3x^2,\, -1)$.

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

Uma esfera não tem borda. Então o fluxo de **qualquer** rotacional por ela é **zero**. Combina com a identidade $\nabla \cdot (\nabla \times \vec{F}) = 0$ das [propriedades do nabla](/conceitos/propriedades-do-operador-nabla).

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
> Rotacional $(0, 0, 6)$: $6\pi$.

**2.** Fluxo do rotacional de um campo pela esfera inteira.

> [!resposta] Ver a resposta
>
> Zero: não há borda.

**3.** $\oint \nabla f \cdot d\vec{r}$, por Stokes.

> [!resposta] Ver a resposta
>
> O rotacional do gradiente é zero: zero.
