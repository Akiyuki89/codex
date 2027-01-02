> [!definicao]
>
> O **gradiente** é o vetor formado pelas derivadas parciais:

$$
\nabla f = \left(\frac{\partial f}{\partial x},\; \frac{\partial f}{\partial y}\right)
$$

Ele aponta para a direção em que $f$ **cresce mais rápido**.

> [!analogia] A bússola do alpinista
>
> Imagine uma bússola que, em vez do norte, aponta para a **subida mais íngreme**. Em cada lugar da montanha ela aponta para um lado, e o ponteiro é mais **comprido** onde a subida é mais forte. No topo, o ponteiro some: não há para onde subir. Essa bússola é o gradiente.

```figura
titulo: Em cada ponto, a seta da subida mais íngreme
plano: -3.2 3.2 -2.4 2.4
altura: igual
passo: O mapa de um morro: as curvas de nível.
nivel neutro: 3-0.4*x^2-0.8*y^2 -1 0 1 2 2.7
passo: O gradiente em cada lugar: sempre para dentro, morro acima.
nivel neutro: 3-0.4*x^2-0.8*y^2 -1 0 1 2 2.7
campo verde: -0.8*x -1.6*y 0.8
passo: E sempre em ângulo reto com a curva de nível.
nivel neutro: 3-0.4*x^2-0.8*y^2 -1 0 1 2 2.7
seta ambar: 2 0.7746 1.2 0.155
segmento lilas: 1.38 1.574 2.62 -0.025
ponto ambar: 2 0.7746
```

## Usar

**$f(x, y) = x^2 + xy$, em $(1, 2)$.**

### 1. Parciais

$(2x + y,\; x)$

### 2. No ponto

$\nabla f = (4, 1)$

### 3. Tamanho

$\sqrt{16 + 1} = \sqrt{17} \approx 4,12$

### 4. Leia

Sobe mais na direção $(4, 1)$, com inclinação $4,12$

```conta
A conta, letra por letra
f_x = 2x + y = 2 \cdot 1 + 2 = 4 | em $x$: $x^2$ vira $2x$, e $xy$ vira $y$
f_y = 0 + x = 1 | em $y$: $x^2$ some, e $xy$ vira $x$
\nabla f(1, 2) = (4, 1) | junte as duas em um vetor
\lVert \nabla f \rVert = \sqrt{4^2 + 1^2} = \sqrt{17} \approx 4,12 | o tamanho, por Pitágoras
```

Compare com outras direções, no mesmo ponto: para o leste, $4 \cdot 1 + 1 \cdot 0 = 4$. Para o nordeste, $\frac{4 + 1}{\sqrt{2}} \approx 3,54$. Nenhuma passa de $4,12$.

## Por que aponta para a maior subida

A [derivada direcional](/conceitos/derivada-direcional) é um produto escalar:

```conta
Onde a inclinação é a maior possível
D_{\vec{u}} f = \nabla f \cdot \vec{u} | a inclinação na direção $\vec{u}$
= \lVert \nabla f \rVert \cdot \lVert \vec{u} \rVert \cdot \cos\theta | produto escalar: tamanho, tamanho e cosseno do ângulo entre os dois
= \lVert \nabla f \rVert \cos\theta | $\vec{u}$ mede 1 e some da conta
-1 \le \cos\theta \le 1 | o cosseno nunca passa de 1
\theta = 0 \Rightarrow D_{\vec{u}} f = \lVert \nabla f \rVert | o máximo acontece andando **na direção** do gradiente
```

| Direção | $\cos\theta$ | Inclinação |
| --- | --- | --- |
| do gradiente | $1$ | $\lVert \nabla f \rVert$ |
| perpendicular | $0$ | zero |
| oposta | $-1$ | $-\lVert \nabla f \rVert$ |

As três frases saem da mesma fórmula.

## Perpendicular às curvas de nível

Andando em cima de uma curva de nível, a altura não muda: inclinação **zero**.

```conta
A prova, com a regra da cadeia
f(x(t),\, y(t)) = k | ande pela curva de nível: a altura é sempre $k$
f_x \cdot x'(t) + f_y \cdot y'(t) = 0 | derive em $t$: cadeia à esquerda, constante à direita
\nabla f \cdot \vec{r}\,'(t) = 0 | é o produto escalar do gradiente com a velocidade
\nabla f \perp \vec{r}\,' | produto escalar zero: 90 graus
```

