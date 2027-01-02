> [!definicao]
>
> Uma matriz $A$, $m \times n$, de posto $r$, tem quatro subespaços:

| Onde | Subespaço | Dimensão |
| --- | --- | --- |
| entrada, $\mathbb{R}^n$ | [espaço linha](/conceitos/espaco-coluna-e-espaco-linha) | $r$ |
| entrada, $\mathbb{R}^n$ | [núcleo](/conceitos/nucleo-de-uma-matriz) | $n - r$ |
| saída, $\mathbb{R}^m$ | espaço coluna | $r$ |
| saída, $\mathbb{R}^m$ | núcleo de $A^T$ | $m - r$ |

Em cada lado, os dois são [perpendiculares](/conceitos/complemento-ortogonal) e completam o espaço.

> [!analogia] O tradutor e o que se perde
>
> Uma frase entra em português e sai em inglês. Parte do que você disse **passa** (o espaço linha). Parte **se perde**, como um trocadilho (o núcleo). Do outro lado, há frases em inglês que **podem sair** (o espaço coluna) e jeitos de falar que essa tradução **nunca** produz (o núcleo de $A^T$).

```figura
titulo: O mapa dos quatro
plano: -0.4 11.4 -0.8 6.4
altura: igual
eixos: nenhum
poligono verde: 0.4 3 2.4 5.6 4.6 3.9 2.6 1.3 | linha
poligono erro: 2.6 1.3 4.6 3.9 5.4 3.3 3.4 0.7 | núcleo @ 4.4 0.4
poligono verde: 7 3 9 5.6 10.6 4.4 8.6 1.8 | coluna
poligono neutro: 8.6 1.8 10.6 4.4 11.2 3.9 9.2 1.3 | núcleo Aᵀ @ 10 0.7
seta ambar: 3.8 4.9 7.6 4.9 | A @ 5.8 5.4
seta erro: 5.3 2.6 7.5 2.6 | 0 @ 7.9 2.6
texto neutro: 1.6 6 | entrada
texto neutro: 8 6 | saída
```

## Achar os quatro

**$A = \begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \end{pmatrix}$.**

### 1. Posto

linhas múltiplas: $r = 1$

### 2. Espaço linha

gerado por $(1, 2, 3)$: uma reta

### 3. Núcleo

$x + 2y + 3z = 0$: um plano, com base $(-2, 1, 0)$ e $(-3, 0, 1)$

### 4. Espaço coluna

gerado por $(1, 2)$: uma reta

### 5. Núcleo de Aᵀ

$x + 2y = 0$: gerado por $(-2, 1)$

---

```conta
As contas dos dois núcleos
\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \end{pmatrix} \to \begin{pmatrix} 1 & 2 & 3 \\ 0 & 0 & 0 \end{pmatrix} | $L_2 - 2L_1$: um pivô, então $r = 1$
x = -2y - 3z | a única equação, com $y$ e $z$ livres
y\,(-2, 1, 0) + z\,(-3, 0, 1) | a base do núcleo: dois vetores
A^T = \begin{pmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{pmatrix} \to \begin{pmatrix} 1 & 2 \\ 0 & 0 \\ 0 & 0 \end{pmatrix} | agora a transposta: $L_2 - 2L_1$ e $L_3 - 3L_1$
x = -2y: \; y\,(-2, 1) | a base do núcleo de $A^T$: um vetor
```

```conta
Conferir os ângulos retos
(1, 2, 3) \cdot (-2, 1, 0) = -2 + 2 + 0 = 0 | espaço linha com o primeiro do núcleo
(1, 2, 3) \cdot (-3, 0, 1) = -3 + 0 + 3 = 0 | espaço linha com o segundo
(1, 2) \cdot (-2, 1) = -2 + 2 = 0 | espaço coluna com o núcleo de $A^T$
```

Dimensões: $1 + 2 = 3$ na entrada, $1 + 1 = 2$ na saída ✓. E os pares são perpendiculares ✓.

## Por que são perpendiculares

$A\vec{x} = \vec{0}$ diz, linha por linha: produto escalar de $\vec{x}$ com cada **linha** é zero. Quem está no núcleo é perpendicular a todas as linhas. Troque $A$ por $A^T$ e a mesma frase vale para as **colunas**.

