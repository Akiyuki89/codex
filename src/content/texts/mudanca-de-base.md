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

## Entre duas quaisquer

$$
P_{B \to C} = Q^{-1}P
$$

Suba para a comum com $P$ e desça para $C$ com $Q^{-1}$. Na hora da conta, escalone os dois juntos, e a resposta aparece à direita:

$$
(Q \mid P) \;\longrightarrow\; (I \mid Q^{-1}P)
$$

**$B = \{(2, 1), (1, 1)\}$ e $C = \{(1, 0), (1, 1)\}$.** Como dizer $(2, 1)$ em $C$? $1(1, 0) + 1(1, 1)$. E $(1, 1)$? É o próprio segundo de $C$: $(0, 1)$.

$$
P_{B \to C} = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}
$$

> [!nao] A direção parece trocada
>
> A matriz que tem os vetores **novos** em colunas leva do endereço **novo** ao **velho**. É a confusão mais comum do assunto. Na dúvida, teste com $(1, 0)$: deve sair o primeiro vetor da base de partida.

## A rotação de eixos é isto

Girar os eixos de um ângulo $\theta$ é adotar a base $(\cos\theta, \operatorname{sen}\theta)$, $(-\operatorname{sen}\theta, \cos\theta)$:

$$
P = \begin{pmatrix} \cos\theta & -\operatorname{sen}\theta \\ \operatorname{sen}\theta & \cos\theta \end{pmatrix}
$$

São as fórmulas de [rotação de eixos](/conceitos/rotacao-de-eixos) das cônicas. E a inversa é a transposta, porque a base é [ortonormal](/conceitos/bases-ortonormais).

## Mover o objeto ou a câmera

A mesma matriz tem duas leituras. Em uma, o **vetor** se move e a grade fica. Na outra, o vetor fica e a **grade** muda. Em um jogo, andar para a direita ou deslocar o mundo para a esquerda produzem a mesma imagem. A mudança de base é a segunda leitura.

> [!sim] Mais de duas trocas
>
> $P_{C \to D}\,P_{B \to C} = P_{B \to D}$. Os vizinhos se encaixam, como dominó. Confira sempre se o meio combina.

## E as matrizes, mudam?

Também. Se uma transformação é $A$ nos eixos comuns, na base $B$ ela é $P^{-1}AP$: traduza, transforme, traduza de volta. É o assunto das [matrizes semelhantes](/conceitos/matrizes-semelhantes), e o caminho para a [diagonalização](/conceitos/diagonalizar-uma-matriz).

## Treine

**1.** Matriz de $B = \{(3, 1), (0, 2)\}$ para a comum.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 3 & 0 \\ 1 & 2 \end{pmatrix}$.

**2.** Com ela, quem é o vetor de endereço $(1, 2)$?

> [!resposta] Ver a resposta
>
> $(3, 1) + (0, 4) = (3, 5)$.

**3.** Se $P$ traduz de $B$ para $C$, o que traduz de $C$ para $B$?

> [!resposta] Ver a resposta
>
> $P^{-1}$.
