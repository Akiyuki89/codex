> [!definicao]
>
> Por três pontos **não alinhados** passa **uma única** circunferência. O centro dela está à mesma distância dos três.

> [!analogia] O prato quebrado
>
> O arqueólogo acha um caco da borda de um prato antigo. Só um pedaço da curva. Ele marca **três pontos** na borda, traça duas linhas e descobre o centro e o tamanho do prato inteiro. Três pontos bastam: o resto do prato está escondido neles.

```figura
titulo: Do caco ao prato
plano: -1.4 7.4 -2.6 5
altura: igual
passo: Três pontos na borda.
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
passo: A mediatriz de A e B: tanto faz para os dois.
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
segmento neutro: 0 0 6 0
segmento verde: 3 -2.4 3 4.8
passo: A mediatriz de A e C corta a primeira no centro.
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
segmento verde: 3 -2.4 3 4.8
segmento neutro: 0 0 2 4
segmento lilas: -1.2 3.1 7.2 -1.1
ponto erro: 3 1
passo: Mesmo raio para os três: o prato inteiro.
circulo verde: 3 1 raiz(10)
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
ponto erro: 3 1
```

## Com as mediatrizes

**$A = (0, 0)$, $B = (6, 0)$, $C = (2, 4)$.**

### 1. Mediatriz de AB

$x = 3$

### 2. Mediatriz de AC

$x + 2y = 5$

### 3. Cruze

centro $(3, 1)$

### 4. Raio

$r^2 = 9 + 1 = 10$

$$
(x - 3)^2 + (y - 1)^2 = 10
$$

O passo 2 merece a conta inteira:

```conta
A mediatriz de $A = (0, 0)$ e $C = (2, 4)$
\left(\frac{0 + 2}{2},\; \frac{0 + 4}{2}\right) = (1, 2) | o meio de $AC$
\overrightarrow{AC} = (2, 4) | a seta é perpendicular à mediatriz: dá os coeficientes
2x + 4y + c = 0 | a forma geral da reta
2 \cdot 1 + 4 \cdot 2 + c = 0 \;\Rightarrow\; c = -10 | o meio tem de caber
x + 2y = 5 | divida tudo por 2
3 + 2y = 5 \;\Rightarrow\; y = 1 | cruze com $x = 3$: o centro é $(3, 1)$
r^2 = (3 - 0)^2 + (1 - 0)^2 = 10 | distância do centro até $A$, ao quadrado
```

Teste $C$: $1 + 9 = 10$. Certo.

A [mediatriz](/conceitos/mediatriz-e-bissetriz) reúne quem está à mesma distância de dois pontos. No cruzamento de duas delas, está-se à mesma distância dos **três**. A terceira mediatriz passa ali também, de graça.

## Com a equação geral

Ponha cada ponto em $x^2 + y^2 + Dx + Ey + F = 0$:

```conta
Três pontos, três equações
0 + 0 + 0 + 0 + F = 0 | o ponto $A = (0, 0)$: então $F = 0$
36 + 0 + 6D + 0 = 0 | o ponto $B = (6, 0)$
D = -6 | passe o 36 e divida por 6
4 + 16 + 2D + 4E = 0 | o ponto $C = (2, 4)$
20 - 12 + 4E = 0 | troque o $D$ por $-6$
E = -2 | $4E = -8$, dividido por 4
```

Deu $x^2 + y^2 - 6x - 2y = 0$: a mesma. As contas são de **primeiro grau**, e por isso é o caminho preferido dos programas.

> [!sim] Comece subtraindo
>
> Se nenhum ponto for a origem, subtraia as equações duas a duas. O $F$ some, e sobram só $D$ e $E$.

## E se estiverem alinhados?

As mediatrizes ficam **paralelas** e nunca se cruzam. Não há círculo. Aproximando três pontos de uma linha reta, o centro foge para longe e o raio cresce sem parar: a reta é como um círculo de raio infinito.

> [!nao] Quase alinhados é armadilha
>
> Com três pontos quase em linha, um erro de um milímetro na medida muda o raio em metros. O arqueólogo escolhe três pontos **bem afastados** na borda.

## O triângulo retângulo

Se o triângulo tem ângulo reto, o centro é o **meio da hipotenusa**, e a hipotenusa é o diâmetro. Com $(0, 0)$, $(6, 0)$ e $(0, 8)$: centro $(3, 4)$ e raio 5.

O contrário também vale: de qualquer ponto de uma meia circunferência, vê-se o diâmetro em ângulo **reto**. É o teorema de Tales sobre o semicírculo, conhecido há 2.500 anos.

