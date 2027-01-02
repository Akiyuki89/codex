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

Resultado: $\frac{8}{3}$

```conta
Onde as curvas se cruzam
x^2 = 2x | no cruzamento, as duas alturas são iguais
x^2 - 2x = 0 \Rightarrow x(x - 2) = 0 | tudo de um lado, $x$ em evidência
x = 0 \quad \text{ou} \quad x = 2 | os limites de fora
x = 1: \; 2 \cdot 1 > 1^2 | no meio, a reta está por cima
```

```conta
A de dentro: em $y$, com $x$ parado
\int_{x^2}^{2x} xy\, dy = \left[\frac{xy^2}{2}\right]_{y=x^2}^{y=2x} | o $x$ multiplica; $y$ vira $\frac{y^2}{2}$
= \frac{x(2x)^2}{2} - \frac{x(x^2)^2}{2} | troque $y$ pela **curva** de cima e depois pela de baixo
= \frac{4x^3}{2} - \frac{x^5}{2} = 2x^3 - \frac{x^5}{2} | $(2x)^2 = 4x^2$ e $(x^2)^2 = x^4$; junte o $x$ da frente
```

```conta
A de fora: em $x$
\int_0^2 \left(2x^3 - \frac{x^5}{2}\right) dx = \left[\frac{x^4}{2} - \frac{x^6}{12}\right]_0^2 | some 1 ao expoente e divida
= \frac{16}{2} - \frac{64}{12} | em 0, tudo é zero
= 8 - \frac{16}{3} = \frac{24 - 16}{3} = \frac{8}{3} | mesmo denominador
```

## A mesma, deitada

Flecha da **esquerda para a direita**: entra na reta, $x = \frac{y}{2}$, e sai na parábola, $x = \sqrt{y}$. $y$ vai de 0 a 4:

```conta
A conta com a flecha deitada
y = 2x \Rightarrow x = \frac{y}{2} \qquad y = x^2 \Rightarrow x = \sqrt{y} | isole o $x$ em cada curva
\int_{y/2}^{\sqrt{y}} xy\, dx = \left[\frac{x^2 y}{2}\right]_{x=y/2}^{x=\sqrt{y}} | agora o $y$ é o número
= \frac{y \cdot y}{2} - \frac{y}{2} \cdot \frac{y^2}{4} = \frac{y^2}{2} - \frac{y^3}{8} | $(\sqrt{y})^2 = y$ e $\left(\frac{y}{2}\right)^2 = \frac{y^2}{4}$
\int_0^4 \left(\frac{y^2}{2} - \frac{y^3}{8}\right) dy = \left[\frac{y^3}{6} - \frac{y^4}{32}\right]_0^4 | a de fora
= \frac{64}{6} - \frac{256}{32} = \frac{32}{3} - 8 = \frac{8}{3} | o mesmo valor, por outro caminho
```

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

Uma integral, em vez de duas. Com $f = 1$, as duas contas têm de dar a área do triângulo, $\frac{2 \cdot 1}{2} = 1$:

```conta
Conferir com $f = 1$
\int_0^1\int_y^{2-y} 1\, dx\, dy = \int_0^1 (2 - 2y)\, dy | o comprimento da flecha: $(2 - y) - y$
= \big[2y - y^2\big]_0^1 = 2 - 1 = 1 | deitada: uma integral, área 1
\int_0^1 x\, dx + \int_1^2 (2 - x)\, dx | em pé: o teto é $y = x$ e depois $y = 2 - x$
= \frac{1}{2} + \frac{1}{2} = 1 | duas integrais, a mesma área
```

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

