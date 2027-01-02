> [!definicao]
>
> Para **reconhecer** uma superfície pela equação e achar a **medida** certa. Centro na origem e eixos alinhados; fora disso, [ponha no lugar](/conceitos/quadricas-giradas) primeiro.

> [!analogia] O guia de pássaros
>
> Você não estuda o guia: olha a cor da asa, o tamanho do bico, e ele diz o nome. Aqui, a asa é o **sinal**, e o bico é a **letra que falta**.

```figura
titulo: O sinal decide a forma
plano: -3.2 3.2 -2.8 3
altura: igual
eixos: nenhum
vista: 35 20
passo: Três sinais iguais: elipsoide.
superficie3 verde: 1.9*cos(u)*sen(v) 1.3*sen(u)*sen(v) 1.5*cos(v) 0 6.2832 0 3.1416
passo: Um negativo: hiperboloide de uma folha.
superficie3 verde: raiz(0.5+v*v)*cos(u) raiz(0.5+v*v)*sen(u) v 0 6.2832 -1.6 1.6
passo: Dois negativos: duas folhas.
superficie3 verde: v*cos(u) v*sen(u) raiz(0.4+v*v) 0 6.2832 0 1.6
superficie3 lilas: v*cos(u) v*sen(u) -raiz(0.4+v*v) 0 6.2832 0 1.6
passo: Uma letra sem quadrado: paraboloide.
superficie3 verde: v*cos(u) v*sen(u) v*v-1.4 0 6.2832 0 1.8
passo: Sem quadrado e sinais trocados: sela.
superficie3 verde: u v (u*u-v*v)/2 -1.7 1.7 -1.7 1.7
```

## As quádricas

| Equação | Nome |
| --- | --- |
| $\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1$ | [elipsoide](/conceitos/elipsoide) |
| $\frac{x^2}{a^2} + \frac{y^2}{b^2} - \frac{z^2}{c^2} = 1$ | [uma folha](/conceitos/hiperboloides) |
| $-\frac{x^2}{a^2} - \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1$ | duas folhas |
| $\frac{x^2}{a^2} + \frac{y^2}{b^2} = \frac{z^2}{c^2}$ | [cone](/conceitos/cilindros-e-cones) |
| $z = \frac{x^2}{a^2} + \frac{y^2}{b^2}$ | [paraboloide](/conceitos/paraboloides) |
| $z = \frac{x^2}{a^2} - \frac{y^2}{b^2}$ | sela |
| $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ | cilindro |

## Em três perguntas

### 1. Falta uma letra?

[cilindro](/conceitos/cilindros-e-cones), na direção dela

### 2. Uma letra aparece sem quadrado?

paraboloide (sinais iguais) ou sela (sinais trocados)

### 3. Três quadrados: quantos negativos, com 1 à direita?

nenhum, elipsoide; um, uma folha; dois, duas folhas. Com 0 à direita, cone

## Medidas

| Sólido | Área | Volume |
| --- | --- | --- |
| [esfera](/conceitos/esfera) | $4\pi r^2$ | $\frac{4}{3}\pi r^3$ |
| cilindro | $2\pi rh$ (lado) | $\pi r^2h$ |
| cone | $\pi r\sqrt{r^2 + h^2}$ (lado) | $\frac{1}{3}\pi r^2h$ |
| [toro](/conceitos/toro) | $4\pi^2Rr$ | $2\pi^2Rr^2$ |
| elipsoide | sem fórmula simples | $\frac{4}{3}\pi abc$ |

Cone, esfera e cilindro de mesmo raio $r$ e altura $2r$ têm volumes $1 : 2 : 3$. Arquimedes quis isso no próprio túmulo.

## Outras famílias

- **[De revolução](/conceitos/superficies-de-revolucao):** gire uma curva. Troque $x$ por $\sqrt{x^2 + y^2}$.
- **[Regradas](/conceitos/superficies-regradas):** feitas de retas. Uma folha e sela têm duas por ponto.
- **[De um lado só](/conceitos/superficies-de-um-lado-so):** Möbius e Klein.

## Contas que se repetem

- **Normal** a $F(x, y, z) = 0$: o gradiente $\nabla F$.
- **[Interseção](/conceitos/intersecao-de-superficies)** de duas: elimine uma letra e terá a sombra; parametrize e terá a curva.
- **[Esfera por 4 pontos](/conceitos/esfera-por-quatro-pontos):** subtraia as equações, sistema linear.
- **Girada:** autovalores são os coeficientes, autovetores são os eixos.

> [!nao] Cuidado com o plano
>
> $x^2 + y^2 = 4$ é um círculo em 2D e um **cilindro** em 3D. $y = x^2$ é uma parábola em 2D e uma **calha** em 3D. Antes de responder, pergunte em que dimensão está.

## Treine

**1.** $x^2 + y^2 - z^2 = 0$?

> [!resposta] Ver a resposta
>
> Três quadrados com zero à direita.
>
> $x^2 + y^2 = z^2$: na altura $z$, um círculo de raio $|z|$.
>
> **Cone**.

**2.** $z = 4 - x^2 - y^2$?

> [!resposta] Ver a resposta
>
> O $z$ não tem quadrado, e os outros dois têm o mesmo sinal: paraboloide.
>
> O maior valor é com $x = y = 0$: $z = 4$.
>
> De boca para **baixo**, topo em 4.

**3.** $x^2 + z^2 = 9$?

> [!resposta] Ver a resposta
>
> Falta o $y$: ele é livre.
>
> O perfil é um círculo de raio 3.
>
> Cilindro na direção do **eixo** $y$.
