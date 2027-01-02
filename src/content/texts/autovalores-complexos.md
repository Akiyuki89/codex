> [!definicao]
>
> Quando o [polinômio característico](/conceitos/polinomio-caracteristico) não tem raízes reais, os autovalores são [complexos](/conceitos/numeros-complexos), $a \pm bi$. A matriz **gira** o plano, e nenhuma direção real sobrevive.

$$
r = \sqrt{a^2 + b^2} \text{ (quanto cresce)} \qquad \theta \text{ (quanto gira)}
$$

> [!analogia] O ralo e o catavento
>
> A água no ralo gira **e** chega mais perto do centro: espiral para dentro. O catavento só gira. Uma galáxia desenhada ao contrário abre. O ângulo do número complexo diz a velocidade do giro, e o módulo diz se fecha, se mantém ou se abre.

```figura
titulo: Girar e crescer, passo a passo
plano: -4.6 4.6 -3.8 3.8
altura: igual
controle: r 0.8 1.15 0.95 0.01
controle: g 10 60 30 5
leitura: módulo {r}, giro de {g}° por passo. Menor que 1 fecha; maior que 1 abre
parametrica neutro: 2.5*r^t*cos(t*g*pi/180) 2.5*r^t*sen(t*g*pi/180) 0 20
ponto ambar: 2.5 0
ponto verde: 2.5*r*cos(g*pi/180) 2.5*r*sen(g*pi/180)
ponto verde: 2.5*r^2*cos(2*g*pi/180) 2.5*r^2*sen(2*g*pi/180)
ponto verde: 2.5*r^3*cos(3*g*pi/180) 2.5*r^3*sen(3*g*pi/180)
ponto verde: 2.5*r^4*cos(4*g*pi/180) 2.5*r^4*sen(4*g*pi/180)
ponto verde: 2.5*r^5*cos(5*g*pi/180) 2.5*r^5*sen(5*g*pi/180)
ponto verde: 2.5*r^6*cos(6*g*pi/180) 2.5*r^6*sen(6*g*pi/180)
```

## O giro de 90°

$\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ tem $\lambda^2 + 1 = 0$: $\lambda = \pm i$. Módulo 1, ângulo 90°. O número $i$ **é** um quarto de volta: $i^4 = 1$, e quatro quartos dão a volta inteira.

```conta
De onde sai a equação
\begin{vmatrix} -\lambda & -1 \\ 1 & -\lambda \end{vmatrix} = \lambda^2 + 1 | $(-\lambda)(-\lambda) - (-1) \cdot 1$
\lambda^2 = -1 | nenhum número real ao quadrado dá negativo
\lambda = i \;\text{ ou }\; \lambda = -i | nos complexos, são dois
```

## Ler uma matriz

**$A = \begin{pmatrix} 1 & -2 \\ 2 & 1 \end{pmatrix}$.**

### 1. Traço e determinante

$2$ e $5$

### 2. Equação

$\lambda^2 - 2\lambda + 5 = 0$

### 3. Raízes

$\frac{2 \pm \sqrt{-16}}{2} = 1 \pm 2i$

### 4. Leia

Cresce $\sqrt{5} \approx 2,24$ e gira cerca de $63°$

---

```conta
As contas desta matriz
1 + 1 = 2 \quad 1 \cdot 1 - (-2) \cdot 2 = 5 | traço e determinante
\Delta = (-2)^2 - 4 \cdot 5 = -16 | o discriminante é negativo: raízes complexas
\lambda = \frac{2 \pm 4i}{2} = 1 \pm 2i | $\sqrt{-16} = 4i$
r = \sqrt{1^2 + 2^2} = \sqrt{5} \approx 2,24 | o módulo: quanto cresce por passo
\cos\theta = \frac{1}{\sqrt{5}} \approx 0,447 \;\Rightarrow\; \theta \approx 63° | o ângulo: quanto gira
```

```conta
Ver na seta $(1, 0)$
A(1, 0) = (1, 2) | a primeira coluna
\sqrt{1 + 4} = \sqrt{5} | o tamanho, que era 1, virou $\sqrt{5}$
A(1, 2) = (1 - 4, \; 2 + 2) = (-3, 4) | mais um passo
\sqrt{9 + 16} = 5 = \sqrt{5} \cdot \sqrt{5} | cresceu de novo o mesmo tanto
```

Em geral, $\begin{pmatrix} a & -b \\ b & a \end{pmatrix}$ é o próprio número $a + bi$ disfarçado de matriz: multiplicar matrizes assim é multiplicar complexos.

```conta
A matriz e o número, lado a lado
(1 + 2i)(3 + i) = 3 + i + 6i + 2i^2 = 1 + 7i | multiplique os complexos: $2i^2 = -2$
\begin{pmatrix} 1 & -2 \\ 2 & 1 \end{pmatrix}\begin{pmatrix} 3 & -1 \\ 1 & 3 \end{pmatrix} = \begin{pmatrix} 1 & -7 \\ 7 & 1 \end{pmatrix} | multiplique as matrizes deles
1 + 7i | o resultado é a matriz de $1 + 7i$: a mesma conta
```