```conta
Por que o ângulo é reto
A = (-r, 0) \qquad B = (r, 0) | as pontas do diâmetro, com o centro na origem
P = (x, y) \text{ com } x^2 + y^2 = r^2 | um ponto qualquer da curva
\overrightarrow{PA} \cdot \overrightarrow{PB} = (-r - x)(r - x) + (-y)(-y) | as setas de $P$ até as pontas
= x^2 - r^2 + y^2 | abra: $(-r - x)(r - x) = -(r + x)(r - x) = -(r^2 - x^2)$
= r^2 - r^2 = 0 | $x^2 + y^2 = r^2$: produto zero, ângulo **reto**
```

## Por fora e por dentro

| | Circunscrita | Inscrita |
| --- | --- | --- |
| Toca | os vértices | os lados |
| Centro | mediatrizes | bissetrizes |
| Nome do centro | circuncentro | incentro |
| Raio | $\frac{abc}{4 \cdot \text{Área}}$ | $\frac{2 \cdot \text{Área}}{a + b + c}$ |

A fórmula do raio de dentro sai de somar três triângulos. Ligue o incentro aos três vértices:

```conta
De onde vem o raio inscrito
\text{Área} = \frac{a\,r}{2} + \frac{b\,r}{2} + \frac{c\,r}{2} | cada pedaço tem um lado como base e a mesma altura $r$
\text{Área} = \frac{(a + b + c)\,r}{2} | ponha $\frac{r}{2}$ em evidência
2 \cdot \text{Área} = (a + b + c)\,r | multiplique por 2
r = \frac{2 \cdot \text{Área}}{a + b + c} | divida pela soma dos lados
```

A do raio de fora usa o [seno](/conceitos/lei-dos-senos):

```conta
De onde vem o raio circunscrito
\frac{c}{\operatorname{sen} C} = 2R | a lei dos senos: lado dividido pelo seno do ângulo em frente é o diâmetro
\operatorname{sen} C = \frac{c}{2R} | isole o seno
\text{Área} = \frac{a\,b\operatorname{sen} C}{2} | a área por dois lados e o ângulo entre eles
\text{Área} = \frac{abc}{4R} | troque o seno
R = \frac{abc}{4 \cdot \text{Área}} | troque $R$ e a área de lugar
```

$a$, $b$ e $c$ são os lados.

```conta
No triângulo de lados 6, 8 e 10
\text{Área} = \frac{6 \cdot 8}{2} = 24 | $36 + 64 = 100$: é retângulo, e os catetos são base e altura
R = \frac{6 \cdot 8 \cdot 10}{4 \cdot 24} = \frac{480}{96} = 5 | por fora: metade da hipotenusa
r = \frac{2 \cdot 24}{6 + 8 + 10} = \frac{48}{24} = 2 | por dentro
```

## Indo mais fundo

Unir uma nuvem de pontos em triângulos, de modo que o círculo de cada triângulo **não tenha** outro ponto dentro, produz os triângulos menos espichados possíveis. Chama-se triangulação de **Delaunay**. Ela monta terrenos de jogos, mapas de altitude e malhas de engenharia. A pergunta que o programa repete milhões de vezes é a deste artigo: este ponto está dentro do círculo daqueles três?

## Treine

**1.** Círculo por $(0, 0)$, $(4, 0)$, $(0, 2)$.

> [!resposta] Ver a resposta
>
> O ângulo em $(0, 0)$ é reto, então a hipotenusa vai de $(4, 0)$ a $(0, 2)$.
>
> O centro é o meio dela: $(2, 1)$.
>
> $r^2 = 2^2 + 1^2 = 5$.
>
> **$(x - 2)^2 + (y - 1)^2 = 5$**.

**2.** Existe círculo por $(0, 0)$, $(1, 2)$, $(3, 6)$?

> [!resposta] Ver a resposta
>
> Teste o alinhamento com a conta em xis: $1 \cdot 6 - 2 \cdot 3 = 0$.
>
> Deu zero: estão na mesma reta.
>
> **Não** existe.

**3.** Raio do círculo por fora do triângulo 3, 4, 5.

> [!resposta] Ver a resposta
>
> $3^2 + 4^2 = 25 = 5^2$: é retângulo.
>
> O diâmetro é a hipotenusa, 5, e o raio é a metade: **2,5**.
>
> Pela fórmula: $\frac{3 \cdot 4 \cdot 5}{4 \cdot 6} = \frac{60}{24} = 2,5$.
