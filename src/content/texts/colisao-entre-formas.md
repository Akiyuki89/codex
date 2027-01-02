> [!definicao]
>
> Duas formas **colidem** quando têm algum ponto em comum. O **teorema do eixo separador**: duas formas **convexas** não colidem se, e só se, existe uma direção em que as **sombras** delas não se tocam.

> [!analogia] Passar uma folha entre as duas
>
> Duas caixas em cima da mesa. Se dá para passar uma folha de papel reta entre elas, não estão encostadas. Se elas são convexas e **nenhum** ângulo da folha passa, estão. Com formas em gancho, como dois anéis, isso falha: por isso a palavra convexa importa.

```figura
titulo: Olhe as sombras no chão e na parede
plano: -1.4 9 -1.4 6
altura: igual
controle: x 1 8 4.5 0.25
controle: y 1 5 3.5 0.25
leitura: colidem só se as sombras se sobrepõem nos dois eixos
retangulo verde: 1 1 3 2
retangulo lilas: x-1 y-1 2 2
segmento verde: 1 -0.5 4 -0.5
segmento lilas: x-1 -0.9 x+1 -0.9
segmento verde: -0.5 1 -0.5 3
segmento lilas: -0.9 y-1 -0.9 y+1
```

## Círculos

$$
|C_1C_2|^2 \le (r_1 + r_2)^2
$$

```conta
De onde vem, e um exemplo
|C_1C_2| \leq r_1 + r_2 | encostados, os centros distam um raio mais o outro
|C_1C_2|^2 \leq (r_1 + r_2)^2 | os dois lados são positivos: eleve ao quadrado
(1, 1) \text{ e } (4, 5): \quad 3^2 + 4^2 = 25 | centros de dois círculos
(2 + 3,5)^2 = 30,25 | raios 2 e 3,5
25 \leq 30,25 | **batem**
```

Sem raiz. É o teste mais barato que existe, e por isso se põe um círculo em volta de tudo antes de olhar os detalhes.

## Caixas retas

Colidem se os intervalos se sobrepõem em $x$ **e** em $y$:

$$
x_1^{\min} \le x_2^{\max} \;\text{ e }\; x_2^{\min} \le x_1^{\max}
$$

e o mesmo com $y$.

```conta
Caixas $[0, 4] \times [0, 3]$ e $[3, 7] \times [1, 5]$
0 \leq 7 \quad\text{e}\quad 3 \leq 4 | em $x$: as duas valem
0 \leq 5 \quad\text{e}\quad 1 \leq 3 | em $y$: as duas valem
\text{sobrepõem em } x \text{ e em } y | **batem**
```

> [!nao] Pense no contrário
>
> É mais fácil dizer quando **não** batem: uma está toda à esquerda, à direita, acima ou abaixo. Negue isso e tem a regra. Quem tenta listar os jeitos de bater (canto dentro, lado atravessado, uma dentro da outra) sempre esquece um.

## Caixa e círculo

Ache o ponto da caixa mais perto do centro, [prendendo](/conceitos/distancia-de-ponto-a-segmento) cada coordenada, e compare a distância com o raio.

**Caixa $[0, 4] \times [0, 2]$, círculo em $(6, 4)$ de raio 2,5.** Mais perto: $(4, 2)$. Distância $\sqrt{8} \approx 2,83$: **não** bate. Note que a caixa em volta do círculo bateria.

```conta
As contas da caixa e do círculo
x = 6 \;\to\; 4 \qquad y = 4 \;\to\; 2 | prenda cada coordenada na caixa
(6 - 4)^2 + (4 - 2)^2 = 8 | a distância ao quadrado
2,5^2 = 6,25 | o raio ao quadrado
8 > 6,25 | longe demais: **não** bate
```

## Convexos quaisquer

### 1. Liste os eixos

um **perpendicular** a cada lado das duas formas

### 2. Projete

em cada eixo, o menor e o maior produto escalar dos vértices

### 3. Achou um buraco?

não colidem, **pare**

### 4. Nenhum buraco

colidem

**Quadrado de cantos $(0, 0)$ e $(2, 2)$, e o losango de cantos $(3, 1)$, $(5, 3)$, $(3, 5)$, $(1, 3)$.** Nos eixos comuns, as sombras se tocam: $[0, 2]$ e $[1, 5]$. No eixo $(1, 1)$: o quadrado vai de 0 a 4, o losango de **4** a 8. Encostam por um ponto, o $(2, 2)$. Um pouquinho mais longe, só esse eixo perceberia.

Afaste o losango 1 para a direita, e refaça os três eixos:

```conta
Só um eixo enxerga o vão
x: \quad [0, 2] \text{ e } [2, 6] | ainda se tocam
y: \quad [0, 2] \text{ e } [1, 5] | ainda se sobrepõem
(1, 1): \quad [0, 4] \text{ e } [5, 9] | os cantos agora somam 5, 9, 9 e 5
5 - 4 = 1 | há um buraco: **não** colidem
\frac{1}{\sqrt{2}} \approx 0,71 | o vão de verdade: divida pelo tamanho do eixo $(1, 1)$
```

> [!nao] Reentrância
>
> O teste vale só para convexos. Um L ou um C, corte em peças convexas e teste cada uma.

## Empurrar para fora

O eixo com a **menor** sobreposição diz a direção e o quanto afastar. Na figura, mova a caixa lilás até entrar um pouco na verde: ela sai pelo lado mais raso. É o que impede o personagem de afundar na parede.

```conta
Nas caixas $[0, 4] \times [0, 3]$ e $[3, 7] \times [1, 5]$
x: \quad 4 - 3 = 1 | entrou 1 de lado
y: \quad 3 - 1 = 2 | e 2 na vertical
1 < 2 | o lado mais raso é o $x$
[3, 7] \to [4, 8] | empurre a segunda caixa 1 para a direita: encostadas, sem entrar
```

## Rápido demais

Uma bala a 900 m/s anda 15 m entre duas imagens. Em uma está antes da parede, na outra, **depois**. Nunca “bateu”. Remédio: testar o **segmento** do caminho, e não o ponto.

> [!sim] Mil objetos
>
> São meio milhão de pares. Divida o mundo em quadrados e teste só quem está no mesmo quadrado ou ao lado. Ou ordene por $x$ e varra. Todo jogo faz duas etapas: uma grosseira e barata, que elimina quase tudo, e a exata, para os poucos que sobram.

## Treine

**1.** Círculos em $(0, 0)$ e $(6, 8)$, raios 4 e 5.

> [!resposta] Ver a resposta
>
> Centros: $6^2 + 8^2 = 100$.
>
> Raios: $(4 + 5)^2 = 81$.
>
> $100 > 81$: **não** batem.

**2.** Caixas $[0, 3] \times [0, 3]$ e $[2, 5] \times [4, 6]$.

> [!resposta] Ver a resposta
>
> Em $x$: $[0, 3]$ e $[2, 5]$ se sobrepõem.
>
> Em $y$: $[0, 3]$ e $[4, 6]$; $4 \leq 3$ é falso.
>
> Falhou em um eixo: **não**.

**3.** Quantos eixos testar entre um triângulo e uma caixa inclinada?

> [!resposta] Ver a resposta
>
> O triângulo tem 3 lados, em 3 direções.
>
> A caixa tem 4 lados, e os opostos são paralelos: 2 direções.
>
> $3 + 2 = 5$.
