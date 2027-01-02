> [!definicao]
>
> A **escala** multiplica cada coordenada por um fator. A **reflexão** espelha em uma reta.

$$
\underbrace{\begin{pmatrix} s_x & 0 \\ 0 & s_y \end{pmatrix}}_{\text{escala}} \qquad \underbrace{\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}}_{\text{espelho no eixo } y}
$$

> [!analogia] A foto e o espelho
>
> Na tela do celular, afaste dois dedos: a foto cresce igual nos dois sentidos. Puxe só pela lateral, no editor: ela fica gorda. São escalas. Já a selfie aparece **invertida**, com a letra da camiseta ao contrário: isso nenhum estica-e-puxa faz. É um espelho.

```figura
titulo: Dois fatores, muitas formas
plano: -5 5 -3.6 3.8
altura: igual
controle: a -2 2 1.5 0.25
controle: b -1.5 1.5 1 0.25
leitura: escala {a} e {b}   determinante = {a*b}
poligono neutro: 0.4 0.4 2 0.4 2 1 1 1 1 1.4 1.7 1.4 1.7 2 0.4 2
poligono verde: 0.4*a 0.4*b 2*a 0.4*b 2*a b a b a 1.4*b 1.7*a 1.4*b 1.7*a 2*b 0.4*a 2*b
```

Passe o primeiro controle por zero: a figura **achata**, some, e reaparece do outro lado, espelhada.

## Escala

| Fatores | Efeito |
| --- | --- |
| $2$ e $2$ | dobra de tamanho, mesma forma |
| $2$ e $1$ | estica só na horizontal |
| $\frac{1}{2}$ e $\frac{1}{2}$ | encolhe à metade |
| $1$ e $0$ | achata no eixo $x$ |

O determinante é $s_x \cdot s_y$, o [quanto a área cresce](/conceitos/o-que-o-determinante-mede). Para desfazer, use $\frac{1}{s_x}$ e $\frac{1}{s_y}$.

```conta
Escala 3 e 2 em um retângulo
\begin{pmatrix} 3 & 0 \\ 0 & 2 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 3x \\ 2y \end{pmatrix} | cada linha mexe em uma coordenada só
(4, 5) \;\to\; (12, 10) | o canto oposto à origem: $3 \cdot 4$ e $2 \cdot 5$
4 \cdot 5 = 20 | a área antes
12 \cdot 10 = 120 | a área depois
\frac{120}{20} = 6 = 3 \cdot 2 | cresceu o **determinante**
\left(\frac{12}{3}, \; \frac{10}{2}\right) = (4, 5) | para desfazer, divida pelos mesmos fatores
```

> [!nao] Dobrar o tamanho quadruplica a área
>
> Escala $2, 2$ tem determinante 4. Uma foto com o dobro da largura e da altura ocupa quatro vezes mais espaço.

## Espelhos fáceis

| Espelho | Matriz |
| --- | --- |
| eixo $x$ | $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ |
| eixo $y$ | $\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}$ |
| reta $y = x$ | $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ |
| origem | $\begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$ |

```conta
De onde vem a do eixo $y$
(1, 0) \;\to\; (-1, 0) | a seta da direita passa para a esquerda: coluna 1
(0, 1) \;\to\; (0, 1) | a seta de cima está no espelho e fica: coluna 2
\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 3 \\ 2 \end{pmatrix} = \begin{pmatrix} -3 \\ 2 \end{pmatrix} | o ponto $(3, 2)$ vai para o outro lado, na mesma altura
```

O último, na verdade, é um **giro de 180°**: o determinante é $+1$. Dois espelhos dão um giro.

> [!nao] Espelhar no eixo x muda o y
>
> O eixo é o espelho, e ele fica parado. Quem troca de sinal é a **outra** coordenada.

## Espelho em uma reta qualquer

A reta pela origem faz ângulo $\theta$ com o eixo $x$:

$$
\begin{pmatrix} \cos 2\theta & \operatorname{sen} 2\theta \\ \operatorname{sen} 2\theta & -\cos 2\theta \end{pmatrix}
$$

```figura
titulo: O espelho gira, e a imagem gira o dobro
plano: -4 4 -3.2 3.4
altura: igual
controle: g 0 180 30 5
leitura: espelho a {g}°: (1, 0) vai para o ângulo {2*g}°
segmento neutro: -4*cos(g*pi/180) -4*sen(g*pi/180) 4*cos(g*pi/180) 4*sen(g*pi/180)
seta verde: 0 0 2.6 0
seta ambar: 0 0 2.6*cos(2*g*pi/180) 2.6*sen(2*g*pi/180)
tracejado neutro: 2.6 0 2.6*cos(2*g*pi/180) 2.6*sen(2*g*pi/180)
```

**Por que o dobro?** A seta $(1, 0)$ está a $\theta$ do espelho, de um lado. A imagem fica a $\theta$ do **outro** lado. Do eixo até ela são $2\theta$.

