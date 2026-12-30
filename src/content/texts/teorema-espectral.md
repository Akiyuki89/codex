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

Então $A = Q\begin{pmatrix} 7 & 0 \\ 0 & 2 \end{pmatrix}Q^T$. A inversa de $Q$ foi de graça.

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
> $4$ em $(1, 1)$ e $-2$ em $(1, -1)$.

**2.** Uma simétrica tem autovetor $(3, 4)$ para $\lambda = 1$ e outro autovalor é $6$. Autovetor dele, em 2D?

> [!resposta] Ver a resposta
>
> $(4, -3)$: o perpendicular.

**3.** Uma simétrica pode ter autovalor $2 + i$?

> [!resposta] Ver a resposta
>
> **Não**.
