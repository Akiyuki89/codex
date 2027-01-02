> [!definicao]
>
> Em um grafo conexo com pesos, a **árvore geradora mínima** é a árvore geradora com a **menor soma** de pesos.

> [!analogia] Luz para o bairro novo
>
> Cinco casas, e entre cada par um orçamento de fiação. A companhia quer que **todas** tenham luz pelo menor preço. Não precisa de fio direto entre quaisquer duas: a luz passa de casa em casa. E ninguém paga por uma volta sobrando.

```figura
titulo: A mais barata que liga todos
plano: -0.75 5.95 -0.75 4.75
altura: igual
eixos: nenhum
passo: Os orçamentos.
segmento neutro: 0.34 2.28 2.06 3.72
segmento neutro: 0.34 1.72 2.06 0.28
segmento neutro: 2.4 3.56 2.4 0.44
segmento neutro: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento neutro: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto neutro: 1.42 1.26 | 2
texto neutro: 2.74 2 | 3
texto neutro: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto neutro: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco neutro: 0 2 0.44 | A
disco neutro: 2.4 4 0.44 | B
disco neutro: 2.4 0 0.44 | C
disco neutro: 5.2 4 0.44 | D
disco neutro: 5.2 0 0.44 | E
passo: A escolha: 2 + 3 + 6 + 5 = 16.
segmento neutro: 0.34 2.28 2.06 3.72
segmento verde: 0.34 1.72 2.06 0.28
segmento verde: 2.4 3.56 2.4 0.44
segmento verde: 2.84 4 4.76 4
segmento neutro: 2.84 0 4.76 0
segmento verde: 5.2 3.56 5.2 0.44
segmento neutro: 2.65 0.36 4.95 3.64
texto neutro: 0.98 3.26 | 4
texto verde: 1.42 1.26 | 2
texto verde: 2.74 2 | 3
texto verde: 3.8 4.34 | 6
texto neutro: 3.8 0.34 | 7
texto verde: 5.54 2 | 5
texto neutro: 3.52 2.19 | 8
disco verde: 0 2 0.44 | A
disco verde: 2.4 4 0.44 | B
disco verde: 2.4 0 0.44 | C
disco verde: 5.2 4 0.44 | D
disco verde: 5.2 0 0.44 | E
```

## As duas regras de ouro

Suponha pesos todos diferentes, para simplificar.

**Regra do corte.** Divida os vértices em dois lados, como quiser. A aresta **mais barata** entre os lados **está** na árvore mínima.

*Por quê?* Se não estivesse, ponha-a: nasce um ciclo, que atravessa os lados de novo por outra aresta, **mais cara**. Tire essa. Ficou mais barato. Contradição. $\blacksquare$

```conta
A regra do corte no desenho
\{A, C\} \;\text{ e }\; \{B, D, E\} | um jeito de dividir em dois lados
AB = 4, \; BC = 3, \; CE = 7, \; CD = 8 | as arestas que atravessam
\min = 3 | a mais barata: **BC está** na árvore
2 + 4 + 6 + 5 = 17 | uma árvore sem ela, usando $AB$ para atravessar
17 - 4 + 3 = 16 | troque $AB$ por $BC$: ficou mais barato
```

**Regra do ciclo.** Em qualquer ciclo, a aresta **mais cara** **não** está na árvore mínima.

*Por quê?* Se estivesse, troque-a por outra do ciclo que religue os dois pedaços: fica mais barato. $\blacksquare$

No desenho, o ciclo $A, B, C$ tem pesos 4, 2, 3: o 4 está fora. O ciclo $B, D, E, C$ tem pesos 6, 5, 7, 3: o 7 está fora. O ciclo $C, D, E$ tem 8, 5, 7: o 8 está fora. Sobraram 2, 3, 5 e 6.

## Guloso que dá certo

Em muitos problemas, pegar o mais barato agora sai caro depois (lembre do [caixeiro-viajante](/conceitos/caixeiro-viajante)). Aqui, não: as regras garantem que cada escolha barata **já é** parte da resposta. Dois métodos usam isso:

- [Kruskal](/conceitos/algoritmo-de-kruskal): a mais barata do grafo inteiro que não feche ciclo.
- [Prim](/conceitos/algoritmo-de-prim): a mais barata que sai do grupo já ligado.

> [!atencao] Não é a árvore dos menores caminhos
>
> A mínima gasta pouco **fio no total**, mas o caminho entre duas casas pode ser longo. No desenho, de C a E a árvore passa por B e D: $3 + 6 + 5 = 14$, e o fio direto custava 7.

> [!atencao] Somar o mesmo a todos não muda
>
> Toda árvore geradora tem $n - 1$ arestas. Se cada peso sobe 10, todas as somas sobem $10(n - 1)$, e a melhor continua a mesma. Nos menores caminhos, isso **não** vale.

```conta
Somando 10 a cada peso
16 + 4 \cdot 10 = 56 | a melhor árvore, com 4 arestas
17 + 4 \cdot 10 = 57 | a outra, também com 4 arestas
57 - 56 = 17 - 16 | a diferença entre elas **não muda**
```

## É única?

Se os pesos são **todos diferentes**, sim. Com empates, pode haver várias, todas com a mesma soma.

> [!sim] Agrupar
>
> Faça a árvore mínima e apague as $k - 1$ arestas **mais caras**. Sobram $k$ grupos de pontos próximos. É um jeito simples de achar **clusters** em dados.

> [!nao] 1926
>
> Otakar Borůvka resolveu o problema para eletrificar a Morávia, na atual Tchéquia, antes de existirem computadores.

## Treine

**1.** Em um ciclo com pesos 3, 8, 5, 6, qual aresta sai?

> [!resposta] Ver a resposta
>
> É a mais cara do ciclo: a de peso **8**.
>
> Ficam $3 + 5 + 6 = 14$, contra 22 com todas.

**2.** A aresta mais barata do grafo está sempre na árvore mínima (pesos diferentes)?

> [!resposta] Ver a resposta
>
> Chame-a de $uv$ e ponha $u$ sozinho de um lado. Ela atravessa, e é a mais barata de todas.
>
> Pela regra do corte, **sim**.

**3.** E a mais cara nunca está?

> [!resposta] Ver a resposta
>
> Se ela for uma **ponte**, tirá-la parte o grafo: é obrigatória.
>
> **Pode** estar. Exemplo: $AB = 1$, $BC = 2$, $AC = 3$ e $CD = 50$. A árvore é $1 + 2 + 50$.
