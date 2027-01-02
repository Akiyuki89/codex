> [!definicao]
>
> A **transposta conjugada** $A^*$ é a transposta com o sinal de cada $i$ trocado. Com ela:

- **hermitiana:** $A^* = A$ (a “simétrica” dos complexos);
- **unitária:** $U^*U = I$ (a “ortogonal” dos complexos).

> [!analogia] A mesma regra em outro país
>
> No Brasil se dirige pela direita. Na Inglaterra, pela esquerda. As regras de trânsito são as **mesmas**, com uma troca feita em tudo. Passar dos reais para os complexos é isso: onde se lia “transponha”, leia “transponha e conjugue”.

```figura
titulo: Conjugar é espelhar no eixo real
plano: -3.4 4.4 -3 3
altura: igual
controle: a -3 4 3 0.5
controle: b -2.5 2.5 2 0.5
leitura: ({a}+{b}i) vezes o conjugado = {a^2+b^2}, que é o tamanho ao quadrado
seta verde: 0 0 a b | z @ a+0.3 b
seta lilas: 0 0 a -b
tracejado neutro: a b a -b
```

## Por que conjugar?

Tamanho tem de ser positivo. $\vec{v} = (1, i)$ com a regra antiga: $1 \cdot 1 + i \cdot i = 0$. Um vetor não nulo de tamanho zero! Conjugando um dos lados: $1 + (-i)(i) = 1 + 1 = 2$. Agora sim.

$$
\langle \vec{u}, \vec{v} \rangle = \overline{u_1}v_1 + \overline{u_2}v_2 + \dots
$$

## Conferir

**$A = \begin{pmatrix} 2 & 1 - i \\ 1 + i & 3 \end{pmatrix}$.**

### 1. Transponha

$\begin{pmatrix} 2 & 1 + i \\ 1 - i & 3 \end{pmatrix}$

### 2. Conjugue

$\begin{pmatrix} 2 & 1 - i \\ 1 + i & 3 \end{pmatrix} = A$ ✓

### 3. Autovalores

$\lambda^2 - 5\lambda + 4 = 0$: $1$ e $4$, **reais**

---

```conta
De onde saem 1 e 4
2 + 3 = 5 | o traço
(1 - i)(1 + i) = 1 - i^2 = 2 | o produto fora da diagonal
2 \cdot 3 - 2 = 4 | o determinante: um número **real**
\lambda^2 - 5\lambda + 4 = (\lambda - 1)(\lambda - 4) | somam 5 e multiplicam 4
```

```conta
O autovetor de 4
\begin{pmatrix} -2 & 1-i \\ 1+i & -1 \end{pmatrix} | $A - 4I$
-2x + (1 - i)y = 0 | a linha 1
y = 2 \;\Rightarrow\; x = 1 - i | escolha $y = 2$
(1 + i)(1 - i) - 2 = 2 - 2 = 0 | a linha 2 também zera: $(1 - i, \; 2)$ serve
```

```conta
Por que os autovalores são reais
\lambda\,\vec{v}^*\vec{v} = \vec{v}^*A\vec{v} | $A\vec{v} = \lambda\vec{v}$, com $\vec{v}^*$ na frente
\overline{\vec{v}^*A\vec{v}} = \vec{v}^*A^*\vec{v} = \vec{v}^*A\vec{v} | o conjugado desse número é ele mesmo, porque $A^* = A$
\bar{\lambda}\,\vec{v}^*\vec{v} = \lambda\,\vec{v}^*\vec{v} | e $\vec{v}^*\vec{v}$ é um tamanho, real e positivo
\bar{\lambda} = \lambda | igual ao próprio conjugado: **real**
```

A diagonal de uma hermitiana é sempre real: cada casa tem de ser igual ao próprio conjugado.

