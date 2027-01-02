> [!definicao]
>
> Os **ângulos diretores** $\alpha$, $\beta$ e $\gamma$ são os que o vetor $\vec{v} = (a, b, c)$ faz com os eixos $x$, $y$ e $z$. Os cossenos deles são

$$
\cos\alpha = \frac{a}{\lVert \vec{v} \rVert} \qquad \cos\beta = \frac{b}{\lVert \vec{v} \rVert} \qquad \cos\gamma = \frac{c}{\lVert \vec{v} \rVert}
$$

> [!analogia] Apontar para um avião
>
> “Está ali!” Ali onde? Você diz o quanto ele está longe da direção da **rua**, da direção da **ladeira** e do ponto bem **acima da cabeça**. Três comparações, uma com cada referência. Quem ouvir as três aponta para o mesmo lugar.

```figura
titulo: Um ângulo com cada eixo
plano: -3.4 4.8 -2.6 4.6
altura: igual
eixos: nenhum
vista: 20 25
passo: O vetor e os três eixos.
eixos3 neutro: 4 4.2 4.2
seta3 ambar: 0 0 0 2 2.5 2.7
passo: α: quanto ele se afasta do eixo x.
eixos3 neutro: 4 4.2 4.2
seta3 ambar: 0 0 0 2 2.5 2.7
poligono3 verde: 0 0 0 2 0 0 2 2.5 2.7
passo: β: quanto se afasta do eixo y.
eixos3 neutro: 4 4.2 4.2
seta3 ambar: 0 0 0 2 2.5 2.7
poligono3 verde: 0 0 0 0 2.5 0 2 2.5 2.7
passo: γ: quanto se afasta do eixo z.
eixos3 neutro: 4 4.2 4.2
seta3 ambar: 0 0 0 2 2.5 2.7
poligono3 verde: 0 0 0 0 0 2.7 2 2.5 2.7
```

Cada triângulo verde tem ângulo reto **no eixo**. O cateto encostado é a componente; a hipotenusa é o vetor.

```conta
De onde vem $\cos\alpha = \frac{a}{\lVert \vec{v} \rVert}$
\vec{v} \cdot \vec{i} = a \cdot 1 + b \cdot 0 + c \cdot 0 = a | $\vec{i} = (1, 0, 0)$ é a seta do eixo $x$
\vec{v} \cdot \vec{i} = \lVert \vec{v} \rVert \cdot 1 \cdot \cos\alpha | o mesmo produto, pelo ângulo; $\vec{i}$ mede 1
\lVert \vec{v} \rVert \cos\alpha = a | são duas contas da mesma coisa
\cos\alpha = \frac{a}{\lVert \vec{v} \rVert} | divida pelo tamanho; com $\vec{j}$ e $\vec{k}$ saem os outros dois
```

## Passo a passo

**$\vec{v} = (2, -1, 2)$.**

### 1. Tamanho

$\sqrt{4 + 1 + 4} = 3$

### 2. Os cossenos

$\frac{2}{3}$, $-\frac{1}{3}$, $\frac{2}{3}$

### 3. Os ângulos

$48°$, $109°$, $48°$

O $\beta$ passou de 90° porque o vetor aponta para o lado **contrário** do eixo $y$.

## O unitário disfarçado

Os três cossenos são as componentes de $\hat{v}$. Como ele mede 1:

$$
\cos^2\alpha + \cos^2\beta + \cos^2\gamma = 1
$$

```conta
Por que a soma dos quadrados é 1
\cos^2\alpha + \cos^2\beta + \cos^2\gamma = \frac{a^2}{\lVert \vec{v} \rVert^2} + \frac{b^2}{\lVert \vec{v} \rVert^2} + \frac{c^2}{\lVert \vec{v} \rVert^2} | eleve cada cosseno ao quadrado
= \frac{a^2 + b^2 + c^2}{\lVert \vec{v} \rVert^2} | o número de baixo é o mesmo: junte
= \frac{\lVert \vec{v} \rVert^2}{\lVert \vec{v} \rVert^2} = 1 | $a^2 + b^2 + c^2$ é o módulo ao quadrado
\left(\tfrac{2}{3}\right)^2 + \left(-\tfrac{1}{3}\right)^2 + \left(\tfrac{2}{3}\right)^2 = \tfrac{4 + 1 + 4}{9} = 1 | confira no exemplo $(2, -1, 2)$
```

