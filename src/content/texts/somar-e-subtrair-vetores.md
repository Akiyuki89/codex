> [!definicao]
>
> Para **somar** vetores, some as componentes uma a uma. Para **subtrair**, subtraia:

$$
(a, b) + (c, d) = (a + c,\; b + d) \qquad (a, b) - (c, d) = (a - c,\; b - d)
$$

> [!analogia] O barco e a correnteza
>
> O barco rema para a outra margem. O rio, sem pedir licença, empurra para baixo. O barco não escolhe um dos dois: faz **os dois ao mesmo tempo** e chega em diagonal. O caminho que ele percorre de verdade é a soma dos dois empurrões.

```figura
titulo: Encaixe a cauda de um na ponta do outro
plano: -0.6 7.4 -0.6 5.4
altura: igual
passo: O primeiro vetor: u = (4, 1).
seta verde: 0 0 4 1 | u @ 3 1.2
passo: Comece o segundo na ponta do primeiro: v = (2, 3).
seta verde: 0 0 4 1 | u @ 3 1.2
seta lilas: 4 1 6 4 | v @ 5.5 2.4
passo: A soma vai do começo ao fim: (6, 4).
seta verde: 0 0 4 1 | u @ 3 1.2
seta lilas: 4 1 6 4 | v @ 5.5 2.4
seta ambar: 0 0 6 4 | u + v @ 2.6 2.4
passo: Na outra ordem, chega ao mesmo lugar: é um paralelogramo.
seta verde: 0 0 4 1 | u @ 3 1.2
seta lilas: 4 1 6 4 | v @ 5.5 2.4
seta lilas: 0 0 2 3
seta verde: 2 3 6 4
seta ambar: 0 0 6 4
```

## Passo a passo

**$\vec{u} = (5, -2)$ e $\vec{v} = (-3, 6)$.**

### 1. Some os x

$5 + (-3) = 2$

### 2. Some os y

$-2 + 6 = 4$

### 3. A soma

$\vec{u} + \vec{v} = (2, 4)$

### 4. A diferença

$\vec{u} - \vec{v} = (8, -8)$

## Por que se soma componente com componente

Escreva cada seta como uma receita de passos: $\vec{i}$ é um passo para a direita, e $\vec{j}$, um para cima.

```conta
Juntar os dois passeios
(a, b) = a\vec{i} + b\vec{j} | a primeira seta: $a$ passos de lado, $b$ para cima
(c, d) = c\vec{i} + d\vec{j} | a segunda seta, do mesmo jeito
a\vec{i} + b\vec{j} + c\vec{i} + d\vec{j} | faça uma e depois a outra
= (a + c)\vec{i} + (b + d)\vec{j} | junte os passos de lado entre si, e os de subir entre si
= (a + c,\; b + d) | escreva de volta como par
```

Ande de verdade, saindo de $(0, 0)$, com $\vec{u} = (5, -2)$ e $\vec{v} = (-3, 6)$: o primeiro passo leva a $(5, -2)$, e o segundo leva de lá a $(5 - 3,\; -2 + 6) = (2, 4)$. É a soma.

## Dois desenhos, uma conta

- **Ponta com cauda:** encaixe um depois do outro. Bom para muitos vetores: siga a fila até o fim.
- **Paralelogramo:** ponha os dois saindo do mesmo lugar e complete a figura. A soma é a diagonal. Bom para forças puxando o mesmo objeto.

O resultado se chama vetor **resultante**: uma seta só, que faz sozinha o serviço de todas.

## Subtrair no desenho

A diferença é a seta que **falta** para ir de um até o outro.

```figura
titulo: u − v vai da ponta de v até a ponta de u
plano: -0.6 6.8 -0.6 5
altura: igual
seta verde: 0 0 5 2 | u @ 3 0.75
seta lilas: 0 0 2 4 | v @ 0.6 2.4
seta ambar: 2 4 5 2 | u − v @ 4.2 3.6
```