```conta
Entre $z = 4$ e $z = x + y$, sobre o quadrado $[0, 1] \times [0, 2]$
\text{altura} = 4 - (x + y) = 4 - x - y | teto menos chão; no quadrado, $x + y$ não passa de 3
\int_0^2 (4 - x - y)\, dy = \left[4y - xy - \frac{y^2}{2}\right]_{y=0}^{y=2} | a de dentro, com $x$ parado
= 8 - 2x - 2 = 6 - 2x | em $y = 0$ tudo zera
\int_0^1 (6 - 2x)\, dx = \big[6x - x^2\big]_0^1 | a de fora
= 6 - 1 = 5 | o volume
```

## Indo mais fundo: a agulha que calcula pi

Um assoalho de tábuas de largura 1. Jogue uma agulha de comprimento 1, ao acaso. Qual a chance de ela cruzar uma linha entre as tábuas?

Duas coisas são sorteadas: a distância $d$ do centro até a linha mais próxima, de 0 a $\frac{1}{2}$, e o ângulo $\theta$, de 0 a $\pi$. O espaço de possibilidades é um **retângulo**, de área $\frac{\pi}{2}$. A agulha cruza quando $d \le \frac{1}{2}\operatorname{sen}\theta$: é uma **região** dentro dele, que se mede com uma integral:

```conta
A chance de cruzar a linha
\text{área boa} = \int_0^{\pi} \frac{\operatorname{sen}\theta}{2}\, d\theta | para cada ângulo, $d$ vai de 0 a $\frac{1}{2}\operatorname{sen}\theta$
= \left[-\frac{\cos\theta}{2}\right]_0^{\pi} = \frac{1}{2} + \frac{1}{2} = 1 | $\cos\pi = -1$ e $\cos 0 = 1$
P = \frac{\text{área boa}}{\text{área total}} = \frac{1}{\pi/2} | o retângulo tem lados $\frac{1}{2}$ e $\pi$
P = \frac{2}{\pi} \approx 0,64 | dividir por $\frac{\pi}{2}$ é multiplicar por $\frac{2}{\pi}$
```

Então jogue mil agulhas, conte as que cruzam e calcule $\frac{2 \cdot 1000}{\text{cruzamentos}}$: sai um $\pi$ aproximado. É a **agulha de Buffon**, do século XVIII. Probabilidade, no fundo, é medir regiões. E medir uma região jogando pontos ao acaso, hoje chamado método de **Monte Carlo**, é como se calculam integrais com centenas de variáveis, em que nenhum outro método dá conta.

## Treine

**1.** Monte $\iint_R f\, dA$ para o triângulo $(0, 0)$, $(3, 0)$, $(3, 3)$.

> [!resposta] Ver a resposta
>
> O chão é $y = 0$. O teto é a reta de $(0, 0)$ a $(3, 3)$: $y = x$. O $x$ vai de 0 a 3.
>
> $$
> \int_0^3\int_0^x f\, dy\, dx
> $$
>
> Teste com $f = 1$: $\int_0^3 x\, dx = \frac{9}{2}$, a área do triângulo, $\frac{3 \cdot 3}{2}$.

**2.** Calcule $\int_0^1\int_0^{x^2} 6y\, dy\, dx$.

> [!resposta] Ver a resposta
>
> De dentro: $\big[3y^2\big]_0^{x^2} = 3(x^2)^2 = 3x^4$.
>
> De fora: $\int_0^1 3x^4\, dx = \left[\frac{3x^5}{5}\right]_0^1$ = **$\frac{3}{5}$**.

**3.** Área entre $y = x$ e $y = x^3$, no primeiro quadrante, com integral dupla.

> [!resposta] Ver a resposta
>
> Cruzam em $x = x^3$: $x = 0$ e $x = 1$. No meio, em $x = 0,5$, a reta está acima: $0,5 > 0,125$.
>
> $$
> \int_0^1\int_{x^3}^x 1\, dy\, dx = \int_0^1 (x - x^3)\, dx
> $$
>
> $\left[\frac{x^2}{2} - \frac{x^4}{4}\right]_0^1 = \frac{1}{2} - \frac{1}{4}$ = **$\frac{1}{4}$**.
