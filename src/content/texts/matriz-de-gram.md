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

---

```conta
A mesma tabela, por $A^TA$
A^T = \begin{pmatrix} 1 & 2 & 2 \\ 3 & 0 & 4 \end{pmatrix} | os vetores viram **linhas**
1 \cdot 1 + 2 \cdot 2 + 2 \cdot 2 = 9 | linha 1 com a coluna $\vec{u}$ de $A$
1 \cdot 3 + 2 \cdot 0 + 2 \cdot 4 = 11 | linha 1 com a coluna $\vec{v}$
3 \cdot 1 + 0 \cdot 2 + 4 \cdot 2 = 11 | linha 2 com $\vec{u}$: o mesmo encontro
3 \cdot 3 + 0 \cdot 0 + 4 \cdot 4 = 25 | linha 2 com $\vec{v}$
```

A tabela é sempre **simétrica**, porque $\langle \vec{u}, \vec{v} \rangle = \langle \vec{v}, \vec{u} \rangle$.

## O que se lê nela

- **Diagonal:** tamanhos ao quadrado. $\lVert \vec{u} \rVert = 3$, $\lVert \vec{v} \rVert = 5$.
- **Fora:** ângulos. $\cos\theta = \frac{11}{15}$.
- **Distância:** $\lVert \vec{u} - \vec{v} \rVert^2 = 9 + 25 - 22 = 12$.

Conferindo a distância pelos vetores: $\vec{u} - \vec{v} = (-2, 2, -2)$, e $4 + 4 + 4 = 12$ ✓.

Se $G$ é **diagonal**, os vetores são perpendiculares entre si. Se $G = I$, são [ortonormais](/conceitos/bases-ortonormais).

## O determinante é um volume

$$
\sqrt{\det G} = \text{área ou volume}
$$

Com dois vetores, é a área do paralelogramo. Com três, o volume da caixa.

No exemplo, $\det G = 225 - 121 = 104$: área $\sqrt{104}$. Confira com o [produto vetorial](/conceitos/area-com-produto-vetorial): $(1, 2, 2) \times (3, 0, 4) = (8, 2, -6)$, de tamanho $\sqrt{104}$ ✓.

```conta
Por que a raiz do determinante é a área
\det G = \lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2 - \langle \vec{u}, \vec{v} \rangle^2 | diagonal menos a outra diagonal
= \lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2 - \lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2\cos^2\theta | troque o produto interno pelo cosseno
= \lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2(1 - \cos^2\theta) | em evidência
= \lVert \vec{u} \rVert^2\lVert \vec{v} \rVert^2\operatorname{sen}^2\theta | a relação fundamental
\sqrt{\det G} = \lVert \vec{u} \rVert\,\lVert \vec{v} \rVert\operatorname{sen}\theta | base vezes altura: a **área**
```

O tamanho do produto vetorial do exemplo: $64 + 4 + 36 = 104$, e a área é $\sqrt{104} \approx 10,2$.

A vantagem: o produto vetorial só existe em 3D. Gram dá a área de dois vetores em **qualquer** dimensão, onde a matriz deles nem é quadrada.

> [!sim] Teste de independência para tudo
>
> $\det G = 0$ exatamente quando os vetores são [dependentes](/conceitos/dependencia-linear): a caixa não tem volume. Serve até para funções, com o produto interno por integral.

## Sempre positiva

Para qualquer $\vec{x}$: $\vec{x}^T(A^TA)\vec{x} = \lVert A\vec{x} \rVert^2 \geq 0$. Um quadrado nunca é negativo. Por isso toda matriz de Gram é [positiva](/conceitos/matrizes-positivas-definidas), e positiva **definida** quando os vetores são independentes. Também vale a volta: toda matriz positiva é a Gram de alguém.

```conta
Com o exemplo e $\vec{x} = (2, -1)$
G\vec{x} = (18 - 11, \; 22 - 25) = (7, -3) | as duas linhas de $G$ vezes $(2, -1)$
\vec{x}^TG\vec{x} = 2 \cdot 7 + (-1)(-3) = 17 | agora $\vec{x}$ na frente
A\vec{x} = 2\vec{u} - \vec{v} = (-1, 4, 0) | a mistura das colunas
\lVert A\vec{x} \rVert^2 = 1 + 16 + 0 = 17 | o tamanho ao quadrado: **igual**, e positivo
```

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
> Consigo mesmos: $1 + 1 = 2$ e $1 + 1 = 2$. Um com o outro: $1 - 1 = 0$.
>
> $$
> G = \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}
> $$
>
> Diagonal: são perpendiculares.

**2.** $G = \begin{pmatrix} 4 & 6 \\ 6 & 9 \end{pmatrix}$. O que se conclui?

> [!resposta] Ver a resposta
>
> $\det G = 4 \cdot 9 - 6 \cdot 6 = 36 - 36 = 0$: a área é zero.
>
> São **paralelos**. De fato, $\cos\theta = \frac{6}{2 \cdot 3} = 1$.

**3.** Área do paralelogramo de $(1, 1, 1, 1)$ e $(1, 0, 0, 1)$.

> [!resposta] Ver a resposta
>
> Encontros: $1 + 1 + 1 + 1 = 4$, $1 + 0 + 0 + 1 = 2$ e, um com o outro, $1 + 0 + 0 + 1 = 2$.
>
> $$
> G = \begin{pmatrix} 4 & 2 \\ 2 & 2 \end{pmatrix}
> $$
>
> $\det G = 8 - 4 = 4$, e a área é $\sqrt{4} = 2$.
