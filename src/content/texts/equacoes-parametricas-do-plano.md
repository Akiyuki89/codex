> [!definicao]
>
> O plano por $P_0$ com as direções $\vec{u}$ e $\vec{v}$ (não paralelas) é

$$
P = P_0 + s\,\vec{u} + t\,\vec{v}
$$

com $s$ e $t$ quaisquer.

> [!analogia] O passeio de quarteirões
>
> Estou em uma esquina. Posso andar $s$ quadras pela avenida e $t$ quadras pela rua. Com esses dois números chego a **qualquer** lugar da cidade plana. A [reta](/conceitos/equacoes-parametricas-da-reta) tem um número, o plano tem dois. É isso que “ter duas dimensões” quer dizer.

```conta
De onde vem
\overrightarrow{P_0P} \text{ deitado no plano} | $P$ é um ponto qualquer do plano
\overrightarrow{P_0P} = s\,\vec{u} + t\,\vec{v} | duas setas não paralelas alcançam qualquer seta do plano
P - P_0 = s\,\vec{u} + t\,\vec{v} | chegada menos saída
P = P_0 + s\,\vec{u} + t\,\vec{v} | passe o $P_0$
```

```figura
titulo: Dois botões, qualquer ponto do plano
plano: -3.6 4 -2.4 3.4
altura: igual
eixos: nenhum
vista: 35 25
controle: s -1 2 1 0.25
controle: t -1 2 1.5 0.25
leitura: P = P₀ + {s}·u + {t}·v
superficie3 neutro: u v -0.2*u-0.15*v -1.6 2.4 -1.6 2.4
seta3 verde: 0 0 0 s 0 -0.2*s
seta3 lilas: s 0 -0.2*s s t -0.2*s-0.15*t
ponto3 ambar: s t -0.2*s-0.15*t
```

## Das paramétricas para a geral

**$P_0 = (1, 0, 2)$, $\vec{u} = (1, 1, 0)$, $\vec{v} = (0, 1, 1)$.**

### 1. Escreva

$x = 1 + s$, $y = s + t$, $z = 2 + t$

### 2. O normal

$\vec{u} \times \vec{v} = (1, -1, 1)$

### 3. A geral

$x - y + z = d$, com $P_0$: $d = 3$

### 4. Confira

$(1 + s) - (s + t) + (2 + t) = 3$ ✓ para todo $s$ e $t$

O vetorial do passo 2 é $(1 \cdot 1 - 0 \cdot 1,\; -(1 \cdot 1 - 0 \cdot 0),\; 1 \cdot 1 - 1 \cdot 0) = (1, -1, 1)$. Também dá para chegar à geral sem ele, **sumindo** com $s$ e $t$:

```conta
Eliminar os parâmetros
x = 1 + s \;\Rightarrow\; s = x - 1 | da primeira
z = 2 + t \;\Rightarrow\; t = z - 2 | da terceira
y = s + t = (x - 1) + (z - 2) | ponha os dois na segunda
y = x + z - 3 | junte os números
x - y + z = 3 | arrume: a mesma equação
```

## Da geral para as paramétricas

Escolha **duas** letras para serem os parâmetros. **$2x + y - z = 4$:**

```conta
Duas letras livres, a terceira obedece
x = s \qquad y = t | escolha livre
2s + t - z = 4 | ponha na equação
z = -4 + 2s + t | isole o $z$
(x, y, z) = (0, 0, -4) + s(1, 0, 2) + t(0, 1, 1) | separe: o ponto, o que tem $s$ e o que tem $t$
```

Direções $(1, 0, 2)$ e $(0, 1, 1)$. Confira: $(2, 1, -1) \cdot (1, 0, 2) = 0$ e $(2, 1, -1) \cdot (0, 1, 1) = 0$. Estão deitadas no plano.

> [!nao] Não é única
>
> Outro ponto de partida, outras direções, e as equações ficam irreconhecíveis, para o **mesmo** plano. Compare pela forma geral.

> [!nao] Direções paralelas não servem
>
> Com $\vec{v} = 2\vec{u}$, os dois botões empurram para o mesmo lado: sai uma **reta**. O sinal é $\vec{u} \times \vec{v} = \vec{0}$.

