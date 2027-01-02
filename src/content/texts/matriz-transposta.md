> [!definicao]
>
> A **transposta** de $A$, escrita $A^T$, troca **linhas por colunas**: $(A^T)_{ij} = a_{ji}$.

$$
A = \begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{pmatrix} \quad\Rightarrow\quad A^T = \begin{pmatrix} 1 & 4 \\ 2 & 5 \\ 3 & 6 \end{pmatrix}
$$

> [!analogia] Virar a planilha
>
> A tabela tem alunos nas linhas e provas nas colunas. O coordenador quer provas nas linhas e alunos nas colunas. Nenhuma nota muda: “a nota de Bia na prova 2” continua a mesma. Só muda **de que lado se lê**. No Excel, o comando se chama justamente *transpor*.

```figura
titulo: Dobrar na diagonal
plano: -0.4 8.4 -0.4 4
altura: igual
eixos: nenhum
passo: A linha 1 em verde, a linha 2 em lilás.
retangulo verde: 0 2 1.1 1.1 | 1
retangulo verde: 1.1 2 1.1 1.1 | 2
retangulo verde: 2.2 2 1.1 1.1 | 3
retangulo lilas: 0 0.9 1.1 1.1 | 4
retangulo lilas: 1.1 0.9 1.1 1.1 | 5
retangulo lilas: 2.2 0.9 1.1 1.1 | 6
passo: Cada linha ficou em pé, na mesma ordem.
retangulo verde: 0 2 1.1 1.1 | 1
retangulo verde: 1.1 2 1.1 1.1 | 2
retangulo verde: 2.2 2 1.1 1.1 | 3
retangulo lilas: 0 0.9 1.1 1.1 | 4
retangulo lilas: 1.1 0.9 1.1 1.1 | 5
retangulo lilas: 2.2 0.9 1.1 1.1 | 6
seta neutro: 3.7 2 4.9 2
retangulo verde: 5.4 2.5 1.1 1.1 | 1
retangulo verde: 5.4 1.4 1.1 1.1 | 2
retangulo verde: 5.4 0.3 1.1 1.1 | 3
retangulo lilas: 6.5 2.5 1.1 1.1 | 4
retangulo lilas: 6.5 1.4 1.1 1.1 | 5
retangulo lilas: 6.5 0.3 1.1 1.1 | 6
```

## Passo a passo

**Transponha $\begin{pmatrix} 7 & 0 \\ 2 & 5 \end{pmatrix}$.**

### 1. Linha 1

$7, 0$ vira a **coluna** 1

### 2. Linha 2

$2, 5$ vira a coluna 2

### 3. Resultado

$\begin{pmatrix} 7 & 2 \\ 0 & 5 \end{pmatrix}$

A diagonal **não se mexe**. Só os números fora dela trocam de lado.

> [!nao] Transpor não é girar
>
> Gire a tabela da definição 90° no sentido do relógio: a linha de cima passa a ser $4, 1$, a primeira coluna lida de baixo para cima. Na transposta, a linha de cima é $1, 4$: o 1 continua no canto. É um **espelho**, e não um giro.

## O produto escalar disfarçado

Escreva vetores como colunas. Transpondo o primeiro, ele deita, e linha com coluna dá um número:

$$
\vec{u} \cdot \vec{v} = \vec{u}^{\,T}\vec{v} = \begin{pmatrix} 2 & 3 \end{pmatrix}\begin{pmatrix} 4 \\ 1 \end{pmatrix} = 11
$$

É assim que o [produto escalar](/conceitos/produto-escalar) aparece em todos os livros daqui para a frente. Na ordem trocada, $\vec{u}\,\vec{v}^{\,T}$, sai uma **matriz** inteira:

$$
\begin{pmatrix} 2 \\ 3 \end{pmatrix}\begin{pmatrix} 4 & 1 \end{pmatrix} = \begin{pmatrix} 8 & 2 \\ 12 & 3 \end{pmatrix}
$$

> [!sim] Olhe o tamanho
>
> $\vec{u}^{\,T}\vec{v}$ é $(1 \times 2)(2 \times 1)$: um número. $\vec{u}\,\vec{v}^{\,T}$ é $(2 \times 1)(1 \times 2)$: uma tabela.

```conta
Os dois produtos, conta por conta
\vec{u}^T\vec{v} = 2 \cdot 4 + 3 \cdot 1 = 11 | uma linha com uma coluna: um número só
\vec{u}\,\vec{v}^T = \begin{pmatrix} 2\cdot4 & 2\cdot1 \\ 3\cdot4 & 3\cdot1 \end{pmatrix} | cada linha tem um número, e cada coluna também
= \begin{pmatrix} 8 & 2 \\ 12 & 3 \end{pmatrix} | quatro casas, uma multiplicação em cada
```

