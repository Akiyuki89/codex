> [!definicao]
>
> As matrizes ganham nome conforme **onde estão os zeros** e **o que se repete**. A **diagonal principal** é a fila de elementos com linha igual à coluna: $a_{11}, a_{22}, a_{33}, \dots$

> [!analogia] Tipos de rua
>
> Rua sem saída, mão única, avenida. Você não precisa andar por todas para saber o que esperar: a placa já avisa. “Matriz diagonal” é uma placa: “aqui as contas são curtas”. “Matriz simétrica” é outra: “só precisa olhar metade”.

```figura
titulo: O desenho dos zeros
plano: -0.5 7.5 -0.6 4.6
altura: igual
eixos: nenhum
passo: Quadrada: linhas e colunas em mesmo número. Em âmbar, a diagonal principal.
retangulo ambar: 2 3 1 1 | 2
retangulo neutro: 3 3 1 1 | 7
retangulo neutro: 4 3 1 1 | 1
retangulo neutro: 2 2 1 1 | 5
retangulo ambar: 3 2 1 1 | 3
retangulo neutro: 4 2 1 1 | 8
retangulo neutro: 2 1 1 1 | 4
retangulo neutro: 3 1 1 1 | 6
retangulo ambar: 4 1 1 1 | 9
passo: Triangular superior: zeros embaixo da diagonal.
retangulo ambar: 2 3 1 1 | 2
retangulo verde: 3 3 1 1 | 7
retangulo verde: 4 3 1 1 | 1
retangulo neutro: 2 2 1 1 | 0
retangulo ambar: 3 2 1 1 | 3
retangulo verde: 4 2 1 1 | 8
retangulo neutro: 2 1 1 1 | 0
retangulo neutro: 3 1 1 1 | 0
retangulo ambar: 4 1 1 1 | 9
passo: Diagonal: zeros em todo o resto.
retangulo ambar: 2 3 1 1 | 2
retangulo neutro: 3 3 1 1 | 0
retangulo neutro: 4 3 1 1 | 0
retangulo neutro: 2 2 1 1 | 0
retangulo ambar: 3 2 1 1 | 3
retangulo neutro: 4 2 1 1 | 0
retangulo neutro: 2 1 1 1 | 0
retangulo neutro: 3 1 1 1 | 0
retangulo ambar: 4 1 1 1 | 9
passo: Identidade: diagonal só de 1.
retangulo ambar: 2 3 1 1 | 1
retangulo neutro: 3 3 1 1 | 0
retangulo neutro: 4 3 1 1 | 0
retangulo neutro: 2 2 1 1 | 0
retangulo ambar: 3 2 1 1 | 1
retangulo neutro: 4 2 1 1 | 0
retangulo neutro: 2 1 1 1 | 0
retangulo neutro: 3 1 1 1 | 0
retangulo ambar: 4 1 1 1 | 1
passo: Simétrica: dobre na diagonal e os números coincidem.
retangulo ambar: 2 3 1 1 | 2
retangulo verde: 3 3 1 1 | 7
retangulo lilas: 4 3 1 1 | 1
retangulo verde: 2 2 1 1 | 7
retangulo ambar: 3 2 1 1 | 3
retangulo neutro: 4 2 1 1 | 8
retangulo lilas: 2 1 1 1 | 1
retangulo neutro: 3 1 1 1 | 8
retangulo ambar: 4 1 1 1 | 9
```

## Pela forma

| Nome | Como é |
| --- | --- |
| linha | $1 \times n$ |
| coluna | $m \times 1$ |
| quadrada | $n \times n$ |
| nula | só zeros |

A **quadrada** é a estrela: só ela tem diagonal principal, [determinante](/conceitos/o-que-o-determinante-mede) e [inversa](/conceitos/matriz-inversa).

## Pela posição dos zeros

- **Triangular superior:** zeros **embaixo** da diagonal. É o que sai do [escalonamento](/conceitos/escalonamento).
- **Triangular inferior:** zeros **em cima**.
- **Diagonal:** zeros em todo lugar fora da diagonal. É as duas coisas ao mesmo tempo.
- **Identidade:** diagonal só de 1.

$$
I = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix}
$$

## A identidade é o número 1

$1 \cdot 7 = 7$. Do mesmo jeito, $I\vec{x} = \vec{x}$ e $IA = A$. Como máquina, é a que **não faz nada**: o que entra, sai.

```conta
Por que a identidade não muda nada
\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} | a identidade $2 \times 2$ vezes um vetor qualquer
= \begin{pmatrix} 1x+0y \\ 0x+1y \end{pmatrix} | linha 1 com a coluna, depois linha 2 com a coluna
= \begin{pmatrix} x \\ y \end{pmatrix} | cada 0 apaga uma letra, e cada 1 mantém a outra
\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 4 \\ 9 \end{pmatrix} = \begin{pmatrix} 4 \\ 9 \end{pmatrix} | com números: entrou $(4, 9)$, saiu $(4, 9)$
```

Parece inútil, e é indispensável. “Desfazer” quer dizer “voltar à identidade”, e por isso ela aparece em toda conta de inversa.

> [!nao] Matriz cheia de 1 não é a identidade
>
> $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$ mistura tudo. A identidade tem 1 **só na diagonal**, e zero no resto.