Como lembrar o sentido? Pergunte: “$\vec{v}$ mais o quê dá $\vec{u}$?”. Se a resposta se soma a $\vec{v}$, ela **começa** na ponta de $\vec{v}$.

```conta
A diferença é o que falta
\vec{v} + \vec{x} = \vec{u} | $\vec{x}$ é a seta que, somada a $\vec{v}$, chega na ponta de $\vec{u}$
\vec{x} = \vec{u} - \vec{v} | passe $\vec{v}$ para o outro lado
\vec{x} = (5, -2) - (-3, 6) | com os números do passo a passo
\vec{x} = (5 + 3,\; -2 - 6) = (8, -8) | menos com menos dá mais
(-3, 6) + (8, -8) = (5, -2) | confira: de $\vec{v}$, a seta leva até $\vec{u}$
```

É daí que sai a fórmula do [vetor entre dois pontos](/conceitos/componentes-de-um-vetor): $\overrightarrow{AB} = B - A$.

> [!nao] As duas diagonais
>
> No paralelogramo de $\vec{u}$ e $\vec{v}$, uma diagonal é a **soma** e a outra é a **diferença**. A soma é a que sai do canto de onde os dois partem.

## O tamanho da soma

Some primeiro, meça depois:

$$
\lVert \vec{u} + \vec{v} \rVert \neq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert
$$

Com $\vec{u} = (4, 0)$ e $\vec{v} = (0, 3)$, a soma é $(4, 3)$, de tamanho 5, e não 7. Só dá 7 se os dois apontarem para o mesmo lado. E dá 1 se forem opostos. O tamanho da soma fica sempre **entre 1 e 7**.

```conta
O tamanho da soma, em três situações
(4, 0) + (3, 0) = (7, 0) \;\to\; 7 | mesmo lado: os tamanhos 4 e 3 se somam
(4, 0) + (0, 3) = (4, 3) \;\to\; \sqrt{16 + 9} = 5 | em ângulo reto: Pitágoras
(4, 0) + (-3, 0) = (1, 0) \;\to\; 1 | lados opostos: um desconta do outro
```

## Um problema de verdade

**Um avião voa a 800 km/h para o leste. O vento sopra a 60 km/h para o norte. Qual é a velocidade em relação ao chão?**

$$
(800, 0) + (0, 60) = (800, 60)
$$

```conta
Rapidez e desvio
\sqrt{800^2 + 60^2} | o tamanho da seta, por Pitágoras
= \sqrt{640000 + 3600} | os dois quadrados
= \sqrt{643600} \approx 802 | a rapidez no chão, em km/h
\operatorname{tg}\theta = \frac{60}{800} = 0,075 | desvio: o que foi para o norte dividido pelo que foi para o leste
\theta = \arctan(0,075) \approx 4,3° | o ângulo que tem essa tangente
```

Parece pouco. Em uma hora, são **60 km** fora da rota. Por isso o piloto aponta o nariz um pouco contra o vento.

> [!sim] Vários de uma vez
>
> Forças $(3, 0)$, $(-1, 4)$ e $(-2, -4)$: a soma é $(0, 0)$. Encaixadas em fila, elas voltam ao começo. O objeto **não sai do lugar**: está em equilíbrio.

## Treine

**1.** $(2, 7) + (-5, 1)$.

> [!resposta] Ver a resposta
>
> $x$: $2 + (-5) = -3$.
>
> $y$: $7 + 1 = 8$.
>
> A soma é **$(-3, 8)$**.

**2.** $(4, -1) - (6, -3)$.

> [!resposta] Ver a resposta
>
> $x$: $4 - 6 = -2$.
>
> $y$: $-1 - (-3) = -1 + 3 = 2$.
>
> A diferença é **$(-2, 2)$**.

**3.** Dois cavalos puxam com $(30, 10)$ e $(20, -10)$. Qual é a resultante?

> [!resposta] Ver a resposta
>
> $x$: $30 + 20 = 50$.
>
> $y$: $10 + (-10) = 0$.
>
> **$(50, 0)$**: os desvios para os lados se cancelam e o carro vai reto.
