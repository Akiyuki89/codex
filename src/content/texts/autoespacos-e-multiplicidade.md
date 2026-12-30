> [!definicao]
>
> O **autoespaço** de $\lambda$ é o conjunto dos vetores com $A\vec{v} = \lambda\vec{v}$. É o [núcleo](/conceitos/nucleo-e-imagem) de $A - \lambda I$, e portanto um [subespaço](/conceitos/subespacos-vetoriais). Dois números o acompanham:

- **multiplicidade algébrica:** quantas vezes $\lambda$ é raiz do polinômio;
- **multiplicidade geométrica:** a **dimensão** do autoespaço.

> [!analogia] As vagas e os funcionários
>
> O contrato promete **três** vagas para o cargo $\lambda = 2$. É a algébrica: o que está no papel. No escritório, aparecem duas pessoas. É a geométrica: quem veio de fato. Pode faltar gente, e nunca sobra. Se em todo cargo veio a equipe completa, a empresa funciona.

```figura
titulo: Mesmos autovalores, autoespaços diferentes
plano: -3.4 3.4 -2.6 2.6
altura: igual
passo: Escala 2: toda seta fica na sua reta. O autoespaço é o plano inteiro.
seta verde: 0 0 1 0
seta verde: 0 0 0.6 0.9
seta verde: 0 0 -0.8 0.7
seta ambar: 0 0 2 0
seta ambar: 0 0 1.2 1.8
seta ambar: 0 0 -1.6 1.4
seta verde: 0 0 0.6 0.9
seta verde: 0 0 -0.8 0.7
seta verde: 0 0 1 0
passo: Com um 1 no canto: só a horizontal se salva. O autoespaço é uma reta.
segmento lilas: -3.4 0 3.4 0
seta ambar: 0 0 2 0
seta ambar: 0 0 2.1 1.8
seta ambar: 0 0 -0.9 1.4
seta verde: 0 0 1 0
seta verde: 0 0 0.6 0.9
seta verde: 0 0 -0.8 0.7
```

As duas matrizes são $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ e $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$. O polinômio é o **mesmo**, $(\lambda - 2)^2$.

## Calcular os dois números

**$A = \begin{pmatrix} 3 & 1 & 1 \\ 0 & 2 & 0 \\ 1 & 1 & 3 \end{pmatrix}$, com $p(\lambda) = -(\lambda - 2)^2(\lambda - 4)$.**

### 1. Algébricas

$2$ é duplo; $4$ é simples

### 2. A − 2I

$\begin{pmatrix} 1 & 1 & 1 \\ 0 & 0 & 0 \\ 1 & 1 & 1 \end{pmatrix}$, posto 1

### 3. Geométrica do 2

$3 - 1 = 2$

### 4. Base

$x + y + z = 0$: $(1, -1, 0)$ e $(1, 0, -1)$

### 5. O 4

$(1, 0, 1)$

A conta da geométrica é sempre $n - \text{posto}(A - \lambda I)$: o [teorema do núcleo e da imagem](/conceitos/teorema-do-nucleo-e-da-imagem).

## A regra

$$
1 \leq \text{geométrica} \leq \text{algébrica}
$$

Pelo menos 1, porque se é autovalor tem de haver algum autovetor. Se a algébrica é 1, a geométrica **é** 1, sem conta.

Quando falta alguém (geométrica menor), a matriz é chamada de **defeituosa**, e não dá para [diagonalizar](/conceitos/quando-da-para-diagonalizar). O remédio é a [forma de Jordan](/conceitos/forma-de-jordan).

## Autovalores diferentes não se misturam

Autovetores de autovalores **distintos** são sempre [independentes](/conceitos/dependencia-linear). Prova com dois: se $\vec{w} = k\vec{v}$, então os dois estariam na mesma reta e teriam o mesmo $\lambda$. Contradição.

> [!nao] Somar autovetores de autovalores diferentes
>
> $\vec{v} + \vec{w}$, com $\lambda = 2$ e $\lambda = 5$, vira $2\vec{v} + 5\vec{w}$: **não** é múltiplo da soma. Dentro do mesmo autoespaço, somar pode. Entre dois, não.

## Treine

**1.** $p(\lambda) = (\lambda - 1)^3(\lambda + 2)$. Tamanho da matriz e algébricas?

> [!resposta] Ver a resposta
>
> $4 \times 4$; $1$ tem 3, $-2$ tem 1.

**2.** Nela, a geométrica de $1$ pode ser 4?

> [!resposta] Ver a resposta
>
> **Não**: é no máximo 3.

**3.** Geométrica de $5$ em $\begin{pmatrix} 5 & 0 & 1 \\ 0 & 5 & 0 \\ 0 & 0 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $A - 5I$ tem posto 1: $3 - 1 = 2$.