## Quando usar cada uma

| Quero | Use |
| --- | --- |
| saber se um ponto está no plano | geral |
| **gerar** pontos do plano | paramétricas |
| distância, ângulo | geral |
| um pedaço (parede, tela) | paramétricas |

Um retângulo no espaço é $0 \le s \le 1$, $0 \le t \le 1$. É assim que uma imagem é colada na parede de um jogo: $s$ e $t$ dizem que pixel vai ali.

```conta
O meio de um quadro na parede
P_0 = (0, 0, 1),\; \vec{u} = (4, 0, 0),\; \vec{v} = (0, 0, 2) | um canto e os dois lados do quadro
s = 0,5 \qquad t = 0,5 | metade de cada lado
(0, 0, 1) + (2, 0, 0) + (0, 0, 1) | ponha os valores
(2, 0, 2) | o centro do quadro
```

## Forma segmentária

Se o plano corta os eixos em $a$, $b$ e $c$ (nenhum zero):

$$
\frac{x}{a} + \frac{y}{b} + \frac{z}{c} = 1
$$

```figura
titulo: Mude os cortes
plano: -3.4 3.6 -2 4
altura: igual
eixos: nenhum
vista: 35 25
controle: a 0.5 3 2 0.25
controle: b 0.5 3 2.5 0.25
controle: c 0.5 3 2 0.25
leitura: x/{a} + y/{b} + z/{c} = 1. Volume do canto: {a*b*c/6}
eixos3 neutro: 3.2 3.2 3
poligono3 verde: a 0 0 0 b 0 0 0 c
ponto3 ambar: a 0 0
ponto3 ambar: 0 b 0
ponto3 ambar: 0 0 c
```

### 1. De 3x + 2y + 4z = 12

divida por 12: $\frac{x}{4} + \frac{y}{6} + \frac{z}{3} = 1$

### 2. Os cortes

$(4, 0, 0)$, $(0, 6, 0)$, $(0, 0, 3)$

### 3. O canto

o tetraedro com os eixos tem volume $\frac{4 \cdot 6 \cdot 3}{6} = 12$

```conta
Por que os números de baixo são os cortes
\frac{x}{a} + \frac{0}{b} + \frac{0}{c} = 1 | no eixo $x$, $y = 0$ e $z = 0$
\frac{x}{a} = 1 \;\Rightarrow\; x = a | o corte no eixo $x$ é o próprio $a$
V = \frac{1}{3} \cdot \frac{a \cdot b}{2} \cdot c = \frac{abc}{6} | a base é um triângulo retângulo no chão, a altura é $c$
V = \frac{4 \cdot 6 \cdot 3}{6} = 12 | com os números do exemplo
```

> [!sim] O jeito mais rápido de desenhar
>
> Marque os três cortes e ligue: você vê o plano na hora. Se falta uma letra, como em $\frac{x}{2} + \frac{y}{3} = 1$, ele nunca corta o eixo $z$: é **paralelo** a ele.

> [!nao] Planos pela origem não têm
>
> Se $d = 0$, não há como dividir: os três cortes são o mesmo ponto.

## Treine

**1.** Paramétricas de $z = 5$.

> [!resposta] Ver a resposta
>
> O $x$ e o $y$ não aparecem: são livres.
>
> $x = s$, $y = t$, $z = 5$.
>
> Ou seja, $(0, 0, 5) + s(1, 0, 0) + t(0, 1, 0)$.

**2.** Onde $x - 2y + 5z = 10$ corta os eixos?

> [!resposta] Ver a resposta
>
> Divida por 10: $\frac{x}{10} + \frac{y}{-5} + \frac{z}{2} = 1$.
>
> Os cortes são $10$, $-5$ e $2$.

**3.** $P = (0,0,1) + s(1,0,0) + t(2,0,0)$ é um plano?

> [!resposta] Ver a resposta
>
> $(2, 0, 0) = 2 \cdot (1, 0, 0)$: direções paralelas.
>
> O produto vetorial é $\vec{0}$.
>
> **Não**: é uma reta, $(s + 2t,\; 0,\; 1)$.
