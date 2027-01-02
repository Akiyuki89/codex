> [!definicao]
>
> Toda matriz quadrada real se escreve como

$$
A = QP
$$

com $Q$ [ortogonal](/conceitos/matrizes-ortogonais) (giro ou espelho) e $P$ simétrica [semidefinida positiva](/conceitos/matrizes-positivas-definidas) (esticada pura, sem giro).

> [!analogia] Tamanho e direção do vento
>
> Todo número complexo é $r\,e^{i\theta}$: um tamanho $r \geq 0$ e um giro. A decomposição polar faz isso com matrizes: $P$ é o “tamanho”, $Q$ é o “ângulo”. O nome vem daí.

```figura
titulo: Primeiro estica, depois gira
plano: -3.4 3.6 -2.2 3.4
altura: igual
passo: Um quadrado.
poligono neutro: 0 0 1 0 1 1 0 1
passo: P estica, sem girar: os eixos do puxão ficam no lugar.
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 2 0.5 2.5 2 0.5 1.5
passo: Q gira o resultado, sem deformar mais nada.
poligono neutro: 0 0 2 0.5 2.5 2 0.5 1.5
poligono ambar: 0 0 1.482 1.433 1.165 2.982 -0.317 1.549
```

## Sai pronta da SVD

Ponha $V^TV = I$ no meio de $A = U\Sigma V^T$:

$$
A = \underbrace{UV^T}_{Q}\;\underbrace{V\Sigma V^T}_{P}
$$

$P$ é também a “raiz” de $A^TA$:

```conta
Por que $P^2 = A^TA$
P^2 = V\Sigma V^T \cdot V\Sigma V^T | $P$ vezes $P$
= V\Sigma\,\Sigma V^T = V\Sigma^2V^T | $V^TV = I$ some do meio
A^TA = V\Sigma U^T \cdot U\Sigma V^T = V\Sigma^2V^T | a outra conta: aqui é $U^TU = I$ que some
P^2 = A^TA | as duas chegam ao mesmo lugar
```

## Passo a passo

**A de [antes](/conceitos/calcular-uma-svd): $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$.**

### 1. Q = UVᵀ

$\frac{1}{\sqrt{20}}\begin{pmatrix} 1 & -3 \\ 3 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}$

### 2. P = QᵀA

$\frac{1}{\sqrt{5}}\begin{pmatrix} 10 & 5 \\ 5 & 10 \end{pmatrix} = \sqrt{5}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$

### 3. Leia

Estica $3\sqrt{5}$ e $\sqrt{5}$ nas diagonais, e gira $26,6°$

As duas multiplicações, abertas:

```conta
O giro $Q = UV^T$
1 + 3 = 4, \quad 1 - 3 = -2 | primeira linha, $(1, -3)$, vezes cada coluna: $(1, -1)$ e $(1, 1)$
3 - 1 = 2, \quad 3 + 1 = 4 | segunda linha, $(3, 1)$, vezes as mesmas colunas
Q = \frac{1}{\sqrt{20}}\begin{pmatrix} 4 & -2 \\ 2 & 4 \end{pmatrix} | o número de fora: $\sqrt{10} \cdot \sqrt{2} = \sqrt{20}$
= \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix} | $\sqrt{20} = 2\sqrt{5}$: divida tudo por 2
\operatorname{tg}\theta = \frac{1}{2} \Rightarrow \theta \approx 26,6° | em um giro, a primeira coluna é $(\cos\theta, \operatorname{sen}\theta)$
```

```conta
A esticada $P = Q^TA$
A = QP \Rightarrow Q^TA = Q^TQP = P | $Q$ é ortogonal: $Q^TQ = I$
\begin{pmatrix} 2 & 1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} = \begin{pmatrix} 10 & 5 \\ 5 & 10 \end{pmatrix} | $6 + 4$, $0 + 5$, $-3 + 8$, $0 + 10$
P = \frac{1}{\sqrt{5}}\begin{pmatrix} 10 & 5 \\ 5 & 10 \end{pmatrix} | com o número de fora de $Q$
= \sqrt{5}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} | $\frac{5}{\sqrt{5}} = \sqrt{5}$: tire 5 de cada casa
```

