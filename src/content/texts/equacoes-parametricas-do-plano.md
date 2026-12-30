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

## Da geral para as paramétricas

Escolha **duas** letras para serem os parâmetros. **$2x + y - z = 4$:** $x = s$, $y = t$, $z = 2s + t - 4$. Pronto. Direções $(1, 0, 2)$ e $(0, 1, 1)$.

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
> $x = s$, $y = t$, $z = 5$.

**2.** Onde $x - 2y + 5z = 10$ corta os eixos?

> [!resposta] Ver a resposta
>
> Em $10$, $-5$ e $2$.

**3.** $P = (0,0,1) + s(1,0,0) + t(2,0,0)$ é um plano?

> [!resposta] Ver a resposta
>
> **Não**: direções paralelas, é uma reta.