```conta
E as misturas das linhas?
\vec{l}_1 \cdot \vec{x} = 0 \quad \vec{l}_2 \cdot \vec{x} = 0 | $\vec{x}$ está no núcleo: zero com cada linha
(a\vec{l}_1 + b\vec{l}_2) \cdot \vec{x} | um vetor qualquer do espaço linha, com $\vec{x}$
= a(\vec{l}_1 \cdot \vec{x}) + b(\vec{l}_2 \cdot \vec{x}) | o produto escalar distribui
= a \cdot 0 + b \cdot 0 = 0 | perpendicular a **todo** o espaço linha
```

## O que acontece com um vetor

Todo $\vec{x}$ se parte: $\vec{x} = \vec{x}_{\text{linha}} + \vec{x}_{\text{núcleo}}$. A matriz apaga a segunda parte e leva a primeira ao espaço coluna, **sem confundir** dois pontos. Do espaço linha para o espaço coluna, ela tem inversa. Essa volta é a [pseudoinversa](/conceitos/pseudoinversa).

```conta
Partir $\vec{x} = (14, 0, 0)$, com a mesma matriz
\vec{x}_{\text{linha}} = t\,(1, 2, 3) | a parte do espaço linha é um múltiplo de $(1, 2, 3)$
t = \frac{(14, 0, 0) \cdot (1, 2, 3)}{(1, 2, 3) \cdot (1, 2, 3)} = \frac{14}{14} = 1 | a projeção sobre a reta
(14, 0, 0) - (1, 2, 3) = (13, -2, -3) | o que sobra é a parte do núcleo
13 + 2 \cdot (-2) + 3 \cdot (-3) = 0 | confira: está mesmo no núcleo
A\,(14, 0, 0) = A\,(1, 2, 3) = (14, 28) | as duas entradas dão a mesma saída: a outra parte se apagou
```

## Todo sistema, no mapa

| Pergunta | Resposta |
| --- | --- |
| $A\vec{x} = \vec{b}$ tem solução? | $\vec{b}$ está no espaço coluna |
| é única? | o núcleo é só o zero |
| qual a menor? | a que está no espaço **linha** |
| sem solução, o que fazer? | [projete](/conceitos/minimos-quadrados) $\vec{b}$ no espaço coluna |

> [!nao] Linha e coluna vivem em lugares diferentes
>
> Em uma $2 \times 3$, o espaço linha está em $\mathbb{R}^3$ e o coluna em $\mathbb{R}^2$. Só a **dimensão** é a mesma. Não faz sentido perguntar se um é perpendicular ao outro.

> [!nao] O erro mais comum em provas
>
> “O núcleo é perpendicular ao espaço coluna.” **Não.** É perpendicular ao espaço **linha**. Só coincide se a matriz é simétrica.

## Bases perfeitas para os quatro

A [SVD](/conceitos/decomposicao-em-valores-singulares) entrega bases ortonormais de todos de uma vez: as $r$ primeiras colunas de $V$ e as $r$ primeiras de $U$ para linha e coluna, e as que sobram para os dois núcleos.

> [!sim] Em uma rede
>
> Na matriz de incidência de um [circuito](/conceitos/circuitos-e-redes-de-fluxo), os quatro têm nome de física. O núcleo são os potenciais todos iguais. O núcleo da transposta são as **voltas**. A lei das malhas e a lei dos nós são a perpendicularidade entre eles.

## Treine

**1.** $A$ é $5 \times 8$ com posto 3. As quatro dimensões?

> [!resposta] Ver a resposta
>
> Linha: $r = 3$. Núcleo: $n - r = 8 - 3 = 5$.
>
> Coluna: $r = 3$. Núcleo de $A^T$: $m - r = 5 - 3 = 2$.
>
> **3, 5, 3, 2**. Confira: $3 + 5 = 8$ e $3 + 2 = 5$.

**2.** Quadrada com inversa. Quais são os núcleos?

> [!resposta] Ver a resposta
>
> O posto é $n$. Os núcleos têm dimensão $n - n = 0$.
>
> Só o **zero**, os dois.

**3.** $(1, 1, 1)$ pode estar no espaço linha se $(1, 2, 1)$ está no núcleo?

> [!resposta] Ver a resposta
>
> Teriam de ser perpendiculares.
>
> $(1, 1, 1) \cdot (1, 2, 1) = 1 + 2 + 1 = 4$, que não é zero.
>
> **Não** pode.
