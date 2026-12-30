> [!definicao]
>
> Dados $\vec{v}_1, \dots, \vec{v}_k$, a **matriz de Gram** é $G_{ij} = \langle \vec{v}_i, \vec{v}_j \rangle$. Com eles nas colunas de $A$:

$$
G = A^TA
$$

> [!analogia] A tabela do campeonato
>
> Times nas linhas, times nas colunas, e em cada casa o resultado do encontro entre os dois. Na diagonal, cada um consigo mesmo. A matriz de Gram é a tabela de **todos os encontros** entre vetores. Quem a tem não precisa mais dos vetores para saber quem se parece com quem.

```figura
titulo: Dois vetores e a sua tabela
plano: -1.4 5.4 -1 4.4
altura: igual
controle: a 1 4 3 0.5
controle: b 0 3 1 0.5
leitura: G = ({a^2+b^2}, {a+3*b}; {a+3*b}, 10)   área² = {(a^2+b^2)*10-(a+3*b)^2}
poligono verde: 0 0 a b a+1 b+3 1 3
seta ambar: 0 0 a b | u
seta lilas: 0 0 1 3 | v
```

## Montar

**$\vec{u} = (1, 2, 2)$ e $\vec{v} = (3, 0, 4)$.**

### 1. Consigo mesmos

$1 + 4 + 4 = 9$ e $9 + 0 + 16 = 25$

### 2. Um com o outro

$3 + 0 + 8 = 11$

### 3. A tabela

$G = \begin{pmatrix} 9 & 11 \\ 11 & 25 \end{pmatrix}$

## O que se lê nela

- **Diagonal:** tamanhos ao quadrado. $\lVert \vec{u} \rVert = 3$, $\lVert \vec{v} \rVert = 5$.
- **Fora:** ângulos. $\cos\theta = \frac{11}{15}$.
- **Distância:** $\lVert \vec{u} - \vec{v} \rVert^2 = 9 + 25 - 22 = 12$.

Se $G$ é **diagonal**, os vetores são perpendiculares entre si. Se $G = I$, são [ortonormais](/conceitos/bases-ortonormais).

## O determinante é um volume

$$
\sqrt{\det G} = \text{área ou volume}
$$

Com dois vetores, é a área do paralelogramo. Com três, o volume da caixa.

No exemplo, $\det G = 225 - 121 = 104$: área $\sqrt{104}$. Confira com o [produto vetorial](/conceitos/area-com-produto-vetorial): $(1, 2, 2) \times (3, 0, 4) = (8, 2, -6)$, de tamanho $\sqrt{104}$ ✓.

A vantagem: o produto vetorial só existe em 3D. Gram dá a área de dois vetores em **qualquer** dimensão, onde a matriz deles nem é quadrada.

> [!sim] Teste de independência para tudo
>
> $\det G = 0$ exatamente quando os vetores são [dependentes](/conceitos/dependencia-linear): a caixa não tem volume. Serve até para funções, com o produto interno por integral.

## Sempre positiva

Para qualquer $\vec{x}$: $\vec{x}^T(A^TA)\vec{x} = \lVert A\vec{x} \rVert^2 \geq 0$. Um quadrado nunca é negativo. Por isso toda matriz de Gram é [positiva](/conceitos/matrizes-positivas-definidas), e positiva **definida** quando os vetores são independentes. Também vale a volta: toda matriz positiva é a Gram de alguém.

> [!nao] $A^TA$ e $AA^T$ não são a mesma
>
> $A^TA$ compara as **colunas**. $AA^T$ compara as **linhas**. Uma tabela de 1000 clientes por 5 produtos dá uma $5 \times 5$ entre produtos, ou uma $1000 \times 1000$ entre clientes.

## Onde ela trabalha

- **[Mínimos quadrados](/conceitos/minimos-quadrados):** o sistema a resolver é $A^TA\vec{x} = A^T\vec{b}$.
- **Estatística:** com as médias descontadas, $\frac{1}{n}A^TA$ é a tabela de **covariâncias**.
- **Estilo de um quadro:** programas que pintam sua foto “à moda de Van Gogh” comparam matrizes de Gram dos traços das duas imagens.
- **Mapa a partir de distâncias:** só com as distâncias entre cidades, monta-se $G$, e dela se recupera o mapa, a menos de girar e espelhar.

## Treine

**1.** Gram de $(1, 1)$ e $(1, -1)$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$: perpendiculares.

**2.** $G = \begin{pmatrix} 4 & 6 \\ 6 & 9 \end{pmatrix}$. O que se conclui?

> [!resposta] Ver a resposta
>
> $\det = 0$: são **paralelos**.

**3.** Área do paralelogramo de $(1, 1, 1, 1)$ e $(1, 0, 0, 1)$.

> [!resposta] Ver a resposta
>
> $G = \begin{pmatrix} 4 & 2 \\ 2 & 2 \end{pmatrix}$: $\sqrt{4} = 2$.
