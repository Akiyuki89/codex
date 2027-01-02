> [!definicao]
>
> Uma triangulação de pontos é de **Delaunay** quando o círculo que passa pelos três vértices de cada triângulo **não tem nenhum outro ponto dentro**.

> [!analogia] A tenda sobre estacas
>
> Estacas de alturas diferentes espalhadas no terreno. Você quer esticar uma lona de pedaços triangulares sobre elas. Triângulos compridos e finos deixam a lona com vincos estranhos, ligando estacas distantes. Os bons ligam cada estaca às **vizinhas**. Delaunay é a regra que escolhe as vizinhas certas.

```figura
titulo: Mova o ponto: o círculo está vazio?
plano: -2 8 -2.6 5.6
altura: igual
eixos: nenhum
controle: y 1 5.4 3.5 0.1
leitura: acima de 4,5, D está fora do círculo de ABC. Abaixo, a diagonal tem de trocar
circulo neutro: 3 1.25 3.25
poligono verde: 0 0 6 0 3 -2
segmento lilas: 0 0 3 y
segmento lilas: 6 0 3 y
ponto ambar: 0 0 | A @ -0.5 0
ponto ambar: 6 0 | B @ 6.5 0
ponto ambar: 3 -2 | C @ 3.6 -2.2
ponto erro: 3 y | D
```

## Uma diagonal ou a outra

Quatro pontos em quadrilátero convexo têm **duas** triangulações: uma por diagonal. Qual é a de Delaunay?

### 1. Olhe os dois ângulos

os que ficam **em frente** à diagonal escolhida

### 2. Some

se passa de 180°, a diagonal está errada

### 3. Troque

e a outra está certa

**$A(0, 0)$, $B(6, 0)$, e dos lados $C(3, 1)$ e $D(3, -1)$.** Com a diagonal $AB$, os ângulos em $C$ e $D$ são de 143° cada: 286°. **Troque** por $CD$.

```conta
O ângulo em $C$
\overrightarrow{CA} = (-3, -1) \qquad \overrightarrow{CB} = (3, -1) | as setas de $C(3, 1)$ até $A$ e $B$
\overrightarrow{CA} \cdot \overrightarrow{CB} = -9 + 1 = -8 | o escalar
\cos C = \frac{-8}{\sqrt{10} \cdot \sqrt{10}} = -0,8 | os dois tamanhos são $\sqrt{10}$
C \approx 143,1° | e em $D$ é igual, por simetria
143,1° + 143,1° \approx 286° > 180° | diagonal **errada**
```

```conta
Com a outra diagonal, $CD$
\overrightarrow{AC} \cdot \overrightarrow{AD} = 9 - 1 = 8 | as setas $(3, 1)$ e $(3, -1)$
\cos A = \frac{8}{10} \;\Rightarrow\; A \approx 36,9° | e em $B$ é igual
36,9° + 36,9° \approx 74° < 180° | diagonal **certa**
```

Por que 180°? Quando os quatro pontos estão no **mesmo** círculo, os dois ângulos em frente à diagonal somam exatamente 180°. Se um ponto entra no círculo, o ângulo dele cresce, e a soma passa disso.

## O algoritmo da troca

Comece com **qualquer** triangulação. Enquanto houver uma diagonal errada, troque. Sempre termina, e o resultado é Delaunay, não importa por onde se começou.

O motivo de sempre terminar: cada troca **aumenta** o menor ângulo. No fim, de todas as triangulações possíveis, esta tem o **maior ângulo mínimo**: os triângulos menos espetados que os pontos permitem.

## O teste do círculo, em conta

$D$ está dentro do círculo de $ABC$ (anti-horário) quando

$$
\begin{vmatrix} a_x & a_y & a_x^2 + a_y^2 \\ b_x & b_y & b_x^2 + b_y^2 \\ c_x & c_y & c_x^2 + c_y^2 \end{vmatrix} > 0
$$

com $\vec{a} = A - D$, e assim por diante. **$A(1, 0)$, $B(0, 1)$, $C(-1, 0)$, $D(0, 0)$:** $\begin{vmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ -1 & 0 & 1 \end{vmatrix} = 2 > 0$: dentro ✓.

```conta
As contas do determinante
1(1 \cdot 1 - 1 \cdot 0) = 1 | o 1 do canto, e o que sobra sem a linha e a coluna dele
-0(\dots) = 0 | o do meio é zero
1(0 \cdot 0 - 1 \cdot (-1)) = 1 | o terceiro da primeira linha
1 + 0 + 1 = 2 | positivo: **dentro**
```

Teste com um ponto de fora, $D(0, -2)$:

```conta
Agora fora do círculo
(1, 2), (0, 3), (-1, 2) | $A - D$, $B - D$ e $C - D$
\begin{vmatrix} 1 & 2 & 5 \\ 0 & 3 & 9 \\ -1 & 2 & 5 \end{vmatrix} | a terceira coluna é a soma dos quadrados
1(15 - 18) - 2(0 + 9) + 5(0 + 3) | abra pela primeira linha
= -3 - 18 + 15 = -6 | negativo: **fora**
```

> [!sim] Levante os pontos
>
> A terceira coluna é $x^2 + y^2$. Suba cada ponto até o [paraboloide](/conceitos/paraboloides) $z = x^2 + y^2$ e tire o [fecho convexo](/conceitos/fecho-convexo) em 3D. A parte de baixo, vista do teto, é a triangulação de Delaunay. Um problema virou outro, já resolvido.

> [!nao] Quatro no mesmo círculo
>
> Os cantos de um quadrado empatam: as duas diagonais servem. A triangulação só é única se não há empates.

> [!nao] Não é a de menor comprimento
>
> Delaunay não garante a soma mínima das arestas. O que ela contém, sempre, é a ligação de cada ponto com o **mais próximo** dele, e a rede mais curta que liga todos.

## Avesso de Voronoi

Ligue dois sítios se as [células](/conceitos/diagrama-de-voronoi) deles são vizinhas. O centro do círculo de cada triângulo é um vértice do diagrama. O círculo vazio diz as duas coisas ao mesmo tempo.

## Onde se usa

- **Relevo:** alturas medidas em pontos soltos viram uma superfície. Entre os pontos, a altura vem das [baricêntricas](/conceitos/coordenadas-baricentricas).
- **Simulação:** calor em uma peça, vento em uma asa. Triângulos finos estragam a conta, e Delaunay os evita.
- **Rosto no celular:** pontos nos olhos, nariz e boca, triangulados, e cada triângulo se deforma na animação.

## Treine

**1.** Ângulos opostos à diagonal: 100° e 70°. Certa?

> [!resposta] Ver a resposta
>
> Some os dois: $100° + 70° = 170°$.
>
> $170° < 180°$: **certa**.

**2.** Quantos triângulos, com 10 pontos, 4 deles no fecho?

> [!resposta] Ver a resposta
>
> Some os ângulos de todos os triângulos. Os 6 pontos de dentro dão $360°$ cada; os 4 do fecho somam $(4 - 2) \cdot 180°$.
>
> $6 \cdot 360° + 360° = 2520°$.
>
> $\frac{2520°}{180°} = 14$. Pela fórmula: $2 \cdot 10 - 2 - 4 = 14$.

**3.** $(0, 0)$, $(4, 0)$, $(4, 4)$, $(0, 4)$. Que diagonal?

> [!resposta] Ver a resposta
>
> É um quadrado: os ângulos em frente a qualquer diagonal são de 90°.
>
> $90° + 90° = 180°$: os quatro estão no mesmo círculo.
>
> **Qualquer uma**: empate.
