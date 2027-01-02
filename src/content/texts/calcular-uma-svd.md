> [!definicao]
>
> De $A = U\Sigma V^T$ sai $A^TA = V\Sigma^2V^T$. Então:

$$
\sigma_i = \sqrt{\lambda_i(A^TA)} \qquad \vec{v}_i = \text{autovetores de } A^TA \qquad \vec{u}_i = \frac{A\vec{v}_i}{\sigma_i}
$$

> [!analogia] Montar o móvel na ordem certa
>
> O manual tem três etapas, e cada uma usa a anterior. Primeiro as medidas ($\sigma$), depois a base ($V$), por fim o tampo ($U$), que se encaixa sozinho se o resto está certo. Quem começa pelo tampo se perde.

```figura
titulo: Onde o círculo estica mais
plano: -7 7 -6.4 6.4
altura: igual
controle: g 0 180 20 1
leitura: direção {g}°: tamanho {raiz((3*cos(g*pi/180))^2+(4*cos(g*pi/180)+5*sen(g*pi/180))^2)}. O máximo é 6,71, em 45°
circulo neutro: 0 0 1
parametrica verde: 3*cos(t) 4*cos(t)+5*sen(t) 0 6.2832
seta lilas: 0 0 cos(g*pi/180) sen(g*pi/180)
seta ambar: 0 0 3*cos(g*pi/180) 4*cos(g*pi/180)+5*sen(g*pi/180)
```

```conta
De onde vem a receita
A^TA = (U\Sigma V^T)^T\,(U\Sigma V^T) | troque $A$ pela decomposição
= V\Sigma^T U^T\,U\Sigma V^T | transpor um produto inverte a ordem
= V\Sigma^T\Sigma V^T | $U^TU = I$, porque $U$ é ortogonal: o $U$ some
= V\begin{pmatrix} \sigma_1^2 & 0 \\ 0 & \sigma_2^2 \end{pmatrix}V^T | diagonal vezes diagonal: cada número ao quadrado
A^TA\,\vec{v}_i = \sigma_i^2\,\vec{v}_i | é a diagonalização de $A^TA$: autovetores $\vec{v}_i$, autovalores $\sigma_i^2$
```

E o $\vec{u}_i$ sai de $A\vec{v}_i = \sigma_i\vec{u}_i$, dividindo por $\sigma_i$.

## Passo a passo

**$A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$, a da figura.**

### 1. AᵀA

$\begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$

### 2. Autovalores e raízes

$45$ e $5$: $\sigma_1 = 3\sqrt{5}$, $\sigma_2 = \sqrt{5}$

### 3. V

$\vec{v}_1 = \frac{1}{\sqrt{2}}(1, 1)$, $\vec{v}_2 = \frac{1}{\sqrt{2}}(-1, 1)$

### 4. u₁

$A(1, 1) = (3, 9)$: $\vec{u}_1 = \frac{1}{\sqrt{10}}(1, 3)$

### 5. u₂

$A(-1, 1) = (-3, 1)$: $\vec{u}_2 = \frac{1}{\sqrt{10}}(-3, 1)$

Agora cada passo com a conta aberta.

```conta
Passo 1: montar $A^TA$
A^TA = \begin{pmatrix} 3 & 4 \\ 0 & 5 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} | as linhas de $A^T$ são as colunas de $A$
3 \cdot 3 + 4 \cdot 4 = 25 | coluna 1 com ela mesma
3 \cdot 0 + 4 \cdot 5 = 20 | coluna 1 com coluna 2: vai nas duas casas de fora
0 \cdot 0 + 5 \cdot 5 = 25 | coluna 2 com ela mesma
A^TA = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix} | sempre simétrica
```

```conta
Passos 2 e 3: autovalores e $V$
(25 - \lambda)^2 - 20^2 = 0 | $\det(A^TA - \lambda I) = 0$
25 - \lambda = \pm 20 | passe o $20^2$ e tire a raiz
\lambda_1 = 45, \quad \lambda_2 = 5 | $25 + 20$ e $25 - 20$; o maior vem primeiro
\sigma_1 = \sqrt{9 \cdot 5} = 3\sqrt{5}, \quad \sigma_2 = \sqrt{5} | raiz de cada um
\lambda_1:\; -20x + 20y = 0 \Rightarrow (1, 1) | primeira linha de $(A^TA - 45I)\vec{v} = \vec{0}$
\lambda_2:\; 20x + 20y = 0 \Rightarrow (-1, 1) | primeira linha de $(A^TA - 5I)\vec{v} = \vec{0}$
\div\sqrt{2} | os dois têm tamanho $\sqrt{1 + 1}$: divida para ficarem com tamanho 1
```

```conta
Passos 4 e 5: as colunas de $U$
A\vec{v}_1 = \frac{1}{\sqrt{2}}(3, 9) | $3 \cdot 1 + 0 \cdot 1 = 3$ e $4 \cdot 1 + 5 \cdot 1 = 9$
\vec{u}_1 = \frac{1}{3\sqrt{5}} \cdot \frac{1}{\sqrt{2}}(3, 9) | divida por $\sigma_1$
= \frac{1}{\sqrt{10}}(1, 3) | o 3 cancela: $(3, 9) = 3(1, 3)$; e $\sqrt{5}\sqrt{2} = \sqrt{10}$
A\vec{v}_2 = \frac{1}{\sqrt{2}}(-3, 1) | $3 \cdot (-1) = -3$ e $4 \cdot (-1) + 5 = 1$
\vec{u}_2 = \frac{1}{\sqrt{5}} \cdot \frac{1}{\sqrt{2}}(-3, 1) | divida por $\sigma_2$
= \frac{1}{\sqrt{10}}(-3, 1) | $\sqrt{5}\sqrt{2} = \sqrt{10}$ de novo
```

