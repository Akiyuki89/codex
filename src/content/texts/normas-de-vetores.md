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

---

Na norma 2: $\sqrt{169} = 13$, porque $9 + 16 + 0 + 144 = 169$. Na infinito, o maior entre $3$, $4$, $0$ e $12$.

Sempre $\lVert \vec{v} \rVert_\infty \leq \lVert \vec{v} \rVert_2 \leq \lVert \vec{v} \rVert_1$. A figura mostra por quê: o losango está dentro do círculo, que está dentro do quadrado.

```conta
A mesma ordem, em contas
\max(a, b)^2 \leq a^2 + b^2 | com $a, b \geq 0$: o maior ao quadrado é um dos dois termos
\max(a, b) \leq \sqrt{a^2 + b^2} | tire a raiz: infinito $\leq$ norma 2
(a + b)^2 = a^2 + 2ab + b^2 | a norma 1, ao quadrado
a^2 + b^2 \leq (a + b)^2 | falta o $2ab$, que não é negativo
\sqrt{a^2 + b^2} \leq a + b | tire a raiz: norma 2 $\leq$ norma 1
12 \leq 13 \leq 19 | no exemplo
```

## As três regras de uma norma

1. $\lVert \vec{v} \rVert \geq 0$, e só é zero no zero.
2. $\lVert k\vec{v} \rVert = |k|\,\lVert \vec{v} \rVert$.
3. $\lVert \vec{u} + \vec{v} \rVert \leq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert$: o desvio nunca encurta.

```conta
A norma 1 passa nas três
|v_1| + |v_2| \geq 0 | regra 1: soma de módulos, zero só se os dois forem zero
|kv_1| + |kv_2| = |k|(|v_1| + |v_2|) | regra 2: o módulo de um produto se separa
|u_1 + v_1| \leq |u_1| + |v_1| | regra 3, em uma casa: sinais contrários se descontam
\lVert \vec{u} + \vec{v} \rVert_1 \leq \lVert \vec{u} \rVert_1 + \lVert \vec{v} \rVert_1 | some as casas
\vec{u} = (3, -1), \; \vec{v} = (-2, 4): \; 1 + 3 \leq 4 + 6 | com números: $4 \leq 10$
```

Na norma 2, a regra 3 vem de [Cauchy-Schwarz](/conceitos/desigualdade-de-cauchy-schwarz): $\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2 \leq (\lVert \vec{u} \rVert + \lVert \vec{v} \rVert)^2$.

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

```conta
Quanto o 10 pesa em cada uma
1 + 1 + 1 + 1 + 10 = 14 | norma 1
\frac{10}{14} \approx 0,71 | o 10 responde por 71% do total
1 + 1 + 1 + 1 + 100 = 104 | norma 2, antes da raiz
\frac{100}{104} \approx 0,96 | ao quadrado, ele responde por **96%**
```

## Só a norma 2 tem ângulo

A norma 2 vem de um [produto interno](/conceitos/produto-interno). As outras, não: elas falham na [lei do paralelogramo](/conceitos/propriedades-do-produto-interno). Com $\vec{u} = (1, 0)$ e $\vec{v} = (0, 1)$ na norma 1: diagonais $2$ e $2$, soma dos quadrados 8; lados ao quadrado somam 4. Não bate. Nelas dá para medir distância, e **não** dá para falar em perpendicular.

```conta
A lei do paralelogramo, nas duas normas
\vec{u} + \vec{v} = (1, 1) \quad \vec{u} - \vec{v} = (1, -1) | as duas diagonais
\text{norma } 1: \; 2^2 + 2^2 = 8 | $|1| + |1| = 2$ em cada diagonal
2 \cdot 1^2 + 2 \cdot 1^2 = 4 | o que a lei pede para os lados: $8 \neq 4$, falhou
\text{norma } 2: \; (\sqrt{2})^2 + (\sqrt{2})^2 = 4 | na norma 2, cada diagonal mede $\sqrt{2}$: **bate**
```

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

A reta da figura é $x + 2y = 3$:

```conta
O ponto mais próximo, na norma 2
(x, y) = t(1, 2) | o mais curto é a prumo: na direção $(1, 2)$, perpendicular à reta
t + 2 \cdot 2t = 3 \;\Rightarrow\; t = \frac{3}{5} | ponha na equação da reta
(0,6; \; 1,2) | as **duas** coordenadas são diferentes de zero
```

```conta
O ponto mais próximo, na norma 1
x = 3 - 2y | com $x, y \geq 0$, que é onde a reta passa perto
|x| + |y| = 3 - 2y + y = 3 - y | quanto maior o $y$, menor a norma
y = 1,5 \;\Rightarrow\; x = 0 | o maior $y$ permitido é no bico
(0; \; 1,5) | norma 1,5, com uma coordenada **zero**; o ponto de antes dava $0,6 + 1,2 = 1,8$
```

Depois do bico, com $x$ negativo, a norma 1 volta a crescer: em $(-1, 2)$ ela vale $3$.

É por isso que quem quer um modelo **simples**, com muitos coeficientes zerados, usa a norma 1. O assunto volta na [regularização](/conceitos/regularizacao-de-minimos-quadrados).

> [!sim] Todas concordam no essencial
>
> Em dimensão finita, se uma norma vai a zero, todas vão. “Está convergindo?” tem a mesma resposta em qualquer uma. Muda o número, e não a conclusão.

## Treine

**1.** As três normas de $(-6, 8)$.

> [!resposta] Ver a resposta
>
> Norma 1: $6 + 8 = 14$.
>
> Norma 2: $\sqrt{36 + 64} = \sqrt{100} = 10$.
>
> Infinito: o maior módulo, $8$.

**2.** Quantas quadras o táxi anda de $(1, 2)$ a $(5, -1)$?

> [!resposta] Ver a resposta
>
> O deslocamento é $(5 - 1, \; -1 - 2) = (4, -3)$.
>
> Norma 1: $4 + 3 = 7$ quadras.

**3.** Uma peça só é aceita se nenhuma medida errar mais de 0,1 mm. Que norma?

> [!resposta] Ver a resposta
>
> “Nenhuma passa de 0,1” é o mesmo que “a **maior** não passa de 0,1”.
>
> A maior é a norma **infinito**.
