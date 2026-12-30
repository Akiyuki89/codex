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

Em geral, $\begin{pmatrix} a & -b \\ b & a \end{pmatrix}$ é o próprio número $a + bi$ disfarçado de matriz: multiplicar matrizes assim é multiplicar complexos.

> [!sim] O módulo sai do determinante
>
> Em uma $2 \times 2$ real com par complexo, $r^2 = \lambda\bar{\lambda} = \det A$. Então $r = \sqrt{\det A}$, sem achar as raízes. E $\cos\theta = \frac{\text{traço}}{2r}$.

## Sempre em pares

O polinômio de uma matriz real tem coeficientes reais. Se $a + bi$ é raiz, $a - bi$ também é. Consequência: uma matriz real de tamanho **ímpar** tem pelo menos um autovalor real. Por isso todo giro no espaço tem um eixo.

## E os autovetores?

Também são complexos. Para $\pm i$ do giro de 90°: $(1, \mp i)$. Confira o primeiro:

$$
\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 \\ -i \end{pmatrix} = \begin{pmatrix} i \\ 1 \end{pmatrix} = i\begin{pmatrix} 1 \\ -i \end{pmatrix}
$$

Não tente desenhar. A parte real e a imaginária do autovetor dão as duas direções do plano em que o giro acontece.

> [!nao] “Não tem autovalor”
>
> O certo é “não tem autovalor **real**”. Com complexos, toda matriz quadrada tem $n$ autovalores, contando repetições. É o [teorema fundamental da álgebra](/conceitos/polinomios).

## O giro nem sempre é redondo

$\begin{pmatrix} 1 & -2 \\ 1 & -1 \end{pmatrix}$ tem traço 0 e $\det = 1$: autovalores $\pm i$. Os pontos dão a volta em **elipses**, e não em círculos. Na base certa, é um giro comum.

## Onde aparece

- **Coelhos e raposas:** as populações sobem e descem em ciclos.
- **Suspensão do carro:** módulo menor que 1, e o balanço morre.
- **Microfonia:** módulo maior que 1, e o apito cresce.

## Treine

**1.** Autovalores de $\begin{pmatrix} 0 & -4 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\lambda^2 + 4 = 0$: $\pm 2i$.

**2.** $\det = 0,81$ e autovalores complexos. Abre ou fecha?

> [!resposta] Ver a resposta
>
> $r = 0,9$: **fecha**.

**3.** Uma $3 \times 3$ real tem o autovalor $2 + i$. Quais são os outros, se o traço é 7?

> [!resposta] Ver a resposta
>
> $2 - i$, e o terceiro é $7 - 4 = 3$.
