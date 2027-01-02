> [!definicao]
>
> Uma **base** de um espaço vetorial é um conjunto de vetores que

1. **[gera](/conceitos/conjunto-gerador)** o espaço todo, e
2. é **[linearmente independente](/conceitos/dependencia-linear)**.

> [!analogia] A mala perfeita
>
> Falta roupa e você passa frio: não **gera**. Roupa repetida e a mala não fecha: tem **sobra**. A mala perfeita tem tudo de que você precisa e nada que dê para tirar. Existem muitas malas perfeitas para a mesma viagem. Curiosamente, todas têm **o mesmo número** de peças.

```figura
titulo: Falta, sobra, ou na medida
plano: -3.4 3.8 -2.4 3
altura: igual
passo: Um vetor só: não alcança o plano. Falta.
segmento verde: -3.4 -1.7 3.8 1.9
seta ambar: 0 0 2 1
passo: Três: alcançam, mas um é feito dos outros. Sobra.
retangulo verde: -3.4 -2.4 7.2 5.4
seta ambar: 0 0 2 1
seta lilas: 0 0 -1 2
seta erro: 0 0 1 3
passo: Dois não paralelos: na medida. É uma base.
retangulo verde: -3.4 -2.4 7.2 5.4
seta ambar: 0 0 2 1
seta lilas: 0 0 -1 2
```

## A mais famosa

A base **canônica** de $\mathbb{R}^3$:

$$
\vec{e}_1 = (1, 0, 0) \qquad \vec{e}_2 = (0, 1, 0) \qquad \vec{e}_3 = (0, 0, 1)
$$

Com ela, a receita se lê direto: $(4, -2, 7) = 4\vec{e}_1 - 2\vec{e}_2 + 7\vec{e}_3$. São os $\vec{i}$, $\vec{j}$, $\vec{k}$ da [geometria](/conceitos/vetores-em-3d).

Outros espaços têm a sua:

| Espaço | Base natural |
| --- | --- |
| $P_2$ | $1,\; x,\; x^2$ |
| matrizes $2 \times 2$ | quatro, com um 1 em cada casa |
| plano $x = 0$ em 3D | $\vec{e}_2$, $\vec{e}_3$ |

## É base?

**$(1, 1, 0)$, $(1, 0, 1)$, $(0, 1, 1)$ em $\mathbb{R}^3$.**

### 1. Quantos são?

3 vetores, 3 coordenadas: possível

### 2. Determinante

$-2 \neq 0$

### 3. Resposta

São LI **e** geram: é base

---

```conta
O determinante, e o que ele garante
\begin{vmatrix} 1 & 1 & 0 \\ 1 & 0 & 1 \\ 0 & 1 & 1 \end{vmatrix} = (0 + 0 + 0) - (0 + 1 + 1) | Sarrus
= -2 | não é zero: a matriz tem inversa
A\vec{x} = \vec{0} \;\Rightarrow\; \vec{x} = \vec{0} | só a mistura nula dá zero: **LI**
A\vec{x} = \vec{b} \;\Rightarrow\; \vec{x} = A^{-1}\vec{b} | todo alvo tem receita: **geram**
```

```conta
Um teste: a receita de $(3, 2, 5)$
a + b = 3 \quad a + c = 2 \quad b + c = 5 | uma equação por coordenada
2(a + b + c) = 10 | some as três
a + b + c = 5 | divida por 2
c = 5 - 3 = 2 | tire a primeira, $a + b$
b = 5 - 2 = 3 \quad a = 5 - 5 = 0 | tire a segunda, e depois a terceira: receita $(0, 3, 2)$
```

> [!sim] Com a quantidade certa, um teste basta
>
> Com $n$ vetores em $\mathbb{R}^n$, ser LI e gerar acontecem **juntos**. Teste só um. Com quantidade errada, nem teste: não é base.

## Uma receita só

