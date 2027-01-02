> [!definicao]
>
> Girar o plano de um ângulo $\theta$, no sentido anti-horário, em torno da origem:

$$
R_\theta = \begin{pmatrix} \cos\theta & -\operatorname{sen}\theta \\ \operatorname{sen}\theta & \cos\theta \end{pmatrix}
$$

> [!analogia] O ponteiro e a mesa
>
> Uma cartolina presa por um alfinete no centro. Gire. Tudo o que está desenhado gira **junto**, sem esticar nem encolher. Para saber onde foi parar qualquer desenho, basta seguir duas setas: a que apontava para a direita e a que apontava para cima. As colunas da matriz são essas duas, depois do giro.

```figura
titulo: As duas setas contam a história
plano: -3.6 3.6 -2.6 3
altura: igual
controle: g 0 360 35 5
leitura: coluna 1 = ({cos(g*pi/180)}, {sen(g*pi/180)})   coluna 2 = ({-sen(g*pi/180)}, {cos(g*pi/180)})
circulo neutro: 0 0 1
poligono neutro: 1.6 0.4 2.8 0.4 2.8 1.2 1.6 1.2
poligono verde: 1.6*cos(g*pi/180)-0.4*sen(g*pi/180) 1.6*sen(g*pi/180)+0.4*cos(g*pi/180) 2.8*cos(g*pi/180)-0.4*sen(g*pi/180) 2.8*sen(g*pi/180)+0.4*cos(g*pi/180) 2.8*cos(g*pi/180)-1.2*sen(g*pi/180) 2.8*sen(g*pi/180)+1.2*cos(g*pi/180) 1.6*cos(g*pi/180)-1.2*sen(g*pi/180) 1.6*sen(g*pi/180)+1.2*cos(g*pi/180)
seta ambar: 0 0 cos(g*pi/180) sen(g*pi/180)
seta lilas: 0 0 -sen(g*pi/180) cos(g*pi/180)
```

## De onde vem

$(1, 0)$ gira de $\theta$ e para em $(\cos\theta, \operatorname{sen}\theta)$: é a definição do [ciclo trigonométrico](/conceitos/ciclo-trigonometrico). $(0, 1)$ está 90° adiante, e para em $(-\operatorname{sen}\theta, \cos\theta)$. Duas colunas, pronto.

```conta
A segunda coluna, com calma
\theta + 90° | a seta $(0, 1)$ começa em 90° e gira mais $\theta$
\cos(\theta + 90°) = -\operatorname{sen}\theta | o $x$ dela, pela fórmula do cosseno da soma
\operatorname{sen}(\theta + 90°) = \cos\theta | o $y$ dela
\cos\theta \cdot (-\operatorname{sen}\theta) + \operatorname{sen}\theta \cdot \cos\theta = 0 | produto escalar zero: as duas colunas são perpendiculares
```

> [!nao] Onde vai o sinal de menos?
>
> Na **direita, em cima**. Se esquecer, teste com 90°: a seta $(0, 1)$ tem de ir para a **esquerda**, $(-1, 0)$. O menos está na coluna dela.

## Ângulos para guardar

| Giro | Matriz |
| --- | --- |
| $90°$ | $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ |
| $180°$ | $\begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$ |
| $-90°$ | $\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$ |

A de 90° sai da fórmula com $\cos 90° = 0$ e $\operatorname{sen} 90° = 1$. A de 180°, com $\cos 180° = -1$ e $\operatorname{sen} 180° = 0$.

## Passo a passo

**Gire $(4, 2)$ de 30°.**

### 1. Valores

$\cos 30° \approx 0,866$ e $\operatorname{sen} 30° = 0,5$

### 2. O novo x

$4 \cdot 0,866 - 2 \cdot 0,5 \approx 2,46$

### 3. O novo y

$4 \cdot 0,5 + 2 \cdot 0,866 \approx 3,73$

### 4. Confira

Tamanho antes: $\sqrt{20}$. Depois: igual

---

