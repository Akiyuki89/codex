> [!definicao]
>
> O **produto cartesiano** $A \times B$ é o conjunto de todos os **pares ordenados** $(a, b)$, com $a \in A$ e $b \in B$. Se $A$ tem $m$ elementos e $B$ tem $n$, são $m \cdot n$ pares.

> [!analogia] Batalha naval
>
> As linhas têm letras, as colunas têm números. “B, 3!” é um par: uma letra **e** um número. O tabuleiro inteiro é o produto cartesiano das letras pelos números. E “B, 3” não é “3, B”: a ordem diz quem é a linha.

```figura
titulo: {A, B, C} × {1, 2, 3, 4}
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
texto ambar: 2.8 5 | 1
texto ambar: 4.6 5 | 2
texto ambar: 6.4 5 | 3
texto ambar: 8.2 5 | 4
texto verde: 1.1 3.9 | A
texto verde: 1.1 2.5 | B
texto verde: 1.1 1.1 | C
retangulo neutro: 1.9 3.2 1.8 1.4
texto neutro: 2.8 3.9 | A,1
retangulo neutro: 3.7 3.2 1.8 1.4
texto neutro: 4.6 3.9 | A,2
retangulo neutro: 5.5 3.2 1.8 1.4
texto neutro: 6.4 3.9 | A,3
retangulo neutro: 7.3 3.2 1.8 1.4
texto neutro: 8.2 3.9 | A,4
retangulo neutro: 1.9 1.8 1.8 1.4
texto neutro: 2.8 2.5 | B,1
retangulo neutro: 3.7 1.8 1.8 1.4
texto neutro: 4.6 2.5 | B,2
retangulo verde: 5.5 1.8 1.8 1.4
texto verde: 6.4 2.5 | B,3
retangulo neutro: 7.3 1.8 1.8 1.4
texto neutro: 8.2 2.5 | B,4
retangulo neutro: 1.9 0.4 1.8 1.4
texto neutro: 2.8 1.1 | C,1
retangulo neutro: 3.7 0.4 1.8 1.4
texto neutro: 4.6 1.1 | C,2
retangulo neutro: 5.5 0.4 1.8 1.4
texto neutro: 6.4 1.1 | C,3
retangulo neutro: 7.3 0.4 1.8 1.4
texto neutro: 8.2 1.1 | C,4
```

## Par é diferente de conjunto

| | Conjunto $\{a, b\}$ | Par $(a, b)$ |
| --- | --- | --- |
| Ordem | não importa | **importa** |
| Repetir | $\{3, 3\} = \{3\}$ | $(3, 3)$ vale |

## Contar

$$
|A \times B| = |A| \cdot |B|
$$

É o [princípio da contagem](/conceitos/principio-da-contagem) com nome de batismo. Com 3 camisas e 4 calças, $3 \cdot 4 = 12$ visuais.

```conta
Contar os pares de $\{1, 2, 3\} \times \{x, y\}$
(1, x),\; (1, y) | os pares que começam com 1: um para cada elemento do segundo
(2, x),\; (2, y) | os que começam com 2
(3, x),\; (3, y) | os que começam com 3
2 + 2 + 2 = 3 \cdot 2 = 6 | três linhas de dois: $m$ vezes $n$
```

> [!atencao] Quase nunca dá para trocar
>
> $A \times B$ e $B \times A$ têm o mesmo **tamanho**, mas pares diferentes: $(1, x)$ não é $(x, 1)$.

## O plano

$\mathbb{R} \times \mathbb{R}$, ou $\mathbb{R}^2$: todos os pares de números reais. É o plano em que você desenha gráficos. O nome vem de René **Descartes**, que juntou a álgebra e o desenho.

$\mathbb{R}^3$ é o espaço. $\{0, 1\}^8$ são os bytes: $2^8 = 256$.

## Com o vazio

$A \times \varnothing = \varnothing$. Sem calça, não há visual, por mais camisas que se tenha. E a conta concorda: $m \cdot 0 = 0$.

> [!sim] Nos bancos de dados
>
> Juntar duas tabelas **sem dizer a condição** devolve o produto cartesiano: cada linha com cada linha. Com 10 mil clientes e 10 mil pedidos, são 100 milhões de linhas. É o acidente mais comum de quem esquece o filtro.

## Treine

**1.** Quantos pares tem $\{1, 2, 3\} \times \{a, b\}$?

> [!resposta] Ver a resposta
>
> Cada um dos 3 números faz par com 2 letras: $3 \cdot 2 =$ **$6$**.

**2.** Liste $\{0, 1\} \times \{0, 1\}$.

> [!resposta] Ver a resposta
>
> Com 0 na frente: $(0, 0), (0, 1)$. Com 1 na frente: $(1, 0), (1, 1)$.
>
> São $2 \cdot 2 = 4$, as linhas de uma tabela-verdade.

**3.** $|A \times A| = 49$. Quanto é $|A|$?

> [!resposta] Ver a resposta
>
> $|A| \cdot |A| = 49$, e $7 \cdot 7 = 49$.
>
> **$7$** elementos.
