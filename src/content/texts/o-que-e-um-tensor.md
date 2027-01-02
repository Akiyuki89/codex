> [!definicao]
>
> Na prática da computação, um **tensor** é uma tabela com **qualquer quantidade de índices**. A **ordem** é esse número de índices: $T_{ijk}$ tem ordem 3.

> [!analogia] O endereço
>
> Na sua rua, basta o número: **um** índice. Em um prédio, andar e apartamento: **dois**. Em um condomínio, bloco, andar e apartamento: **três**. Tensor de ordem $n$ é um lugar em que o endereço completo tem $n$ partes.

```figura
titulo: Um índice a mais, uma direção a mais
plano: -0.4 11 -0.6 4.6
altura: igual
eixos: nenhum
passo: Ordem 1: uma lista. Ordem 2: uma tabela.
retangulo verde: 0 1 0.8 0.8
retangulo verde: 0 1.8 0.8 0.8
retangulo verde: 0 2.6 0.8 0.8
retangulo lilas: 2.4 1 0.8 0.8
retangulo lilas: 3.2 1 0.8 0.8
retangulo lilas: 4 1 0.8 0.8
retangulo lilas: 2.4 1.8 0.8 0.8
retangulo lilas: 3.2 1.8 0.8 0.8
retangulo lilas: 4 1.8 0.8 0.8
retangulo lilas: 2.4 2.6 0.8 0.8
retangulo lilas: 3.2 2.6 0.8 0.8
retangulo lilas: 4 2.6 0.8 0.8
passo: Ordem 3: uma pilha de tabelas.
retangulo verde: 0 1 0.8 0.8
retangulo verde: 0 1.8 0.8 0.8
retangulo verde: 0 2.6 0.8 0.8
retangulo lilas: 2.4 1 2.4 2.4
retangulo ambar: 7.4 1.8 2.4 2.4
retangulo ambar: 7 1.4 2.4 2.4
retangulo ambar: 6.6 1 2.4 2.4
```

## Exemplos de todo dia

| Ordem | O que é | Exemplo |
| --- | --- | --- |
| 0 | número | temperatura agora |
| 1 | vetor | temperatura por hora |
| 2 | matriz | por hora e cidade |
| 3 | pilha | por hora, cidade e dia |
| 4 | caixa de pilhas | e por ano |

**Uma foto colorida** de $1080 \times 1920$ é um tensor $1080 \times 1920 \times 3$: linha, coluna e cor. Um minuto de vídeo, a 30 quadros: $1800 \times 1080 \times 1920 \times 3$.

### 1. Quantos números na foto?

$1080 \cdot 1920 \cdot 3 = 6.220.800$

### 2. E no vídeo?

$6.220.800 \cdot 1.800 = 11.197.440.000$: mais de **11 bilhões**

### 3. Por isso

todo vídeo é comprimido

> [!nao] Ordem não é dimensão
>
> Um vetor de $\mathbb{R}^{500}$ tem dimensão 500 e ordem **1**: um índice que vai até 500. A palavra “dimensão” é usada para as duas coisas, e a confusão é geral. Pergunte “quantos índices?”.

> [!nao] Posto também não
>
> Em alguns programas, “rank” quer dizer ordem. Em álgebra, [posto](/conceitos/posto-de-uma-matriz) é outra coisa.

## O que se faz com eles

- **Fatiar:** fixar um índice. Fixe a cor da foto e sobra uma matriz.
- **Contrair:** somar por um índice repetido. O [produto de matrizes](/conceitos/multiplicacao-de-matrizes) contrai um.
- **Achatar:** pôr tudo em uma fila.
- **Trocar eixos:** a transposta, com mais opções.

