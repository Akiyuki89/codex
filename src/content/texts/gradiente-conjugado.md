> [!definicao]
>
> Se $A$ é [positiva definida](/conceitos/matrizes-positivas-definidas), a solução de $A\vec{x} = \vec{b}$ é o **fundo** da tigela

$$
q(\vec{x}) = \tfrac{1}{2}\vec{x}^{\,T}A\vec{x} - \vec{b} \cdot \vec{x}
$$

O **gradiente conjugado** desce essa tigela por direções escolhidas a dedo.

> [!analogia] Descer um vale estreito na neblina
>
> A regra “vá sempre pelo mais íngreme” faz você ricochetear de uma encosta à outra, em zigue-zague, e o rio lá no fundo quase não chega mais perto. O bom montanhista percebe o **formato** do vale e, no segundo passo, já anda ao longo dele.

```figura
titulo: Zigue-zague contra dois passos
plano: -1.4 5.4 -2.4 3.4
altura: igual
passo: As curvas de nível da tigela, e o começo.
nivel neutro: 0.5*x^2+2*y^2 0.5
nivel neutro: 0.5*x^2+2*y^2 2
nivel neutro: 0.5*x^2+2*y^2 5
nivel neutro: 0.5*x^2+2*y^2 10
ponto ambar: 4 1
ponto verde: 0 0
passo: Sempre pelo mais íngreme: zigue-zague.
nivel neutro: 0.5*x^2+2*y^2 0.5
nivel neutro: 0.5*x^2+2*y^2 2
nivel neutro: 0.5*x^2+2*y^2 5
nivel neutro: 0.5*x^2+2*y^2 10
segmento erro: 4 1 2.4 -0.6
segmento erro: 2.4 -0.6 1.44 0.36
segmento erro: 1.44 0.36 0.864 -0.216
segmento erro: 0.864 -0.216 0.518 0.13
ponto ambar: 4 1
ponto verde: 0 0
passo: Conjugado: o segundo passo vai direto ao fundo.
nivel neutro: 0.5*x^2+2*y^2 0.5
nivel neutro: 0.5*x^2+2*y^2 2
nivel neutro: 0.5*x^2+2*y^2 5
nivel neutro: 0.5*x^2+2*y^2 10
segmento lilas: 4 1 2.4 -0.6
segmento lilas: 2.4 -0.6 0 0
ponto ambar: 4 1
ponto verde: 0 0
```

## Por que o fundo é a solução

O [gradiente](/conceitos/gradiente-de-uma-funcao) de $q$ é $A\vec{x} - \vec{b}$. No fundo ele é zero: $A\vec{x} = \vec{b}$. O **resíduo** $\vec{r} = \vec{b} - A\vec{x}$ é a direção de descida mais íngreme.

## Direções conjugadas

Duas direções são **conjugadas** quando

$$
\vec{p}^{\,T}A\vec{d} = 0
$$

É a perpendicularidade medida com a régua da tigela, um [produto interno](/conceitos/produto-interno) com peso $A$. Se a tigela fosse redonda, seria o ângulo reto comum. Descer por uma direção conjugada **não mexe** no que já foi ajustado na outra.

## Passo a passo

**$A = \begin{pmatrix} 1 & 0 \\ 0 & 4 \end{pmatrix}$, $\vec{b} = \vec{0}$, de $(4, 1)$: é a figura.**

### 1. Resíduo e direção

$\vec{r} = (-4, -4)$, $\vec{p} = \vec{r}$

### 2. Quanto andar

$\alpha = \frac{\vec{r} \cdot \vec{r}}{\vec{p} \cdot A\vec{p}} = \frac{32}{80} = 0,4$: chega em $(2,4;\; -0,6)$

### 3. Nova direção

$\vec{r} = (-2,4;\; 2,4)$; $\beta = \frac{11,52}{32} = 0,36$; $\vec{p} = \vec{r} + 0,36(-4, -4) = (-3,84;\; 0,96)$

### 4. Último passo

$\alpha = 0,625$: chega em $(0, 0)$ ✓

Dois passos em 2D. E note: só foi preciso multiplicar $A$ por um vetor, **uma** vez por passo.

## As três fórmulas

$$
\alpha = \frac{\vec{r}^{\,T}\vec{r}}{\vec{p}^{\,T}A\vec{p}} \qquad \beta = \frac{\vec{r}_{\text{novo}}^{\,T}\vec{r}_{\text{novo}}}{\vec{r}^{\,T}\vec{r}} \qquad \vec{p}_{\text{nova}} = \vec{r}_{\text{novo}} + \beta\vec{p}
$$

Guardam-se quatro vetores, e mais nada. A nova direção só precisa conhecer a **última**, e mesmo assim fica conjugada a todas.

## Na prática, muito menos que n

Com um milhão de incógnitas, ninguém faz um milhão de passos. O erro cai conforme $\sqrt{\kappa}$, sendo $\kappa$ o [número de condição](/conceitos/numero-de-condicao). Muitas vezes, cem passos bastam.

> [!sim] Pré-condicionar
>
> Se a tigela é um vale muito estreito, **deforme** o problema antes, para ela ficar mais redonda. Resolve-se $M^{-1}A\vec{x} = M^{-1}\vec{b}$, com $M$ parecida com $A$ e fácil de inverter. Até $M$ sendo só a diagonal já ajuda.

> [!nao] Só para simétrica positiva
>
> Em outra matriz não há tigela, e o método pode se perder. Existem primos para os outros casos (GMRES, BiCGSTAB).

## Onde está

Simular o vento em um avião, o calor em um motor, os tecidos de um filme de animação. E o treino de redes neurais usa a mesma imagem de descer um vale, com o nome de **momento**: guardar um pouco da direção anterior para não ricochetear.

## Treine

**1.** Escreva $q$ para $A = \begin{pmatrix} 2 & 0 \\ 0 & 6 \end{pmatrix}$ e $\vec{b} = (4, 6)$. Onde é o fundo?

> [!resposta] Ver a resposta
>
> $x^2 + 3y^2 - 4x - 6y$; em $(2, 1)$.

**2.** $(1, 0)$ e $(0, 1)$ são conjugadas para $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> Dá $1$: **não**.

**3.** Se $A = I$, quantos passos?

> [!resposta] Ver a resposta
>
> **Um**: a tigela é redonda.
