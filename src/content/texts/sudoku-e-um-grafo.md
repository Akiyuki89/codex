> [!definicao]
>
> No **grafo do sudoku**, cada uma das 81 casas é um vértice, e duas casas são vizinhas se estão na mesma **linha**, **coluna** ou **bloco**. Um sudoku resolvido é uma **coloração com 9 cores**.

> [!analogia] Números que não são números
>
> Troque os algarismos por 9 frutas. O jogo é o mesmo! Você nunca somou nada em um sudoku. Os números são só **etiquetas**: “estas duas não podem ser iguais”. E isso é a definição de coloração.

```figura
titulo: Um mini sudoku, 4 por 4
plano: 0 10 0 6.2
altura: 260
eixos: nenhum
passo: Pistas. Em cada linha, coluna e bloco, 1 a 4.
retangulo verde: 2.6 4.45 1.2 1.35
texto verde: 3.2 5.12 | 1
retangulo neutro: 3.8 4.45 1.2 1.35
retangulo neutro: 5 4.45 1.2 1.35
retangulo verde: 6.2 4.45 1.2 1.35
texto verde: 6.8 5.12 | 4
retangulo neutro: 2.6 3.1 1.2 1.35
retangulo neutro: 3.8 3.1 1.2 1.35
retangulo verde: 5 3.1 1.2 1.35
texto verde: 5.6 3.77 | 1
retangulo neutro: 6.2 3.1 1.2 1.35
retangulo neutro: 2.6 1.75 1.2 1.35
retangulo verde: 3.8 1.75 1.2 1.35
texto verde: 4.4 2.42 | 1
retangulo neutro: 5 1.75 1.2 1.35
retangulo neutro: 6.2 1.75 1.2 1.35
retangulo verde: 2.6 0.4 1.2 1.35
texto verde: 3.2 1.07 | 4
retangulo verde: 3.8 0.4 1.2 1.35
texto verde: 4.4 1.07 | 3
retangulo neutro: 5 0.4 1.2 1.35
retangulo neutro: 6.2 0.4 1.2 1.35
passo: A casa em âmbar vê 1 e 4 na linha, 1 e 3 na coluna. Só cabe o 2.
retangulo verde: 2.6 4.45 1.2 1.35
texto verde: 3.2 5.12 | 1
retangulo ambar: 3.8 4.45 1.2 1.35
texto ambar: 4.4 5.12 | ?
retangulo neutro: 5 4.45 1.2 1.35
retangulo verde: 6.2 4.45 1.2 1.35
texto verde: 6.8 5.12 | 4
retangulo neutro: 2.6 3.1 1.2 1.35
retangulo neutro: 3.8 3.1 1.2 1.35
retangulo verde: 5 3.1 1.2 1.35
texto verde: 5.6 3.77 | 1
retangulo neutro: 6.2 3.1 1.2 1.35
retangulo neutro: 2.6 1.75 1.2 1.35
retangulo verde: 3.8 1.75 1.2 1.35
texto verde: 4.4 2.42 | 1
retangulo neutro: 5 1.75 1.2 1.35
retangulo neutro: 6.2 1.75 1.2 1.35
retangulo verde: 2.6 0.4 1.2 1.35
texto verde: 3.2 1.07 | 4
retangulo verde: 3.8 0.4 1.2 1.35
texto verde: 4.4 1.07 | 3
retangulo neutro: 5 0.4 1.2 1.35
retangulo neutro: 6.2 0.4 1.2 1.35
passo: Seguindo as proibições, tudo se resolve.
retangulo verde: 2.6 4.45 1.2 1.35
texto verde: 3.2 5.12 | 1
retangulo neutro: 3.8 4.45 1.2 1.35
texto neutro: 4.4 5.12 | 2
retangulo neutro: 5 4.45 1.2 1.35
texto neutro: 5.6 5.12 | 3
retangulo verde: 6.2 4.45 1.2 1.35
texto verde: 6.8 5.12 | 4
retangulo neutro: 2.6 3.1 1.2 1.35
texto neutro: 3.2 3.77 | 3
retangulo neutro: 3.8 3.1 1.2 1.35
texto neutro: 4.4 3.77 | 4
retangulo verde: 5 3.1 1.2 1.35
texto verde: 5.6 3.77 | 1
retangulo neutro: 6.2 3.1 1.2 1.35
texto neutro: 6.8 3.77 | 2
retangulo neutro: 2.6 1.75 1.2 1.35
texto neutro: 3.2 2.42 | 2
retangulo verde: 3.8 1.75 1.2 1.35
texto verde: 4.4 2.42 | 1
retangulo neutro: 5 1.75 1.2 1.35
texto neutro: 5.6 2.42 | 4
retangulo neutro: 6.2 1.75 1.2 1.35
texto neutro: 6.8 2.42 | 3
retangulo verde: 2.6 0.4 1.2 1.35
texto verde: 3.2 1.07 | 4
retangulo verde: 3.8 0.4 1.2 1.35
texto verde: 4.4 1.07 | 3
retangulo neutro: 5 0.4 1.2 1.35
texto neutro: 5.6 1.07 | 2
retangulo neutro: 6.2 0.4 1.2 1.35
texto neutro: 6.8 1.07 | 1
```

