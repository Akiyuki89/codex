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

```conta
O autoespaço de 2 em cada uma
\begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | na primeira, $A - 2I$ é toda zero: nenhuma condição
(x, y) = x(1, 0) + y(0, 1) | duas letras livres: o plano inteiro, dimensão 2
\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} y \\ 0 \end{pmatrix} | na segunda, $A - 2I$ tem um 1
y = 0 | uma condição
(x, 0) = x(1, 0) | uma letra livre: uma reta, dimensão **1**
```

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

---

```conta
De onde veio o polinômio
(2 - \lambda) \cdot \begin{vmatrix} 3-\lambda & 1 \\ 1 & 3-\lambda \end{vmatrix} | abra pela linha 2, que só tem um número
= (2 - \lambda)\left[(3 - \lambda)^2 - 1\right] | diagonal menos a outra
= (2 - \lambda)(\lambda^2 - 6\lambda + 8) | $9 - 1 = 8$
= (2 - \lambda)(\lambda - 2)(\lambda - 4) | somam 6 e multiplicam 8: 2 e 4
= -(\lambda - 2)^2(\lambda - 4) | $2 - \lambda = -(\lambda - 2)$
```

```conta
O autoespaço do 2
x + y + z = 0 | a única condição de $A - 2I$
x = -y - z | duas letras livres, $y$ e $z$
(-y - z, \; y, \; z) = y(-1, 1, 0) + z(-1, 0, 1) | separe por letra: dimensão 2
(1, -1, 0) \quad (1, 0, -1) | as mesmas direções, com o sinal trocado
(3 - 1, \; -2, \; 1 - 1) = (2, -2, 0) | confere: $A$ em $(1, -1, 0)$ dá o dobro
```

```conta
O autoespaço do 4
\begin{pmatrix} -1 & 1 & 1 \\ 0 & -2 & 0 \\ 1 & 1 & -1 \end{pmatrix} | $A - 4I$
-2y = 0 \;\Rightarrow\; y = 0 | linha 2
-x + z = 0 \;\Rightarrow\; z = x | linha 1, com $y = 0$; a linha 3 diz o mesmo
x(1, 0, 1) | uma letra livre: dimensão 1
A(1, 0, 1) = (3 + 1, \; 0, \; 1 + 3) = (4, 0, 4) | confere: quatro vezes
```

A conta da geométrica é sempre $n - \text{posto}(A - \lambda I)$: o [teorema do núcleo e da imagem](/conceitos/teorema-do-nucleo-e-da-imagem).

## A regra

$$
1 \leq \text{geométrica} \leq \text{algébrica}
$$

Pelo menos 1, porque se é autovalor tem de haver algum autovetor. Se a algébrica é 1, a geométrica **é** 1, sem conta.

**E por que nunca passa da algébrica?** Com duas direções para o mesmo $\lambda_0$, ponha os dois autovetores no começo de uma base:

```conta
Geométrica 2 obriga algébrica pelo menos 2
A\vec{v}_1 = \lambda_0\vec{v}_1 \quad A\vec{v}_2 = \lambda_0\vec{v}_2 | os dois autovetores, nos dois primeiros lugares da base
\begin{pmatrix} \lambda_0 & 0 & * \\ 0 & \lambda_0 & * \\ 0 & 0 & * \end{pmatrix} | nessa base, a matriz tem estas duas colunas
p(\lambda) = (\lambda_0 - \lambda)(\lambda_0 - \lambda)(* - \lambda) | o determinante, pela diagonal
(\lambda_0 - \lambda)^2 | o fator já aparece **duas** vezes. Trocar de base não muda $p$
```

Quando falta alguém (geométrica menor), a matriz é chamada de **defeituosa**, e não dá para [diagonalizar](/conceitos/quando-da-para-diagonalizar). O remédio é a [forma de Jordan](/conceitos/forma-de-jordan).

## Autovalores diferentes não se misturam

Autovetores de autovalores **distintos** são sempre [independentes](/conceitos/dependencia-linear). Prova com dois: se $\vec{w} = k\vec{v}$, então os dois estariam na mesma reta e teriam o mesmo $\lambda$. Contradição.

```conta
A prova, em contas
a\vec{v} + b\vec{w} = \vec{0} | suponha uma mistura que dá zero; $A\vec{v} = 2\vec{v}$ e $A\vec{w} = 5\vec{w}$
2a\vec{v} + 5b\vec{w} = \vec{0} | aplique $A$ nos dois lados
2a\vec{v} + 2b\vec{w} = \vec{0} | multiplique a primeira linha por 2
3b\vec{w} = \vec{0} \;\Rightarrow\; b = 0 | subtraia: o $\vec{v}$ some, e $\vec{w}$ não é zero
a\vec{v} = \vec{0} \;\Rightarrow\; a = 0 | volte: só a mistura nula serve, são **independentes**
```

> [!nao] Somar autovetores de autovalores diferentes
>
> $\vec{v} + \vec{w}$, com $\lambda = 2$ e $\lambda = 5$, vira $2\vec{v} + 5\vec{w}$: **não** é múltiplo da soma. Dentro do mesmo autoespaço, somar pode. Entre dois, não.

## Treine

**1.** $p(\lambda) = (\lambda - 1)^3(\lambda + 2)$. Tamanho da matriz e algébricas?

> [!resposta] Ver a resposta
>
> O grau do polinômio é o tamanho: $3 + 1 = 4$, então $4 \times 4$.
>
> Os expoentes são as algébricas: $1$ tem 3, $-2$ tem 1.

**2.** Nela, a geométrica de $1$ pode ser 4?

> [!resposta] Ver a resposta
>
> $\text{geométrica} \leq \text{algébrica} = 3$.
>
> **Não**. Se fosse 4, todo vetor teria $\lambda = 1$, e o $-2$ não caberia.

**3.** Geométrica de $5$ em $\begin{pmatrix} 5 & 0 & 1 \\ 0 & 5 & 0 \\ 0 & 0 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Tirando 5 da diagonal, sobra só o 1 do canto: $A - 5I$ tem posto 1.
>
> $3 - 1 = 2$.
>
> A condição é $z = 0$, e as direções são $(1, 0, 0)$ e $(0, 1, 0)$.
