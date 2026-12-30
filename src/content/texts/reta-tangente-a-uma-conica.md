> [!definicao]
>
> No ponto $(x_0, y_0)$ de uma cônica, a tangente se escreve **desdobrando** os termos:

$$
x^2 \to x_0\, x \qquad y^2 \to y_0\, y \qquad x \to \frac{x + x_0}{2} \qquad y \to \frac{y + y_0}{2}
$$

> [!analogia] Dois irmãos, uma vaga
>
> $x^2$ é $x$ vezes $x$: dois irmãos iguais. Na tangente, um deles vai para o trabalho e assume um número fixo, $x_0$. O outro fica livre, como letra. Faça isso com cada quadrado e a curva vira reta.

```figura
titulo: A reta raspa em um ponto só
plano: -6.4 6.4 -4.6 4.6
altura: igual
controle: g 5 355 55 10
leitura: ({5*cos(g*pi/180)})x/25 + ({3*sen(g*pi/180)})y/9 = 1
parametrica verde: 5*cos(t) 3*sen(t) 0 2*pi
segmento ambar: 5*cos(g*pi/180)-5*sen(g*pi/180)*0.8 3*sen(g*pi/180)+3*cos(g*pi/180)*0.8 5*cos(g*pi/180)+5*sen(g*pi/180)*0.8 3*sen(g*pi/180)-3*cos(g*pi/180)*0.8
ponto ambar: 5*cos(g*pi/180) 3*sen(g*pi/180)
```

## Na elipse

**Tangente a $\frac{x^2}{25} + \frac{y^2}{9} = 1$ em $(4;\; 1,8)$.**

### 1. O ponto está nela?

$0,64 + 0,36 = 1$

### 2. Desdobre

$\frac{4x}{25} + \frac{1,8y}{9} = 1$

### 3. Vezes 25

$4x + 5y = 25$

### 4. Teste

$16 + 9 = 25$

> [!nao] O passo 1 não é enfeite
>
> Se o ponto não estiver na curva, a fórmula ainda dá **alguma** reta, só que não é a tangente. Confira antes.

## Nas outras

| Curva | Tangente em $(x_0, y_0)$ |
| --- | --- |
| $x^2 + y^2 = r^2$ | $x_0 x + y_0 y = r^2$ |
| $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$ | $\frac{x_0 x}{a^2} - \frac{y_0 y}{b^2} = 1$ |
| $y^2 = 4px$ | $y_0 y = 2p(x + x_0)$ |

**Parábola $y^2 = 8x$ em $(2, 4)$.** O $x$ sozinho vira $\frac{x + 2}{2}$:

$$
4y = 8 \cdot \frac{x + 2}{2} \quad\Rightarrow\quad y = x + 2
$$

> [!sim] Um desenho grátis na parábola
>
> A tangente em $(x_0, y_0)$ de $y^2 = 4px$ corta o eixo em $-x_0$. Quer desenhá-la à mão? Marque o ponto simétrico atrás do vértice e ligue. No exemplo: $(2, 4)$ e $(-2, 0)$.

## Por que funciona

A [derivação implícita](/conceitos/derivacao-implicita) explica. Na elipse:

$$
\frac{2x}{a^2} + \frac{2y\,y'}{b^2} = 0 \quad\Rightarrow\quad y' = -\frac{b^2 x_0}{a^2 y_0}
$$

Ponha essa inclinação em $y - y_0 = m(x - x_0)$, arrume, e use que o ponto está na curva. Sobra a versão desdobrada. O 2 do quadrado some, e é ele que “consome” um dos dois irmãos.

## Pela inclinação

Às vezes se conhece $m$ e não o ponto. Exija que a reta $y = mx + n$ encontre a curva **uma vez só**: delta zero. Para a elipse, isso dá

$$
n^2 = a^2 m^2 + b^2
$$

**Tangentes a $\frac{x^2}{16} + \frac{y^2}{9} = 1$ com $m = 1$:** $n^2 = 25$, então $y = x + 5$ e $y = x - 5$. São sempre duas, em lados opostos.

## Uma exceção curiosa

Encostar em um ponto só não garante ser tangente. Na **hipérbole**, uma reta paralela a uma [assíntota](/conceitos/assintotas-da-hiperbole) corta a curva uma vez e atravessa. Na **parábola**, uma reta paralela ao eixo também. O critério seguro é o delta zero, ou a derivada.

## Treine

**1.** Tangente a $x^2 + 4y^2 = 20$ em $(2, 2)$.

> [!resposta] Ver a resposta
>
> $2x + 8y = 20$, ou $x + 4y = 10$.

**2.** Tangente a $x^2 = 4y$ em $(4, 4)$.

> [!resposta] Ver a resposta
>
> $4x = 2(y + 4)$, ou $y = 2x - 4$.

**3.** Tangente a $\frac{x^2}{9} - \frac{y^2}{16} = 1$ no vértice $(3, 0)$.

> [!resposta] Ver a resposta
>
> $\frac{3x}{9} = 1$: $x = 3$, em pé.
