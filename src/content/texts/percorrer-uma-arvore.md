> [!definicao]
>
> **Percorrer** é visitar cada vértice uma vez. Em árvores binárias: **pré-ordem** (pai, esquerda, direita), **em ordem** (esquerda, pai, direita), **pós-ordem** (esquerda, direita, pai) e **por níveis**.

> [!analogia] Contornar a ilha
>
> Imagine a árvore como uma ilha e você de barco, dando a volta bem rente, pela esquerda. Você passa por cada vértice **três vezes**: pela esquerda, por baixo e pela direita. Anote na primeira passada: pré-ordem. Na segunda: em ordem. Na terceira: pós-ordem. É o mesmo passeio, com três momentos de anotar.

```figura
titulo: A conta (3 + 4) × 5 é uma árvore
plano: -0.35 5.95 0.05 5.15
altura: igual
eixos: nenhum
passo: Os sinais são pais; os números, folhas.
segmento neutro: 3.06 4.06 1.94 2.94
segmento neutro: 3.74 4.06 4.86 2.94
segmento neutro: 1.33 2.2 0.67 1.2
segmento neutro: 1.87 2.2 2.53 1.2
disco ambar: 3.4 4.4 0.48 | ×
disco ambar: 1.6 2.6 0.48 | +
disco verde: 5.2 2.6 0.48 | 5
disco verde: 0.4 0.8 0.48 | 3
disco verde: 2.8 0.8 0.48 | 4
passo: Pré-ordem: × + 3 4 5.
segmento neutro: 3.06 4.06 1.94 2.94
segmento neutro: 3.74 4.06 4.86 2.94
segmento neutro: 1.33 2.2 0.67 1.2
segmento neutro: 1.87 2.2 2.53 1.2
disco ambar: 3.4 4.4 0.48 | 1º
disco ambar: 1.6 2.6 0.48 | 2º
disco verde: 5.2 2.6 0.48 | 5º
disco verde: 0.4 0.8 0.48 | 3º
disco verde: 2.8 0.8 0.48 | 4º
passo: Pós-ordem: 3 4 + 5 ×.
segmento neutro: 3.06 4.06 1.94 2.94
segmento neutro: 3.74 4.06 4.86 2.94
segmento neutro: 1.33 2.2 0.67 1.2
segmento neutro: 1.87 2.2 2.53 1.2
disco ambar: 3.4 4.4 0.48 | 5º
disco ambar: 1.6 2.6 0.48 | 3º
disco verde: 5.2 2.6 0.48 | 4º
disco verde: 0.4 0.8 0.48 | 1º
disco verde: 2.8 0.8 0.48 | 2º
passo: Em ordem: 3 + 4 × 5.
segmento neutro: 3.06 4.06 1.94 2.94
segmento neutro: 3.74 4.06 4.86 2.94
segmento neutro: 1.33 2.2 0.67 1.2
segmento neutro: 1.87 2.2 2.53 1.2
disco ambar: 3.4 4.4 0.48 | 4º
disco ambar: 1.6 2.6 0.48 | 2º
disco verde: 5.2 2.6 0.48 | 5º
disco verde: 0.4 0.8 0.48 | 1º
disco verde: 2.8 0.8 0.48 | 3º
```

## Todas são recursivas

**Pós-ordem de uma árvore:** pós-ordem da esquerda, pós-ordem da direita, e o pai. Três linhas que servem para qualquer tamanho.

## Para que serve cada uma

| Percurso | Bom para |
| --- | --- |
| Pré-ordem | copiar a árvore; sumário de um livro |
| Em ordem | listar uma árvore de busca **em ordem crescente** |
| Pós-ordem | somar tamanhos de pastas; apagar tudo |
| Por níveis | achar o mais perto da raiz |

Para saber o tamanho de uma pasta, é preciso já saber o das de dentro: os filhos vêm **antes**. Pós-ordem.

## Contas sem parênteses

Em ordem, a árvore do desenho dá $3 + 4 \times 5$, que se leria errado: faltam os **parênteses**. Já a pós-ordem, $3\;4\;+\;5\;\times$, não precisa deles. Leia da esquerda para a direita, empilhando:

### 1. 3, 4

empilhe

### 2. +

junte os dois de cima: 7

### 3. 5

empilhe

### 4. ×

junte: 35

É a **notação polonesa reversa**, das calculadoras antigas da HP.

## Reconstruir

Com a **em ordem** e a **pré-ordem** (sem repetidos), dá para refazer a árvore inteira: a primeira da pré-ordem é a raiz; na em ordem, o que está à esquerda dela é um lado, e o que está à direita, o outro. Repita em cada lado.

> [!atencao] Uma só não basta
>
> A pré-ordem “A, B” pode ser A com filho **esquerdo** B ou com filho **direito** B. Precisa da em ordem para decidir.

> [!sim] Largura ou profundidade
>
> Pré, em e pós são variantes de **ir fundo** e voltar. Por níveis é ir **por ondas**. São os mesmos dois jeitos de andar em qualquer [grafo](/conceitos/grafos-conexos).

## Treine

**1.** Raiz A, filhos B (esquerda) e C (direita); B tem filhos D e E. Dê a pré-ordem.

> [!resposta] Ver a resposta
>
> **A, B, D, E, C**

**2.** E a pós-ordem?

> [!resposta] Ver a resposta
>
> **D, E, B, C, A**

**3.** Calcule $6\;2\;-\;3\;\times$.

> [!resposta] Ver a resposta
>
> $(6 - 2) \cdot 3 = 12$
