> [!definicao]
>
> Se $\vec{x} \to \vec{y} \to \vec{z}$, a derivada do caminho inteiro é o **produto** das [jacobianas](/conceitos/jacobiano):

$$
\frac{\partial \vec{z}}{\partial \vec{x}} = \frac{\partial \vec{z}}{\partial \vec{y}}\,\frac{\partial \vec{y}}{\partial \vec{x}}
$$

> [!analogia] O telefone sem fio, ao contrário
>
> A mensagem passou por dez pessoas e saiu errada. Para saber de quem é a culpa, você vai do **último** ao primeiro: “quanto do erro veio de você, e quanto você já recebeu torto?”. Cada um responde uma vez. Ir do primeiro ao último exigiria repetir a brincadeira inteira para cada suspeito.

```figura
titulo: A conta vai, a culpa volta
plano: -0.4 10.6 -0.8 4.4
altura: igual
eixos: nenhum
passo: Ida: cada etapa transforma e passa adiante.
disco verde: 1 2 0.6
disco verde: 4 2 0.6
disco verde: 7 2 0.6
disco ambar: 9.8 2 0.45
seta neutro: 1.7 2 3.3 2 | A @ 2.5 2.5
seta neutro: 4.7 2 6.3 2 | σ @ 5.5 2.5
seta neutro: 7.7 2 9.3 2 | erro @ 8.5 2.5
passo: Volta: a derivada do erro atravessa as mesmas etapas, de trás para a frente.
disco verde: 1 2 0.6
disco verde: 4 2 0.6
disco verde: 7 2 0.6
disco ambar: 9.8 2 0.45
seta erro: 9.3 1.7 7.7 1.7 | começa aqui @ 8.6 1.1
seta erro: 6.3 1.7 4.7 1.7
seta erro: 3.3 1.7 1.7 1.7
```

```conta
De onde vem o produto
z_i \text{ depende de } y_1, y_2, \dots | e cada $y_k$ depende de $x_j$
\frac{\partial z_i}{\partial x_j} = \frac{\partial z_i}{\partial y_1}\frac{\partial y_1}{\partial x_j} + \frac{\partial z_i}{\partial y_2}\frac{\partial y_2}{\partial x_j} + \dots | some a influência de **todos** os caminhos
= \sum_k J^{\text{fora}}_{ik}\,J^{\text{dentro}}_{kj} | cada derivada é uma casa de uma jacobiana
= (J^{\text{fora}}J^{\text{dentro}})_{ij} | linha vezes coluna: é o produto de matrizes
```

## Passo a passo

**$\vec{y} = A\vec{x}$ e $E = \lVert \vec{y} - \vec{t} \rVert^2$, com $A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}$, $\vec{x} = (1, 1)$, $\vec{t} = (2, 5)$.**

### 1. Ida

$\vec{y} = (3, 3)$, erro $(1, -2)$, $E = 5$

### 2. Derivada em y

$2(1, -2) = (2, -4)$

### 3. Atravessa A

$A^T(2, -4) = (2, -8)$: derivada em $\vec{x}$

### 4. E em A

$(2, -4)\,\vec{x}^{\,T} = \begin{pmatrix} 2 & 2 \\ -4 & -4 \end{pmatrix}$

```conta
As contas dos quatro passos
\vec{y} = (1 + 2,\; 0 + 3) = (3, 3) | ida: $A$ vezes $(1, 1)$
\vec{y} - \vec{t} = (3 - 2,\; 3 - 5) = (1, -2) | o erro em cada casa
E = 1^2 + (-2)^2 = 5 | o erro total
\vec{g} = 2(1, -2) = (2, -4) | derivada de um quadrado: duas vezes a base
A^T\vec{g} = \begin{pmatrix} 1 & 0 \\ 2 & 3 \end{pmatrix}\begin{pmatrix} 2 \\ -4 \end{pmatrix} = \begin{pmatrix} 2 \\ -8 \end{pmatrix} | $2 + 0$ e $4 - 12$: derivada em $\vec{x}$
\vec{g}\,\vec{x}^{\,T} = \begin{pmatrix} 2 \\ -4 \end{pmatrix}\begin{pmatrix} 1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 2 \\ -4 & -4 \end{pmatrix} | coluna vezes linha: derivada em $A$
```

**Prova real, mexendo de verdade:** troque $x_1 = 1$ por $1,01$. Então $\vec{y} = (3,01;\; 3)$ e $E = 1,01^2 + 4 = 5,0201$. O erro subiu $0,0201$ para um passo de $0,01$: cerca de **2** por unidade, a primeira casa da derivada ✓.

As duas regras da volta, para $\vec{y} = A\vec{x}$ e $\vec{g} = \frac{\partial E}{\partial \vec{y}}$:

$$
\frac{\partial E}{\partial \vec{x}} = A^T\vec{g} \qquad \frac{\partial E}{\partial A} = \vec{g}\,\vec{x}^{\,T}
$$

