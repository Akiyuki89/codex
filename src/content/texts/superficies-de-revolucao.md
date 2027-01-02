> [!definicao]
>
> Uma **superfície de revolução** se forma girando uma curva em torno de um eixo. Para girar em torno de $z$ uma curva dada em $x$ e $z$, troque

$$
x \;\to\; \sqrt{x^2 + y^2}
$$

> [!analogia] O torno do oleiro
>
> O oleiro encosta a mão no barro que gira. A mão fica **parada**, em um certo perfil. O barro passa por ela, e o perfil se repete em volta toda. Um desenho plano vira um vaso. Quem controla o vaso controla só uma curva.

```figura
titulo: Do perfil ao vaso
plano: -3 3.4 -2.8 2.8
altura: igual
eixos: nenhum
controle: g 20 360 200 10
leitura: já girou {g}°
superficie3 verde: (1.1+0.55*sen(1.6*u))*cos(v*g/360) (1.1+0.55*sen(1.6*u))*sen(v*g/360) u -2 2 0 2*pi
curva3 ambar: 1.1+0.55*sen(1.6*t) 0 t -2 2
segmento3 neutro: 0 0 -2.4 0 0 2.4
```

## Por que essa troca

No perfil, $x$ é a **distância até o eixo**. Quando o ponto gira, a distância continua a mesma, mas agora ela se mede no chão: $\sqrt{x^2 + y^2}$. A altura $z$ não se mexe. Só isso.

```conta
Seguir um ponto do perfil $z = x^2$
(3, 9) | no perfil: a 3 do eixo, na altura 9
(x, y, 9) \quad\text{com}\quad \sqrt{x^2 + y^2} = 3 | girando: mesma altura, mesma distância
(0, 3, 9) | um quarto de volta: $\sqrt{0 + 9} = 3$
x^2 + y^2 = 9 = z | nos dois pontos vale $z = x^2 + y^2$
```

## Passo a passo

**Gire $z = x^2$ em torno do eixo $z$.**

### 1. O eixo de giro

é $z$: não mexa nele

### 2. Troque o x

$z = \left(\sqrt{x^2 + y^2}\right)^2$

### 3. Simplifique

$z = x^2 + y^2$

É um [paraboloide](/conceitos/paraboloides): a antena parabólica.

## A mesma receita, outras curvas

| Perfil | Girando em $z$ | Nome |
| --- | --- | --- |
| $x = 3$ | $x^2 + y^2 = 9$ | cilindro |
| $z = 2x$ | $z^2 = 4(x^2 + y^2)$ | cone |
| $x^2 + z^2 = 9$ | $x^2 + y^2 + z^2 = 9$ | esfera |
| $x^2 + 4z^2 = 4$ | $x^2 + y^2 + 4z^2 = 4$ | elipsoide achatado |

A segunda e a terceira linhas, abertas:

```conta
Girar a reta $z = 2x$
z = 2\sqrt{x^2 + y^2} | troque o $x$ pela distância ao eixo
z^2 = 4(x^2 + y^2) | eleve ao quadrado para tirar a raiz: **cone**
```

```conta
Girar o círculo $x^2 + z^2 = 9$
\left(\sqrt{x^2 + y^2}\right)^2 + z^2 = 9 | a mesma troca
x^2 + y^2 + z^2 = 9 | raiz ao quadrado se desfaz: **esfera**
```

> [!sim] Se o perfil tem x ao quadrado, é instantâneo
>
> $x^2$ vira $x^2 + y^2$ e pronto. A raiz só aparece quando o $x$ está sem quadrado.

## Girar em outro eixo

Girar $z = x^2$ em torno do eixo **$x$** dá outra coisa. Agora quem é distância ao eixo é o $z$, que vira $\sqrt{y^2 + z^2}$:

```conta
Girar $z = x^2$ em torno de $x$
\sqrt{y^2 + z^2} = x^2 | o $z$ virou a distância ao eixo $x$
y^2 + z^2 = x^4 | eleve ao quadrado: $(x^2)^2 = x^4$
```

