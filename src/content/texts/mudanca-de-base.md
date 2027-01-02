> [!definicao]
>
> A **matriz de mudança de base** de $B$ para $C$ traduz coordenadas:

$$
[\vec{v}]_C = P_{B \to C}\,[\vec{v}]_B
$$

As **colunas** dela são os vetores de $B$ escritos na base $C$.

> [!analogia] O dicionário
>
> Português para japonês. Para traduzir uma frase, você precisa saber como se diz **cada palavra** da frase, e montar. As colunas da matriz são as palavras: “como se diz $\vec{b}_1$ na língua $C$?” Sabendo as palavras da base, traduz-se qualquer frase. E o dicionário ao contrário é a **inversa**.

```figura
titulo: Tradução entre três línguas
plano: -0.4 10.6 -0.8 5.4
altura: igual
eixos: nenhum
passo: De B para a comum: a matriz P, com os vetores de B em colunas.
retangulo verde: 0 0 2.6 1.4 | base B
retangulo neutro: 4 3.4 2.6 1.4 | comum
retangulo lilas: 8 0 2.6 1.4 | base C
seta verde: 1.8 1.6 4 3.3
texto verde: 2.2 2.9 | P
passo: De C para a comum: a matriz Q.
retangulo verde: 0 0 2.6 1.4 | base B
retangulo neutro: 4 3.4 2.6 1.4 | comum
retangulo lilas: 8 0 2.6 1.4 | base C
seta verde: 1.8 1.6 4 3.3
texto verde: 2.2 2.9 | P
seta lilas: 8.8 1.6 6.6 3.3
texto lilas: 8.4 2.9 | Q
passo: De B direto para C: suba por P e desça pela inversa de Q.
retangulo verde: 0 0 2.6 1.4 | base B
retangulo neutro: 4 3.4 2.6 1.4 | comum
retangulo lilas: 8 0 2.6 1.4 | base C
seta verde: 1.8 1.6 4 3.3
texto verde: 2.2 2.9 | P
seta lilas: 6.6 3.3 8.8 1.6
texto lilas: 8.8 2.9 | Q⁻¹
seta ambar: 2.8 0.7 7.8 0.7
texto ambar: 5.3 1.2 | Q⁻¹P
```

## O caso mais comum

Uma das bases é a comum, a [canônica](/conceitos/base-de-um-espaco-vetorial). Aí:

- de $B$ para a comum: $P$, com os vetores de $B$ em colunas. **Sem conta.**
- da comum para $B$: $P^{-1}$.

**$B = \{(2, 1), (1, 1)\}$. Endereço de $(5, 3)$ em $B$?**

### 1. P

$\begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$

### 2. Inversa

$\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}$

### 3. Multiplique

$(5 - 3,\; -5 + 6)$

### 4. Resposta

$[\vec{v}]_B = (2, 1)$

---

```conta
As contas dos passos 2 e 3
\det P = 2 \cdot 1 - 1 \cdot 1 = 1 | o número de baixo da inversa
P^{-1} = \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix} | troque a diagonal, vire os outros sinais
\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix} \begin{pmatrix} 5 \\ 3 \end{pmatrix} = \begin{pmatrix} 5-3 \\ -5+6 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix} | traduza o vetor comum para a base $B$
2\,(2, 1) + 1\,(1, 1) = (5, 3) | confira: a receita $(2, 1)$ refaz o vetor
```

## Entre duas quaisquer

$$
P_{B \to C} = Q^{-1}P
$$

```conta
De onde vem
\vec{v} = P\,[\vec{v}]_B | com os vetores de $B$ em $P$
\vec{v} = Q\,[\vec{v}]_C | e os de $C$ em $Q$: é o **mesmo** vetor
Q\,[\vec{v}]_C = P\,[\vec{v}]_B | iguale as duas
[\vec{v}]_C = Q^{-1}P\,[\vec{v}]_B | tire o $Q$ pela esquerda: a matriz que traduz é $Q^{-1}P$
```

Suba para a comum com $P$ e desça para $C$ com $Q^{-1}$. Na hora da conta, escalone os dois juntos, e a resposta aparece à direita:

$$
(Q \mid P) \;\longrightarrow\; (I \mid Q^{-1}P)
$$

**$B = \{(2, 1), (1, 1)\}$ e $C = \{(1, 0), (1, 1)\}$.** Como dizer $(2, 1)$ em $C$? $1(1, 0) + 1(1, 1)$. E $(1, 1)$? É o próprio segundo de $C$: $(0, 1)$.

$$
P_{B \to C} = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}
$$

