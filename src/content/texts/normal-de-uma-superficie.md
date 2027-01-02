> [!definicao]
>
> A **normal** de uma face é o vetor perpendicular a ela, de tamanho 1. Para um triângulo $ABC$:

$$
\vec{n} = \overrightarrow{AB} \times \overrightarrow{AC} \qquad \hat{n} = \frac{\vec{n}}{\lVert \vec{n} \rVert}
$$

> [!analogia] O girassol e a sombra
>
> O girassol virado para o Sol recebe luz cheia. O que está de lado recebe pouco. O que está de costas, nada. Não importa a **posição** dele no campo, só para onde **olha**. A normal é o nariz do girassol. Cada triângulo de um jogo tem um.

```figura
titulo: Quanto a face olha para a luz
plano: -3.6 3.8 -2 4.2
altura: igual
eixos: nenhum
controle: g -90 90 30 5
leitura: ângulo {abs(g)}°   claridade = {100*cos(g*pi/180)}%
seta3 ambar: 0 0 3.8 0 0 2.4 | luz
superficie3 verde: u v*cos(g*pi/180) v*sen(g*pi/180) -1.3 1.3 -1.5 1.5
seta3 lilas: 0 0 0 0 -2*sen(g*pi/180) 2*cos(g*pi/180) | n
```

## Passo a passo

**Triângulo $A = (0, 0, 0)$, $B = (2, 0, 0)$, $C = (0, 2, 1)$. Luz vindo de cima.**

### 1. Produto vetorial

$(2, 0, 0) \times (0, 2, 1) = (0, -2, 4)$

### 2. Normalize

$\frac{(0, -1, 2)}{\sqrt{5}}$

### 3. Direção da luz

$\hat{l} = (0, 0, 1)$

### 4. Claridade

$\hat{n} \cdot \hat{l} = \frac{2}{\sqrt{5}} \approx 0,89$

A face recebe **89%** da luz.

```conta
Os passos 1 e 2, abertos
(2, 0, 0) \times (0, 2, 1) | os dois lados que saem de $A$
= (0 \cdot 1 - 0 \cdot 2,\; -(2 \cdot 1 - 0),\; 2 \cdot 2 - 0) | tampe cada coluna
= (0, -2, 4) | a normal, ainda sem medir 1
\sqrt{0 + 4 + 16} = \sqrt{20} = 2\sqrt{5} | o tamanho
\hat{n} = \frac{(0, -2, 4)}{2\sqrt{5}} = \frac{(0, -1, 2)}{\sqrt{5}} | divida: agora mede 1
\hat{n} \cdot (0, 0, 1) = \frac{2}{\sqrt{5}} \approx 0,89 | a claridade é a terceira componente
```

## Por que o cosseno

Um facho de luz de frente ilumina um círculo pequeno e forte. Inclinado, o mesmo facho se espalha em uma mancha **maior**, e cada pedaço recebe menos. A conta desse espalhamento dá o cosseno do ângulo. Chama-se **lei de Lambert**, e é o motivo de o Sol do fim da tarde queimar menos.

```conta
A conta do espalhamento
\text{largura do facho} = L | medida de frente, em ângulo reto
L = M\cos\theta | $M$ é a mancha na face; o facho é a sombra dela de frente
M = \frac{L}{\cos\theta} | isole: inclinou, a mancha cresce
\text{luz por pedaço} = \frac{\text{luz}}{M} = \frac{\text{luz}}{L}\cos\theta | a mesma luz, dividida por mais chão
\theta = 60°: \quad M = 2L | mancha dobrada, **metade** da claridade
```

$$
\text{claridade} = \max(0,\; \hat{n} \cdot \hat{l})
$$

O $\max$ evita luz negativa: quem está de costas fica em **zero**.

> [!nao] Normalize os dois
>
> Se $\vec{n}$ tiver tamanho 4, a face fica quatro vezes mais clara do que devia. O produto escalar só é um cosseno quando os dois vetores medem 1.

## De frente ou de costas

A ordem dos vértices decide para que lado a normal aponta. A combinação mais usada: visto **de fora**, o triângulo roda no sentido contrário ao do relógio.

Seja $\vec{w}$ a seta da face até o olho. Se $\vec{n} \cdot \vec{w} < 0$, a face está **de costas** e nem precisa ser desenhada. Em um objeto fechado, isso descarta cerca de **metade** dos triângulos, com uma conta cada. Um modelo que aparece “com buracos” quase sempre tem triângulos com a ordem trocada.

