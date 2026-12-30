> [!definicao]
>
> No método das **cascas**, o sólido é feito de tubos finos, um dentro do outro. Cada tubo tem volume $2\pi \cdot \text{raio} \cdot \text{altura} \cdot \text{espessura}$:

$$
V = 2\pi\int_a^b \lilas{x} \cdot \verde{f(x)}\, dx
$$

> [!analogia] A cebola e o rótulo da lata
>
> Uma cebola é feita de camadas, uma em volta da outra. Tire uma casca, corte-a de alto a baixo e **abra**, como quem descola o rótulo de uma lata. Vira um retângulo: o comprimento é a volta, $2\pi r$. A altura é a da casca. O volume da cebola é a soma de todos esses rótulos.

```figura
titulo: Uma casca, fechada e aberta
plano: -3.4 3.4 -2.4 3.4
altura: 290
eixos: nenhum
vista: 30 25
passo: Um tubo fino, de raio r e altura h.
superficie3 lilas: 1.6*cos(u) 1.6*sen(u) v 0 2*pi 0 2
curva3 verde: 1.6*cos(t) 1.6*sen(t) 2 0 2*pi
segmento3 ambar: 0 0 2 1.6 0 2 | r @ -0.4 2.15
passo: Corte e abra: um retângulo de 2πr por h.
retangulo verde: -3 -1 6 2 | 2πr · h
texto ambar: 0 -1.5 | 2πr
texto lilas: -3.2 0 | h
```

## O roteiro

**Gire a região embaixo de $y = 2x - x^2$, de 0 a 2, em torno do eixo $y$.**

```figura
titulo: Uma tirinha em pé vira uma casca
plano: -2.4 2.4 -0.5 1.7
altura: 240
curva verde: 2*x-x^2 0 2
area verde: 2*x-x^2 0 2
passo: A tirinha em x, com altura f(x).
retangulo ambar: 0.6 0 0.12 0.89 | f(x) @ 1.05 1.25
segmento lilas: 0 0.3 0.6 0.3 | x @ 0.3 0.45
passo: Girando em torno do eixo y, ela dá a volta: um tubo.
curva neutro: -2*x-x^2 -2 0
retangulo ambar: 0.6 0 0.12 0.89
retangulo ambar: -0.72 0 0.12 0.89
parametrica ambar: 0.66*cos(t) 0.89+0.12*sen(t) 0 2*pi
```

### 1. Raio da casca

$x$, a distância até o eixo

### 2. Altura

$2x - x^2$

### 3. Monte

$2\pi\int_0^2 x(2x - x^2)\, dx$

### 4. Integre

$2\pi\left[\frac{2x^3}{3} - \frac{x^4}{4}\right]_0^2 = \frac{8\pi}{3}$

Com discos, seria preciso isolar $x$ em $y = 2x - x^2$, com Bhaskara, e lidar com um anel. As cascas evitam tudo isso.

## Disco ou casca?

| A tirinha está | Vira | Use |
| --- | --- | --- |
| **perpendicular** ao eixo | disco ou anel | $\pi r^2$ |
| **paralela** ao eixo | casca | $2\pi r h$ |

Um guia rápido, para funções $y = f(x)$:

- gira em torno do eixo **$x$**: comece por **discos**;
- gira em torno do eixo **$y$**: comece por **cascas**.

Se a conta ficar feia, tente o outro. O resultado tem de ser o mesmo, e isso serve de **prova**.

## A prova dos dois métodos

**Região embaixo de $y = x^2$, de 0 a 2, em torno do eixo $y$.**

**Cascas:** $2\pi\int_0^2 x \cdot x^2\, dx = 2\pi \cdot 4 = 8\pi$.

**Anéis**, em $y$ de 0 a 4: fora, raio 2. Dentro, $\sqrt{y}$.

$$
\pi\int_0^4 (4 - y)\, dy = \pi(16 - 8) = 8\pi
$$

## Entre duas curvas e outros eixos

- **Altura:** de cima menos de baixo.
- **Eixo $x = k$:** o raio é $\lvert x - k \rvert$.

**A mesma região, em torno da reta $x = 3$:**

$$
2\pi\int_0^2 (3 - x) \cdot x^2\, dx = 2\pi(8 - 4) = 8\pi
$$

Deu igual por coincidência. Não conte com isso.

> [!nao] Trocar raio por altura
>
> O raio é a distância da tirinha ao **eixo**. A altura é o tamanho da **tirinha**. Faça o desenho e escreva os dois nele.

> [!nao] Pôr π em vez de 2π
>
> Na casca é a **volta** do círculo, $2\pi r$. No disco é a **área**, $\pi r^2$. Os dois têm “π e r”, e é aí que se confunde.

## Indo mais fundo: a área do círculo por cascas

Use a mesma ideia em duas dimensões. Um disco é feito de anéis finos, como o tronco de uma árvore. Cada anel, aberto, é uma tira de comprimento $2\pi r$. Empilhe as tiras, da menor à maior: forma-se um **triângulo**, de base $2\pi R$ e altura $R$.

$$
A = \int_0^R 2\pi r\, dr = \pi R^2
$$

E leia ao contrário: a derivada da **área** do círculo é o **comprimento** dele, $(\pi r^2)' = 2\pi r$. Com a esfera acontece o mesmo: $\left(\frac{4}{3}\pi r^3\right)' = 4\pi r^2$, a área da superfície. Faz sentido: ao crescer um tiquinho, o volume ganha uma **casca**. Muita gente decora essas quatro fórmulas sem perceber que são duas, e as derivadas delas.

## Treine

**1.** Gire a região embaixo de $y = x$, de 0 a 3, em torno do eixo $y$, com cascas.

> [!resposta] Ver a resposta
>
> $2\pi\int_0^3 x^2\, dx = 18\pi$.

**2.** Gire a região embaixo de $y = \frac{1}{x}$, de 1 a 4, em torno do eixo $y$.

> [!resposta] Ver a resposta
>
> $2\pi\int_1^4 1\, dx = 6\pi$.

**3.** Tirinhas deitadas, girando em torno do eixo $x$. Disco ou casca?

> [!resposta] Ver a resposta
>
> Paralelas ao eixo: **casca**, com $dy$.
