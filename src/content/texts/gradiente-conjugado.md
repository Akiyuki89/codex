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

```conta
O gradiente da tigela, com duas letras
q = \tfrac{1}{2}(ax^2 + 2bxy + cy^2) - b_1x - b_2y | a expressão aberta, com $A$ de linhas $(a, b)$ e $(b, c)$
\frac{\partial q}{\partial x} = ax + by - b_1 | derive só em $x$: o $\frac{1}{2}$ cancela com o 2
\frac{\partial q}{\partial y} = bx + cy - b_2 | derive só em $y$
\nabla q = A\vec{x} - \vec{b} | as duas linhas juntas
A\vec{x} = \vec{b} | no fundo o gradiente é zero: é o sistema
```

O **resíduo** $\vec{r} = \vec{b} - A\vec{x}$ é o [gradiente](/conceitos/gradiente-de-uma-funcao) com o sinal trocado: a direção de descida mais íngreme.

## Direções conjugadas

Duas direções são **conjugadas** quando

$$
\vec{p}^{\,T}A\vec{d} = 0
$$

É a perpendicularidade medida com a régua da tigela, um [produto interno](/conceitos/produto-interno) com peso $A$. Se a tigela fosse redonda, seria o ângulo reto comum. Descer por uma direção conjugada **não mexe** no que já foi ajustado na outra.

**De onde vêm $\alpha$ e $\beta$.** São as duas contas do método: quanto andar e para onde virar.

```conta
Quanto andar na direção $\vec{p}$
q(\vec{x} + \alpha\vec{p}) = q(\vec{x}) - \alpha\,\vec{p}^{\,T}\vec{r} + \tfrac{1}{2}\alpha^2\,\vec{p}^{\,T}A\vec{p} | ande $\alpha$ e abra a expressão: é uma parábola em $\alpha$
-\vec{p}^{\,T}\vec{r} + \alpha\,\vec{p}^{\,T}A\vec{p} = 0 | derive em $\alpha$ e iguale a zero: o ponto mais baixo
\alpha = \frac{\vec{p}^{\,T}\vec{r}}{\vec{p}^{\,T}A\vec{p}} | isole
\alpha = \frac{\vec{r}^{\,T}\vec{r}}{\vec{p}^{\,T}A\vec{p}} | $\vec{p}$ é $\vec{r}$ mais um pedaço da direção velha, perpendicular a $\vec{r}$
```

```conta
Quanto guardar da direção velha
\vec{p}_{\text{nova}} = \vec{r}_{\text{novo}} + \beta\vec{p} | a direção nova mistura as duas
(\vec{r}_{\text{novo}} + \beta\vec{p})^TA\vec{p} = 0 | exija que ela seja conjugada à velha
\beta = -\frac{\vec{r}_{\text{novo}}^{\,T}A\vec{p}}{\vec{p}^{\,T}A\vec{p}} | isole $\beta$
A\vec{p} = \frac{\vec{r} - \vec{r}_{\text{novo}}}{\alpha} | andar $\alpha\vec{p}$ muda o resíduo em $-\alpha A\vec{p}$
\vec{r}_{\text{novo}}^{\,T}A\vec{p} = -\frac{\vec{r}_{\text{novo}}^{\,T}\vec{r}_{\text{novo}}}{\alpha} | os dois resíduos são perpendiculares: o outro termo é zero
\vec{p}^{\,T}A\vec{p} = \frac{\vec{r}^{\,T}\vec{r}}{\alpha} | a fórmula de $\alpha$, virada
\beta = \frac{\vec{r}_{\text{novo}}^{\,T}\vec{r}_{\text{novo}}}{\vec{r}^{\,T}\vec{r}} | divida: o $\alpha$ cancela e o sinal some
```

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

As contas de cada passo, abertas:

```conta
Primeiro passo
A\vec{x} = (1 \cdot 4,\; 4 \cdot 1) = (4, 4) | o ponto de partida é $(4, 1)$
\vec{r} = \vec{0} - (4, 4) = (-4, -4) | resíduo: $\vec{b} - A\vec{x}$
A\vec{p} = (-4, -16) | com $\vec{p} = \vec{r}$
\vec{p} \cdot A\vec{p} = 16 + 64 = 80 | $(-4)(-4) + (-4)(-16)$
\alpha = \frac{16 + 16}{80} = 0,4 | $\vec{r} \cdot \vec{r} = 32$ em cima
\vec{x} = (4 - 1,6;\; 1 - 1,6) = (2,4;\; -0,6) | ande $0,4$ vezes $(-4, -4)$
```

```conta
Segundo passo
\vec{r} = (-4 + 1,6;\; -4 + 6,4) = (-2,4;\; 2,4) | resíduo velho menos $0,4 \cdot A\vec{p}$
\beta = \frac{5,76 + 5,76}{32} = 0,36 | resíduo novo ao quadrado sobre o velho
\vec{p} = (-2,4 - 1,44;\; 2,4 - 1,44) = (-3,84;\; 0,96) | $0,36 \cdot (-4) = -1,44$
(-3,84)(-4) + 0,96(-16) = 15,36 - 15,36 = 0 | conferindo: conjugada à direção velha
\vec{p} \cdot A\vec{p} = 14,746 + 3,686 = 18,432 | $A\vec{p} = (-3,84;\; 3,84)$
\alpha = \frac{11,52}{18,432} = 0,625 | resíduo ao quadrado em cima
\vec{x} = (2,4 - 2,4;\; -0,6 + 0,6) = (0, 0) | chegou ao fundo, exato
```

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
> $\tfrac{1}{2}(2x^2 + 6y^2) - 4x - 6y =$ **$x^2 + 3y^2 - 4x - 6y$**.
>
> O fundo resolve $A\vec{x} = \vec{b}$: $2x = 4$ e $6y = 6$.
>
> Fica em **$(2, 1)$**.

**2.** $(1, 0)$ e $(0, 1)$ são conjugadas para $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> $A(0, 1) = (1, 2)$.
>
> $(1, 0) \cdot (1, 2) = 1$, que não é zero: **não**.

**3.** Se $A = I$, quantos passos?

> [!resposta] Ver a resposta
>
> Com $A = I$, $\alpha = \frac{\vec{r}^{\,T}\vec{r}}{\vec{r}^{\,T}\vec{r}} = 1$.
>
> $\vec{x} + \vec{r} = \vec{x} + \vec{b} - \vec{x} = \vec{b}$, que já é a resposta.
>
> **Um** passo: a tigela é redonda.