```conta
Resolvendo o mini sudoku
\text{linha 1, coluna 2}: \; 2 | vê 1 e 4 na linha, 1 e 3 na coluna
\text{linha 1, coluna 3}: \; 3 | na linha, só falta ele
\text{linha 2, coluna 2}: \; 4 | na coluna já há 2, 1 e 3
\text{linha 2, coluna 1}: \; 3 | no bloco já há 1, 2 e 4
\text{linha 2, coluna 4}: \; 2 | na linha já há 3, 4 e 1
\text{linha 4}: \; 4, 3, \mathbf{2}, 1 | o 1 não cabe na coluna 3, que já tem um
\text{linha 3}: \; \mathbf{2}, 1, \mathbf{4}, \mathbf{3} | o que falta em cada coluna: **pronto**
```

## Vinte vizinhas

Cada casa tem 8 na linha, 8 na coluna e 8 no bloco, mas 4 do bloco já foram contadas:

$$
8 + 8 + 8 - 4 = 20
$$

```conta
Vizinhas e arestas
9 - 1 = 8 | na linha: as outras 8. Na coluna, também
9 - 1 = 8 | no bloco: as outras 8
2 + 2 = 4 | dessas, 2 estão na mesma linha e 2 na mesma coluna: já contadas
8 + 8 + (8 - 4) = 20 | o **grau** de cada casa
\frac{81 \cdot 20}{2} = \frac{1.620}{2} = 810 | as arestas
```

A divisão por 2 é a do [aperto de mãos](/conceitos/teorema-do-aperto-de-maos).

Cada linha é um **clique** de 9. Então são precisas ao menos 9 cores, e 9 bastam: $\chi = 9$.

## Pensar com o grafo

- **Só cabe um:** as vizinhas de uma casa já usam 8 números. Pinte com o que sobrou.
- **Só cabe aqui:** em um bloco, o 7 está proibido em todas as casas menos uma.
- **Par preso:** duas casas da mesma linha só aceitam {3, 8}. Então 3 e 8 estão fora do resto da linha. É o [teorema de Hall](/conceitos/teorema-de-hall) em miniatura: 2 casas, 2 números.
- **Se travar:** suponha um valor e siga. Deu contradição? Era o outro. É [prova por casos](/conceitos/prova-por-casos).

## Os números grandes

- Sudokus completos: $6.670.903.752.021.072.936.960$, cerca de $6{,}7 \times 10^{21}$.
- Tirando os que são o mesmo com troca de números, giros e trocas de linhas: 5.472.730.538.

> [!atencao] Quantas pistas bastam?
>
> Em 2012, um computador provou que **nenhum** sudoku com 16 pistas tem solução única. O mínimo é **17**. Mas ter 17 não garante: há grades com 77 pistas e **duas** soluções.

> [!sim] Trocar etiquetas
>
> Se você trocar todo 1 por 5 e todo 5 por 1 em um sudoku pronto, ele continua certo. As cores não têm ordem. Por isso cada solução tem $9! = 362.880$ irmãs.

> [!nao] Difícil em geral
>
> O sudoku 9 por 9 o computador resolve em um piscar de olhos. Já a versão $n^2 \times n^2$, para $n$ qualquer, é tão difícil quanto a coloração: não se conhece método sempre rápido.

## Treine

**1.** No mini sudoku 4 por 4, quantas vizinhas tem cada casa?

> [!resposta] Ver a resposta
>
> 3 na linha, 3 na coluna e 3 no bloco. Do bloco, uma está na linha e uma na coluna: já contadas.
>
> $3 + 3 + 3 - 2 =$ **7**

**2.** Uma casa tem vizinhas com 1, 2, 3, 4, 6, 7, 8, 9. O que ela vale?

> [!resposta] Ver a resposta
>
> De 1 a 9, oito já foram usados: 1, 2, 3, 4, 6, 7, 8 e 9.
>
> O que sobra é o **5**.

**3.** Quantas pistas tem, no mínimo, um sudoku com solução única?

> [!resposta] Ver a resposta
>
> Com 16 nunca há solução única, e com 17 há exemplos: **17**
