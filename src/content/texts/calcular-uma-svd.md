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

## As conferências

- $\vec{u}_1 \perp \vec{u}_2$: $-3 + 3 = 0$ ✓. Sai sozinho. Se não sair, há erro.
- $\sigma_1\sigma_2 = 15 = |\det A|$ ✓.
- Soma dos quadrados de **todas** as casas: $9 + 16 + 25 = 50 = 45 + 5$ ✓.

A terceira vale sempre: $\sum a_{ij}^2 = \sum \sigma_i^2$. Ótima para pegar erro logo no começo.

> [!nao] Não calcule U por AAᵀ
>
> Os autovetores de $AA^T$ são as colunas de $U$, sim, mas cada um a menos do **sinal**. Achando os dois lados em separado, os sinais podem não combinar, e o produto não dá $A$. Use $\vec{u}_i = \frac{A\vec{v}_i}{\sigma_i}$.

## Retangular

**$A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \\ 1 & 0 \end{pmatrix}$.** $A^TA = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$: autovalores 3 e 1.

$\sigma = \sqrt{3}, 1$. $\vec{v}_1 = \frac{1}{\sqrt{2}}(1, 1)$, e $A(1, 1) = (2, 1, 1)$, então $\vec{u}_1 = \frac{1}{\sqrt{6}}(2, 1, 1)$. $\vec{v}_2 = \frac{1}{\sqrt{2}}(1, -1)$, e $A(1, -1) = (0, -1, 1)$, então $\vec{u}_2 = \frac{1}{\sqrt{2}}(0, -1, 1)$.

Para a versão completa, falta $\vec{u}_3$: qualquer um de tamanho 1 perpendicular aos dois, como $\frac{1}{\sqrt{3}}(1, -1, -1)$.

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
> $A^TA = 25$: $\sigma = 5$.

**2.** Valores singulares de $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $A^TA = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix}$, com 4 e 0: $\sigma = 2, 0$.

**3.** $\sigma = 3$ e $4$. Soma dos quadrados das casas de $A$?

> [!resposta] Ver a resposta
>
> $25$.