```conta
A prova real: $QP$ tem de dar $A$
\frac{1}{\sqrt{5}} \cdot \sqrt{5} = 1 | os números de fora cancelam
\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} | $4 - 1$, $2 - 2$, $2 + 2$, $1 + 4$: é $A$
```

Agora a matriz se explica em português: um puxão e um giro de 27°.

## A rotação mais próxima

Entre todas as ortogonais, $Q = UV^T$ é a que está **mais perto** de $A$. Para isso ela é procurada:

```conta
Por que nenhuma ortogonal chega mais perto
\lVert A - R\rVert^2 = \lVert A\rVert^2 + \lVert R\rVert^2 - 2\,\text{tr}(R^TA) | o quadrado da diferença; tr é a soma da diagonal
\lVert A\rVert^2 \text{ e } \lVert R\rVert^2 \text{ são fixos} | toda ortogonal $R$ de tamanho $n$ tem $\lVert R\rVert^2 = n$: sobra aumentar o traço
\text{tr}(R^TU\Sigma V^T) = \text{tr}(\Sigma\,Z), \quad Z = V^TR^TU | o traço não muda ao passar uma matriz do fim para o começo
= \sigma_1z_{11} + \dots + \sigma_nz_{nn} | $\Sigma$ é diagonal: só a diagonal de $Z$ conta
\leq \sigma_1 + \dots + \sigma_n | $Z$ é ortogonal: nenhuma casa passa de 1
Z = I \Rightarrow R = UV^T | o máximo acontece quando a diagonal é toda 1
```

No exemplo, a distância de $A$ até $Q$ é $\sqrt{(\sigma_1 - 1)^2 + (\sigma_2 - 1)^2} = \sqrt{5,71^2 + 1,24^2} \approx 5,84$. Até a identidade, é $\sqrt{2^2 + 4^2 + 4^2} = 6$: mais longe.

- **Limpar um giro:** depois de mil contas, uma matriz de rotação já não é bem uma rotação. $UV^T$ a conserta.
- **Encaixar duas formas:** dadas duas nuvens de pontos (o mesmo rosto em duas fotos), que giro leva uma à outra? Centralize as duas, faça $M = B^TA$ e tire o $Q$ dela. É o problema de **Procrustes**, usado para comparar crânios, proteínas e peças digitalizadas.
- **Animação:** para que um personagem dobre o braço sem parecer de borracha, separa-se o giro da deformação.

> [!nao] Pode sair um espelho
>
> Se $\det A < 0$, $Q$ é uma reflexão. Para exigir **giro**, troque o sinal da última coluna de $U$ antes de multiplicar.

> [!sim] A outra ordem
>
> Também existe $A = P'Q$, com o **mesmo** $Q$: gire primeiro, estique depois. Só muda a esticada, $P' = U\Sigma U^T$, que agora está nos eixos da saída.

## Treine

**1.** Polar de $\begin{pmatrix} 0 & -3 \\ 3 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Ponha o 3 em evidência: $A = 3\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$.
>
> A matriz que sobrou leva $(1, 0)$ em $(0, 1)$: é o giro de **90°**.
>
> A esticada é igual para todo lado: **$P = 3I$**.

**2.** Se $A$ já é simétrica positiva, quem é $Q$?

> [!resposta] Ver a resposta
>
> $A = QDQ^T$ com autovalores positivos já é a própria SVD, com $U = V$.
>
> $UV^T = VV^T = I$: **não há giro**, e $P = A$.

**3.** $\det P$ em função de $A$.

> [!resposta] Ver a resposta
>
> $\det A = \det Q \cdot \det P$, e $\det Q = \pm 1$.
>
> $P$ só tem autovalores $\geq 0$, então $\det P \geq 0$.
>
> Logo $\det P =$ **$|\det A|$**.