> [!sim] O módulo sai do determinante
>
> Em uma $2 \times 2$ real com par complexo, $r^2 = \lambda\bar{\lambda} = \det A$. Então $r = \sqrt{\det A}$, sem achar as raízes. E $\cos\theta = \frac{\text{traço}}{2r}$.

```conta
De onde vêm as duas
\lambda\bar{\lambda} = (a + bi)(a - bi) = a^2 + b^2 = r^2 | o produto dos dois autovalores é o determinante
\lambda + \bar{\lambda} = (a + bi) + (a - bi) = 2a | a soma deles é o traço
\cos\theta = \frac{a}{r} = \frac{\text{traço}}{2r} | $a$ é metade do traço
```

## Sempre em pares

O polinômio de uma matriz real tem coeficientes reais. Se $a + bi$ é raiz, $a - bi$ também é. Consequência: uma matriz real de tamanho **ímpar** tem pelo menos um autovalor real. Por isso todo giro no espaço tem um eixo.

```conta
Por que vêm em pares
\lambda^2 - 2\lambda + 5 = 0 | a equação do exemplo, com $\lambda = 1 + 2i$
\overline{\lambda^2 - 2\lambda + 5} = \overline{0} = 0 | conjugue os dois lados
\bar{\lambda}^2 - 2\bar{\lambda} + 5 = 0 | o conjugado entra em somas e produtos, e não mexe em número real
\bar{\lambda} = 1 - 2i | o conjugado cumpre a **mesma** equação
```

## E os autovetores?

Também são complexos. Para $\pm i$ do giro de 90°: $(1, \mp i)$. Confira o primeiro:

$$
\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 \\ -i \end{pmatrix} = \begin{pmatrix} i \\ 1 \end{pmatrix} = i\begin{pmatrix} 1 \\ -i \end{pmatrix}
$$

```conta
Como achar esse autovetor
\begin{pmatrix} -i & -1 \\ 1 & -i \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | $A - iI$: tire $i$ da diagonal
-ix - y = 0 \;\Rightarrow\; y = -ix | a linha 1
x = 1 \;\Rightarrow\; (1, -i) | escolha o $x$
1 - i \cdot (-i) = 1 + i^2 = 0 | a linha 2 também zera
```

Não tente desenhar. A parte real e a imaginária do autovetor dão as duas direções do plano em que o giro acontece.

> [!nao] “Não tem autovalor”
>
> O certo é “não tem autovalor **real**”. Com complexos, toda matriz quadrada tem $n$ autovalores, contando repetições. É o [teorema fundamental da álgebra](/conceitos/polinomios).

## O giro nem sempre é redondo

$\begin{pmatrix} 1 & -2 \\ 1 & -1 \end{pmatrix}$ tem traço 0 e $\det = 1$: autovalores $\pm i$. Os pontos dão a volta em **elipses**, e não em círculos. Na base certa, é um giro comum.

```conta
Quatro passos a partir de $(1, 0)$
(1, 0) \;\to\; (1, 1) | $x - 2y$ e $x - y$
(1, 1) \;\to\; (1 - 2, \; 1 - 1) = (-1, 0) | dois passos: o oposto do começo
(-1, 0) \;\to\; (-1, -1) | o terceiro
(-1, -1) \;\to\; (-1 + 2, \; -1 + 1) = (1, 0) | no quarto, **voltou**. Os tamanhos foram $1, \sqrt{2}, 1, \sqrt{2}$: não é um círculo
```

## Onde aparece

- **Coelhos e raposas:** as populações sobem e descem em ciclos.
- **Suspensão do carro:** módulo menor que 1, e o balanço morre.
- **Microfonia:** módulo maior que 1, e o apito cresce.

## Treine

**1.** Autovalores de $\begin{pmatrix} 0 & -4 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Traço 0 e $\det = 0 \cdot 0 - (-4) \cdot 1 = 4$.
>
> $\lambda^2 + 4 = 0$, ou $\lambda^2 = -4$: $\pm 2i$.

**2.** $\det = 0,81$ e autovalores complexos. Abre ou fecha?

> [!resposta] Ver a resposta
>
> $r = \sqrt{\det} = \sqrt{0,81} = 0,9$.
>
> Menor que 1: **fecha**, encolhendo 10% por passo.

**3.** Uma $3 \times 3$ real tem o autovalor $2 + i$. Quais são os outros, se o traço é 7?

> [!resposta] Ver a resposta
>
> O conjugado vem junto: $2 - i$.
>
> Os dois somam $(2 + i) + (2 - i) = 4$.
>
> O traço é a soma dos três: o terceiro é $7 - 4 = 3$.
