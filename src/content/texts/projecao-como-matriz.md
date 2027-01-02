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

---

```conta
Aplicar em $(3, 4)$, casa a casa
4 \cdot 3 + 2 \cdot 4 = 20 | linha 1 da matriz
2 \cdot 3 + 1 \cdot 4 = 10 | linha 2
\frac{1}{5}(20, 10) = (4, 2) | divida por 5: a sombra
(4, 2) = 2(2, 1) | é múltiplo de $(2, 1)$: está na reta
(3, 4) - (4, 2) = (-1, 2) | o que faltou
(-1) \cdot 2 + 2 \cdot 1 = 0 | o que faltou é perpendicular à reta
```

E $(4, 2)$ está na reta ✓. O que faltou, $(3, 4) - (4, 2) = (-1, 2)$, é perpendicular a ela: $-2 + 2 = 0$ ✓.

## De onde vem a fórmula

É a [projeção de um vetor](/conceitos/projecao-de-um-vetor-em-outro), arrumada em outra ordem:

$$
\frac{\vec{u} \cdot \vec{v}}{\vec{u} \cdot \vec{u}}\,\vec{u} = \frac{\vec{u}\,(\vec{u}^{\,T}\vec{v})}{\vec{u}^{\,T}\vec{u}} = \frac{\vec{u}\,\vec{u}^{\,T}}{\vec{u}^{\,T}\vec{u}}\,\vec{v}
$$

Reagrupar pode, então o que não depende de $\vec{v}$ vira **a matriz**.

**E de onde vem a projeção?** Da exigência do ângulo reto:

```conta
O número que multiplica $\vec{u}$
\vec{p} = t\,\vec{u} | a sombra está na reta: é um múltiplo de $\vec{u}$
\vec{u} \cdot (\vec{v} - t\vec{u}) = 0 | o que faltou forma 90° com a reta
\vec{u} \cdot \vec{v} - t\,(\vec{u} \cdot \vec{u}) = 0 | abra o produto escalar
t = \frac{\vec{u} \cdot \vec{v}}{\vec{u} \cdot \vec{u}} | isole o $t$
t = \frac{2 \cdot 3 + 1 \cdot 4}{4 + 1} = \frac{10}{5} = 2 | no exemplo: $2(2, 1) = (4, 2)$, como antes
```

> [!nao] Em cima, tabela; embaixo, número
>
> $\vec{u}\,\vec{u}^{\,T}$ é uma matriz $2 \times 2$. $\vec{u}^{\,T}\vec{u}$ é um número. Trocar os dois lugares do $T$ estraga tudo.

## As três marcas

| Propriedade | Significa |
| --- | --- |
| $P^2 = P$ | sombra da sombra é a sombra |
| $P^T = P$ | cai em ângulo reto |
| $\det P = 0$ | perde informação |

```conta
Conferir $P^2 = P$ no exemplo
\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} | sem o $\frac{1}{5}$ por enquanto
4 \cdot 4 + 2 \cdot 2 = 20 \quad 4 \cdot 2 + 2 \cdot 1 = 10 | a linha 1 do produto
2 \cdot 4 + 1 \cdot 2 = 10 \quad 2 \cdot 2 + 1 \cdot 1 = 5 | a linha 2
P^2 = \frac{1}{25}\begin{pmatrix} 20 & 10 \\ 10 & 5 \end{pmatrix} | $\frac{1}{5} \cdot \frac{1}{5} = \frac{1}{25}$
= \frac{1}{5}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} = P | 5 em evidência, e corta com o 25
```

```conta
E por que vale para toda reta
P^2 = \frac{\vec{u}\,(\vec{u}^{\,T}\vec{u})\,\vec{u}^{\,T}}{(\vec{u}^{\,T}\vec{u})(\vec{u}^{\,T}\vec{u})} | multiplique $P$ por $P$; no meio aparece um **número**
= \frac{\vec{u}\,\vec{u}^{\,T}}{\vec{u}^{\,T}\vec{u}} = P | esse número corta com um dos de baixo
(\vec{u}\,\vec{u}^{\,T})^T = \vec{u}\,\vec{u}^{\,T} | transpor inverte a ordem e devolve o mesmo: $P^T = P$
```

A primeira define qualquer projeção. A segunda só vale para as **ortogonais**: uma sombra de fim de tarde, inclinada, também cumpre $P^2 = P$, mas não é simétrica.

```conta
Uma sombra inclinada
S = \begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix} | leva $(x, y)$ em $(x + y, \; 0)$: cai no eixo $x$, na diagonal
S^2 = \begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix} | a sombra da sombra é ela mesma: $S^2 = S$
S^T = \begin{pmatrix} 1 & 0 \\ 1 & 0 \end{pmatrix} \neq S | não é simétrica: não cai em ângulo reto
```

