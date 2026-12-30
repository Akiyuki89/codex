> [!definicao]
>
> O **duplo produto vetorial** é um [produto vetorial](/conceitos/produto-vetorial) dentro do outro, e vale

$$
\vec{u} \times (\vec{v} \times \vec{w}) = \vec{v}(\vec{u} \cdot \vec{w}) - \vec{w}(\vec{u} \cdot \vec{v})
$$

> [!analogia] Sair do chão e voltar
>
> Dois lápis na mesa. O produto vetorial deles aponta para o **teto**. Agora faça o produto vetorial de qualquer coisa com esse que aponta para o teto: o resultado tem de ser perpendicular a ele, ou seja, **voltou para a mesa**. Se está na mesa, é uma mistura dos dois lápis. A fórmula diz qual.

```figura
titulo: Sobe e volta para o plano
plano: -3.4 3.6 -2 3.2
altura: igual
eixos: nenhum
vista: 35 25
passo: Dois vetores no plano.
superficie3 neutro: u v 0 -2 2 -2 2
seta3 verde: 0 0 0 2 0 0
seta3 lilas: 0 0 0 0.6 1.6 0
passo: O produto deles sai do plano.
superficie3 neutro: u v 0 -2 2 -2 2
seta3 verde: 0 0 0 2 0 0
seta3 lilas: 0 0 0 0.6 1.6 0
seta3 ambar: 0 0 0 0 0 2.4
passo: Outro produto com ele cai de novo no plano.
superficie3 neutro: u v 0 -2 2 -2 2
seta3 verde: 0 0 0 2 0 0
seta3 lilas: 0 0 0 0.6 1.6 0
seta3 ambar: 0 0 0 0 0 2.4
seta3 erro: 0 0 0 1.4 -1.2 0
```

## Decorar

“**BAC menos CAB**”: $\vec{a} \times (\vec{b} \times \vec{c}) = \vec{b}(\vec{a} \cdot \vec{c}) - \vec{c}(\vec{a} \cdot \vec{b})$. Os dois de **dentro** ficam do lado de fora como vetores. O de fora entra nos produtos escalares.

## Conferir com números

**$\vec{u} = (1, 2, 0)$, $\vec{v} = (0, 1, 1)$, $\vec{w} = (2, 0, 1)$.**

### 1. Dentro

$\vec{v} \times \vec{w} = (1, 2, -2)$

### 2. Fora

$\vec{u} \times (1, 2, -2) = (-4, 2, 0)$

### 3. Pela fórmula

$\vec{u} \cdot \vec{w} = 2$, $\vec{u} \cdot \vec{v} = 2$

### 4. Mistura

$2(0, 1, 1) - 2(2, 0, 1) = (-4, 2, 0)$ ✓

> [!nao] Os parênteses valem ouro
>
> $(\vec{u} \times \vec{v}) \times \vec{w}$ é **outro** vetor: cai no plano de $\vec{u}$ e $\vec{v}$. Aqui, $(2, -1, 1) \times (2, 0, 1) = (-1, 0, 2)$. Escrever $\vec{u} \times \vec{v} \times \vec{w}$ sem parênteses não quer dizer nada.

## Identidade de Lagrange

$$
|\vec{u} \times \vec{v}|^2 + (\vec{u} \cdot \vec{v})^2 = |\vec{u}|^2\,|\vec{v}|^2
$$

É só $\operatorname{sen}^2\theta + \cos^2\theta = 1$ multiplicado pelos tamanhos. Serve para achar a **área** sem calcular o vetorial, e em qualquer dimensão:

**Área do paralelogramo de $(1, 2, 0)$ e $(0, 1, 1)$:** $5 \cdot 2 - 2^2 = 6$: $\sqrt{6}$. Pelo vetorial: $|(2, -1, 1)| = \sqrt{6}$ ✓.

## Identidade de Jacobi

$$
\vec{u} \times (\vec{v} \times \vec{w}) + \vec{v} \times (\vec{w} \times \vec{u}) + \vec{w} \times (\vec{u} \times \vec{v}) = \vec{0}
$$

Abra cada um com BAC menos CAB: seis termos, que se cancelam dois a dois. É o que sobra no lugar da propriedade associativa.

> [!sim] Uma prova geométrica
>
> A identidade de Jacobi diz, disfarçada, que as três **alturas** de um triângulo desenhado em uma esfera se cruzam em um ponto.

## Partir um vetor em dois

Com $\hat{n}$ de tamanho 1, a fórmula dá

$$
\vec{v} = \underbrace{\hat{n}(\hat{n} \cdot \vec{v})}_{\text{ao longo}} \;-\; \underbrace{\hat{n} \times (\hat{n} \times \vec{v})}_{\text{menos: atravessado}}
$$

É o primeiro passo da [fórmula de Rodrigues](/conceitos/girar-em-torno-de-um-eixo). Na física, $\vec{\omega} \times (\vec{\omega} \times \vec{r})$ é a aceleração de quem está em um carrossel: aponta para o eixo e vale $\omega^2 r$.

## Treine

**1.** $\hat{\imath} \times (\hat{\imath} \times \hat{\jmath})$.

> [!resposta] Ver a resposta
>
> $\hat{\imath} \times \hat{k} = -\hat{\jmath}$.

**2.** E $(\hat{\imath} \times \hat{\imath}) \times \hat{\jmath}$?

> [!resposta] Ver a resposta
>
> $\vec{0}$: parênteses mudam tudo.

**3.** $|\vec{u}| = 3$, $|\vec{v}| = 5$, $\vec{u} \cdot \vec{v} = 9$. Área?

> [!resposta] Ver a resposta
>
> $\sqrt{225 - 81} = 12$.
