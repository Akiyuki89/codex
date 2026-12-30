> [!definicao]
>
> Todo sistema linear se escreve $A\vec{x} = \vec{b}$. $A$ é a **matriz dos coeficientes**, $\vec{x}$ é a coluna das letras e $\vec{b}$ é o lado direito. Juntando $A$ e $\vec{b}$, tem-se a **matriz aumentada**:

$$
\begin{cases} 2x + 3y = 8 \\ x - y = -1 \end{cases} \;\longrightarrow\; \left(\begin{array}{rr|r} 2 & 3 & 8 \\ 1 & -1 & -1 \end{array}\right)
$$

> [!analogia] O placar do jogo
>
> Ninguém escreve “o time da casa fez 2 gols e o visitante fez 1”. Escreve **2 × 1**. A posição já diz de quem é cada número. Na matriz, a primeira coluna é sempre do $x$, a segunda é do $y$. Escrever as letras em toda linha seria repetir o óbvio.

```figura
titulo: Dos nomes para os lugares
plano: 0 9 0 4.4
altura: igual
eixos: nenhum
passo: Um sistema: duas frases com letras.
texto neutro: 4.5 3 | 2x + 3y = 8
texto neutro: 4.5 2 | 1x − 1y = −1
passo: Os números do x em uma coluna, os do y em outra.
retangulo verde: 2.4 1.2 1.2 2.4
retangulo lilas: 3.8 1.2 1.2 2.4
texto neutro: 3 3 | 2
texto neutro: 3 1.8 | 1
texto neutro: 4.4 3 | 3
texto neutro: 4.4 1.8 | −1
texto verde: 3 0.7 | x
texto lilas: 4.4 0.7 | y
passo: O lado direito, separado por um traço.
retangulo verde: 2.4 1.2 1.2 2.4
retangulo lilas: 3.8 1.2 1.2 2.4
retangulo ambar: 5.8 1.2 1.2 2.4
segmento neutro: 5.4 1.1 5.4 3.7
texto neutro: 3 3 | 2
texto neutro: 3 1.8 | 1
texto neutro: 4.4 3 | 3
texto neutro: 4.4 1.8 | −1
texto neutro: 6.4 3 | 8
texto neutro: 6.4 1.8 | −1
texto verde: 3 0.7 | x
texto lilas: 4.4 0.7 | y
texto ambar: 6.4 0.7 | b
```

## Passo a passo

**$x + 2z = 5$, $3y - z = 1$, $4x + y = 6$.**

### 1. Alinhe as letras

$x$, $y$, $z$, nessa ordem

### 2. Falta alguma?

Ponha **0**

### 3. Copie os números

uma linha por equação

$$
\left(\begin{array}{rrr|r} 1 & 0 & 2 & 5 \\ 0 & 3 & -1 & 1 \\ 4 & 1 & 0 & 6 \end{array}\right)
$$

> [!nao] Não pule os zeros
>
> Escrever a primeira linha como $1\;\;2\;|\;5$ põe o 2 no lugar do $y$. O sistema vira outro, sem nenhum aviso.

> [!nao] Arrume a equação antes
>
> Em $3y = 2x + 7$, o $2x$ está do outro lado. Passe: $-2x + 3y = 7$. Só então leia.

## Ax = b, pelas linhas

Cada linha de $A$ faz um [produto escalar](/conceitos/produto-escalar) com $\vec{x}$:

$$
\begin{pmatrix} 2 & 3 \\ 1 & -1 \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 2x + 3y \\ x - y \end{pmatrix}
$$

Cada linha é uma reta, e a solução é onde elas se cruzam.

## Ax = b, pelas colunas

Agora leia **em pé**:

$$
x\begin{pmatrix} 2 \\ 1 \end{pmatrix} + y\begin{pmatrix} 3 \\ -1 \end{pmatrix} = \begin{pmatrix} 8 \\ -1 \end{pmatrix}
$$

A pergunta mudou: **quanto de cada coluna** é preciso misturar para dar $\vec{b}$? É uma [combinação linear](/conceitos/combinacao-linear). A resposta é a mesma: $x = 1$, $y = 2$.

```figura
titulo: Uma vez a primeira coluna, duas vezes a segunda
plano: -1 9.4 -2.6 2.4
altura: igual
passo: As duas colunas e o alvo b.
seta verde: 0 0 2 1 | (2, 1) @ 1.4 1.6
seta lilas: 0 0 3 -1 | (3, −1) @ 2.6 -1.6
ponto ambar: 8 -1 | b @ 8.4 -0.5
passo: Uma da verde, depois duas da lilás: chegou.
seta verde: 0 0 2 1 | 1 × @ 0.8 1.1
seta lilas: 2 1 5 0
seta lilas: 5 0 8 -1 | 2 × @ 5.4 0.8
ponto ambar: 8 -1 | b @ 8.4 -0.5
```

> [!sim] As duas leituras se completam
>
> Linhas são boas para **resolver**. Colunas são boas para **entender** se existe solução: ela existe quando $\vec{b}$ pode ser feito com as colunas.

## Parece ax = b, e é

Com números, $5x = 10$ se resolve dividindo: $x = \frac{10}{5}$. Aqui, $A\vec{x} = \vec{b}$ se resolveria “dividindo por $A$”. Essa divisão existe às vezes, e se chama [matriz inversa](/conceitos/matriz-inversa): $\vec{x} = A^{-1}\vec{b}$.

## Voltar da matriz

$\left(\begin{array}{rr|r} 1 & 0 & 4 \\ 0 & 1 & -2 \end{array}\right)$ lê-se: $1x + 0y = 4$ e $0x + 1y = -2$. É a **resposta pronta**: $x = 4$, $y = -2$. O objetivo do [escalonamento](/conceitos/escalonamento) é transformar qualquer matriz nesta.

## Treine

**1.** Matriz aumentada de $x - 3y = 2$ e $5y = 10$.

> [!resposta] Ver a resposta
>
> Linhas $(1, -3 \mid 2)$ e $(0, 5 \mid 10)$.

**2.** Que equação é a linha $(2, 0, -1 \mid 7)$?

> [!resposta] Ver a resposta
>
> $2x - z = 7$.

**3.** Quanto de $(1, 0)$ e de $(1, 1)$ dá $(5, 2)$?

> [!resposta] Ver a resposta
>
> $3$ do primeiro e $2$ do segundo.
