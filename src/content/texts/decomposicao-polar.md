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

$P$ é também a “raiz” de $A^TA$: $P^2 = A^TA$.

## Passo a passo

**A de [antes](/conceitos/calcular-uma-svd): $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$.**

### 1. Q = UVᵀ

$\frac{1}{\sqrt{20}}\begin{pmatrix} 1 & -3 \\ 3 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}$

### 2. P = QᵀA

$\frac{1}{\sqrt{5}}\begin{pmatrix} 10 & 5 \\ 5 & 10 \end{pmatrix} = \sqrt{5}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$

### 3. Leia

Estica $3\sqrt{5}$ e $\sqrt{5}$ nas diagonais, e gira $26,6°$

Agora a matriz se explica em português: um puxão e um giro de 27°.

## A rotação mais próxima

Entre todas as ortogonais, $Q = UV^T$ é a que está **mais perto** de $A$. Para isso ela é procurada:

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
> Giro de 90° e $P = 3I$.

**2.** Se $A$ já é simétrica positiva, quem é $Q$?

> [!resposta] Ver a resposta
>
> $I$: não há giro.

**3.** $\det P$ em função de $A$.

> [!resposta] Ver a resposta
>
> $|\det A|$.
