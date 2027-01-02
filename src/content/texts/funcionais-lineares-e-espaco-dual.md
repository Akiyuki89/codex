> [!definicao]
>
> Um **funcional linear** é uma [transformação linear](/conceitos/o-que-e-uma-transformacao-linear) que devolve um **número**. O conjunto de todos os funcionais de $V$ é o **espaço dual**, $V^*$.

> [!analogia] A balança e as frutas
>
> As frutas são os vetores. Uma balança é um funcional: você põe qualquer cesta e ela dá **um** número. O caixa é outro: dá o preço. A tabela de calorias, outro. São jeitos de **medir** cestas. O espaço dual é a coleção de todos os medidores possíveis.

```figura
titulo: O funcional é uma família de retas
plano: -4.4 4.4 -3.4 3.4
altura: igual
controle: x -3 3 2 0.25
controle: y -2.5 2.5 1 0.25
leitura: f(x, y) = x + 2y = {x+2*y}. Conte em que reta a seta termina
segmento neutro: -4.4 0.2 2.8 -3.4
segmento neutro: -4.4 1.2 4.4 -3.2
segmento verde: -4.4 2.2 4.4 -2.2 | 0 @ -3.9 2.4
segmento neutro: -4.4 3.2 4.4 -1.2 | 2 @ -3.7 3.1
segmento neutro: -2.8 3.4 4.4 -0.2 | 4 @ -1.7 3.1
segmento neutro: -0.8 3.4 4.4 0.8 | 6 @ 0.3 3.1
seta ambar: 0 0 x y
```

## Linha vezes coluna

Todo funcional de $\mathbb{R}^n$ é multiplicar por uma **linha**:

$$
f(\vec{x}) = \begin{pmatrix} 2 & -1 & 5 \end{pmatrix}\begin{pmatrix} x \\ y \\ z \end{pmatrix} = 2x - y + 5z
$$

São 3 números para escolher: o dual de $\mathbb{R}^3$ tem dimensão 3, igual à do original.

```conta
Por que todo funcional é uma linha
(x, y, z) = x\vec{e}_1 + y\vec{e}_2 + z\vec{e}_3 | todo vetor é mistura dos eixos
f(x, y, z) = x f(\vec{e}_1) + y f(\vec{e}_2) + z f(\vec{e}_3) | $f$ é linear: passa pela soma e pelos números
f(\vec{e}_1) = 2, \; f(\vec{e}_2) = -1, \; f(\vec{e}_3) = 5 | três valores guardam o funcional inteiro
f(x, y, z) = 2x - y + 5z | a linha é a lista desses valores
f(1, 3, 2) = 2 - 3 + 10 = 9 | um exemplo de medida
```

## Exemplos fora do papel

| Vetores | Funcional |
| --- | --- |
| listas | a soma, a média, a 3ª casa |
| funções | $\int_0^1 f$, ou $f(2)$ |
| polinômios | a derivada em 0 |
| matrizes | o [traço](/conceitos/traco-de-uma-matriz) |

> [!nao] Tamanho e máximo não são
>
> $\lVert \vec{x} \rVert$ devolve um número, e não é linear: $\lVert -\vec{x} \rVert \neq -\lVert \vec{x} \rVert$. O maior valor da lista também não é.

```conta
Testar dois candidatos
\vec{u} = (1, 5) \quad \vec{v} = (4, 2) \quad \vec{u} + \vec{v} = (5, 7) | duas listas e a soma delas
6 + 6 = 12 = 5 + 7 | a **soma das casas**: a medida da soma é a soma das medidas. É linear
\max(\vec{u}) + \max(\vec{v}) = 5 + 4 = 9 | agora o **maior valor** de cada uma
\max(5, 7) = 7 \neq 9 | a medida da soma deu outra coisa: não é linear
```

## A base dual

Dada uma base $\vec{b}_1, \dots, \vec{b}_n$, a **base dual** são os funcionais que leem uma [coordenada](/conceitos/coordenadas-em-uma-base) cada:

