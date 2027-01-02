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

Veja que a conta devolve mesmo o sistema. Use a solução $x = 1$ e $y = 2$:

```conta
A matriz da definição vezes $(1, 2)$
\begin{pmatrix} 2 & 3 \\ 1 & -1 \end{pmatrix} \begin{pmatrix} 1 \\ 2 \end{pmatrix} | a matriz dos coeficientes vezes a coluna das letras
\text{linha 1: } 2 \cdot 1 + 3 \cdot 2 = 8 | primeiro com primeiro, segundo com segundo, e some
\text{linha 2: } 1 \cdot 1 + (-1) \cdot 2 = -1 | o mesmo com a linha de baixo
\begin{pmatrix} 2 & 3 \\ 1 & -1 \end{pmatrix} \begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} 8 \\ -1 \end{pmatrix} | é o lado direito: $(1, 2)$ resolve
```

Cada linha é uma reta, e a solução é onde elas se cruzam.

## Ax = b, pelas colunas

Agora leia **em pé**:

$$
x\begin{pmatrix} 2 \\ 1 \end{pmatrix} + y\begin{pmatrix} 3 \\ -1 \end{pmatrix} = \begin{pmatrix} 8 \\ -1 \end{pmatrix}
$$

A pergunta mudou: **quanto de cada coluna** é preciso misturar para dar $\vec{b}$? É uma [combinação linear](/conceitos/combinacao-linear).

```conta
De onde vem a leitura por colunas
\begin{pmatrix} 2x+3y \\ x-y \end{pmatrix} = \begin{pmatrix} 2x \\ x \end{pmatrix} + \begin{pmatrix} 3y \\ -y \end{pmatrix} | separe o que tem $x$ do que tem $y$
= x\begin{pmatrix} 2 \\ 1 \end{pmatrix} + y\begin{pmatrix} 3 \\ -1 \end{pmatrix} | em cada coluna, a letra é comum: ponha em evidência
1\begin{pmatrix} 2 \\ 1 \end{pmatrix} + 2\begin{pmatrix} 3 \\ -1 \end{pmatrix} | use $x = 1$ e $y = 2$
= \begin{pmatrix} 2 \\ 1 \end{pmatrix} + \begin{pmatrix} 6 \\ -2 \end{pmatrix} | multiplique cada coluna pela sua medida
= \begin{pmatrix} 8 \\ -1 \end{pmatrix} | some: a mistura dá o lado direito
```

A resposta é a mesma: $x = 1$, $y = 2$.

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

Lado a lado, os passos são os mesmos:

```conta
Com número e com matriz
5x = 10 | um número vezes a letra
\frac{1}{5} \cdot 5x = \frac{1}{5} \cdot 10 | multiplique os dois lados pelo inverso de 5
x = 2 | $\frac{1}{5} \cdot 5 = 1$, e 1 vezes $x$ é $x$
A\vec{x} = \vec{b} | uma matriz vezes a coluna das letras
A^{-1}A\vec{x} = A^{-1}\vec{b} | multiplique os dois lados, **pela esquerda**, pela inversa
\vec{x} = A^{-1}\vec{b} | $A^{-1}A$ é a matriz identidade, que faz o papel do 1
```

## Voltar da matriz

$\left(\begin{array}{rr|r} 1 & 0 & 4 \\ 0 & 1 & -2 \end{array}\right)$ lê-se: $1x + 0y = 4$ e $0x + 1y = -2$. É a **resposta pronta**: $x = 4$, $y = -2$. O objetivo do [escalonamento](/conceitos/escalonamento) é transformar qualquer matriz nesta.

## Treine

**1.** Matriz aumentada de $x - 3y = 2$ e $5y = 10$.

> [!resposta] Ver a resposta
>
> Na primeira, $1x - 3y = 2$: linha $(1, -3 \mid 2)$.
>
> Na segunda falta o $x$. Escreva $0x + 5y = 10$: linha $(0, 5 \mid 10)$.
>
> $$
> \left(\begin{array}{rr|r} 1 & -3 & 2 \\ 0 & 5 & 10 \end{array}\right)
> $$

**2.** Que equação é a linha $(2, 0, -1 \mid 7)$?

> [!resposta] Ver a resposta
>
> Devolva as letras, na ordem $x$, $y$, $z$: $2x + 0y - 1z = 7$.
>
> O $0y$ some. Fica **$2x - z = 7$**.

**3.** Quanto de $(1, 0)$ e de $(1, 1)$ dá $(5, 2)$?

> [!resposta] Ver a resposta
>
> A mistura é $a\,(1, 0) + b\,(1, 1) = (a + b,\; b)$.
>
> Segunda coordenada: $b = 2$. Primeira: $a + 2 = 5$, então $a = 3$.
>
> **3 do primeiro e 2 do segundo.** Confira: $(3, 0) + (2, 2) = (5, 2)$.
