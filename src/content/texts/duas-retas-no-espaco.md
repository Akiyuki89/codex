> [!definicao]
>
> No espaço, duas retas podem ser **iguais**, **paralelas**, **concorrentes** ou **reversas**. Reversas são as que **não são paralelas e não se encontram**.

> [!analogia] O viaduto e a rua de baixo
>
> O viaduto passa por cima da avenida, cruzando-a. No mapa, elas se encontram. Na vida real, ninguém do viaduto bate em quem está na avenida: há 6 metros de ar entre as duas. Não são paralelas e não se tocam. **Reversas.** No plano isso é impossível: sem viaduto, rua torta sempre bate.

```figura
titulo: Cruzam no mapa, mas não no espaço
plano: -4.6 4.6 -3 3.6
altura: igual
eixos: nenhum
controle: h 0 2.5 2 0.25
leitura: altura do viaduto = {h}
poligono3 neutro: -3 -3 0 3 -3 0 3 3 0 -3 3 0
segmento3 verde: -3 -1.5 0 3 1.5 0
segmento3 lilas: -2 3 h 2 -3 h
tracejado3 neutro: -2 3 0 2 -3 0
tracejado3 ambar: 0 0 0 0 0 h
```

Em $h = 0$ elas se cruzam. Com qualquer outra altura, são reversas. A linha tracejada clara é a sombra do viaduto na rua.

## O roteiro

**Reta 1: $(1 + t,\; 2 - t,\; 3t)$. Reta 2: $(2s,\; 1 + s,\; 4 + s)$.**

### 1. Direções

$(1, -1, 3)$ e $(2, 1, 1)$

### 2. Paralelas?

As razões diferem: **não**

### 3. Iguale x e y

$1 + t = 2s$ e $2 - t = 1 + s$

### 4. Resolva

$s = \frac{2}{3}$, $t = \frac{1}{3}$

Falta o $z$: na primeira, $3t = 1$. Na segunda, $4 + s \approx 4,67$. **Não bate.** São **reversas**: no mapa se cruzam; na altura, passam longe.

> [!nao] Duas equações não provam o encontro
>
> Duas letras se resolvem com duas equações. A **terceira** é o teste, e é nela que mora a resposta. Quem esquece de conferir o $z$ declara um cruzamento que não existe.

> [!nao] Letras diferentes
>
> Se você usar $t$ nas duas, estará perguntando se os aviões **colidem**, e não se as rotas se cruzam.

## A árvore de decisão

| Direções | Ponto comum? | São |
| --- | --- | --- |
| paralelas | sim | a mesma reta |
| paralelas | não | paralelas |
| diferentes | sim | concorrentes |
| diferentes | não | **reversas** |

## Cabem na mesma folha?

Três dos quatro casos cabem em um **plano**. Só as reversas não. Então há um teste de uma conta: ligue um ponto de cada reta e faça o [produto misto](/conceitos/produto-misto-e-volume) com as duas direções.

- **Zero:** coplanares (e, se não são paralelas, se cruzam).
- **Diferente de zero:** reversas.

No exemplo: a ligação é $(0, 1, 4) - (1, 2, 0) = (-1, -1, 4)$. As direções dão $(1, -1, 3) \times (2, 1, 1) = (-4, 5, 3)$. O escalar é $4 - 5 + 12 = 11$. Não é zero: reversas.

> [!sim] Esse 11 já é meia resposta
>
> Dividido pelo tamanho de $(-4, 5, 3)$, ele dá a [distância entre as duas retas](/conceitos/distancia-entre-retas-reversas).

## O ângulo entre elas

Mesmo sem se encontrarem, reversas têm ângulo: é o ângulo entre as **direções**. Imagine descer o viaduto até a avenida, sem girar. Se der 90°, chamam-se **ortogonais**.

## Um par que se cruza

$(1 + t, 2 + t, 3 + t)$ e $(3 - s, s, 5 - s)$. Do $x$: $t = 2 - s$. Do $y$: $2 + 2 - s = s$, então $s = 2$ e $t = 0$. No $z$: $3$ e $5 - 2 = 3$. **Bate**: cruzam em $(1, 2, 3)$.

## Treine

**1.** $(t, 0, 0)$ e $(0, s, 1)$.

> [!resposta] Ver a resposta
>
> Direções diferentes, e o $z$ é 0 em uma e 1 na outra: **reversas**.

**2.** $(1 + 2t, t, 3)$ e $(5 - 4s, 1 - 2s, 3)$.

> [!resposta] Ver a resposta
>
> Direções paralelas. $(5, 1, 3)$ na primeira pediria $t = 2$ e $t = 1$: não está. **Paralelas.**

**3.** Duas arestas de um cubo podem ser reversas?

> [!resposta] Ver a resposta
>
> **Sim**: uma aresta do chão e uma do teto, em direções diferentes. Também uma em pé e uma do teto que não se toquem.