```conta
As operações em um tensor $2 \times 2 \times 2$
k = 1:\; \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \qquad k = 2:\; \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} | um tensor de ordem 3: duas tabelas empilhadas
T_{212} = 7 | o endereço: linha 2, coluna 1, tabela 2
i = 1:\; \begin{pmatrix} 1 & 5 \\ 2 & 6 \end{pmatrix} | fatiar: só as linhas 1, com $j$ descendo e $k$ para o lado
T_{i11} + T_{i22}:\; (1 + 6,\; 3 + 8) = (7, 11) | contrair $j$ com $k$: some onde os dois são iguais
2 \cdot 2 \cdot 2 = 8 | achatar: uma fila com 8 números
```

E na fila, onde fica cada um? Em um tensor $2 \times 3 \times 4$, a casa $(2, 3, 1)$:

```conta
Do endereço para a posição na fila
(2 - 1) \cdot 12 = 12 | antes dela há um bloco inteiro, de $3 \cdot 4 = 12$ números
(3 - 1) \cdot 4 = 8 | dentro do bloco, duas linhas inteiras, de 4 números
12 + 8 + 1 = 21 | e ela é a primeira da sua linha: posição **21** de 24
```

Para escrever isso sem se perder, usa-se a [notação de Einstein](/conceitos/notacao-de-einstein).

## O tensor da física

Para um físico ou um matemático, tabela não basta. Um tensor é uma máquina **multilinear**: recebe alguns vetores e devolve um número, linear em cada um. A tabela é só o retrato dela em uma base. Mudou a base, a tabela muda por uma regra **fixa**, e a máquina continua a mesma.

O [produto interno](/conceitos/produto-interno) é um tensor de ordem 2: recebe dois vetores e dá um número. O determinante $n \times n$ é de ordem $n$.

```conta
O produto interno em outra base
\vec{u} = P\vec{u}', \quad \vec{v} = P\vec{v}' | $P$ traz as coordenadas novas para as antigas
\vec{u} \cdot \vec{v} = (P\vec{u}')^T(P\vec{v}') | o número que a máquina devolve
= \vec{u}'^{\,T}(P^TP)\,\vec{v}' | transpor o produto inverte a ordem
I \;\to\; P^TP | a **tabela** mudou de $I$ para $P^TP$; o resultado, não
```

**Exemplo:** se o primeiro eixo novo tem tamanho 2, $P = \begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix}$ e a tabela nova é $\begin{pmatrix} 4 & 0 \\ 0 & 1 \end{pmatrix}$. O vetor de coordenadas novas $(1, 1)$ é o antigo $(2, 1)$. Tamanho ao quadrado: pela tabela nova, $4 + 1 = 5$; pela antiga, $2^2 + 1^2 = 5$ ✓.

> [!sim] Tensão, de verdade
>
> O nome vem daí. Aperte uma borracha. Em cada ponto, a força depende da direção da superfície que você imaginar cortando ali. Entra uma direção, sai uma força: é um tensor de ordem 2, com 9 números. Ele diz onde a peça vai quebrar.

## E o TensorFlow?

O nome é literal: tensores fluindo por operações. Uma rede neural de imagens recebe um lote $64 \times 3 \times 224 \times 224$: 64 fotos, 3 cores, altura e largura. Metade do trabalho de quem programa é conferir se os formatos encaixam. Veja [tensores no PyTorch](/conceitos/tensores-no-pytorch).

## Treine

**1.** Ordem de uma tabela de vendas por loja, produto, mês e vendedor.

> [!resposta] Ver a resposta
>
> Loja, produto, mês e vendedor: o endereço completo tem quatro partes. Ordem **$4$**.

**2.** Quantos números em um tensor $2 \times 3 \times 4$?

> [!resposta] Ver a resposta
>
> $2 \cdot 3 \cdot 4 =$ **$24$**.

**3.** Fixando o segundo índice nesse tensor, o que sobra?

> [!resposta] Ver a resposta
>
> Sobram livres o primeiro índice, com 2 valores, e o terceiro, com 4.
>
> Uma matriz **$2 \times 4$**.