É a [relação fundamental](/conceitos/relacao-fundamental-da-trigonometria) com um passageiro a mais. No plano, $\beta = 90° - \alpha$, e a fórmula vira $\cos^2\alpha + \operatorname{sen}^2\alpha = 1$.

> [!nao] Os ângulos não somam 180°
>
> Nem 90°, nem nada fixo. No exemplo, dão $48 + 109 + 48 = 205$. O que é fixo é a soma dos **quadrados dos cossenos**.

## Achar o terceiro

**Um vetor faz 60° com $x$ e 45° com $y$. E com $z$?**

```conta
O terceiro ângulo
\cos^2 60° = \left(\tfrac{1}{2}\right)^2 = \tfrac{1}{4} | o cosseno de 60° é $\frac{1}{2}$
\cos^2 45° = \left(\tfrac{\sqrt{2}}{2}\right)^2 = \tfrac{1}{2} | $\frac{2}{4} = \frac{1}{2}$
\tfrac{1}{4} + \tfrac{1}{2} + \cos^2\gamma = 1 | a soma dos três é 1
\cos^2\gamma = \tfrac{1}{4} | passe o $\frac{3}{4}$ para o outro lado
\cos\gamma = \pm\tfrac{1}{2} | a raiz tem dois sinais
\gamma = 60° \text{ ou } 120° | um para cada sinal
```

Uma opção aponta para cima, a outra para baixo. A pista não decide.

**E 30° com $x$ e 30° com $y$?** $\frac{3}{4} + \frac{3}{4}$ já passa de 1. **Não existe** tal vetor: estar perto dos dois eixos ao mesmo tempo é impossível, porque eles estão a 90° um do outro.

> [!sim] Montar o vetor pelos ângulos
>
> Multiplique os cossenos pelo tamanho. Tamanho 10, com 60°, 45° e 60°: $10 \cdot 0,5 = 5$; $10 \cdot 0,707 = 7,07$; $10 \cdot 0,5 = 5$. O vetor é $(5;\; 7,07;\; 5)$.

## A diagonal do cubo

O vetor $(1, 1, 1)$ faz o **mesmo** ângulo com os três eixos:

```conta
O ângulo da diagonal com a aresta
\lVert (1, 1, 1) \rVert = \sqrt{1 + 1 + 1} = \sqrt{3} | o tamanho
\cos\alpha = \frac{1}{\sqrt{3}} \approx 0,577 | componente dividida pelo tamanho
\alpha \approx 54,7° | a calculadora desfaz o cosseno
```

Muita gente chuta 45°, e erra. 45° é a diagonal de **uma face**.

## Precisa de três?

Uma direção no espaço tem só **duas** liberdades: girar em volta e inclinar. Os três ângulos diretores carregam uma informação repetida, e é por isso que eles se amarram em uma equação. Latitude e longitude usam só dois. É a ideia das [coordenadas esféricas](/conceitos/coordenadas-cilindricas-e-esfericas). Os três têm a vantagem de tratar todos os eixos igual.

## Treine

**1.** Cossenos diretores de $(3, 4, 0)$.

> [!resposta] Ver a resposta
>
> Tamanho: $\sqrt{9 + 16 + 0} = 5$.
>
> Cossenos: $\frac{3}{5} = 0,6$; $\frac{4}{5} = 0,8$; $\frac{0}{5} = 0$.
>
> Faz 90° com o eixo $z$, porque está deitado no chão.

**2.** Dois ângulos são 90°. E o terceiro?

> [!resposta] Ver a resposta
>
> $\cos 90° = 0$, então $0 + 0 + \cos^2\gamma = 1$.
>
> $\cos\gamma = \pm 1$: **0° ou 180°**. Está em cima do eixo.

**3.** Pode haver 45°, 45° e 90°?

> [!resposta] Ver a resposta
>
> $\cos^2 45° = \frac{1}{2}$ e $\cos^2 90° = 0$.
>
> $\frac{1}{2} + \frac{1}{2} + 0 = 1$.
>
> **Sim**: a direção $(1, 1, 0)$.
