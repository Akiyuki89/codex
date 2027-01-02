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

```conta
Resolver e testar
1 + t = 2s | do $x$
2 - t = 1 + s | do $y$
3 = 1 + 3s | some as duas: o $t$ some
s = \frac{2}{3} | $3s = 2$
t = 2 \cdot \frac{2}{3} - 1 = \frac{1}{3} | volte na primeira
z_1 = 3 \cdot \frac{1}{3} = 1 | a altura na reta 1
z_2 = 4 + \frac{2}{3} \approx 4,67 | a altura na reta 2: **diferente**
```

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

No exemplo:

```conta
O volume que elas formam
(0, 1, 4) - (1, 2, 0) = (-1, -1, 4) | a ligação entre os pontos de $s = 0$ e $t = 0$
(1, -1, 3) \times (2, 1, 1) | as duas direções
= (-1 - 3,\; -(1 - 6),\; 1 + 2) | tampe cada coluna
= (-4, 5, 3) | o produto vetorial
(-1)(-4) + (-1) \cdot 5 + 4 \cdot 3 = 11 | o escalar: não é zero, são **reversas**
```

> [!sim] Esse 11 já é meia resposta
>
> Dividido pelo tamanho de $(-4, 5, 3)$, ele dá a [distância entre as duas retas](/conceitos/distancia-entre-retas-reversas).

## O ângulo entre elas

Mesmo sem se encontrarem, reversas têm ângulo: é o ângulo entre as **direções**. Imagine descer o viaduto até a avenida, sem girar. Se der 90°, chamam-se **ortogonais**.

```conta
O ângulo no exemplo
(1, -1, 3) \cdot (2, 1, 1) = 2 - 1 + 3 = 4 | o escalar das direções
\sqrt{1 + 1 + 9} = \sqrt{11} | o tamanho da primeira
\sqrt{4 + 1 + 1} = \sqrt{6} | o tamanho da segunda
\cos\theta = \frac{4}{\sqrt{66}} \approx 0,49 | escalar dividido pelos tamanhos
\theta \approx 61° | medido entre as direções
```

## Um par que se cruza

$(1 + t, 2 + t, 3 + t)$ e $(3 - s, s, 5 - s)$.

```conta
Agora a terceira equação concorda
1 + t = 3 - s \;\Rightarrow\; t = 2 - s | do $x$
2 + t = s | do $y$
2 + 2 - s = s \;\Rightarrow\; s = 2 | troque o $t$: $4 = 2s$
t = 2 - 2 = 0 | volte
3 + 0 = 3 \quad\text{e}\quad 5 - 2 = 3 | o $z$ nas duas: **bate**
(1, 2, 3) | ponha $t = 0$ na primeira reta
```

## Treine

**1.** $(t, 0, 0)$ e $(0, s, 1)$.

> [!resposta] Ver a resposta
>
> Direções $(1, 0, 0)$ e $(0, 1, 0)$: não são paralelas.
>
> O $z$ é sempre 0 na primeira e sempre 1 na segunda: nunca se encontram.
>
> **Reversas.**

**2.** $(1 + 2t, t, 3)$ e $(5 - 4s, 1 - 2s, 3)$.

> [!resposta] Ver a resposta
>
> Direções $(2, 1, 0)$ e $(-4, -2, 0)$: a segunda é $-2$ vezes a primeira.
>
> O ponto $(5, 1, 3)$ está na primeira? $1 + 2t = 5$ pede $t = 2$; $t = 1$ no $y$. Não está.
>
> **Paralelas.**

**3.** Duas arestas de um cubo podem ser reversas?

> [!resposta] Ver a resposta
>
> No cubo de lado 1, pegue a aresta do chão $(t, 0, 0)$ e a do teto $(0, s, 1)$.
>
> Direções diferentes, e alturas 0 e 1: nunca se tocam.
>
> **Sim.** Também uma em pé e uma do teto que não se toquem.