```conta
Duas faces e um olho em $(0, 0, 10)$
\vec{w} = (0, 0, 10) - (0, 0, 0) = (0, 0, 10) | da face, na origem, até o olho
(0, -1, 2) \cdot (0, 0, 10) = 20 | positivo: de frente, desenhe
(0, 1, -2) \cdot (0, 0, 10) = -20 | negativo: **de costas**, pule
```

## Parecer liso sem ser

Uma bola de 500 triângulos tem cantos. Se cada face usa a sua normal, veem-se as facetas. O truque: guardar uma normal em cada **vértice**, a média das faces vizinhas, e misturá-las suavemente por dentro do triângulo. A luz muda aos poucos, e o olho vê uma curva. A silhueta continua poligonal: repare na borda da próxima bola que você vir em um jogo antigo.

## Superfícies com fórmula

Sem triângulos, há dois caminhos:

- **Equação $F(x, y, z) = 0$:** a normal é o [gradiente](/conceitos/gradiente-de-uma-funcao). Para a esfera $x^2 + y^2 + z^2 = r^2$, dá $(2x, 2y, 2z)$: a direção do raio.
- **Paramétrica:** a normal é $\vec{r}_u \times \vec{r}_v$, como nas [superfícies paramétricas](/conceitos/superficies-parametricas).

A primeira, com números:

```conta
Conferir em um ponto da esfera de raio 3
x^2 + y^2 + z^2 = 9 \quad\text{em}\quad (1, 2, 2) | $1 + 4 + 4 = 9$: está nela
(2x, 2y, 2z) = (2, 4, 4) | o gradiente ali
\sqrt{4 + 16 + 16} = 6 | o tamanho
\hat{n} = \left(\tfrac{1}{3}, \tfrac{2}{3}, \tfrac{2}{3}\right) | o ponto dividido pelo raio: aponta para fora
```

> [!atencao] Esticar estraga a normal
>
> Achate uma bola na vertical. Se você achatar as normais junto, elas deixam de ser perpendiculares. As normais se transformam ao **contrário**: onde a superfície encolhe, a normal cresce. Em matrizes, usa-se a [inversa](/conceitos/matriz-inversa) da [transposta](/conceitos/matriz-transposta).

## O espelho

A luz que bate com direção $\vec{d}$ sai em

$$
\vec{r} = \vec{d} - 2(\vec{d} \cdot \hat{n})\,\hat{n}
$$

É “inverta a parte que vai contra a face e deixe o resto”.

```conta
De onde vem a fórmula
\vec{d} = \vec{p} + \vec{q} | $\vec{p}$ é a parte ao longo da normal, $\vec{q}$ é a deitada
\vec{p} = (\vec{d} \cdot \hat{n})\,\hat{n} | a projeção em um vetor de tamanho 1
\vec{r} = -\vec{p} + \vec{q} | o espelho inverte só a parte que bate de frente
\vec{r} = \vec{d} - 2\vec{p} | porque $\vec{q} = \vec{d} - \vec{p}$
\vec{r} = \vec{d} - 2(\vec{d} \cdot \hat{n})\,\hat{n} | troque o $\vec{p}$
```

**Uma bola descendo, $\vec{d} = (3, 0, -2)$, no chão, $\hat{n} = (0, 0, 1)$:**

```conta
O quique
\vec{d} \cdot \hat{n} = 0 + 0 - 2 = -2 | negativo: vai contra a face
\vec{r} = (3, 0, -2) - 2(-2)(0, 0, 1) | ponha na fórmula
\vec{r} = (3, 0, -2) + (0, 0, 4) | menos com menos dá mais
\vec{r} = (3, 0, 2) | quicou: só a altura mudou de sinal
```

## Treine

**1.** Normal unitária do chão.

> [!resposta] Ver a resposta
>
> O chão é o plano $z = 0$, e a normal aponta para cima.
>
> $(0, 0, 1)$, de tamanho 1. A oposta, $(0, 0, -1)$, também serve.

**2.** Normal a 60° da luz. Quanta claridade?

> [!resposta] Ver a resposta
>
> Claridade $= \hat{n} \cdot \hat{l} = 1 \cdot 1 \cdot \cos 60°$.
>
> $= 0,5$: **50%**.

**3.** Reflita $\vec{d} = (1, -1, 0)$ em uma parede de normal $(0, 1, 0)$.

> [!resposta] Ver a resposta
>
> $\vec{d} \cdot \hat{n} = 0 - 1 + 0 = -1$.
>
> $\vec{r} = (1, -1, 0) - 2(-1)(0, 1, 0)$.
>
> $\vec{r} = (1, -1, 0) + (0, 2, 0) = (1, 1, 0)$.
