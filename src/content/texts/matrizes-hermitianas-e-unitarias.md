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

Autovalores de unitária têm módulo 1: estão todos no **círculo**. Os de hermitiana estão na **reta real**.

## A que abrange todas

$A$ é **normal** se $AA^* = A^*A$. O teorema completo: uma matriz tem uma base **ortonormal** de autovetores se, e somente se, é normal. Simétricas, hermitianas, ortogonais e unitárias são todas normais.

## Quântica em um parágrafo

Um **qubit** é um vetor complexo de tamanho 1, $(a, b)$. $|a|^2$ é a chance de medir 0, e $|b|^2$ a de medir 1. Uma porta de computador quântico é uma matriz **unitária**: tem de ser, para que as chances continuem somando 1. O que se pode medir, como energia, é uma matriz **hermitiana**: tem de ser, porque o ponteiro do aparelho marca números reais. E o que ele marca são os autovalores.

A porta mais famosa, a de Hadamard:

$$
H = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}
$$

leva $(1, 0)$ a $\frac{1}{\sqrt{2}}(1, 1)$: metade de chance para cada lado.

> [!sim] A de Fourier é unitária
>
> As ondas da [transformada discreta](/conceitos/transformada-discreta-de-fourier), divididas por $\sqrt{n}$, formam uma matriz unitária. É por isso que a volta é tão parecida com a ida.

## Treine

**1.** $\overline{3 - 2i}$ e o módulo ao quadrado.

> [!resposta] Ver a resposta
>
> $3 + 2i$; $13$.

**2.** Complete para ser hermitiana: $\begin{pmatrix} 1 & 2 + 5i \\ ? & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $2 - 5i$.

**3.** $\begin{pmatrix} i & 0 \\ 0 & 1 \end{pmatrix}$ é unitária? E hermitiana?

> [!resposta] Ver a resposta
>
> Unitária **sim**; hermitiana **não**: a diagonal não é real.
