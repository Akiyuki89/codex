> [!definicao]
>
> **Teorema espectral.** Toda matriz real [simétrica](/conceitos/matriz-transposta) ($A^T = A$) pode ser escrita como

$$
A = QDQ^T
$$

com $D$ diagonal **real** e $Q$ [ortogonal](/conceitos/matrizes-ortogonais).

> [!analogia] A bexiga com adesivo redondo
>
> Cole um adesivo redondo em uma bexiga e puxe-a. O círculo vira uma elipse. E toda elipse tem dois eixos, em ângulo **reto**. Matriz simétrica é puxão puro: sem giro escondido. Gire a cabeça até ver os eixos, e só há esticar.

```figura
titulo: O círculo vira elipse, com eixos retos
plano: -4.2 4.2 -3.4 3.4
altura: igual
controle: a 0.5 2.5 2 0.1
controle: b -1.2 1.2 1 0.1
leitura: matriz ({a}, {b}; {b}, {a})   autovalores {a+b} e {a-b}
circulo neutro: 0 0 1
parametrica verde: a*cos(t)+b*sen(t) b*cos(t)+a*sen(t) 0 6.2832
seta ambar: 0 0 (a+b)*0.70711 (a+b)*0.70711
seta lilas: 0 0 (a-b)*0.70711 (b-a)*0.70711
```

## Três garantias

1. Os autovalores são **reais**. Nunca há giro.
2. Autovetores de autovalores diferentes são **perpendiculares**.
3. Nunca falta autovetor: **sempre** diagonaliza, mesmo com repetidos.

A segunda, em uma linha. Com $A\vec{u} = \lambda\vec{u}$ e $A\vec{v} = \mu\vec{v}$:

$$
\lambda\langle \vec{u}, \vec{v} \rangle = \langle A\vec{u}, \vec{v} \rangle = \langle \vec{u}, A\vec{v} \rangle = \mu\langle \vec{u}, \vec{v} \rangle
$$

Se $\lambda \neq \mu$, só resta $\langle \vec{u}, \vec{v} \rangle = 0$. A igualdade do meio é a simetria.

```conta
A segunda garantia, com calma
\langle A\vec{u}, \vec{v} \rangle = (A\vec{u})^T\vec{v} = \vec{u}^{\,T}A^T\vec{v} | escreva o produto interno com a transposta
= \vec{u}^{\,T}A\vec{v} = \langle \vec{u}, A\vec{v} \rangle | $A^T = A$: a matriz muda de lado
\lambda\langle \vec{u}, \vec{v} \rangle = \mu\langle \vec{u}, \vec{v} \rangle | troque $A\vec{u}$ e $A\vec{v}$ pelos autovalores
(\lambda - \mu)\langle \vec{u}, \vec{v} \rangle = 0 | passe para um lado
\langle \vec{u}, \vec{v} \rangle = 0 | $\lambda - \mu$ não é zero: **perpendiculares**
```

```conta
A primeira garantia, em $2 \times 2$
\begin{pmatrix} a & b \\ b & d \end{pmatrix} | uma simétrica qualquer
\lambda^2 - (a + d)\lambda + (ad - b^2) = 0 | traço e determinante
\Delta = (a + d)^2 - 4(ad - b^2) | o discriminante
= a^2 - 2ad + d^2 + 4b^2 | abra: $2ad - 4ad = -2ad$
= (a - d)^2 + 4b^2 | soma de quadrados: nunca é negativo, e as raízes são **reais**
```

## Passo a passo

**$A = \begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$.**

### 1. Autovalores

$\lambda^2 - 9\lambda + 14 = 0$: $7$ e $2$

### 2. Autovetores

$7$: $(2, 1)$. $2$: $(1, -2)$

### 3. Perpendiculares?

$2 - 2 = 0$ ✓

### 4. Divida pelo tamanho

$Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix}$

---

```conta
As contas dos autovetores
6 + 3 = 9 \quad 6 \cdot 3 - 2 \cdot 2 = 14 | traço e determinante: 7 e 2 somam 9 e multiplicam 14
\begin{pmatrix} -1 & 2 \\ 2 & -4 \end{pmatrix}: \; -x + 2y = 0 | $A - 7I$: $x = 2y$, direção $(2, 1)$
\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}: \; 2x + y = 0 | $A - 2I$: $y = -2x$, direção $(1, -2)$
\sqrt{4 + 1} = \sqrt{5} \quad \sqrt{1 + 4} = \sqrt{5} | os dois medem $\sqrt{5}$: divida
```

Então $A = Q\begin{pmatrix} 7 & 0 \\ 0 & 2 \end{pmatrix}Q^T$. A inversa de $Q$ foi de graça.

