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

```conta
Por que os autovalores decidem
\vec{x}^{\,T}A\vec{x} = \lambda_1y_1^2 + \dots + \lambda_ny_n^2 | nos eixos dos autovetores, só sobram quadrados
\lambda_i > 0 \Rightarrow \text{soma} > 0 | quadrado nunca é negativo, e algum $y_i$ não é zero
\lambda_1 \leq 0:\; \text{tome } \vec{x} = \vec{v}_1 | o autovetor de tamanho 1 desse autovalor
\vec{v}_1^{\,T}A\vec{v}_1 = \lambda_1 \leq 0 | achamos um vetor que reprova a matriz
A \text{ positiva definida} \Leftrightarrow \text{todos } \lambda_i > 0 | um lado leva ao outro, e a volta também
```

```conta
De onde vem o teste dos cantos, em 2×2
q = ax^2 + 2bxy + cy^2 | a forma da matriz com $a, b$ em cima e $b, c$ embaixo
= a\left(x^2 + \tfrac{2b}{a}xy\right) + cy^2 | ponha $a$ em evidência nos dois primeiros
= a\left(x + \tfrac{b}{a}y\right)^2 - \tfrac{b^2}{a}y^2 + cy^2 | complete o quadrado e tire o que entrou a mais
= \verde{a}\left(x + \tfrac{b}{a}y\right)^2 + \lilas{\tfrac{ac - b^2}{a}}\,y^2 | junte os dois termos de $y^2$
\verde{a} > 0 \;\text{ e }\; \lilas{ac - b^2} > 0 | os dois quadrados precisam de sinal de mais: são os **dois cantos**
```

## Sylvester, passo a passo

Os **menores principais** são os determinantes dos cantos de cima à esquerda, de tamanho 1, 2, 3...

**$A = \begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$.**

### 1. Canto 1×1

$2 > 0$ ✓

### 2. Canto 2×2

$2 \cdot 2 - (-1)(-1) = 4 - 1 = 3 > 0$ ✓

### 3. Canto 3×3

$2 \cdot 3 - (-1) \cdot (-2) + 0 = 6 - 2 = 4 > 0$ ✓

### 4. Conclua

**Positiva definida**

O canto $3 \times 3$ foi aberto pela primeira linha:

```conta
O determinante do canto 3×3
2 \cdot \begin{vmatrix} 2 & -1 \\ -1 & 2 \end{vmatrix} = 2(4 - 1) = 6 | primeiro número da linha, vezes o que sobra sem a linha e a coluna dele
-(-1) \cdot \begin{vmatrix} -1 & -1 \\ 0 & 2 \end{vmatrix} = 1 \cdot (-2 - 0) = -2 | o segundo entra com o sinal trocado
0 | o terceiro número é zero
\det A = 6 - 2 + 0 = 4 | some os três pedaços
```

Essa é a matriz de uma fila de molas, e aparece em todo problema de calor e de vigas.

> [!nao] Negativa definida não é “todos negativos”
>
> $\begin{pmatrix} -2 & 0 \\ 0 & -3 \end{pmatrix}$ tem cantos $-2$ e $+6$. Para a negativa, os sinais **alternam**: $-, +, -, \dots$ Em caso de dúvida, teste $-A$.

> [!nao] Só o determinante não basta
>
> $\begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$ tem $\det = 1 > 0$ e é um morro. É preciso a escada inteira.

## Reprovar é rápido

- Um número $\leq 0$ na **diagonal**: reprovada. (Teste com $\vec{x}$ sendo aquele eixo: com $\vec{x} = (1, 0)$, a conta $ax^2 + 2bxy + cy^2$ dá $a$, o próprio número da diagonal.)
- Um par em que $|a_{ij}| \geq \sqrt{a_{ii}a_{jj}}$: reprovada.

## Por que todo mundo gosta

- **Tem inversa**, também positiva definida.
- $q(\vec{x}) = \frac{1}{2}\vec{x}^{\,T}A\vec{x} - \vec{b} \cdot \vec{x}$ tem **um único mínimo**, na solução de $A\vec{x} = \vec{b}$. Resolver um sistema vira descer uma tigela: é o [gradiente conjugado](/conceitos/gradiente-conjugado).
- Define um [produto interno](/conceitos/produto-interno) com pesos.
- Escalonar não precisa trocar linhas.

