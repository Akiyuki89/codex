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

Parece inútil, e é indispensável. “Desfazer” quer dizer “voltar à identidade”, e por isso ela aparece em toda conta de inversa.

> [!nao] Matriz cheia de 1 não é a identidade
>
> $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$ mistura tudo. A identidade tem 1 **só na diagonal**, e zero no resto.

## Simétrica e antissimétrica

**Simétrica:** $a_{ij} = a_{ji}$. A tabela de distâncias entre cidades é assim: de Recife a Natal é o mesmo que de Natal a Recife.

**Antissimétrica:** $a_{ij} = -a_{ji}$. Um placar de saldos: se ganhei de você por 3, você perdeu de mim por 3. Na diagonal só pode haver **zeros**, já que cada número tem de ser o oposto dele mesmo.

$$
\underbrace{\begin{pmatrix} 2 & 7 \\ 7 & 3 \end{pmatrix}}_{\text{simétrica}} \qquad \underbrace{\begin{pmatrix} 0 & 3 \\ -3 & 0 \end{pmatrix}}_{\text{antissimétrica}}
$$

> [!sim] Toda quadrada se parte nas duas
>
> Some a matriz com a sua [transposta](/conceitos/matriz-transposta) e divida por 2: sai a parte simétrica. Subtraia e divida por 2: sai a antissimétrica. Juntas, devolvem a original.

## Por que o desenho ajuda

**Resolva** $\begin{pmatrix} 2 & 0 & 0 \\ 0 & 5 & 0 \\ 0 & 0 & 4 \end{pmatrix}\vec{x} = \begin{pmatrix} 6 \\ 10 \\ 2 \end{pmatrix}$.

São três equações soltas: $x = 3$, $y = 2$, $z = \frac{1}{2}$. Diagonal **já está resolvida**. Triangular pede só substituição. Cheia pede escalonamento inteiro. Boa parte do que vem adiante é transformar matrizes cheias em diagonais.

## Outras que você vai encontrar

- **[Ortogonal](/conceitos/matrizes-ortogonais):** gira sem deformar.
- **De [permutação](/conceitos/matrizes-elementares):** só troca a ordem.
- **[Esparsa](/conceitos/matrizes-esparsas):** quase tudo zero.
- **[Positiva definida](/conceitos/matrizes-positivas-definidas):** faz o papel de um número positivo.

## Treine

**1.** Que tipo é $\begin{pmatrix} 3 & 0 \\ 5 & 1 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> **Triangular inferior**: o zero está em cima.

**2.** Complete para ficar simétrica: $\begin{pmatrix} 1 & 4 \\ ? & 6 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $4$.

**3.** A matriz nula $2 \times 2$ é diagonal?

> [!resposta] Ver a resposta
>
> **Sim**: fora da diagonal só há zeros, que é tudo o que se pede.
