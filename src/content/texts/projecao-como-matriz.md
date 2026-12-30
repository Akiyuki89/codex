> [!definicao]
>
> A matriz que **projeta** na reta de direção $\vec{u}$, em ângulo reto, é

$$
P = \frac{\vec{u}\,\vec{u}^{\,T}}{\vec{u}^{\,T}\vec{u}}
$$

> [!analogia] A sombra do meio-dia
>
> O Sol a pino joga a sombra de tudo no chão. Uma cadeira, um pássaro, um avião: todos viram manchas **no chão**. E a sombra da mancha? É ela mesma, já está no chão. Projetar uma vez basta. Projetar de novo não faz nada.

```figura
titulo: Cada ponto cai na reta, em ângulo reto
plano: -4 5 -2.4 3.8
altura: igual
controle: g 0 180 25 5
controle: x -3 4 2 0.5
controle: y -2 3.5 3 0.5
leitura: ({x}, {y}) cai em ({(x*cos(g*pi/180)+y*sen(g*pi/180))*cos(g*pi/180)}, {(x*cos(g*pi/180)+y*sen(g*pi/180))*sen(g*pi/180)})
segmento neutro: -6*cos(g*pi/180) -6*sen(g*pi/180) 6*cos(g*pi/180) 6*sen(g*pi/180)
seta verde: 0 0 x y
tracejado neutro: x y (x*cos(g*pi/180)+y*sen(g*pi/180))*cos(g*pi/180) (x*cos(g*pi/180)+y*sen(g*pi/180))*sen(g*pi/180)
seta ambar: 0 0 (x*cos(g*pi/180)+y*sen(g*pi/180))*cos(g*pi/180) (x*cos(g*pi/180)+y*sen(g*pi/180))*sen(g*pi/180)
```

## Montar uma

**Projete na reta de direção $(2, 1)$.**

### 1. Coluna vezes linha

$\begin{pmatrix} 2 \\ 1 \end{pmatrix}\begin{pmatrix} 2 & 1 \end{pmatrix} = \begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$

### 2. Tamanho ao quadrado

$4 + 1 = 5$

### 3. Divida

$P = \frac{1}{5}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$

### 4. Use

$(3, 4) \to \frac{1}{5}(20, 10) = (4, 2)$

E $(4, 2)$ está na reta ✓. O que faltou, $(3, 4) - (4, 2) = (-1, 2)$, é perpendicular a ela: $-2 + 2 = 0$ ✓.

## De onde vem a fórmula

É a [projeção de um vetor](/conceitos/projecao-de-um-vetor-em-outro), arrumada em outra ordem:

$$
\frac{\vec{u} \cdot \vec{v}}{\vec{u} \cdot \vec{u}}\,\vec{u} = \frac{\vec{u}\,(\vec{u}^{\,T}\vec{v})}{\vec{u}^{\,T}\vec{u}} = \frac{\vec{u}\,\vec{u}^{\,T}}{\vec{u}^{\,T}\vec{u}}\,\vec{v}
$$

Reagrupar pode, então o que não depende de $\vec{v}$ vira **a matriz**.

> [!nao] Em cima, tabela; embaixo, número
>
> $\vec{u}\,\vec{u}^{\,T}$ é uma matriz $2 \times 2$. $\vec{u}^{\,T}\vec{u}$ é um número. Trocar os dois lugares do $T$ estraga tudo.

## As três marcas

| Propriedade | Significa |
| --- | --- |
| $P^2 = P$ | sombra da sombra é a sombra |
| $P^T = P$ | cai em ângulo reto |
| $\det P = 0$ | perde informação |

A primeira define qualquer projeção. A segunda só vale para as **ortogonais**: uma sombra de fim de tarde, inclinada, também cumpre $P^2 = P$, mas não é simétrica.

## Núcleo e imagem

A [imagem](/conceitos/nucleo-e-imagem) é a reta: tudo cai nela. O núcleo é a perpendicular: tudo o que está lá vira zero. Uma dimensão chega, e uma some.

## O resto também é projeção

$I - P$ dá o que **faltou**. É a projeção na reta perpendicular. As duas se completam:

$$
\vec{v} = \underbrace{P\vec{v}}_{\text{na reta}} + \underbrace{(I - P)\vec{v}}_{\text{fora dela}}
$$

E com ela se faz o espelho: $2P - I$ é a [reflexão](/conceitos/escala-e-reflexao) na reta. “Vá até a sombra e continue o mesmo tanto.”

## Projetar em um plano, ou em algo maior

Com os vetores de uma base do subespaço nas colunas de $A$:

$$
P = A(A^TA)^{-1}A^T
$$

É a mesma fórmula, com matriz no lugar de vetor: a divisão virou inversa. Ela é o coração dos [mínimos quadrados](/conceitos/minimos-quadrados), e a dedução está em [projeção ortogonal](/conceitos/projecao-ortogonal).

**Se o plano é dado pela normal unitária $\hat{n}$**, há um atalho: $P = I - \hat{n}\,\hat{n}^T$. Tire a parte que sai do plano.

> [!sim] Desenhar em 3D sem perspectiva
>
> Todas as figuras espaciais desta trilha são projeções: uma matriz $2 \times 3$ leva $(x, y, z)$ ao papel. O núcleo dela é a direção do seu olhar.

## Treine

**1.** Matriz da projeção no eixo $y$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}$.

**2.** Matriz da projeção na reta $y = x$.

> [!resposta] Ver a resposta
>
> $\frac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

**3.** $P$ é projeção. Quanto é $P^{10}$?

> [!resposta] Ver a resposta
>
> $P$.