## Simétricas

Se $A^T = A$, a matriz é [simétrica](/conceitos/tipos-de-matrizes). E há uma fábrica delas: para **qualquer** $A$, mesmo retangular, $A^TA$ é quadrada e simétrica.

Com $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \\ 3 & 0 \end{pmatrix}$:

$$
A^TA = \begin{pmatrix} 10 & 2 \\ 2 & 5 \end{pmatrix}
$$

```conta
A conta de $A^TA$
A^TA = \begin{pmatrix} 1 & 0 & 3 \\ 2 & 1 & 0 \end{pmatrix} \begin{pmatrix} 1 & 2 \\ 0 & 1 \\ 3 & 0 \end{pmatrix} | tamanhos $(2 \times 3)(3 \times 2)$: o resultado é $2 \times 2$
1 \cdot 1 + 0 \cdot 0 + 3 \cdot 3 = 10 | coluna 1 de $A$ com ela mesma
1 \cdot 2 + 0 \cdot 1 + 3 \cdot 0 = 2 | coluna 1 com coluna 2
2 \cdot 1 + 1 \cdot 0 + 0 \cdot 3 = 2 | coluna 2 com coluna 1: o mesmo número, por isso é simétrica
2 \cdot 2 + 1 \cdot 1 + 0 \cdot 0 = 5 | coluna 2 com ela mesma
A^TA = \begin{pmatrix} 10 & 2 \\ 2 & 5 \end{pmatrix} | as quatro casas no lugar
```

Leia o resultado: 10 é a primeira coluna vezes ela mesma, 5 é a segunda com ela mesma, e 2 é uma com a outra. $A^TA$ é a **tabela de todos os produtos escalares** entre as colunas. Tamanhos na diagonal, ângulos fora dela. Esta matriz volta nos [mínimos quadrados](/conceitos/minimos-quadrados) e na [SVD](/conceitos/decomposicao-em-valores-singulares).

## Para que ela serve, de verdade

Passar uma matriz de um lado para o outro do produto escalar:

$$
(A\vec{x}) \cdot \vec{y} = \vec{x} \cdot (A^T\vec{y})
$$

Se $A$ leva ingredientes a pratos, $A^T$ leva **preços de pratos** a preços de ingredientes: o caminho de volta das influências. É exatamente o que uma rede neural faz ao aprender: a informação vai por $A$, e a correção volta por $A^T$.

```conta
Por que a matriz pode trocar de lado
(A\vec{x}) \cdot \vec{y} = (A\vec{x})^T\vec{y} | produto escalar é linha vezes coluna: deite o primeiro
= (\vec{x}^T A^T)\,\vec{y} | a transposta de um produto inverte a ordem
= \vec{x}^T (A^T\vec{y}) | reagrupe: o produto de matrizes deixa
= \vec{x} \cdot (A^T\vec{y}) | leia de volta como produto escalar
```

```conta
Com números: $A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}$, $\vec{x} = (1, 1)$, $\vec{y} = (2, 1)$
A\vec{x} = \begin{pmatrix} 1+2 \\ 0+3 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} | a matriz age em $\vec{x}$
(3, 3) \cdot (2, 1) = 6 + 3 = 9 | um lado da igualdade
A^T\vec{y} = \begin{pmatrix} 1 & 0 \\ 2 & 3 \end{pmatrix} \begin{pmatrix} 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 \\ 7 \end{pmatrix} | agora a transposta age em $\vec{y}$
(1, 1) \cdot (2, 7) = 2 + 7 = 9 | o outro lado: o mesmo 9
```

## Treine

**1.** Transposta de $\begin{pmatrix} 3 & -1 & 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> A única linha vira a única coluna, na mesma ordem:
>
> $$
> \begin{pmatrix} 3 \\ -1 \\ 4 \end{pmatrix}
> $$
>
> O tamanho passou de $1 \times 3$ para $3 \times 1$.

**2.** A transposta de uma triangular superior é de que tipo?

> [!resposta] Ver a resposta
>
> $$
> \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}^T = \begin{pmatrix} 1 & 0 \\ 2 & 3 \end{pmatrix}
> $$
>
> O zero que estava embaixo foi para cima: triangular **inferior**.

**3.** $(A^T)^T$ é o quê?

> [!resposta] Ver a resposta
>
> A casa $(i, j)$ vai para $(j, i)$, e na segunda vez volta para $(i, j)$.
>
> É **$A$**: dois espelhos se desfazem.
