> [!definicao]
>
> Uma matriz simétrica $A$ é **positiva definida** quando

$$
\vec{x}^{\,T}A\vec{x} > 0 \quad\text{para todo } \vec{x} \neq \vec{0}
$$

Se admite zero ($\geq 0$), é **semidefinida** positiva.

> [!analogia] O equivalente a “número positivo”
>
> Entre os números, os positivos são os bem-comportados: têm raiz quadrada, dá para dividir por eles, não invertem desigualdade. As positivas definidas são os números positivos do mundo das matrizes: também têm raiz, têm inversa, e o problema de mínimo delas tem uma resposta só.

```figura
titulo: Quando a tigela vira sela
plano: -3.8 3.8 -3 4
altura: igual
eixos: nenhum
vista: 20 25
controle: b 0 2.4 0.8 0.1
leitura: matriz (2, {b}; {b}, 2). Autovalores {2+b} e {2-b}
superficie3 verde: u v 0.2*(2*u^2+2*b*u*v+2*v^2) -1.9 1.9 -1.9 1.9
```

Em $b = 2$, a tigela vira **calha**. Passou disso, sela.

## Os testes

Para uma simétrica, tudo isto é o mesmo:

| Teste | Bom para |
| --- | --- |
| autovalores $> 0$ | entender |
| cantos com $\det > 0$ | fazer na mão |
| pivôs $> 0$ | escalonando |
| existe [Cholesky](/conceitos/decomposicao-de-cholesky) | computador |
| $A = B^TB$, com $B$ de colunas independentes | provar |

## Sylvester, passo a passo

Os **menores principais** são os determinantes dos cantos de cima à esquerda, de tamanho 1, 2, 3...

**$A = \begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$.**

### 1. Canto 1×1

$2 > 0$ ✓

### 2. Canto 2×2

$4 - 1 = 3 > 0$ ✓

### 3. Canto 3×3

$4 > 0$ ✓

### 4. Conclua

**Positiva definida**

Essa é a matriz de uma fila de molas, e aparece em todo problema de calor e de vigas.

> [!nao] Negativa definida não é “todos negativos”
>
> $\begin{pmatrix} -2 & 0 \\ 0 & -3 \end{pmatrix}$ tem cantos $-2$ e $+6$. Para a negativa, os sinais **alternam**: $-, +, -, \dots$ Em caso de dúvida, teste $-A$.

> [!nao] Só o determinante não basta
>
> $\begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$ tem $\det = 1 > 0$ e é um morro. É preciso a escada inteira.

## Reprovar é rápido

- Um número $\leq 0$ na **diagonal**: reprovada. (Teste com $\vec{x}$ sendo aquele eixo.)
- Um par em que $|a_{ij}| \geq \sqrt{a_{ii}a_{jj}}$: reprovada.

## Por que todo mundo gosta

- **Tem inversa**, também positiva definida.
- $q(\vec{x}) = \frac{1}{2}\vec{x}^{\,T}A\vec{x} - \vec{b} \cdot \vec{x}$ tem **um único mínimo**, na solução de $A\vec{x} = \vec{b}$. Resolver um sistema vira descer uma tigela: é o [gradiente conjugado](/conceitos/gradiente-conjugado).
- Define um [produto interno](/conceitos/produto-interno) com pesos.
- Escalonar não precisa trocar linhas.

## Somar conserva

Positiva definida mais semidefinida é positiva definida. Por isso somar $\lambda I$ conserta qualquer semidefinida: é o truque da [regularização](/conceitos/regularizacao-de-minimos-quadrados).

> [!sim] Toda covariância é semidefinida
>
> A variância de qualquer mistura dos dados é $\vec{w}^{\,T}\Sigma\vec{w}$, e variância nunca é negativa. Se o seu programa disser o contrário, o erro é de arredondamento ou de dado faltando.

## Treine

**1.** $\begin{pmatrix} 3 & 4 \\ 4 & 5 \end{pmatrix}$ é positiva definida?

> [!resposta] Ver a resposta
>
> $15 - 16 < 0$: **não**.

**2.** Para que $k$ a matriz $\begin{pmatrix} 4 & k \\ k & 9 \end{pmatrix}$ é?

> [!resposta] Ver a resposta
>
> $36 - k^2 > 0$: $-6 < k < 6$.

**3.** $A$ é positiva definida. E $5A$? E $-A$?

> [!resposta] Ver a resposta
>
> $5A$ **sim**; $-A$ **não**, é negativa.