```conta
Multiplicar de volta
\begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix}\begin{pmatrix} 7 & 0 \\ 0 & 2 \end{pmatrix} = \begin{pmatrix} 14 & 2 \\ 7 & -4 \end{pmatrix} | $Q$ vezes $D$, sem o $\frac{1}{\sqrt{5}}$
\begin{pmatrix} 14 & 2 \\ 7 & -4 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix} = \begin{pmatrix} 30 & 10 \\ 10 & 15 \end{pmatrix} | vezes $Q^T$, que aqui é igual a $Q$
\frac{1}{\sqrt{5}} \cdot \frac{1}{\sqrt{5}} = \frac{1}{5} | os dois fatores juntos
\frac{1}{5}\begin{pmatrix} 30 & 10 \\ 10 & 15 \end{pmatrix} = \begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix} | é a matriz $A$
```

> [!nao] Falta dividir
>
> Só com $\frac{1}{\sqrt{5}}$ é que $Q^{-1} = Q^T$. Sem normalizar, use $P^{-1}$ mesmo.

> [!nao] Repetido pede cuidado
>
> Dentro do **mesmo** autoespaço, a base que você achou pode estar torta. Passe [Gram-Schmidt](/conceitos/processo-de-gram-schmidt) nela. Entre autoespaços diferentes, o ângulo reto já vem pronto.

## Em fatias

Abrindo o produto, $A$ vira uma soma de projeções com pesos:

$$
A = \lambda_1\vec{q}_1\vec{q}_1^{\,T} + \lambda_2\vec{q}_2\vec{q}_2^{\,T} + \dots
$$

```conta
As duas fatias do exemplo
\frac{1}{5}\begin{pmatrix} 2 \\ 1 \end{pmatrix}\begin{pmatrix} 2 & 1 \end{pmatrix} = \frac{1}{5}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} | $\vec{q}_1\vec{q}_1^{\,T}$: a projeção na direção $(2, 1)$
\frac{1}{5}\begin{pmatrix} 1 \\ -2 \end{pmatrix}\begin{pmatrix} 1 & -2 \end{pmatrix} = \frac{1}{5}\begin{pmatrix} 1 & -2 \\ -2 & 4 \end{pmatrix} | $\vec{q}_2\vec{q}_2^{\,T}$: a projeção em $(1, -2)$
\frac{7}{5}\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} + \frac{2}{5}\begin{pmatrix} 1 & -2 \\ -2 & 4 \end{pmatrix} | cada uma com o peso do seu autovalor
= \frac{1}{5}\begin{pmatrix} 30 & 10 \\ 10 & 15 \end{pmatrix} | $28 + 2$, $14 - 4$ e $7 + 8$
= \begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix} | somadas, dão $A$
```

É a **decomposição espectral**. Se um $\lambda$ é minúsculo, a fatia dele pode ser jogada fora. Daí nascem a [PCA](/conceitos/pca) e a [compressão](/conceitos/aproximacao-de-posto-baixo).

## Por que tanta coisa é simétrica

“O quanto A influi em B é o quanto B influi em A.” Distâncias entre cidades, [correlações](/conceitos/matriz-de-gram), forças entre molas, amizades em uma rede, [segundas derivadas](/conceitos/teste-da-hessiana). E $A^TA$ é simétrica para **qualquer** $A$, o que leva à [SVD](/conceitos/decomposicao-em-valores-singulares).

> [!sim] O nome “espectral”
>
> Vem de espectro, como as cores do arco-íris. O prisma separa a luz em cores puras. O teorema separa a matriz em direções puras. E na física não é metáfora: as cores que um átomo emite **são** diferenças entre autovalores.

## Treine

**1.** $\begin{pmatrix} 1 & 3 \\ 3 & 1 \end{pmatrix}$: autovalores e eixos.

> [!resposta] Ver a resposta
>
> $\lambda^2 - 2\lambda - 8 = 0$: somam 2 e multiplicam $-8$. São $4$ e $-2$.
>
> $A(1, 1) = (4, 4)$ e $A(1, -1) = (-2, 2) = -2(1, -1)$.
>
> $4$ em $(1, 1)$ e $-2$ em $(1, -1)$: eixos a 90°.

**2.** Uma simétrica tem autovetor $(3, 4)$ para $\lambda = 1$ e outro autovalor é $6$. Autovetor dele, em 2D?

> [!resposta] Ver a resposta
>
> Tem de ser perpendicular a $(3, 4)$: $3x + 4y = 0$.
>
> Com $x = 4$, $y = -3$: $(4, -3)$.

**3.** Uma simétrica pode ter autovalor $2 + i$?

> [!resposta] Ver a resposta
>
> **Não**: os autovalores de uma simétrica real são todos reais. Em $2 \times 2$, o discriminante é $(a - d)^2 + 4b^2$, que não fica negativo.
