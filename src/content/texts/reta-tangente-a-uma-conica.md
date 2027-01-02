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

```conta
Desdobrar a parábola
4^2 = 16 = 8 \cdot 2 | confira antes: o ponto está na curva
4 \cdot y = 8 \cdot \frac{x + 2}{2} | um dos $y$ vira 4; o $x$ sozinho vira a média
4y = 4(x + 2) | $8 \div 2 = 4$
y = x + 2 | divida por 4
```

> [!sim] Um desenho grátis na parábola
>
> A tangente em $(x_0, y_0)$ de $y^2 = 4px$ corta o eixo em $-x_0$. Quer desenhá-la à mão? Marque o ponto simétrico atrás do vértice e ligue. No exemplo: $(2, 4)$ e $(-2, 0)$.

## Por que funciona

A [derivação implícita](/conceitos/derivacao-implicita) explica. Na elipse:

```conta
A inclinação em $(x_0, y_0)$
\frac{2x}{a^2} + \frac{2y\,y'}{b^2} = 0 | derive os dois lados; o $y$ depende de $x$, então aparece $y'$
\frac{y\,y'}{b^2} = -\frac{x}{a^2} | divida por 2 e passe o termo do $x$
y' = -\frac{b^2\,x_0}{a^2\,y_0} | isole $y'$ e ponha o ponto
```

```conta
Da inclinação para a forma desdobrada
y - y_0 = -\frac{b^2x_0}{a^2y_0}(x - x_0) | a reta por $(x_0, y_0)$ com essa inclinação
\frac{y_0(y - y_0)}{b^2} = -\frac{x_0(x - x_0)}{a^2} | multiplique os dois lados por $\frac{y_0}{b^2}$
\frac{x_0x}{a^2} + \frac{y_0y}{b^2} = \frac{x_0^2}{a^2} + \frac{y_0^2}{b^2} | abra e junte as letras à esquerda
\frac{x_0x}{a^2} + \frac{y_0y}{b^2} = 1 | o ponto está na curva: a soma da direita vale 1
```

Confira no exemplo: $y' = -\frac{9 \cdot 4}{25 \cdot 1,8} = -\frac{36}{45} = -0,8$. E de $4x + 5y = 25$ sai $y = 5 - 0,8x$. A mesma inclinação.

O 2 do quadrado some, e é ele que “consome” um dos dois irmãos.

## Pela inclinação

Às vezes se conhece $m$ e não o ponto. Exija que a reta $y = mx + n$ encontre a curva **uma vez só**: delta zero. Para a elipse, isso dá

$$
n^2 = a^2 m^2 + b^2
$$

```conta
De onde vem a fórmula
b^2x^2 + a^2(mx + n)^2 = a^2b^2 | a elipse vezes $a^2b^2$, com $y = mx + n$
(b^2 + a^2m^2)x^2 + 2a^2mn\,x + a^2(n^2 - b^2) = 0 | abra e junte por potência de $x$
4a^4m^2n^2 = 4(b^2 + a^2m^2)\,a^2(n^2 - b^2) | delta zero: $B^2 = 4AC$
a^2m^2n^2 = (b^2 + a^2m^2)(n^2 - b^2) | divida os dois lados por $4a^2$
0 = b^2n^2 - b^4 - a^2b^2m^2 | abra: o $a^2m^2n^2$ cancela
n^2 = a^2m^2 + b^2 | divida por $b^2$ e isole o $n^2$
```

```conta
Tangentes a $\frac{x^2}{16} + \frac{y^2}{9} = 1$ com $m = 1$
n^2 = 16 \cdot 1^2 + 9 = 25 | $a^2 = 16$ e $b^2 = 9$
n = \pm 5 | dois números têm quadrado 25
y = x + 5 \quad\text{e}\quad y = x - 5 | as duas tangentes
```

São sempre duas, em lados opostos.

## Uma exceção curiosa

Encostar em um ponto só não garante ser tangente. Na **hipérbole**, uma reta paralela a uma [assíntota](/conceitos/assintotas-da-hiperbole) corta a curva uma vez e atravessa. Na **parábola**, uma reta paralela ao eixo também. O critério seguro é o delta zero, ou a derivada.

## Treine

**1.** Tangente a $x^2 + 4y^2 = 20$ em $(2, 2)$.

> [!resposta] Ver a resposta
>
> O ponto está na curva: $4 + 16 = 20$.
>
> Desdobre: $2 \cdot x + 4 \cdot 2 \cdot y = 20$.
>
> $2x + 8y = 20$, e dividindo por 2: **$x + 4y = 10$**.

**2.** Tangente a $x^2 = 4y$ em $(4, 4)$.

> [!resposta] Ver a resposta
>
> O ponto está na curva: $16 = 16$.
>
> Desdobre: $4x = 4 \cdot \frac{y + 4}{2} = 2(y + 4)$.
>
> $4x = 2y + 8$, então **$y = 2x - 4$**.

**3.** Tangente a $\frac{x^2}{9} - \frac{y^2}{16} = 1$ no vértice $(3, 0)$.

> [!resposta] Ver a resposta
>
> Desdobre: $\frac{3x}{9} - \frac{0 \cdot y}{16} = 1$.
>
> $\frac{x}{3} = 1$.
>
> **$x = 3$**, uma reta em pé.
