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

mais de **11 bilhões**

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

Para escrever isso sem se perder, usa-se a [notação de Einstein](/conceitos/notacao-de-einstein).

## O tensor da física

Para um físico ou um matemático, tabela não basta. Um tensor é uma máquina **multilinear**: recebe alguns vetores e devolve um número, linear em cada um. A tabela é só o retrato dela em uma base. Mudou a base, a tabela muda por uma regra **fixa**, e a máquina continua a mesma.

O [produto interno](/conceitos/produto-interno) é um tensor de ordem 2: recebe dois vetores e dá um número. O determinante $n \times n$ é de ordem $n$.

> [!sim] Tensão, de verdade
>
> O nome vem daí. Aperte uma borracha. Em cada ponto, a força depende da direção da superfície que você imaginar cortando ali. Entra uma direção, sai uma força: é um tensor de ordem 2, com 9 números. Ele diz onde a peça vai quebrar.

## E o TensorFlow?

O nome é literal: tensores fluindo por operações. Uma rede neural de imagens recebe um lote $64 \times 3 \times 224 \times 224$: 64 fotos, 3 cores, altura e largura. Metade do trabalho de quem programa é conferir se os formatos encaixam. Veja [tensores no PyTorch](/conceitos/tensores-no-pytorch).

## Treine

**1.** Ordem de uma tabela de vendas por loja, produto, mês e vendedor.

> [!resposta] Ver a resposta
>
> $4$.

**2.** Quantos números em um tensor $2 \times 3 \times 4$?

> [!resposta] Ver a resposta
>
> $24$.

**3.** Fixando o segundo índice nesse tensor, o que sobra?

> [!resposta] Ver a resposta
>
> Uma matriz $2 \times 4$.
