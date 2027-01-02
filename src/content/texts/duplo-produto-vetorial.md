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

## De onde vem

Chame $\vec{u} = (u_1, u_2, u_3)$, e assim com os outros. Abra só a **primeira** componente; as outras duas são iguais, com as letras giradas.

```conta
A primeira componente de $\vec{u} \times (\vec{v} \times \vec{w})$
\vec{p} = \vec{v} \times \vec{w} | dê um nome ao que está dentro
u_2p_3 - u_3p_2 | a primeira componente de $\vec{u} \times \vec{p}$
p_3 = v_1w_2 - v_2w_1 \quad p_2 = v_3w_1 - v_1w_3 | as componentes do produto de dentro
u_2v_1w_2 - u_2v_2w_1 - u_3v_3w_1 + u_3v_1w_3 | troque e distribua
v_1(u_2w_2 + u_3w_3) - w_1(u_2v_2 + u_3v_3) | junte o que tem $v_1$ e o que tem $w_1$
v_1(u_1w_1 + u_2w_2 + u_3w_3) - w_1(u_1v_1 + u_2v_2 + u_3v_3) | entrou $u_1v_1w_1$ nos dois: um cancela o outro
v_1(\vec{u} \cdot \vec{w}) - w_1(\vec{u} \cdot \vec{v}) | os parênteses são escalares: **BAC menos CAB**
```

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

```conta
As contas dos quatro passos
\vec{v} \times \vec{w} = (1 \cdot 1 - 1 \cdot 0,\; -(0 - 2),\; 0 - 2) | $(0, 1, 1) \times (2, 0, 1)$
= (1, 2, -2) | o de dentro
\vec{u} \times (1, 2, -2) = (-4 - 0,\; -(-2 - 0),\; 2 - 2) | agora o de fora, com $\vec{u} = (1, 2, 0)$
= (-4, 2, 0) | o lado esquerdo
\vec{u} \cdot \vec{w} = 2 \qquad \vec{u} \cdot \vec{v} = 2 | $2 + 0 + 0$ e $0 + 2 + 0$
(0, 2, 2) - (4, 0, 2) = (-4, 2, 0) | o lado direito: **igual**
```

> [!nao] Os parênteses valem ouro
>
> $(\vec{u} \times \vec{v}) \times \vec{w}$ é **outro** vetor: cai no plano de $\vec{u}$ e $\vec{v}$. Aqui, $(2, -1, 1) \times (2, 0, 1) = (-1, 0, 2)$. Escrever $\vec{u} \times \vec{v} \times \vec{w}$ sem parênteses não quer dizer nada.

## Identidade de Lagrange

$$
|\vec{u} \times \vec{v}|^2 + (\vec{u} \cdot \vec{v})^2 = |\vec{u}|^2\,|\vec{v}|^2
$$

É $\operatorname{sen}^2\theta + \cos^2\theta = 1$ multiplicado pelos tamanhos.

```conta
De onde vem
|\vec{u} \times \vec{v}| = |\vec{u}|\,|\vec{v}|\operatorname{sen}\theta | o tamanho do vetorial
\vec{u} \cdot \vec{v} = |\vec{u}|\,|\vec{v}|\cos\theta | o escalar
|\vec{u} \times \vec{v}|^2 + (\vec{u} \cdot \vec{v})^2 | some os quadrados
= |\vec{u}|^2|\vec{v}|^2(\operatorname{sen}^2\theta + \cos^2\theta) | os tamanhos se repetem: em evidência
= |\vec{u}|^2|\vec{v}|^2 | o parêntese vale 1
```

Serve para achar a **área** sem calcular o vetorial, e em qualquer dimensão:

**Área do paralelogramo de $(1, 2, 0)$ e $(0, 1, 1)$:** $|\vec{u}|^2 = 1 + 4 = 5$, $|\vec{v}|^2 = 1 + 1 = 2$ e $\vec{u} \cdot \vec{v} = 2$. Então $5 \cdot 2 - 2^2 = 6$: a área é $\sqrt{6}$. Pelo vetorial: $|(2, -1, 1)| = \sqrt{6}$ ✓.

