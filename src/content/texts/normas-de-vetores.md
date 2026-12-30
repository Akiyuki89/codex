> [!definicao]
>
> Uma **norma** mede o tamanho de um vetor. As três mais usadas:

$$
\lVert \vec{v} \rVert_1 = \sum |v_i| \qquad \lVert \vec{v} \rVert_2 = \sqrt{\sum v_i^2} \qquad \lVert \vec{v} \rVert_\infty = \max |v_i|
$$

> [!analogia] O pombo, o táxi e o rei
>
> O pombo voa em linha reta: norma 2. O táxi só anda por ruas, então soma as quadras de um lado com as do outro: norma 1. O rei do xadrez anda em diagonal, e gasta tantos lances quanto a **maior** das duas distâncias: norma infinito. O destino é o mesmo, e cada um diz um número.

```figura
titulo: Todos os pontos a distância 1
plano: -1.7 1.7 -1.4 1.4
altura: igual
passo: Norma 2: o círculo de sempre.
circulo verde: 0 0 1
passo: Norma 1: um losango.
circulo neutro: 0 0 1
poligono lilas: 1 0 0 1 -1 0 0 -1
passo: Norma infinito: um quadrado.
circulo neutro: 0 0 1
poligono neutro: 1 0 0 1 -1 0 0 -1
poligono ambar: 1 1 -1 1 -1 -1 1 -1
```

## Calcular as três

**$\vec{v} = (3, -4, 0, 12)$.**

### 1. Norma 1

$3 + 4 + 0 + 12 = 19$

### 2. Norma 2

$\sqrt{9 + 16 + 0 + 144} = 13$

### 3. Norma infinito

$12$

Sempre $\lVert \vec{v} \rVert_\infty \leq \lVert \vec{v} \rVert_2 \leq \lVert \vec{v} \rVert_1$. A figura mostra por quê: o losango está dentro do círculo, que está dentro do quadrado.

## As três regras de uma norma

1. $\lVert \vec{v} \rVert \geq 0$, e só é zero no zero.
2. $\lVert k\vec{v} \rVert = |k|\,\lVert \vec{v} \rVert$.
3. $\lVert \vec{u} + \vec{v} \rVert \leq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert$: o desvio nunca encurta.

> [!nao] Contar os não zeros não é norma
>
> “Quantas casas são diferentes de zero” é útil, e às vezes chamado de norma 0. Mas $2\vec{v}$ tem a mesma contagem que $\vec{v}$: falha a regra 2.

## Qual usar?

| Norma | Boa para |
| --- | --- |
| 2 | geometria, erros comuns |
| 1 | quando há valores muito fora da curva |
| infinito | garantir que **nenhum** erro passe do limite |

**Um exemplo do efeito.** Os erros $(1, 1, 1, 1, 10)$: a norma 1 dá 14, e o 10 pesa como deve. A 2 dá $\sqrt{104} \approx 10,2$: o 10 **domina** tudo, porque foi elevado ao quadrado. Se o 10 for um erro de digitação, você quer a norma 1.

## Só a norma 2 tem ângulo

A norma 2 vem de um [produto interno](/conceitos/produto-interno). As outras, não: elas falham na [lei do paralelogramo](/conceitos/propriedades-do-produto-interno). Com $\vec{u} = (1, 0)$ e $\vec{v} = (0, 1)$ na norma 1: diagonais $2$ e $2$, soma dos quadrados 8; lados ao quadrado somam 4. Não bate. Nelas dá para medir distância, e **não** dá para falar em perpendicular.

## Por que a norma 1 cria zeros

Procure, em uma reta inclinada, o ponto mais **próximo da origem**. Com o círculo crescendo, ele encosta em um lugar qualquer. Com o losango crescendo, ele quase sempre encosta em um **bico**, e nos bicos uma coordenada é zero.

```figura
titulo: O losango encosta em um bico
plano: -2.4 3.6 -2 2.6
altura: igual
passo: O círculo cresce até tocar a reta: as duas coordenadas aparecem.
segmento neutro: -2.4 2.7 3.6 -0.3
circulo verde: 0 0 1.342
ponto ambar: 0.6 1.2
passo: O losango cresce até tocar: encosta no bico, com x = 0.
segmento neutro: -2.4 2.7 3.6 -0.3
poligono lilas: 1.5 0 0 1.5 -1.5 0 0 -1.5
ponto ambar: 0 1.5
```

É por isso que quem quer um modelo **simples**, com muitos coeficientes zerados, usa a norma 1. O assunto volta na [regularização](/conceitos/regularizacao-de-minimos-quadrados).

> [!sim] Todas concordam no essencial
>
> Em dimensão finita, se uma norma vai a zero, todas vão. “Está convergindo?” tem a mesma resposta em qualquer uma. Muda o número, e não a conclusão.

## Treine

**1.** As três normas de $(-6, 8)$.

> [!resposta] Ver a resposta
>
> $14$, $10$ e $8$.

**2.** Quantas quadras o táxi anda de $(1, 2)$ a $(5, -1)$?

> [!resposta] Ver a resposta
>
> $4 + 3 = 7$.

**3.** Uma peça só é aceita se nenhuma medida errar mais de 0,1 mm. Que norma?

> [!resposta] Ver a resposta
>
> **Infinito**.