Junte:

$$
U = \frac{1}{\sqrt{10}}\begin{pmatrix} 1 & -3 \\ 3 & 1 \end{pmatrix}
$$

$$
V^T = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}
$$

$$
A = U\begin{pmatrix} 3\sqrt{5} & 0 \\ 0 & \sqrt{5} \end{pmatrix}V^T
$$

```conta
A prova real: multiplique de volta
\frac{1}{\sqrt{10}} \cdot \sqrt{5} \cdot \frac{1}{\sqrt{2}} = \frac{\sqrt{5}}{\sqrt{20}} = \frac{1}{2} | junte todos os números soltos
\begin{pmatrix} 1 & -3 \\ 3 & 1 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 3 & -3 \\ 9 & 1 \end{pmatrix} | $U$ vezes $\Sigma$: a primeira coluna vezes 3
\begin{pmatrix} 3 & -3 \\ 9 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 6 & 0 \\ 8 & 10 \end{pmatrix} | vezes $V^T$: $3 + 3$, $3 - 3$, $9 - 1$, $9 + 1$
\frac{1}{2}\begin{pmatrix} 6 & 0 \\ 8 & 10 \end{pmatrix} = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} | voltou $A$, casa por casa
```

## As conferências

- $\vec{u}_1 \perp \vec{u}_2$: $-3 + 3 = 0$ ✓. Sai sozinho. Se não sair, há erro.
- $\sigma_1\sigma_2 = 15 = |\det A|$ ✓.
- Soma dos quadrados de **todas** as casas: $9 + 16 + 25 = 50 = 45 + 5$ ✓.

A terceira vale sempre: $\sum a_{ij}^2 = \sum \sigma_i^2$. O motivo está no passo 1: a diagonal de $A^TA$ traz a soma dos quadrados de cada coluna, aqui $25$ e $25$. E a soma da diagonal é igual à soma dos autovalores, $45 + 5$. Ótima para pegar erro logo no começo.

> [!nao] Não calcule U por AAᵀ
>
> Os autovetores de $AA^T$ são as colunas de $U$, sim, mas cada um a menos do **sinal**. Achando os dois lados em separado, os sinais podem não combinar, e o produto não dá $A$. Use $\vec{u}_i = \frac{A\vec{v}_i}{\sigma_i}$.

## Retangular

**$A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \\ 1 & 0 \end{pmatrix}$.**

```conta
Valores singulares e $V$
A^TA = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} | coluna 1 com ela: $1 + 0 + 1$; com a outra: $1 + 0 + 0$
(2 - \lambda)^2 - 1 = 0 | $\det(A^TA - \lambda I) = 0$
2 - \lambda = \pm 1 \Rightarrow \lambda = 3 \text{ ou } 1 | passe o 1 e tire a raiz
\sigma_1 = \sqrt{3}, \quad \sigma_2 = 1 | raiz de cada autovalor
\vec{v}_1 = \frac{1}{\sqrt{2}}(1, 1), \quad \vec{v}_2 = \frac{1}{\sqrt{2}}(1, -1) | $-x + y = 0$ para o 3; $x + y = 0$ para o 1
```

```conta
As colunas de $U$
A(1, 1) = (2, 1, 1) | $1 + 1$, $0 + 1$, $1 + 0$
\vec{u}_1 = \frac{1}{\sqrt{3}} \cdot \frac{1}{\sqrt{2}}(2, 1, 1) = \frac{1}{\sqrt{6}}(2, 1, 1) | divida por $\sigma_1$; o tamanho confere: $4 + 1 + 1 = 6$
A(1, -1) = (0, -1, 1) | $1 - 1$, $0 - 1$, $1 - 0$
\vec{u}_2 = \frac{1}{\sqrt{2}}(0, -1, 1) | $\sigma_2 = 1$: não muda nada
\vec{u}_1 \cdot \vec{u}_2:\; 0 - 1 + 1 = 0 | perpendiculares, como devem ser
```

Para a versão completa, falta $\vec{u}_3$: qualquer um de tamanho 1 perpendicular aos dois, como $\frac{1}{\sqrt{3}}(1, -1, -1)$. Confira: $2 - 1 - 1 = 0$ com o primeiro, e $0 + 1 - 1 = 0$ com o segundo.

> [!sim] Escolha o lado menor
>
> Se $A$ é $2 \times 100$, $A^TA$ é $100 \times 100$, um horror. Use $AA^T$, de $2 \times 2$, ache $U$, e depois $\vec{v}_i = \frac{A^T\vec{u}_i}{\sigma_i}$.

> [!nao] No computador, não é assim
>
> Montar $A^TA$ eleva ao quadrado os números e perde metade dos algarismos dos $\sigma$ pequenos. Os programas usam espelhos de [Householder](/conceitos/reflexoes-de-householder) direto em $A$.

## Treine

**1.** Valores singulares de $\begin{pmatrix} 3 \\ 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $A^TA = 3 \cdot 3 + 4 \cdot 4 = 25$, uma matriz de uma casa só.
>
> $\sigma = \sqrt{25} =$ **$5$**.

**2.** Valores singulares de $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $$
> A^TA = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix}
> $$
>
> $(2 - \lambda)^2 - 4 = 0$, então $2 - \lambda = \pm 2$ e os autovalores são 4 e 0.
>
> Raízes: **$\sigma = 2$ e $0$**.

**3.** $\sigma = 3$ e $4$. Soma dos quadrados das casas de $A$?

> [!resposta] Ver a resposta
>
> A soma dos quadrados das casas é a soma dos $\sigma^2$: $3^2 + 4^2 = 9 + 16 =$ **$25$**.