```conta
A conferência, com valores exatos
x' = 4 \cdot \frac{\sqrt{3}}{2} - 2 \cdot \frac{1}{2} = 2\sqrt{3} - 1 | a linha 1 da matriz vezes $(4, 2)$
y' = 4 \cdot \frac{1}{2} + 2 \cdot \frac{\sqrt{3}}{2} = 2 + \sqrt{3} | a linha 2
x'^2 = 12 - 4\sqrt{3} + 1 = 13 - 4\sqrt{3} | quadrado da diferença
y'^2 = 4 + 4\sqrt{3} + 3 = 7 + 4\sqrt{3} | quadrado da soma
x'^2 + y'^2 = 13 + 7 = 20 | as raízes se cancelam
4^2 + 2^2 = 20 | o tamanho de antes: **igual**
```

## O que ela preserva

- **Tamanhos e ângulos:** a figura não deforma.
- **Área e orientação:** $\det = \cos^2\theta + \operatorname{sen}^2\theta = 1$.
- As colunas são perpendiculares e unitárias: é uma [matriz ortogonal](/conceitos/matrizes-ortogonais).

```conta
Por que o tamanho não muda nunca
x' = x\cos\theta - y\operatorname{sen}\theta | escreva $c$ para o cosseno e $s$ para o seno
x'^2 = c^2x^2 - 2cs\,xy + s^2y^2 | o quadrado do novo $x$
y'^2 = s^2x^2 + 2cs\,xy + c^2y^2 | o quadrado do novo $y$, que é $sx + cy$
x'^2 + y'^2 = (c^2 + s^2)x^2 + (s^2 + c^2)y^2 | some: os termos com $xy$ se cancelam
= x^2 + y^2 | porque $c^2 + s^2 = 1$
```

Daí a inversa de graça: girar de $-\theta$ é **transpor**. $R^{-1} = R^T$.

```conta
Por que transpor desfaz
\cos(-\theta) = \cos\theta | o cosseno não liga para o sinal
\operatorname{sen}(-\theta) = -\operatorname{sen}\theta | o seno troca
R_{-\theta} = \begin{pmatrix} c & s \\ -s & c \end{pmatrix} | troque na matriz: os sinais dos senos se invertem
= R_\theta^T | é a mesma coisa que trocar linhas por colunas
```

## Girar duas vezes

$R_\alpha R_\beta = R_{\alpha + \beta}$. Multiplique as matrizes e aparecem, sozinhas, as fórmulas do [cosseno e do seno da soma](/conceitos/soma-e-diferenca-de-angulos). Nunca mais será preciso decorá-las.

```conta
A primeira coluna do produto
R_\beta(1, 0) = (\cos\beta, \operatorname{sen}\beta) | a seta gira $\beta$ primeiro
\cos\alpha\cos\beta - \operatorname{sen}\alpha\operatorname{sen}\beta | a linha 1 de $R_\alpha$ vezes ela
\operatorname{sen}\alpha\cos\beta + \cos\alpha\operatorname{sen}\beta | a linha 2
(\cos(\alpha + \beta), \; \operatorname{sen}(\alpha + \beta)) | mas girar $\beta$ e depois $\alpha$ é girar $\alpha + \beta$: compare as casas
```

Com números, $\cos 75°$ sai de $45° + 30°$:

```conta
O cosseno de 75°
\cos 45° \cos 30° - \operatorname{sen} 45° \operatorname{sen} 30° | $\alpha = 45°$ e $\beta = 30°$
= \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2} - \frac{\sqrt{2}}{2} \cdot \frac{1}{2} | os valores conhecidos
= \frac{\sqrt{6} - \sqrt{2}}{4} \approx 0,259 | o mesmo que a calculadora dá para $\cos 75°$
```

$$
\cos(\alpha + \beta) = \cos\alpha\cos\beta - \operatorname{sen}\alpha\operatorname{sen}\beta
$$

## Em torno de outro ponto

A matriz gira em torno da **origem**. Para girar em torno de $C$: leve $C$ à origem, gire, e traga de volta.

$$
\vec{p}\,' = R(\vec{p} - \vec{c}) + \vec{c}
$$

