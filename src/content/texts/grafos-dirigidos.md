> [!definicao]
>
> Em um **grafo dirigido** (ou **digrafo**), cada aresta é um **par ordenado** $(u, v)$: uma seta de $u$ para $v$. O **grau de saída** conta as setas que partem; o de **entrada**, as que chegam.

> [!analogia] Ruas de mão única
>
> Você chega à padaria em dois minutos. Para voltar, a rua não deixa: são quinze, dando a volta no bairro. O mapa é o mesmo; o sentido mudou tudo. Nos grafos dirigidos, “dá para ir” e “dá para voltar” são perguntas **separadas**.

```figura
titulo: Quem segue quem
plano: -0.75 6.35 -0.35 3.75
altura: igual
eixos: nenhum
passo: As setas dizem o sentido.
seta neutro: 0.45 3 2.5 3
seta neutro: 3 2.55 3 0.9
seta neutro: 2.55 0.4 0.49 0.4
seta neutro: 0 0.85 0 2.5
seta neutro: 0.34 2.71 2.63 0.72
seta neutro: 3.4 0.6 5.16 1.48
seta neutro: 3.4 2.8 5.16 1.92
disco neutro: 0 3 0.45 | A
disco neutro: 3 3 0.45 | B
disco neutro: 3 0.4 0.45 | C
disco neutro: 0 0.4 0.45 | D
disco neutro: 5.6 1.7 0.45 | E
passo: Em E só chegam setas: um sorvedouro.
seta neutro: 0.45 3 2.5 3
seta neutro: 3 2.55 3 0.9
seta neutro: 2.55 0.4 0.49 0.4
seta neutro: 0 0.85 0 2.5
seta neutro: 0.34 2.71 2.63 0.72
seta ambar: 3.4 0.6 5.16 1.48
seta ambar: 3.4 2.8 5.16 1.92
disco neutro: 0 3 0.45 | A
disco neutro: 3 3 0.45 | B
disco neutro: 3 0.4 0.45 | C
disco neutro: 0 0.4 0.45 | D
disco ambar: 5.6 1.7 0.45 | E
passo: Um ciclo dirigido: A, B, C, D e de volta a A.
seta verde: 0.45 3 2.5 3
seta verde: 3 2.55 3 0.9
seta verde: 2.55 0.4 0.49 0.4
seta verde: 0 0.85 0 2.5
seta neutro: 0.34 2.71 2.63 0.72
seta neutro: 3.4 0.6 5.16 1.48
seta neutro: 3.4 2.8 5.16 1.92
disco verde: 0 3 0.45 | A
disco verde: 3 3 0.45 | B
disco verde: 3 0.4 0.45 | C
disco verde: 0 0.4 0.45 | D
disco neutro: 5.6 1.7 0.45 | E
```

## Entrada e saída

| Vértice | Entrada | Saída |
| --- | --- | --- |
| $A$ | 1 | 2 |
| $B$ | 1 | 2 |
| $C$ | 2 | 2 |
| $D$ | 1 | 1 |
| $E$ | 2 | 0 |

```conta
Por que as duas somas dão 7
AB, BC, CD, DA, AC, CE, BE | as 7 setas
\text{saídas: } 2 + 2 + 2 + 1 + 0 = 7 | cada seta tem **uma** letra inicial
\text{entradas: } 1 + 1 + 2 + 1 + 2 = 7 | e **uma** letra final
```

- **Fonte:** entrada 0. Ninguém chega nela.
- **Sorvedouro:** saída 0. Dali não se sai.

## Fortemente conexo

Um pedaço em que **de qualquer um se chega a qualquer outro**, respeitando as setas, é uma **componente forte**. No desenho, $\{A, B, C, D\}$ é uma: todos estão no ciclo. $E$ fica sozinho: chega-se a ele, mas não se volta.

```conta
Confira que os quatro se alcançam
A \to B \to C \to D | de A se chega a todos
D \to A | e de D se volta ao começo
B \to C \to D \to A | logo, de B também se volta a A
E \to \; ? | de E não sai seta: ele **não** entra no grupo
```

> [!atencao] Conexo por fora, travado por dentro
>
> Se você apaga as pontas das setas, o desenho pode parecer todo ligado. Com as setas, pode haver um beco sem saída. Uma cidade só com ruas de mão única mal planejadas prende carros.

## DAG: sem ciclos

Um grafo dirigido **sem ciclos** é chamado de **DAG**. Aparece onde há “antes” e “depois”:

- matérias e pré-requisitos;
- células de uma planilha;
- versões de um projeto;
- etapas de uma receita.

Um ciclo ali seria um desastre: a matéria A exige B, que exige A. Quem não tem ciclo pode ser posto em fila, na [ordenação topológica](/conceitos/ordenacao-topologica).

## A tabela não é simétrica

Na matriz de adjacência, a linha $u$ mostra para onde $u$ aponta; a coluna $u$, quem aponta para $u$. Em grafos comuns, linhas e colunas são iguais. Aqui, não.

> [!sim] A internet
>
> Páginas e links formam um digrafo gigante. Contar quem recebe setas de páginas importantes é a ideia do [PageRank](/conceitos/pagerank-como-autovetor).

## Treine

**1.** Em um digrafo com 5 vértices, sem laços, quantas setas cabem?

> [!resposta] Ver a resposta
>
> Cada vértice pode apontar para os outros 4: $5 \cdot 4 =$ **20**.
>
> Não divida por 2: $u \to v$ e $v \to u$ são setas diferentes.

**2.** “É pai de” pode ter ciclo?

> [!resposta] Ver a resposta
>
> Um ciclo $A \to B \to C \to A$ diria que A é pai de B, B de C e C de A: A seria bisavô de si mesmo.
>
> **Não** pode. É um DAG.

**3.** Todo DAG finito tem uma fonte?

> [!resposta] Ver a resposta
>
> Comece em qualquer vértice e ande para trás pelas setas.
>
> Com $n$ vértices, depois de $n$ passos você teria repetido algum, e isso seria um ciclo.
>
> Como não há ciclo, você trava antes, em um vértice sem setas chegando. **Sim**.