> [!nao] Simétrica complexa não serve
>
> $\begin{pmatrix} 1 & i \\ i & -1 \end{pmatrix}$ é simétrica, e $A^2 = 0$: nem diagonaliza. O [teorema espectral](/conceitos/teorema-espectral) nos complexos vale para **hermitianas**.

## Quadro de tradução

| Reais | Complexos |
| --- | --- |
| transposta | transposta conjugada |
| simétrica | hermitiana |
| ortogonal | unitária |
| $A = QDQ^T$ | $A = UDU^*$ |

```conta
Conferir uma unitária
U = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & i \\ i & 1 \end{pmatrix} | a candidata
U^* = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & -i \\ -i & 1 \end{pmatrix} | transponha e troque o sinal de cada $i$
1 \cdot 1 + (-i) \cdot i = 1 + 1 = 2 | linha 1 de $U^*$ com coluna 1 de $U$, sem a fração
1 \cdot i + (-i) \cdot 1 = 0 | com a coluna 2
U^*U = \frac{1}{2}\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix} = I | é **unitária**
```

Autovalores de unitária têm módulo 1: estão todos no **círculo**. Os de hermitiana estão na **reta real**.

## A que abrange todas

$A$ é **normal** se $AA^* = A^*A$. O teorema completo: uma matriz tem uma base **ortonormal** de autovetores se, e somente se, é normal. Simétricas, hermitianas, ortogonais e unitárias são todas normais.

O motivo cabe em uma linha para cada: se $A^* = A$, os dois lados são $A^2$; se $U^*U = I$, os dois lados são $I$. Já $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ não é normal: $AA^T$ começa com $1 + 1 = 2$, e $A^TA$, com $1$.

## Quântica em um parágrafo

Um **qubit** é um vetor complexo de tamanho 1, $(a, b)$. $|a|^2$ é a chance de medir 0, e $|b|^2$ a de medir 1. Uma porta de computador quântico é uma matriz **unitária**: tem de ser, para que as chances continuem somando 1. O que se pode medir, como energia, é uma matriz **hermitiana**: tem de ser, porque o ponteiro do aparelho marca números reais. E o que ele marca são os autovalores.

A porta mais famosa, a de Hadamard:

$$
H = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}
$$

leva $(1, 0)$ a $\frac{1}{\sqrt{2}}(1, 1)$: metade de chance para cada lado.

```conta
As chances, e a porta aplicada duas vezes
\left(\frac{1}{\sqrt{2}}\right)^2 = \frac{1}{2} | a chance de cada resultado
\frac{1}{2} + \frac{1}{2} = 1 | somam 1, como toda chance
H\left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}\right) = \frac{1}{2}(1 + 1, \; 1 - 1) | aplique $H$ de novo
= (1, 0) | voltou ao começo: $H^2 = I$
```

> [!sim] A de Fourier é unitária
>
> As ondas da [transformada discreta](/conceitos/transformada-discreta-de-fourier), divididas por $\sqrt{n}$, formam uma matriz unitária. É por isso que a volta é tão parecida com a ida.

## Treine

**1.** $\overline{3 - 2i}$ e o módulo ao quadrado.

> [!resposta] Ver a resposta
>
> Conjugado: troque o sinal do $i$, $3 + 2i$.
>
> $(3 - 2i)(3 + 2i) = 9 - 4i^2 = 9 + 4 = 13$.

**2.** Complete para ser hermitiana: $\begin{pmatrix} 1 & 2 + 5i \\ ? & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> A casa de baixo é o conjugado da casa de cima: $\overline{2 + 5i} = 2 - 5i$.

**3.** $\begin{pmatrix} i & 0 \\ 0 & 1 \end{pmatrix}$ é unitária? E hermitiana?

> [!resposta] Ver a resposta
>
> $U^*U$: $\overline{i} \cdot i = (-i) \cdot i = 1$ e $1 \cdot 1 = 1$, com zeros fora. Unitária **sim**.
>
> Hermitiana **não**: a diagonal tem $i$, que não é real, e $\overline{i} = -i \neq i$.