```conta
O mesmo, por linhas, e um teste
\left(\begin{array}{rr|rr} 1 & 1 & 2 & 1 \\ 0 & 1 & 1 & 1 \end{array}\right) | $C$ em colunas à esquerda, $B$ à direita
\left(\begin{array}{rr|rr} 1 & 0 & 1 & 0 \\ 0 & 1 & 1 & 1 \end{array}\right) | $L_1 \to L_1 - L_2$: a direita é a matriz que procuramos
[\vec{v}]_B = (2, 1) | teste com o vetor $(5, 3)$, que já conhecemos
\begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 \\ 3 \end{pmatrix} | o endereço dele em $C$
2\,(1, 0) + 3\,(1, 1) = (5, 3) | confira com os vetores de $C$: é o mesmo vetor
```

> [!nao] A direção parece trocada
>
> A matriz que tem os vetores **novos** em colunas leva do endereço **novo** ao **velho**. É a confusão mais comum do assunto. Na dúvida, teste com $(1, 0)$: deve sair o primeiro vetor da base de partida.

## A rotação de eixos é isto

Girar os eixos de um ângulo $\theta$ é adotar a base $(\cos\theta, \operatorname{sen}\theta)$, $(-\operatorname{sen}\theta, \cos\theta)$:

$$
P = \begin{pmatrix} \cos\theta & -\operatorname{sen}\theta \\ \operatorname{sen}\theta & \cos\theta \end{pmatrix}
$$

São as fórmulas de [rotação de eixos](/conceitos/rotacao-de-eixos) das cônicas. E a inversa é a transposta, porque a base é [ortonormal](/conceitos/bases-ortonormais).

```conta
Girar os eixos 90° e achar o endereço novo
P = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} | $\cos 90° = 0$ e $\operatorname{sen} 90° = 1$: o eixo novo aponta para cima
P^{-1} = P^T = \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix} | em base ortonormal, transponha
\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix} \begin{pmatrix} 3 \\ 5 \end{pmatrix} = \begin{pmatrix} 5 \\ -3 \end{pmatrix} | o ponto comum $(3, 5)$ no endereço novo
5\,(0, 1) - 3\,(-1, 0) = (3, 5) | confira: 5 no eixo que sobe, $-3$ no que vai para a esquerda
```

## Mover o objeto ou a câmera

A mesma matriz tem duas leituras. Em uma, o **vetor** se move e a grade fica. Na outra, o vetor fica e a **grade** muda. Em um jogo, andar para a direita ou deslocar o mundo para a esquerda produzem a mesma imagem. A mudança de base é a segunda leitura.

> [!sim] Mais de duas trocas
>
> $P_{C \to D}\,P_{B \to C} = P_{B \to D}$. Os vizinhos se encaixam, como dominó. Confira sempre se o meio combina.

## E as matrizes, mudam?

Também. Se uma transformação é $A$ nos eixos comuns, na base $B$ ela é $P^{-1}AP$: traduza, transforme, traduza de volta.

```conta
Com números
A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} \quad P = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} | a transformação, e a base $(1, 1)$, $(1, -1)$
AP = \begin{pmatrix} 3 & 1 \\ 3 & -1 \end{pmatrix} | o que $A$ faz com cada vetor da base
P^{-1} = \frac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} | $\det P = -2$
P^{-1}AP = \frac{1}{2}\begin{pmatrix} 6 & 0 \\ 0 & 2 \end{pmatrix} = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix} | na base nova, a matriz ficou diagonal
```

É o assunto das [matrizes semelhantes](/conceitos/matrizes-semelhantes), e o caminho para a [diagonalização](/conceitos/diagonalizar-uma-matriz).

## Treine

**1.** Matriz de $B = \{(3, 1), (0, 2)\}$ para a comum.

> [!resposta] Ver a resposta
>
> Ponha cada vetor em pé, na ordem:
>
> $$
> \begin{pmatrix} 3 & 0 \\ 1 & 2 \end{pmatrix}
> $$
>
> Nenhuma conta.

**2.** Com ela, quem é o vetor de endereço $(1, 2)$?

> [!resposta] Ver a resposta
>
> $$
> \begin{pmatrix} 3 & 0 \\ 1 & 2 \end{pmatrix} \begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} 3+0 \\ 1+4 \end{pmatrix} = \begin{pmatrix} 3 \\ 5 \end{pmatrix}
> $$
>
> O mesmo que $1\,(3, 1) + 2\,(0, 2)$.

**3.** Se $P$ traduz de $B$ para $C$, o que traduz de $C$ para $B$?

> [!resposta] Ver a resposta
>
> De $[\vec{v}]_C = P\,[\vec{v}]_B$, multiplique pela esquerda: $P^{-1}[\vec{v}]_C = [\vec{v}]_B$.
>
> É **$P^{-1}$**, o dicionário ao contrário.
