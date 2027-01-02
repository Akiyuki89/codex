> [!definicao]
>
> Uma página de **consulta** para a geometria em 3D, com o link de cada assunto.

> [!analogia] O mapa do metrô
>
> Você já conhece as estações. O mapa serve para lembrar por onde se vai de uma à outra: do ponto à reta, da reta ao plano, do plano à distância. Quase todas as linhas passam pela mesma estação central: a **normal**.

```figura
titulo: Os três produtos
plano: -3.6 4.6 -2.6 4
altura: igual
eixos: nenhum
passo: Escalar: a sombra de um no outro. Um número.
seta3 verde: 0 0 0 0 3 0 | u
seta3 lilas: 0 0 0 0 1.8 2.4 | v
tracejado3 neutro: 0 1.8 2.4 0 1.8 0
segmento3 ambar: 0 0 0 0 1.8 0
passo: Vetorial: a seta perpendicular, com o tamanho da área.
poligono3 neutro: 0 0 0 2.4 0 0 3 2.4 0 0.6 2.4 0
seta3 verde: 0 0 0 2.4 0 0 | u
seta3 lilas: 0 0 0 0.6 2.4 0 | v
seta3 ambar: 0 0 0 0 0 2.8 | u × v
passo: Misto: o volume da caixa.
poligono3 neutro: 0 0 0 2.4 0 0 3 2.4 0 0.6 2.4 0
poligono3 verde: 0.4 0.8 2 2.8 0.8 2 3.4 3.2 2 1 3.2 2
segmento3 neutro: 2.4 0 0 2.8 0.8 2
segmento3 neutro: 3 2.4 0 3.4 3.2 2
segmento3 neutro: 0.6 2.4 0 1 3.2 2
seta3 ambar: 0 0 0 0.4 0.8 2
```

## Os três produtos

| Produto | Dá | Zero quando |
| --- | --- | --- |
| [escalar](/conceitos/vetores-em-3d) $\vec{u} \cdot \vec{v}$ | número | perpendiculares |
| [vetorial](/conceitos/produto-vetorial) $\vec{u} \times \vec{v}$ | vetor | paralelos |
| [misto](/conceitos/produto-misto-e-volume) $\vec{u} \cdot (\vec{v} \times \vec{w})$ | número | coplanares |

$$
\vec{u} \times \vec{v} = (bf - ce,\; cd - af,\; ae - bd)
$$

- [Área do triângulo](/conceitos/area-com-produto-vetorial): $\frac{1}{2}\lVert \vec{u} \times \vec{v} \rVert$
- [Volume](/conceitos/produto-misto-e-volume): caixa, $|\text{misto}|$; tetraedro, um sexto.

## Reta e plano

| Objeto | Equação |
| --- | --- |
| [reta](/conceitos/retas-no-espaco) | $P_0 + t\,\vec{v}$ |
| [plano](/conceitos/equacao-do-plano) | $ax + by + cz = d$ |
| [por três pontos](/conceitos/plano-por-tres-pontos) | $\vec{n} = \overrightarrow{AB} \times \overrightarrow{AC}$ |
| [quina de dois planos](/conceitos/dois-planos) | $\vec{v} = \vec{n}_1 \times \vec{n}_2$ |

- [Reta com plano](/conceitos/reta-e-plano): substitua e ache $t$. Se $\vec{v} \cdot \vec{n} = 0$, não fura.
- [Reta com reta](/conceitos/duas-retas-no-espaco): iguale com letras diferentes e teste a terceira equação.

## Ângulos

| Par | Fórmula |
| --- | --- |
| reta e reta | $\cos\theta$ com as direções |
| plano e plano | $\cos\theta$ com as normais |
| reta e plano | $\operatorname{sen}\theta$ com direção e normal |

Detalhes em [ângulos no espaço](/conceitos/angulos-no-espaco).

## Distâncias

| De… até… | Fórmula |
| --- | --- |
| [ponto, plano](/conceitos/distancia-de-ponto-a-plano) | $\frac{\lvert ax_0 + by_0 + cz_0 - d\rvert}{\lVert \vec{n} \rVert}$ |
| [ponto, reta](/conceitos/area-com-produto-vetorial) | $\frac{\lVert \overrightarrow{AP} \times \vec{v} \rVert}{\lVert \vec{v} \rVert}$ |
| [reversas](/conceitos/distancia-entre-retas-reversas) | $\frac{\lvert \overrightarrow{AB} \cdot (\vec{u} \times \vec{v})\rvert}{\lVert \vec{u} \times \vec{v} \rVert}$ |

## Superfícies

| Equação | Nome |
| --- | --- |
| $x^2 + y^2 + z^2 = r^2$ | [esfera](/conceitos/esfera) |
| falta uma letra | [cilindro](/conceitos/cilindros-e-cones) |
| $x^2 + y^2 = k^2 z^2$ | [cone](/conceitos/cilindros-e-cones) |
| três $+$, igual a 1 | [elipsoide](/conceitos/elipsoide) |
| $z = x^2 \pm y^2$ | [tigela ou sela](/conceitos/paraboloides) |
| um ou dois $-$, igual a 1 | [hiperboloide](/conceitos/hiperboloides) |

[Girar em torno de $z$](/conceitos/superficies-de-revolucao): troque $x$ por $\sqrt{x^2 + y^2}$.

## Na tela

- [Bézier](/conceitos/curvas-de-bezier): divida segmentos na mesma fração, várias vezes.
- [Homogêneas](/conceitos/coordenadas-homogeneas): $1$ no fim é lugar, $0$ é direção.
- [Luz](/conceitos/normal-de-uma-superficie): $\max(0, \hat{n} \cdot \hat{l})$.
- [Perspectiva](/conceitos/projecao-em-perspectiva): divida por $z$.

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> Metade deles é tratar o espaço como se fosse o plano.

- Esquecer o sinal de menos no meio do produto vetorial.
- Usar cosseno entre reta e plano.
- Achar que $x^2 + y^2 = 4$ é um círculo no espaço.
- Usar a mesma letra $t$ nas duas retas.
- Declarar cruzamento sem testar o $z$.
- Confundir a normal com uma direção do plano.

## Treine

**1.** Plano perpendicular a $(1, 2, 3)$ pela origem.

> [!resposta] Ver a resposta
>
> Os coeficientes são a normal: $x + 2y + 3z = d$.
>
> Passa pela origem: $d = 0$.
>
> $x + 2y + 3z = 0$.

**2.** Distância de $(1, 1, 1)$ a $2x + y + 2z = 14$.

> [!resposta] Ver a resposta
>
> $2 + 1 + 2 - 14 = -9$; sem o sinal, 9.
>
> Tamanho da normal: $\sqrt{4 + 1 + 4} = 3$.
>
> $\frac{9}{3} = 3$.

**3.** Que superfície é $x^2 + y^2 = z + 1$?

> [!resposta] Ver a resposta
>
> Isole o $z$: $z = x^2 + y^2 - 1$.
>
> O $z$ não tem quadrado e os sinais são iguais: **tigela**.
>
> O fundo é $x = y = 0$: $(0, 0, -1)$.
