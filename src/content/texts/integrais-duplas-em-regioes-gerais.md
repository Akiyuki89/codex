> [!definicao]
>
> Se a região não é um retângulo, os limites **de dentro** passam a ser **curvas**. Há dois jeitos de descrever:

$$
\text{I: } \int_a^b\int_{g(x)}^{h(x)} f\, dy\, dx \qquad\qquad \text{II: } \int_c^d\int_{p(y)}^{q(y)} f\, dx\, dy
$$

> [!analogia] A flecha que atravessa
>
> Atire uma flecha **de baixo para cima**, atravessando a região. Ela **entra** por uma curva e **sai** por outra. Essas duas curvas são os limites de $y$. Depois, deslize a flecha da esquerda para a direita: onde ela começa e deixa de acertar a região são os limites de $x$, que são números.

```figura
titulo: Deslize a flecha pela região
plano: -0.6 3 -0.8 5
altura: 300
controle: x 0 2 1.2 0.05
leitura: em x = {x}: entra em y = {x^2} e sai em y = {2*x}
entre lilas: 2*x x^2 0 2
curva verde: x^2 -0.6 2.2
curva lilas: 2*x -0.3 2.4
seta ambar: x -0.6 x 2*x+0.5
ponto verde: x x^2
ponto lilas: x 2*x
```

## O roteiro

**$\iint_R xy\, dA$, com $R$ entre $y = x^2$ e $y = 2x$.**

### 1. Desenhe

Cruzam em $x = 0$ e $x = 2$

### 2. Flecha para cima

Entra em $x^2$, sai em $2x$

### 3. Monte

$\int_0^2\int_{x^2}^{2x} xy\, dy\, dx$

### 4. Calcule

$\int_0^2 \left(2x^3 - \frac{x^5}{2}\right) dx = 8 - \frac{16}{3} = \frac{8}{3}$

## A mesma, deitada

Flecha da **esquerda para a direita**: entra na reta, $x = \frac{y}{2}$, e sai na parábola, $x = \sqrt{y}$. $y$ vai de 0 a 4:

$$
\int_0^4\int_{\frac{y}{2}}^{\sqrt{y}} xy\, dx\, dy = \frac{8}{3}
$$

## Qual tipo usar?

Olhe a flecha. Se, ao deslizar, ela **troca de curva** de entrada ou de saída no meio do caminho, esse tipo pede **duas** integrais. O outro pode pedir uma só.

**Triângulo de vértices $(0, 0)$, $(2, 0)$, $(1, 1)$.**

```figura
titulo: Em pé, troca de teto. Deitada, não.
plano: -0.4 2.4 -0.4 1.6
altura: igual
marcas: 1 1
poligono neutro: 0 0 2 0 1 1
passo: Em pé: antes de x = 1, o teto é um lado; depois, é outro.
segmento verde: 0.5 0 0.5 0.5
segmento lilas: 1.5 0 1.5 0.5
tracejado erro: 1 0 1 1
texto erro: 1 1.25 | troca aqui
passo: Deitada: sempre do lado esquerdo ao direito. Uma integral só.
segmento verde: 0.4 0.4 1.6 0.4
texto verde: 0.1 0.6 | x = y
texto verde: 2.05 0.55 | x = 2 − y
```

$$
\int_0^1\int_y^{2-y} f\, dx\, dy
$$

Uma integral, em vez de duas.

## Conferir o que montou

| Pergunta | Deve ser |
| --- | --- |
| limites de fora | **números** |
| limites de dentro | só a variável de fora |
| com $f = 1$ | a área certa |
| limite de baixo | menor que o de cima |

> [!nao] Pôr números em tudo
>
> $\int_0^2\int_0^4$ é o **retângulo** inteiro em volta da região, e não a região.

> [!nao] Variável de dentro no limite de fora
>
> $\int_0^{x}\int_0^2 f\, dy\, dx$ não faz sentido. O resultado final é um número: não pode sobrar letra.

> [!atencao] Furos e regiões partidas
>
> Um quadrado com um buraco: calcule o quadrado inteiro e **subtraia** o buraco.

## Volume entre duas superfícies

Teto menos chão, como em [área entre curvas](/conceitos/area-entre-curvas):

$$
V = \iint_R (\text{de cima} - \text{de baixo})\, dA
$$

## Indo mais fundo: a agulha que calcula pi

Um assoalho de tábuas de largura 1. Jogue uma agulha de comprimento 1, ao acaso. Qual a chance de ela cruzar uma linha entre as tábuas?

Duas coisas são sorteadas: a distância $d$ do centro até a linha mais próxima, de 0 a $\frac{1}{2}$, e o ângulo $\theta$, de 0 a $\pi$. O espaço de possibilidades é um **retângulo**, de área $\frac{\pi}{2}$. A agulha cruza quando $d \le \frac{1}{2}\operatorname{sen}\theta$: é uma **região** dentro dele, de área $\int_0^{\pi} \frac{1}{2}\operatorname{sen}\theta\, d\theta = 1$:

$$
P = \frac{1}{\pi/2} = \frac{2}{\pi} \approx 0,64
$$

Então jogue mil agulhas, conte as que cruzam e calcule $\frac{2 \cdot 1000}{\text{cruzamentos}}$: sai um $\pi$ aproximado. É a **agulha de Buffon**, do século XVIII. Probabilidade, no fundo, é medir regiões. E medir uma região jogando pontos ao acaso, hoje chamado método de **Monte Carlo**, é como se calculam integrais com centenas de variáveis, em que nenhum outro método dá conta.

## Treine

**1.** Monte $\iint_R f\, dA$ para o triângulo $(0, 0)$, $(3, 0)$, $(3, 3)$.

> [!resposta] Ver a resposta
>
> $\int_0^3\int_0^x f\, dy\, dx$.

**2.** Calcule $\int_0^1\int_0^{x^2} 6y\, dy\, dx$.

> [!resposta] Ver a resposta
>
> $\int_0^1 3x^4\, dx = \frac{3}{5}$.

**3.** Área entre $y = x$ e $y = x^3$, no primeiro quadrante, com integral dupla.

> [!resposta] Ver a resposta
>
> $\int_0^1\int_{x^3}^x 1\, dy\, dx = \frac{1}{4}$.