## Simétrica e antissimétrica

**Simétrica:** $a_{ij} = a_{ji}$. A tabela de distâncias entre cidades é assim: de Recife a Natal é o mesmo que de Natal a Recife.

**Antissimétrica:** $a_{ij} = -a_{ji}$. Um placar de saldos: se ganhei de você por 3, você perdeu de mim por 3. Na diagonal só pode haver **zeros**, já que cada número tem de ser o oposto dele mesmo.

```conta
Por que a diagonal da antissimétrica é zero
a_{ij} = -a_{ji} | a regra, para qualquer casa
a_{11} = -a_{11} | na diagonal, $i$ e $j$ são iguais: a casa se compara com ela mesma
2a_{11} = 0 | some $a_{11}$ dos dois lados
a_{11} = 0 | divida por 2: só o zero é o oposto dele mesmo
```

$$
\underbrace{\begin{pmatrix} 2 & 7 \\ 7 & 3 \end{pmatrix}}_{\text{simétrica}} \qquad \underbrace{\begin{pmatrix} 0 & 3 \\ -3 & 0 \end{pmatrix}}_{\text{antissimétrica}}
$$

> [!sim] Toda quadrada se parte nas duas
>
> Some a matriz com a sua [transposta](/conceitos/matriz-transposta) e divida por 2: sai a parte simétrica. Subtraia e divida por 2: sai a antissimétrica. Juntas, devolvem a original.

```conta
Partir uma matriz em duas
A = \begin{pmatrix} 2 & 8 \\ 4 & 3 \end{pmatrix} \quad A^T = \begin{pmatrix} 2 & 4 \\ 8 & 3 \end{pmatrix} | na transposta, as linhas viram colunas
\frac{A + A^T}{2} = \frac{1}{2}\begin{pmatrix} 4 & 12 \\ 12 & 6 \end{pmatrix} = \begin{pmatrix} 2 & 6 \\ 6 & 3 \end{pmatrix} | a parte **simétrica**: 6 dos dois lados da diagonal
\frac{A - A^T}{2} = \frac{1}{2}\begin{pmatrix} 0 & 4 \\ -4 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 2 \\ -2 & 0 \end{pmatrix} | a parte **antissimétrica**: 2 e $-2$, com zeros na diagonal
\begin{pmatrix} 2 & 6 \\ 6 & 3 \end{pmatrix} + \begin{pmatrix} 0 & 2 \\ -2 & 0 \end{pmatrix} = \begin{pmatrix} 2 & 8 \\ 4 & 3 \end{pmatrix} | some as duas: voltou a matriz $A$
```

```conta
Por que sempre funciona
\frac{A + A^T}{2} + \frac{A - A^T}{2} | some as duas partes, com letras
= \frac{A + A^T + A - A^T}{2} | o mesmo denominador: junte em cima
= \frac{2A}{2} = A | $A^T$ e $-A^T$ se cancelam, e o 2 corta com o 2
```

## Por que o desenho ajuda

**Resolva** $\begin{pmatrix} 2 & 0 & 0 \\ 0 & 5 & 0 \\ 0 & 0 & 4 \end{pmatrix}\vec{x} = \begin{pmatrix} 6 \\ 10 \\ 2 \end{pmatrix}$.

```conta
Três equações soltas
2x + 0y + 0z = 6 \;\Rightarrow\; x = 3 | linha 1: os zeros apagam $y$ e $z$; divida por 2
0x + 5y + 0z = 10 \;\Rightarrow\; y = 2 | linha 2: sobra só o $y$; divida por 5
0x + 0y + 4z = 2 \;\Rightarrow\; z = \frac{1}{2} | linha 3: sobra só o $z$; divida por 4
\vec{x} = \left(3, 2, \frac{1}{2}\right) | nenhuma letra dependeu da outra
```

Diagonal **já está resolvida**. Triangular pede só substituição. Cheia pede escalonamento inteiro. Boa parte do que vem adiante é transformar matrizes cheias em diagonais.

## Outras que você vai encontrar

- **[Ortogonal](/conceitos/matrizes-ortogonais):** gira sem deformar.
- **De [permutação](/conceitos/matrizes-elementares):** só troca a ordem.
- **[Esparsa](/conceitos/matrizes-esparsas):** quase tudo zero.
- **[Positiva definida](/conceitos/matrizes-positivas-definidas):** faz o papel de um número positivo.

## Treine

**1.** Que tipo é $\begin{pmatrix} 3 & 0 \\ 5 & 1 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> A diagonal é $3$ e $1$. O que está **em cima** dela é 0; o que está embaixo é 5.
>
> Zeros em cima: **triangular inferior**.

**2.** Complete para ficar simétrica: $\begin{pmatrix} 1 & 4 \\ ? & 6 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> O lugar vazio é $a_{21}$. Na simétrica, $a_{21} = a_{12}$.
>
> Como $a_{12} = 4$, o número que falta é **4**.

**3.** A matriz nula $2 \times 2$ é diagonal?

> [!resposta] Ver a resposta
>
> Para ser diagonal, só se exige que $a_{12} = 0$ e $a_{21} = 0$. Na nula, os dois são zero.
>
> **Sim.** A regra não diz nada sobre os números da diagonal, e eles podem ser zero também.