A segunda propriedade merece a conta. Seja $\vec{s}$ a solução, $A\vec{s} = \vec{b}$, e ande um pouco para qualquer lado, $\vec{x} = \vec{s} + \vec{h}$:

```conta
O mínimo fica na solução do sistema
\tfrac{1}{2}(\vec{s} + \vec{h})^TA(\vec{s} + \vec{h}) = \tfrac{1}{2}\vec{s}^{\,T}A\vec{s} + \vec{h}^TA\vec{s} + \tfrac{1}{2}\vec{h}^TA\vec{h} | distribua; os dois termos cruzados são iguais, porque $A$ é simétrica
-\vec{b} \cdot (\vec{s} + \vec{h}) = -\vec{b} \cdot \vec{s} - \vec{b} \cdot \vec{h} | a parte que não tem $A$
\vec{h}^TA\vec{s} = \vec{h} \cdot \vec{b} | porque $A\vec{s} = \vec{b}$: ele **cancela** com o $-\vec{b} \cdot \vec{h}$
q(\vec{s} + \vec{h}) = q(\vec{s}) + \tfrac{1}{2}\vec{h}^TA\vec{h} | o que restou
q(\vec{s} + \vec{h}) > q(\vec{s}) | $\vec{h}^TA\vec{h} > 0$: qualquer passo **sobe**
```

Com números: $A = \begin{pmatrix} 2 & 0 \\ 0 & 4 \end{pmatrix}$ e $\vec{b} = (2, 8)$. A solução é $\vec{s} = (1, 2)$, e $q(x, y) = x^2 + 2y^2 - 2x - 8y$. Em $(1, 2)$ dá $1 + 8 - 2 - 16 = -9$. Ao lado, em $(2, 2)$, dá $4 + 8 - 4 - 16 = -8$: subiu.

## Somar conserva

Positiva definida mais semidefinida é positiva definida. Por isso somar $\lambda I$ conserta qualquer semidefinida: é o truque da [regularização](/conceitos/regularizacao-de-minimos-quadrados).

```conta
O efeito de somar $\lambda I$
\vec{x}^{\,T}(A + \lambda I)\vec{x} = \vec{x}^{\,T}A\vec{x} + \lambda\,\vec{x}^{\,T}\vec{x} | distribua a soma
= \vec{x}^{\,T}A\vec{x} + \lambda\lVert\vec{x}\rVert^2 | $\vec{x} \cdot \vec{x}$ é o tamanho ao quadrado
\geq 0 + \lambda\lVert\vec{x}\rVert^2 > 0 | a primeira parte nunca é negativa; a segunda é positiva se $\lambda > 0$
```

**Exemplo:** $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$ dá $x^2 + 2xy + y^2 = (x + y)^2$, que é zero em $(1, -1)$. Somando $0,5I$, o mesmo vetor dá $0 + 0,5(1 + 1) = 1$. Deixou de zerar. Os cantos confirmam: $1,5 > 0$ e $1,5^2 - 1 = 1,25 > 0$.

> [!sim] Toda covariância é semidefinida
>
> A variância de qualquer mistura dos dados é $\vec{w}^{\,T}\Sigma\vec{w}$, e variância nunca é negativa. Se o seu programa disser o contrário, o erro é de arredondamento ou de dado faltando.

## Treine

**1.** $\begin{pmatrix} 3 & 4 \\ 4 & 5 \end{pmatrix}$ é positiva definida?

> [!resposta] Ver a resposta
>
> Canto 1: $3 > 0$.
>
> Canto 2: $3 \cdot 5 - 4 \cdot 4 = 15 - 16 = -1 < 0$.
>
> O segundo canto falhou: **não** é.

**2.** Para que $k$ a matriz $\begin{pmatrix} 4 & k \\ k & 9 \end{pmatrix}$ é?

> [!resposta] Ver a resposta
>
> Canto 1: $4 > 0$, sempre.
>
> Canto 2: $4 \cdot 9 - k^2 > 0$, ou seja, $k^2 < 36$.
>
> Resultado: **$-6 < k < 6$**.

**3.** $A$ é positiva definida. E $5A$? E $-A$?

> [!resposta] Ver a resposta
>
> $\vec{x}^{\,T}(5A)\vec{x} = 5 \cdot (\text{positivo}) > 0$: $5A$ **é**.
>
> $\vec{x}^{\,T}(-A)\vec{x} = -(\text{positivo}) < 0$: $-A$ **não é**. Ela é negativa definida.