Por que exigir independência? Porque assim cada vetor tem **uma única** escrita. Se houvesse duas,

$$
a\vec{u} + b\vec{v} = c\vec{u} + d\vec{v} \;\Rightarrow\; (a - c)\vec{u} + (b - d)\vec{v} = \vec{0}
$$

e, sendo LI, $a = c$ e $b = d$. Eram a mesma. Os números da receita são as [coordenadas](/conceitos/coordenadas-em-uma-base) naquela base.

```conta
Com números, na base $(1, 1)$, $(1, -1)$
a\,(1, 1) + b\,(1, -1) = (6, 2) | quantas receitas há para $(6, 2)$?
a + b = 6 \quad a - b = 2 | o sistema
2a = 8 \;\Rightarrow\; a = 4 | some as duas
b = 6 - 4 = 2 | uma receita só: $(4, 2)$
```

## Como conseguir uma base

**Enxugando.** Tem geradores demais? Coloque em colunas, [escalone](/conceitos/como-testar-independencia-linear) e fique com as colunas que têm pivô.

```conta
Enxugar quatro setas do plano
\begin{pmatrix} 1 & 2 & 1 & 0 \\ 1 & 2 & 0 & 1 \end{pmatrix} | as setas $(1,1)$, $(2,2)$, $(1,0)$ e $(0,1)$ em colunas
\begin{pmatrix} 1 & 2 & 1 & 0 \\ 0 & 0 & -1 & 1 \end{pmatrix} | $L_2 \to L_2 - L_1$: pivôs nas colunas 1 e 3
(1, 1) \text{ e } (1, 0) | fique com as colunas 1 e 3 da matriz **original**: é uma base
```

**Completando.** Tem poucos, e são LI? Junte os vetores canônicos no fim, escalone, e fique com as colunas de pivô. Os seus entram primeiro, e os canônicos só preenchem os buracos.

**Lendo uma equação.** O plano $x + y + z = 0$: $x = -y - z$, e

$$
(-y - z, y, z) = y(-1, 1, 0) + z(-1, 0, 1)
$$

A base é $(-1, 1, 0)$ e $(-1, 0, 1)$. As duas cumprem a equação, $-1 + 1 + 0 = 0$ e $-1 + 0 + 1 = 0$, e nenhuma é múltiplo da outra.

> [!nao] O zero nunca está em uma base
>
> Ele torna qualquer conjunto dependente. E a ordem conta: $\{\vec{u}, \vec{v}\}$ e $\{\vec{v}, \vec{u}\}$ dão coordenadas trocadas.

## Por que trocar de base?

Porque o problema pode ser torto e a base, não. Um navio que balança tem contas horríveis nos eixos norte-sul, e simples nos eixos **do navio**. Uma [elipse girada](/conceitos/rotacao-de-eixos) fica limpa nos eixos dela. Metade da álgebra linear é achar a base em que o problema **fica fácil**: é o que faz a [diagonalização](/conceitos/diagonalizar-uma-matriz).

## Treine

**1.** $(1, 2)$ e $(2, 4)$ formam base do plano?

> [!resposta] Ver a resposta
>
> $\begin{vmatrix} 1 & 2 \\ 2 & 4 \end{vmatrix} = 4 - 4 = 0$: LD.
>
> **Não**: são paralelos, e só geram uma reta.

**2.** Base da reta $y = 3x$.

> [!resposta] Ver a resposta
>
> Um ponto da reta é $(x, 3x) = x\,(1, 3)$.
>
> **$(1, 3)$** gera tudo, e um vetor sozinho que não é zero é LI.

**3.** Quatro vetores podem ser base de $\mathbb{R}^3$?

> [!resposta] Ver a resposta
>
> **Nunca**. Com 4 vetores e 3 coordenadas, a escada tem no máximo 3 pivôs.
>
> Uma das 4 colunas fica sem pivô: são LD, e um sempre sobra.