```conta
Girar $(5, 2)$ de 90° em torno de $(2, 1)$
(5, 2) - (2, 1) = (3, 1) | a posição vista a partir do centro
(3, 1) \;\to\; (-1, 3) | 90°: troque as casas e o sinal da primeira
(-1, 3) + (2, 1) = (1, 4) | devolva o centro
(5, 2) \;\to\; (1, 4) | em torno da origem daria $(-2, 5)$, longe daqui
```

Esquecer disso faz o personagem do jogo dar uma volta enorme pela tela, em vez de girar no lugar.

## Em três dimensões

Gira-se em torno de um **eixo**, que fica parado. Em torno do $z$:

$$
\begin{pmatrix} \cos\theta & -\operatorname{sen}\theta & 0 \\ \operatorname{sen}\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{pmatrix}
$$

É a do plano, com um 1 no lugar do eixo. Para $x$, o 1 vai para o começo. Para $y$, vai no meio, e os sinais dos senos se trocam.

```figura
titulo: Girar em torno do eixo z
plano: -3.4 3.6 -2.2 3.4
altura: igual
eixos: nenhum
controle: g 0 360 40 10
leitura: girou {g}°, e a altura não mudou
eixos3 neutro: 2.8 2.8 2.8
curva3 neutro: 2*cos(t) 2*sen(t) 1.2 0 2*pi
seta3 verde: 0 0 0 2 0 1.2
seta3 ambar: 0 0 0 2*cos(g*pi/180) 2*sen(g*pi/180) 1.2
```

> [!nao] Em 3D a ordem importa
>
> Pegue um livro. Gire 90° em torno do eixo vertical, depois 90° em torno do eixo da direita. Repita na ordem contrária. O livro termina em **outra posição**. No plano, giros comutam. No espaço, não.

```conta
Seguir a seta $(1, 0, 0)$ nas duas ordens
\text{em } z\text{: } (x, y, z) \to (-y, x, z) | 90° em torno do eixo $z$
\text{em } x\text{: } (x, y, z) \to (x, -z, y) | 90° em torno do eixo $x$
(1, 0, 0) \to (0, 1, 0) \to (0, 0, 1) | primeiro em $z$, depois em $x$: terminou apontando para cima
(1, 0, 0) \to (1, 0, 0) \to (0, 1, 0) | primeiro em $x$, depois em $z$: terminou de lado
```

> [!atencao] A trava de eixos
>
> Descrever uma orientação por três giros seguidos tem um defeito: em certas posições, dois dos eixos se alinham e um movimento **some**. Por isso jogos e satélites preferem guardar giros com quatro números, os *quatérnios*.

## Treine

**1.** Gire $(3, 0)$ de 90°.

> [!resposta] Ver a resposta
>
> $x' = 0 \cdot 3 - 1 \cdot 0 = 0$ e $y' = 1 \cdot 3 + 0 \cdot 0 = 3$.
>
> $(0, 3)$: a seta que apontava para a direita aponta para cima.

**2.** $\begin{pmatrix} 0,6 & -0,8 \\ 0,8 & 0,6 \end{pmatrix}$ é rotação? De quanto?

> [!resposta] Ver a resposta
>
> A forma é a certa: diagonal igual, e fora dela o mesmo número com sinais trocados.
>
> $0,6^2 + 0,8^2 = 0,36 + 0,64 = 1$: pode ser cosseno e seno de um mesmo ângulo.
>
> **Sim**. Ângulo de cosseno 0,6 e seno 0,8: cerca de 53°.

**3.** Inversa da matriz da questão 2.

> [!resposta] Ver a resposta
>
> A inversa de uma rotação é a transposta:
>
> $$
> \begin{pmatrix} 0,6 & 0,8 \\ -0,8 & 0,6 \end{pmatrix}
> $$
>
> Confira a primeira casa do produto: $0,6 \cdot 0,6 + 0,8 \cdot 0,8 = 1$ ✓. E a segunda: $0,6 \cdot (-0,8) + 0,8 \cdot 0,6 = 0$ ✓.