$$
f_i(\vec{b}_j) = \begin{cases} 1 & i = j \\ 0 & i \neq j \end{cases}
$$

**Para $\vec{b}_1 = (1, 1)$ e $\vec{b}_2 = (1, 2)$:**

### 1. Base nas colunas

$B = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}$

### 2. Inverta

$B^{-1} = \begin{pmatrix} 2 & -1 \\ -1 & 1 \end{pmatrix}$

### 3. Leia as linhas

$f_1 = 2x - y$ e $f_2 = -x + y$

### 4. Use em (3, 5)

$f_1 = 1$, $f_2 = 2$: $(3, 5) = 1(1, 1) + 2(1, 2)$ ✓

---

```conta
Conferir os medidores
f_1(1, 1) = 2 \cdot 1 - 1 = 1 | $f_1$ no primeiro da base: tem de dar 1
f_1(1, 2) = 2 \cdot 1 - 2 = 0 | $f_1$ no segundo: tem de dar 0
f_2(1, 1) = -1 + 1 = 0 | $f_2$ no primeiro: 0
f_2(1, 2) = -1 + 2 = 1 | $f_2$ no segundo: 1
f_1(3, 5) = 6 - 5 = 1 \quad f_2(3, 5) = -3 + 5 = 2 | as coordenadas de $(3, 5)$ nessa base
```

É a inversa vista de outro jeito: as linhas de $B^{-1}$ são os medidores da base. A igualdade $B^{-1}B = I$ diz isso mesmo: linha $i$ com coluna $j$ dá 1 quando $i = j$, e 0 quando não.

> [!sim] Você já usou uma
>
> Os polinômios de [Lagrange](/conceitos/interpolacao-polinomial) e os funcionais “valor em $x_i$” são uma base e a sua dual. Por isso as coordenadas eram os próprios $y$.

## Vetor ou funcional?

Com um [produto interno](/conceitos/produto-interno), cada funcional é “produto escalar com um certo vetor fixo”: é o **teorema de Riesz**. Então por que separar? Porque eles **mudam de base ao contrário**.

Meça o quarto em centímetros em vez de metros. A posição da cama vai de 2 para **200**: cresceu 100 vezes. O aluguel “por metro” de 30 reais vira **0,30** por centímetro: encolheu 100 vezes. A posição é vetor, o preço por metro é funcional. O produto, 60 reais, não mudou. Tinha de ser assim.

O [gradiente](/conceitos/gradiente-de-uma-funcao), “tanto por metro em cada direção”, é por natureza um funcional.

## O que se anula

O conjunto onde $f = 0$ é o núcleo: um [subespaço](/conceitos/subespacos-vetoriais) de dimensão $n - 1$, um **hiperplano**. As outras retas da figura, $f = 2$, $f = 4$, são cópias dele. Um classificador que separa e-mails em “spam” e “não spam” por uma fronteira reta é um funcional: soma pesos e olha de que lado caiu.

## Treine

**1.** $f(x, y) = 3x + 1$ é um funcional linear?

> [!resposta] Ver a resposta
>
> No zero, um funcional linear tem de dar 0.
>
> Aqui, $f(0, 0) = 3 \cdot 0 + 1 = 1$.
>
> **Não** é linear.

**2.** Dimensão do dual das matrizes $2 \times 3$.

> [!resposta] Ver a resposta
>
> O dual tem a mesma dimensão do espaço: $2 \cdot 3 =$ **6**.
>
> São os 6 pesos de $f(A) = p_1a_{11} + p_2a_{12} + \cdots + p_6a_{23}$.

**3.** Base dual de $(2, 0)$ e $(0, 5)$.

> [!resposta] Ver a resposta
>
> $B = \begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}$, e $B^{-1} = \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & \frac{1}{5} \end{pmatrix}$.
>
> As linhas são os funcionais: **$f_1 = \frac{x}{2}$ e $f_2 = \frac{y}{5}$**.
>
> Confira: $f_1(2, 0) = 1$ e $f_1(0, 5) = 0$.