Com números, no círculo $x^2 + y^2 = 25$, no ponto $(3, 4)$: o gradiente é $(6, 8)$, e andar no círculo é ir para $(-4, 3)$. Conta: $6 \cdot (-4) + 8 \cdot 3 = -24 + 24 = 0$.

Logo, o gradiente **fura** as curvas de nível em ângulo reto.

É por isso que a água da chuva desce cortando as linhas do mapa de frente.

Com três variáveis, o gradiente de $F$ é perpendicular à **superfície** de nível $F = k$. É o jeito rápido de achar [planos tangentes](/conceitos/plano-tangente).

> [!nao] Achar que ele sai do chão
>
> O gradiente de $f(x, y)$ é um vetor **no mapa**, com duas coordenadas. Ele diz para que lado andar. Não é uma seta colada na montanha, apontando para o céu.

## Propriedades

| Regra | Fórmula |
| --- | --- |
| soma | $\nabla(f + g) = \nabla f + \nabla g$ |
| múltiplo | $\nabla(kf) = k\nabla f$ |
| produto | $\nabla(fg) = f\nabla g + g\nabla f$ |

$$
\nabla\left(\frac{f}{g}\right) = \frac{g\nabla f - f\nabla g}{g^2}
$$

São as [regras de derivação](/conceitos/propriedades-das-derivadas), em versão vetor.

```conta
A regra do produto, testada com $f = x$ e $g = xy$
f\nabla g + g\nabla f = x\,(y,\; x) + xy\,(1,\; 0) | $\nabla g = (y, x)$ e $\nabla f = (1, 0)$
= (xy + xy,\; x^2 + 0) = (2xy,\; x^2) | multiplique e some casa por casa
\nabla(fg) = \nabla(x^2 y) = (2xy,\; x^2) | direto: o produto é $x^2 y$, e dá o mesmo
```

## O gradiente zero

$\nabla f = (0, 0)$: o plano tangente é horizontal. Pode ser um topo, um vale ou uma [sela](/conceitos/pontos-criticos-em-varias-variaveis). É o “$f' = 0$” de várias variáveis.

> [!atencao] Não é o caminho até o topo
>
> O gradiente dá a melhor direção **daqui**. Seguindo-o, você sobe o morro mais próximo, por um caminho que pode ser curvo, e que pode não levar ao pico mais alto.

## Indo mais fundo: como o calor, o cheiro e as aves se movem

A natureza segue gradientes. O **calor** vai do quente para o frio, na direção $-\nabla T$, tanto mais rápido quanto maior o gradiente: é a lei de Fourier. O **perfume** se espalha de onde há mais para onde há menos, em $-\nabla c$: a lei de Fick. A **força da gravidade** é $-\nabla$ da energia: por isso as coisas caem na direção mais íngreme.

Uma bactéria não enxerga a comida. Ela nada um pouco, compara a concentração de açúcar com a de instantes atrás e, se melhorou, continua. Se piorou, vira ao acaso. Está **estimando um gradiente**, sem cérebro nenhum. Uma única ideia, o vetor das derivadas parciais, descreve o calor, os cheiros, os planetas e o café da manhã de uma bactéria.

## Treine

**1.** Gradiente de $x^2 y^3$ em $(1, 1)$.

> [!resposta] Ver a resposta
>
> $f_x = 2xy^3$ e $f_y = 3x^2y^2$.
>
> Em $(1, 1)$: $2 \cdot 1 \cdot 1 = 2$ e $3 \cdot 1 \cdot 1 = 3$.
>
> **$(2, 3)$**.

**2.** Se $\nabla f = (3, -4)$, qual é a maior inclinação? E em que direção ela é zero?

> [!resposta] Ver a resposta
>
> A maior inclinação é o tamanho: $\sqrt{3^2 + (-4)^2} = \sqrt{25}$ = **5**.
>
> Zero é nas perpendiculares. Troque a ordem e um sinal: $(4, 3)$.
>
> Confira: $3 \cdot 4 + (-4) \cdot 3 = 0$. Serve **$(4, 3)$** ou o oposto, **$(-4, -3)$**.

**3.** Vetor perpendicular ao círculo $x^2 + y^2 = 25$ em $(3, 4)$.

> [!resposta] Ver a resposta
>
> O círculo é uma curva de nível de $f = x^2 + y^2$, e $\nabla f = (2x, 2y)$.
>
> Em $(3, 4)$: **$(6, 8)$**.
>
> É o dobro de $(3, 4)$: aponta na direção do raio, para fora.
