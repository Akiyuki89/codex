> [!definicao]
>
> As receitas do submódulo em uma página. Todas saem de duas contas: **produto escalar** (quanto na mesma direção) e **orientação** (de que lado).

> [!analogia] A gaveta do marceneiro
>
> Ele não lembra de cor o ângulo de cada encaixe. Tem gabaritos na gaveta: pega, encosta, risca. Estes são os seus.

```figura
titulo: As duas contas que fazem tudo
plano: -1 8 -1 5.4
altura: igual
controle: x 0 7 3 0.5
controle: y 0 5 4 0.5
leitura: escalar {5*(x-1)+1*(y-1)}: quanto para a frente. Orientação {5*(y-1)-1*(x-1)}: de que lado
seta verde: 1 1 6 2
seta ambar: 1 1 x y
ponto lilas: 1 1
```

## A conta-mãe

$$
\operatorname{ori}(A, B, C) = (x_B - x_A)(y_C - y_A) - (y_B - y_A)(x_C - x_A)
$$

$> 0$ esquerda, $< 0$ direita, $= 0$ alinhados. [Detalhes](/conceitos/orientacao-de-tres-pontos).

## Perguntas de sim ou não

| Pergunta | Teste |
| --- | --- |
| [segmentos se cruzam?](/conceitos/dois-segmentos-se-cruzam) | pontas em lados opostos, nos dois |
| [dentro do polígono?](/conceitos/ponto-dentro-de-um-poligono) | cruzamentos ímpares |
| dentro do triângulo? | três orientações de mesmo sinal |
| círculos batem? | $d^2 \le (r_1 + r_2)^2$ |
| [caixas batem?](/conceitos/colisao-entre-formas) | intervalos se tocam em $x$ e $y$ |
| convexos batem? | nenhum eixo separa |
| face de costas? | orientação negativa na tela |

## O mais perto

- **[Segmento](/conceitos/distancia-de-ponto-a-segmento):** $t = \frac{\overrightarrow{AP} \cdot \overrightarrow{AB}}{|\overrightarrow{AB}|^2}$, preso em $[0, 1]$.
- **Caixa:** prenda cada coordenada.
- **Entre muitos pontos:** [Voronoi](/conceitos/diagrama-de-voronoi).

## Construir

| Quero | Uso |
| --- | --- |
| contorno de uma nuvem | [fecho convexo](/conceitos/fecho-convexo) |
| ligar pontos em malha | [Delaunay](/conceitos/triangulacao-de-delaunay) |
| cortar um polígono | [orelhas](/conceitos/triangular-um-poligono), $n - 2$ triângulos |
| área | [cadarço](/conceitos/area-de-um-poligono-por-coordenadas) |

## Curvas

- [Bézier](/conceitos/curvas-de-bezier) cúbica: $(1 - t)^3P_0 + 3(1 - t)^2t\,P_1 + 3(1 - t)t^2\,P_2 + t^3P_3$
- [Emendar](/conceitos/splines) liso: controles alinhados, com o ponto no meio.
- Catmull-Rom: passa por todos, inclinação $\frac{P_{i+1} - P_{i-1}}{2}$.

## Em 3D

- [Normal](/conceitos/normal-de-uma-superficie) do triângulo: $\overrightarrow{AB} \times \overrightarrow{AC}$.
- [Raio e plano](/conceitos/intersecao-de-raio-com-objetos): $t = \frac{d - \vec{n} \cdot O}{\vec{n} \cdot \vec{d}}$.
- [Perspectiva](/conceitos/projecao-em-perspectiva): divida por $z$.
- [Giro](/conceitos/quaternios): $q = \cos\frac{\theta}{2} + \operatorname{sen}\frac{\theta}{2}\hat{n}$, e $q\vec{v}q^*$.
- [Mover e girar](/conceitos/coordenadas-homogeneas) em uma matriz só: $4 \times 4$.
- [Distância na Terra](/conceitos/distancia-na-superficie-da-terra): ângulo em radianos vezes 6.371 km.

## Conselhos de quem já errou

> [!nao] Nunca compare com igual
>
> Com números quebrados, três pontos alinhados raramente dão **zero** exato. Use uma folga, ou coordenadas inteiras.

> [!nao] O eixo y da tela aponta para baixo
>
> Esquerda vira direita e anti-horário vira horário. Decida uma vez e escreva em algum lugar.

> [!sim] Barato primeiro
>
> Círculo em volta, caixa em volta, e só depois a forma exata. Compare distâncias ao **quadrado**. Nove de cada dez testes terminam na primeira linha.

## Treine

**1.** $A(0,0)$, $B(3, 0)$, $C(1, 5)$: que lado?

> [!resposta] Ver a resposta
>
> Setas $(3, 0)$ e $(1, 5)$.
>
> $3 \cdot 5 - 0 \cdot 1 = 15 > 0$: **esquerda**.

**2.** Quantos triângulos para pintar um hexágono?

> [!resposta] Ver a resposta
>
> $n - 2 = 6 - 2 = 4$.

**3.** $t$ deu $-0,3$ no segmento. O mais perto é?

> [!resposta] Ver a resposta
>
> $t$ negativo: antes do começo. Prenda em 0.
>
> $F = A + 0 \cdot \overrightarrow{AB}$: o ponto $A$.
