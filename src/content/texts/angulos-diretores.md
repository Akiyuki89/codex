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

É a [relação fundamental](/conceitos/relacao-fundamental-da-trigonometria) com um passageiro a mais. No plano, $\beta = 90° - \alpha$, e a fórmula vira $\cos^2\alpha + \operatorname{sen}^2\alpha = 1$.

> [!nao] Os ângulos não somam 180°
>
> Nem 90°, nem nada fixo. No exemplo, dão $48 + 109 + 48 = 205$. O que é fixo é a soma dos **quadrados dos cossenos**.

## Achar o terceiro

**Um vetor faz 60° com $x$ e 45° com $y$. E com $z$?**

$$
\cos^2\gamma = 1 - \frac{1}{4} - \frac{1}{2} = \frac{1}{4} \quad\Rightarrow\quad \gamma = 60° \text{ ou } 120°
$$

Uma opção aponta para cima, a outra para baixo. A pista não decide.

**E 30° com $x$ e 30° com $y$?** $\frac{3}{4} + \frac{3}{4}$ já passa de 1. **Não existe** tal vetor: estar perto dos dois eixos ao mesmo tempo é impossível, porque eles estão a 90° um do outro.

> [!sim] Montar o vetor pelos ângulos
>
> Multiplique os cossenos pelo tamanho. Tamanho 10, com 60°, 45° e 60°: $(5;\; 7,07;\; 5)$.

## A diagonal do cubo

O vetor $(1, 1, 1)$ faz o **mesmo** ângulo com os três eixos: $\cos\alpha = \frac{1}{\sqrt{3}}$, cerca de $54,7°$. Muita gente chuta 45°, e erra. 45° é a diagonal de **uma face**.

## Precisa de três?

Uma direção no espaço tem só **duas** liberdades: girar em volta e inclinar. Os três ângulos diretores carregam uma informação repetida, e é por isso que eles se amarram em uma equação. Latitude e longitude usam só dois. É a ideia das [coordenadas esféricas](/conceitos/coordenadas-cilindricas-e-esfericas). Os três têm a vantagem de tratar todos os eixos igual.

## Treine

**1.** Cossenos diretores de $(3, 4, 0)$.

> [!resposta] Ver a resposta
>
> $0,6$, $0,8$ e $0$: faz 90° com o eixo $z$, porque está deitado no chão.

**2.** Dois ângulos são 90°. E o terceiro?

> [!resposta] Ver a resposta
>
> O cosseno é $\pm 1$: 0° ou 180°. Está em cima do eixo.

**3.** Pode haver 45°, 45° e 90°?

> [!resposta] Ver a resposta
>
> $\frac{1}{2} + \frac{1}{2} + 0 = 1$. **Sim**: a direção $(1, 1, 0)$.