```conta
De onde vêm as duas
y_i = A_{i1}x_1 + A_{i2}x_2 | cada saída, aberta
\frac{\partial E}{\partial x_j} = g_1A_{1j} + g_2A_{2j} | $x_j$ mexe em **todas** as saídas: some os caminhos
= (A^T\vec{g})_j | é a coluna $j$ de $A$ com $\vec{g}$: por isso a transposta
\frac{\partial E}{\partial A_{ij}} = g_i\,x_j | o peso $A_{ij}$ só mexe na saída $i$, e vem multiplicado por $x_j$
= (\vec{g}\,\vec{x}^{\,T})_{ij} | a tabela de todos os produtos
```

São só essas. O resto é repetição.

## Funções casa a casa

Se $\vec{y} = \sigma(\vec{x})$ aplica a mesma função em cada casa, a jacobiana é **diagonal**, e multiplicar por ela é um [Hadamard](/conceitos/produto-de-hadamard):

$$
\frac{\partial E}{\partial \vec{x}} = \sigma'(\vec{x}) \odot \vec{g}
$$

```conta
Com $\sigma(x) = x^2$, $\vec{x} = (1, 3)$ e $\vec{g} = (5, 2)$
y_1 = x_1^2, \quad y_2 = x_2^2 | cada saída só depende da sua entrada
\sigma'(\vec{x}) = (2 \cdot 1,\; 2 \cdot 3) = (2, 6) | a derivada de $x^2$ é $2x$
\begin{pmatrix} 2 & 0 \\ 0 & 6 \end{pmatrix}\begin{pmatrix} 5 \\ 2 \end{pmatrix} = \begin{pmatrix} 10 \\ 12 \end{pmatrix} | pela jacobiana, que é diagonal
(2, 6) \odot (5, 2) = (10, 12) | casa a casa: o mesmo, sem montar a matriz
```

> [!nao] A ordem importa agora
>
> Com números, $f'g' = g'f'$. Com matrizes, não. A etapa **de fora** fica à esquerda. Trocou, ou o formato não encaixa, ou encaixa e está errado.

## Por que de trás para a frente

O produto é $J_4J_3J_2J_1$, e a saída final é **um número**: $J_4$ é uma linha só. Digamos que as outras são $1000 \times 1000$.

| Ordem | Contas |
| --- | --- |
| do começo | cerca de 2 bilhões |
| do fim | cerca de 3 milhões |

```conta
De onde saem os dois números
1000 \cdot 1000 \cdot 1000 = 1 \text{ bilhão} | uma matriz vezes outra, pela regra $pqr$
J_2J_1, \text{ depois } J_3(\dots):\; 2 \text{ bilhões} | do começo: duas contas desse tamanho, e a linha $J_4$ no fim
1 \cdot 1000 \cdot 1000 = 1 \text{ milhão} | uma linha vezes uma matriz
J_4J_3, \text{ depois } J_2, \text{ depois } J_1:\; 3 \text{ milhões} | do fim: o resultado continua sendo **uma linha** em cada etapa
```

É [a ordem dos parênteses](/conceitos/multiplicar-matrizes-mais-rapido): linha vezes matriz é barato, matriz vezes matriz é caro. Todo o aprendizado de máquina moderno depende desta tabelinha. O nome disso é **retropropagação**.

> [!sim] O preço é memória
>
> Na volta, a regra $\vec{g}\,\vec{x}^{\,T}$ precisa do $\vec{x}$ da **ida**. Então é preciso guardar tudo o que passou. Por isso treinar um modelo ocupa muito mais memória que usá-lo.

## Sumir ou explodir

Um produto de 50 matrizes se comporta como uma [potência](/conceitos/potencias-de-matrizes). Se elas costumam encolher, $0,9^{50} \approx 0,005$: a culpa não chega às primeiras camadas, e elas não aprendem. Se costumam esticar, $1,1^{50} \approx 117$: explode. Muita engenharia de redes existe para manter esse produto perto de 1.

## Treine

**1.** Jacobianas $2 \times 3$ (de fora) e $3 \times 5$. Tamanho do produto?

> [!resposta] Ver a resposta
>
> $(2 \times \verde{3})(\verde{3} \times 5)$: o 3 encaixa e some.
>
> Resultado: **$2 \times 5$**, com 5 entradas e 2 saídas.

**2.** $\vec{y} = A\vec{x}$, $\vec{g} = (1, 0)$, $A = \begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix}$. Derivada em $\vec{x}$?

> [!resposta] Ver a resposta
>
> $$
> A^T\vec{g} = \begin{pmatrix} 4 & 1 \\ 7 & 2 \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 4 \\ 7 \end{pmatrix}
> $$
>
> Derivada em $\vec{x}$: **$(4, 7)$**.

**3.** E em $A$, com $\vec{x} = (2, 3)$?

> [!resposta] Ver a resposta
>
> Use $\vec{g}\,\vec{x}^{\,T}$: a primeira linha é $1 \cdot (2, 3)$ e a segunda, $0 \cdot (2, 3)$.
>
> $$
> \begin{pmatrix} 2 & 3 \\ 0 & 0 \end{pmatrix}
> $$