## Identidade de Jacobi

$$
\vec{u} \times (\vec{v} \times \vec{w}) + \vec{v} \times (\vec{w} \times \vec{u}) + \vec{w} \times (\vec{u} \times \vec{v}) = \vec{0}
$$

Abra cada um com BAC menos CAB: seis termos, que se cancelam dois a dois. É o que sobra no lugar da propriedade associativa.

```conta
Os seis termos
\vec{v}(\vec{u} \cdot \vec{w}) - \vec{w}(\vec{u} \cdot \vec{v}) | o primeiro: $\vec{u} \times (\vec{v} \times \vec{w})$
\vec{w}(\vec{v} \cdot \vec{u}) - \vec{u}(\vec{v} \cdot \vec{w}) | o segundo: gire as letras
\vec{u}(\vec{w} \cdot \vec{v}) - \vec{v}(\vec{w} \cdot \vec{u}) | o terceiro: gire de novo
\vec{v}(\vec{u} \cdot \vec{w}) - \vec{v}(\vec{w} \cdot \vec{u}) = \vec{0} | os de $\vec{v}$ se cancelam: o escalar não liga para a ordem
\vec{0} + \vec{0} + \vec{0} = \vec{0} | os de $\vec{w}$ e os de $\vec{u}$ também
```

Com os três vetores de cima, as parcelas são $(-4, 2, 0)$, $(3, -2, 2)$ e $(1, 0, -2)$. Some coluna por coluna: $(0, 0, 0)$.

> [!sim] Uma prova geométrica
>
> A identidade de Jacobi diz, disfarçada, que as três **alturas** de um triângulo desenhado em uma esfera se cruzam em um ponto.

## Partir um vetor em dois

Com $\hat{n}$ de tamanho 1, a fórmula dá

$$
\vec{v} = \underbrace{\hat{n}(\hat{n} \cdot \vec{v})}_{\text{ao longo}} \;-\; \underbrace{\hat{n} \times (\hat{n} \times \vec{v})}_{\text{menos: atravessado}}
$$

É o primeiro passo da [fórmula de Rodrigues](/conceitos/girar-em-torno-de-um-eixo). Na física, $\vec{\omega} \times (\vec{\omega} \times \vec{r})$ é a aceleração de quem está em um carrossel: aponta para o eixo e vale $\omega^2 r$.

```conta
Partir $(3, 4, 5)$ com $\hat{n} = (0, 0, 1)$
\hat{n}(\hat{n} \cdot \vec{v}) = 5\,(0, 0, 1) = (0, 0, 5) | a parte ao longo do eixo
\hat{n} \times \vec{v} = (-4, 3, 0) | o primeiro vetorial
\hat{n} \times (-4, 3, 0) = (-3, -4, 0) | o segundo: aponta para o eixo
(0, 0, 5) - (-3, -4, 0) = (3, 4, 5) | menos com menos dá mais: voltou o vetor inteiro
```

## Treine

**1.** $\hat{\imath} \times (\hat{\imath} \times \hat{\jmath})$.

> [!resposta] Ver a resposta
>
> Dentro primeiro: $\hat{\imath} \times \hat{\jmath} = \hat{k}$.
>
> $\hat{\imath} \times \hat{k} = -\hat{\jmath}$, porque anda contra a roda.
>
> Pela fórmula: $\hat{\imath}(0) - \hat{\jmath}(1) = -\hat{\jmath}$.

**2.** E $(\hat{\imath} \times \hat{\imath}) \times \hat{\jmath}$?

> [!resposta] Ver a resposta
>
> Dentro primeiro: $\hat{\imath} \times \hat{\imath} = \vec{0}$.
>
> $\vec{0} \times \hat{\jmath} = \vec{0}$: parênteses mudam tudo.

**3.** $|\vec{u}| = 3$, $|\vec{v}| = 5$, $\vec{u} \cdot \vec{v} = 9$. Área?

> [!resposta] Ver a resposta
>
> Por Lagrange: $\text{área}^2 = 9 \cdot 25 - 9^2$.
>
> $= 225 - 81 = 144$.
>
> A área é $\sqrt{144} = 12$.
