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

> [!nao] Onde vai o sinal de menos?
>
> Na **direita, em cima**. Se esquecer, teste com 90°: a seta $(0, 1)$ tem de ir para a **esquerda**, $(-1, 0)$. O menos está na coluna dela.

## Ângulos para guardar

| Giro | Matriz |
| --- | --- |
| $90°$ | $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ |
| $180°$ | $\begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$ |
| $-90°$ | $\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$ |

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

## O que ela preserva

- **Tamanhos e ângulos:** a figura não deforma.
- **Área e orientação:** $\det = \cos^2\theta + \operatorname{sen}^2\theta = 1$.
- As colunas são perpendiculares e unitárias: é uma [matriz ortogonal](/conceitos/matrizes-ortogonais).

Daí a inversa de graça: girar de $-\theta$ é **transpor**. $R^{-1} = R^T$.

## Girar duas vezes

$R_\alpha R_\beta = R_{\alpha + \beta}$. Multiplique as matrizes e aparecem, sozinhas, as fórmulas do [cosseno e do seno da soma](/conceitos/soma-e-diferenca-de-angulos). Nunca mais será preciso decorá-las.

$$
\cos(\alpha + \beta) = \cos\alpha\cos\beta - \operatorname{sen}\alpha\operatorname{sen}\beta
$$

## Em torno de outro ponto

A matriz gira em torno da **origem**. Para girar em torno de $C$: leve $C$ à origem, gire, e traga de volta.

$$
\vec{p}\,' = R(\vec{p} - \vec{c}) + \vec{c}
$$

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

> [!atencao] A trava de eixos
>
> Descrever uma orientação por três giros seguidos tem um defeito: em certas posições, dois dos eixos se alinham e um movimento **some**. Por isso jogos e satélites preferem guardar giros com quatro números, os *quatérnios*.

## Treine

**1.** Gire $(3, 0)$ de 90°.

> [!resposta] Ver a resposta
>
> $(0, 3)$.

**2.** $\begin{pmatrix} 0,6 & -0,8 \\ 0,8 & 0,6 \end{pmatrix}$ é rotação? De quanto?

> [!resposta] Ver a resposta
>
> **Sim**: $0,36 + 0,64 = 1$. Ângulo de cosseno 0,6: cerca de 53°.

**3.** Inversa da matriz da questão 2.

> [!resposta] Ver a resposta
>
> A transposta: $\begin{pmatrix} 0,6 & 0,8 \\ -0,8 & 0,6 \end{pmatrix}$.