Parece uma trombeta dos dois lados.

> [!nao] O mesmo perfil, dois sólidos
>
> Mude o eixo e muda tudo. Um retângulo girado pelo lado curto dá um cilindro baixo e largo; pelo lado comprido, um alto e fino. Antes da conta, pergunte: **quem é distância e quem é altura?**

## O pneu

Gire um círculo que **não toca** o eixo. Raio $r$, centro a uma distância $R$:

```conta
A equação do pneu
(x - R)^2 + z^2 = r^2 | o círculo do perfil, com centro em $(R, 0)$
\left(\sqrt{x^2 + y^2} - R\right)^2 + z^2 = r^2 | troque o $x$ pela distância ao eixo
```

Com $R = 3$ e $r = 1$, o ponto $(0, 4, 0)$ é a borda de fora: $(4 - 3)^2 + 0 = 1$. Certo. E $(0, 2, 0)$ é a borda do buraco: $(2 - 3)^2 = 1$.

```figura
titulo: Um círculo girando longe do eixo
plano: -3.6 3.6 -2.4 2.4
altura: igual
eixos: nenhum
vista: 35 35
superficie3 lilas: (2+0.8*cos(u))*cos(v) (2+0.8*cos(u))*sen(v) 0.8*sen(u) 0 2*pi 0 2*pi
curva3 ambar: 0 2+0.8*cos(t) 0.8*sen(t) 0 2*pi
segmento3 neutro: 0 0 -1.4 0 0 1.8
```

Chama-se **toro**: pneu, boia, rosquinha.

## Com dois botões

Para desenhar, um computador prefere a forma [paramétrica](/conceitos/superficies-parametricas). O perfil dá o raio $f(u)$ e a altura $h(u)$. O segundo botão gira:

$$
(f(u)\cos v,\;\; f(u)\operatorname{sen} v,\;\; h(u))
$$

## Quanto barro? Quanta tinta?

O **volume** e a **área** dessas superfícies são o assunto preferido das integrais: [volume por discos](/conceitos/volume-por-discos) e [área de superfície de revolução](/conceitos/area-de-superficie-de-revolucao). E há um atalho antigo, o teorema de **Pappus**: o volume é a área do perfil vezes o caminho que o centro dela percorre. Para o toro:

$$
V = \pi r^2 \cdot 2\pi R
$$

```conta
Pappus em um cilindro, para conferir
\text{perfil} = 2 \cdot 5 = 10 | um retângulo encostado no eixo: largura 2, altura 5
\text{centro a } 1 \text{ do eixo} | o meio da largura
\text{caminho} = 2\pi \cdot 1 = 2\pi | uma volta do centro
V = 10 \cdot 2\pi = 20\pi | área vezes caminho
V = \pi \cdot 2^2 \cdot 5 = 20\pi | a fórmula do cilindro: **igual**
```

## Treine

**1.** Gire $x = z^2$ em torno de $z$.

> [!resposta] Ver a resposta
>
> O eixo é $z$: troque o $x$ por $\sqrt{x^2 + y^2}$.
>
> $\sqrt{x^2 + y^2} = z^2$.
>
> Ao quadrado: $x^2 + y^2 = z^4$.

**2.** Que perfil gera $x^2 + y^2 = 5z$?

> [!resposta] Ver a resposta
>
> Desfaça a troca: $x^2 + y^2$ volta a ser $x^2$. Ou corte com $y = 0$.
>
> $x^2 = 5z$: uma **parábola**.

**3.** Volume do toro com $r = 1$ e $R = 3$.

> [!resposta] Ver a resposta
>
> Área do perfil: $\pi \cdot 1^2 = \pi$.
>
> Caminho do centro: $2\pi \cdot 3 = 6\pi$.
>
> $V = \pi \cdot 6\pi = 6\pi^2 \approx 59,2$.