## Núcleo e imagem

A [imagem](/conceitos/nucleo-e-imagem) é a reta: tudo cai nela. O núcleo é a perpendicular: tudo o que está lá vira zero. Uma dimensão chega, e uma some.

No exemplo, o núcleo sai de $4x + 2y = 0$, isto é, $y = -2x$: a direção $(1, -2)$. Ela é perpendicular a $(2, 1)$, pois $1 \cdot 2 + (-2) \cdot 1 = 0$.

## O resto também é projeção

$I - P$ dá o que **faltou**. É a projeção na reta perpendicular. As duas se completam:

$$
\vec{v} = \underbrace{P\vec{v}}_{\text{na reta}} + \underbrace{(I - P)\vec{v}}_{\text{fora dela}}
$$

```conta
As duas, no exemplo da reta $(2, 1)$
I - P = \frac{1}{5}\begin{pmatrix} 5 & 0 \\ 0 & 5 \end{pmatrix} - \frac{1}{5}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} | a identidade com denominador 5
= \frac{1}{5}\begin{pmatrix} 1 & -2 \\ -2 & 4 \end{pmatrix} | subtraia casa a casa
\frac{1}{5}(3 - 8, \; -6 + 16) = (-1, 2) | em $(3, 4)$: o que faltou, direto pela matriz
2P - I = \frac{1}{5}\begin{pmatrix} 3 & 4 \\ 4 & -3 \end{pmatrix} | $\frac{8 - 5}{5}$, $\frac{4}{5}$ e $\frac{2 - 5}{5}$
(2P - I)(3, 4) = \frac{1}{5}(25, 0) = (5, 0) | o espelho de $(3, 4)$, com o mesmo tamanho 5
```

E com ela se faz o espelho: $2P - I$ é a [reflexão](/conceitos/escala-e-reflexao) na reta. “Vá até a sombra e continue o mesmo tanto.”

## Projetar em um plano, ou em algo maior

Com os vetores de uma base do subespaço nas colunas de $A$:

$$
P = A(A^TA)^{-1}A^T
$$

É a mesma fórmula, com matriz no lugar de vetor: a divisão virou inversa. Ela é o coração dos [mínimos quadrados](/conceitos/minimos-quadrados), e a dedução está em [projeção ortogonal](/conceitos/projecao-ortogonal).

**Se o plano é dado pela normal unitária $\hat{n}$**, há um atalho: $P = I - \hat{n}\,\hat{n}^T$. Tire a parte que sai do plano.

```conta
Projetar $(4, 2, 3)$ no plano de normal $(1, 1, 1)$
\hat{n} = \frac{1}{\sqrt{3}}(1, 1, 1) | deixe a normal com tamanho 1
\hat{n} \cdot \vec{v} = \frac{4 + 2 + 3}{\sqrt{3}} = \frac{9}{\sqrt{3}} | quanto de $\vec{v}$ sai do plano
\hat{n}\,(\hat{n} \cdot \vec{v}) = \frac{9}{3}(1, 1, 1) = (3, 3, 3) | essa parte, como vetor
(4, 2, 3) - (3, 3, 3) = (1, -1, 0) | tire-a: sobra a sombra
1 - 1 + 0 = 0 | a sombra cumpre $x + y + z = 0$: está no plano
```

> [!sim] Desenhar em 3D sem perspectiva
>
> Todas as figuras espaciais desta trilha são projeções: uma matriz $2 \times 3$ leva $(x, y, z)$ ao papel. O núcleo dela é a direção do seu olhar.

## Treine

**1.** Matriz da projeção no eixo $y$.

> [!resposta] Ver a resposta
>
> Direção $\vec{u} = (0, 1)$, de tamanho 1.
>
> $$
> \begin{pmatrix} 0 \\ 1 \end{pmatrix}\begin{pmatrix} 0 & 1 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}
> $$
>
> Confira: $(3, 7) \to (0, 7)$.

**2.** Matriz da projeção na reta $y = x$.

> [!resposta] Ver a resposta
>
> Direção $\vec{u} = (1, 1)$. Em cima, coluna vezes linha: só números 1. Embaixo, $1 + 1 = 2$.
>
> $$
> P = \frac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}
> $$
>
> Confira: $(6, 2) \to \frac{1}{2}(8, 8) = (4, 4)$, que está na reta.

**3.** $P$ é projeção. Quanto é $P^{10}$?

> [!resposta] Ver a resposta
>
> $P^2 = P$. Então $P^3 = P^2 \cdot P = P \cdot P = P$.
>
> Cada vez que se multiplica por mais um $P$, continua $P$. Assim, $P^{10} = P$.