```conta
As duas colunas, pelos ângulos
\theta + (\theta - 0) = 2\theta | a seta $(1, 0)$ está no ângulo 0; do outro lado, a mesma distância
(\cos 2\theta, \; \operatorname{sen} 2\theta) | o ponto de tamanho 1 nesse ângulo: **coluna 1**
\theta - (90° - \theta) = 2\theta - 90° | a seta $(0, 1)$ está a $90° - \theta$ do espelho; passe para o outro lado
\cos(2\theta - 90°) = \operatorname{sen} 2\theta | o cosseno de 90° a menos é o seno
\operatorname{sen}(2\theta - 90°) = -\cos 2\theta | e o seno é o oposto do cosseno
(\operatorname{sen} 2\theta, \; -\cos 2\theta) | **coluna 2**
```

**Confira com $\theta = 45°$:** $\cos 90° = 0$ e $\operatorname{sen} 90° = 1$. Dá $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ ✓.

```conta
Espelhar $(4, 0)$ na reta de 30°
2\theta = 60° | o dobro do ângulo
\cos 60° = \frac{1}{2} \quad \operatorname{sen} 60° = \frac{\sqrt{3}}{2} | os valores da matriz
\frac{1}{2} \cdot 4 + \frac{\sqrt{3}}{2} \cdot 0 = 2 | a primeira linha vezes $(4, 0)$
\frac{\sqrt{3}}{2} \cdot 4 - \frac{1}{2} \cdot 0 = 2\sqrt{3} | a segunda linha
(4, 0) \;\to\; (2, \; 2\sqrt{3}) | a imagem, no ângulo de 60°
2^2 + (2\sqrt{3})^2 = 4 + 12 = 16 | o tamanho continua $\sqrt{16} = 4$
```

## Reta com vetor

Se a reta tem direção unitária $\vec{u}$, a imagem de $\vec{v}$ é

$$
2(\vec{v} \cdot \vec{u})\,\vec{u} - \vec{v}
$$

É “vá até a [projeção](/conceitos/projecao-de-um-vetor-em-outro) e continue o mesmo tanto”. Vale em qualquer dimensão, e é a conta do [quique](/conceitos/normal-de-uma-superficie), com o sinal ajustado.

```conta
De onde vem
\vec{p} = (\vec{v} \cdot \vec{u})\,\vec{u} | a sombra de $\vec{v}$ na reta; $\vec{u}$ tem tamanho 1
\vec{p} - \vec{v} | o caminho de $\vec{v}$ até a reta, em ângulo reto
\vec{p} + (\vec{p} - \vec{v}) | chegando na reta, ande **o mesmo tanto** de novo
= 2\vec{p} - \vec{v} = 2(\vec{v} \cdot \vec{u})\,\vec{u} - \vec{v} | junte e troque $\vec{p}$
```

**Espelhe $(5, 0)$ na reta de direção $(0,6;\; 0,8)$:**

```conta
Espelhar $(5, 0)$
\vec{v} \cdot \vec{u} = 5 \cdot 0,6 + 0 \cdot 0,8 = 3 | quanto de $\vec{v}$ está na direção da reta
2 \cdot 3\,(0,6; \; 0,8) = (3,6; \; 4,8) | o dobro da sombra
(3,6; \; 4,8) - (5, 0) = (-1,4; \; 4,8) | tire $\vec{v}$: essa é a imagem
\sqrt{1,96 + 23,04} = \sqrt{25} = 5 | o tamanho continua 5
```

## Como reconhecer

Uma reflexão tem três marcas: $\det = -1$; feita duas vezes, dá $I$; e não muda tamanhos. Seus [autovetores](/conceitos/autovalores-e-autovetores) são a própria reta, que fica, e a perpendicular, que inverte.

```conta
As duas primeiras, na fórmula geral
-\cos^2 2\theta - \operatorname{sen}^2 2\theta | o determinante: diagonal menos a outra diagonal
= -(\cos^2 2\theta + \operatorname{sen}^2 2\theta) = -1 | a soma dos quadrados é sempre 1
\cos^2 2\theta + \operatorname{sen}^2 2\theta = 1 | a matriz vezes ela mesma: linha 1 com coluna 1
\cos 2\theta \operatorname{sen} 2\theta - \operatorname{sen} 2\theta \cos 2\theta = 0 | linha 1 com coluna 2: os termos se cancelam
M^2 = I | na linha 2 acontece o mesmo: espelhar duas vezes **não faz nada**
```

## Treine

**1.** Matriz que triplica na vertical e nada faz na horizontal.

> [!resposta] Ver a resposta
>
> $(1, 0) \to (1, 0)$: a horizontal fica. $(0, 1) \to (0, 3)$: a vertical triplica.
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & 3 \end{pmatrix}
> $$

**2.** Imagem de $(4, -1)$ no espelho $y = x$.

> [!resposta] Ver a resposta
>
> Linha 1: $0 \cdot 4 + 1 \cdot (-1) = -1$. Linha 2: $1 \cdot 4 + 0 \cdot (-1) = 4$.
>
> $(-1, 4)$: as coordenadas trocam de lugar.

**3.** Espelhar no eixo $x$ e depois no $y$: o que dá?

> [!resposta] Ver a resposta
>
> O primeiro troca o sinal do $y$: $(x, y) \to (x, -y)$.
>
> O segundo troca o do $x$: $(x, -y) \to (-x, -y)$.
>
> É $-I$: giro de 180°.
