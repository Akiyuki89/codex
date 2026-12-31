> [!analogia] O tradutor
>
> O cliente fala “salas, professores, alunos, confusão”. O matemático fala “vértices, arestas, cores”. O difícil nunca foi a conta: é a **tradução**. Nestes exercícios, você é o intérprete.

## Fácil

**1.** Marcar reuniões sem choque de pessoas: aresta quer dizer o quê?

> [!resposta] Ver a resolução
>
> Que as duas reuniões têm **alguém em comum**.

**2.** Cinco reuniões, todas com o mesmo diretor. Quantos horários?

> [!resposta] Ver a resolução
>
> **5**

**3.** Quantas vizinhas tem uma casa no grafo do sudoku 9 por 9?

> [!resposta] Ver a resolução
>
> **20**

**4.** Três pessoas e três tarefas: quantas divisões?

> [!resposta] Ver a resolução
>
> $3! = 6$

**5.** Ligar todas as casas à rede de água com o mínimo de cano: qual ferramenta?

> [!resposta] Ver a resolução
>
> **Árvore geradora mínima**.

## Médio

**6.** Aulas das 8 às 10, 9 às 11, 10 às 12 e 11 às 13. Quantas salas?

> [!resposta] Ver a resolução
>
> Nunca há três ao mesmo tempo: **2**

**7.** Se cada pessoa traz 50 contatos novos, quantos passos para alcançar 6 milhões?

> [!resposta] Ver a resolução
>
> $50^4 = 6,25$ milhões: **4**

**8.** Custos: Ana faz X por 4 e Y por 7; Beto faz X por 6 e Y por 5. Melhor divisão?

> [!resposta] Ver a resolução
>
> Ana X, Beto Y: **9**. A outra dá 13.

**9.** Um caminhão de lixo tem de passar por todas as ruas. Que problema é?

> [!resposta] Ver a resolução
>
> **Euler** (ou carteiro chinês, se for preciso repetir).

**10.** Seis produtos: A não pode ficar com B e C; B não pode com C e D; E não pode com F. Quantos armários?

> [!resposta] Ver a resolução
>
> A, B, C formam um triângulo: ao menos 3.
>
> Armários $\{A, D, E\}$, $\{B, F\}$, $\{C\}$: **3**

## Difícil

**11.** Tabela de custos com linhas $(2, 4)$ e $(3, 7)$. Tire o menor de cada linha e de cada coluna e ache a melhor divisão.

> [!resposta] Ver a resolução
>
> Linhas: $(0, 2)$ e $(0, 4)$. Coluna 2, tire 2: $(0, 0)$ e $(0, 2)$.
>
> Zeros: primeira em Y, segunda em X: $4 + 3 = 7$. A outra dá 9.

**12.** Custos: linhas $(9, 2, 7)$, $(6, 4, 3)$, $(5, 8, 1)$. Ache o mínimo.

> [!resposta] Ver a resolução
>
> Teste as 6: a melhor é $2 + 6 + 1 = 9$.
>
> As próximas: $2 + 3 + 5 = 10$.

**13.** Em uma rede, os graus são 9, 1, 1, 1, 1, 1, 1, 1, 1, 1 (uma estrela). Qual a média de amigos? E a média do número de amigos **de um amigo**, sorteando uma pessoa e depois um amigo dela?

> [!resposta] Ver a resolução
>
> Média: $\frac{18}{10} = 1,8$.
>
> Sorteou uma ponta ($\frac{9}{10}$): o amigo tem 9. Sorteou o centro: o amigo tem 1.
>
> $0,9 \cdot 9 + 0,1 \cdot 1 = 8,2$

**14.** Um lobo, uma cabra e uma couve cruzam o rio com um barqueiro, que leva um por vez. O lobo come a cabra, a cabra come a couve. Modele e resolva.

> [!resposta] Ver a resolução
>
> Vértices: quem está em cada margem, só as situações seguras. Arestas: uma travessia. Ache o **menor caminho**.
>
> Leva a cabra; volta; leva o lobo; **traz a cabra**; leva a couve; volta; leva a cabra. **7** travessias.

**15.** Jarras de 5 e de 3 litros, sem marcas. Meça 4 litros. Quais são os vértices do grafo?

> [!resposta] Ver a resolução
>
> Vértices: pares (litros na de 5, litros na de 3).
>
> Encha a de 5, despeje na de 3: (2, 3). Esvazie a de 3 e passe os 2: (0, 2). Encha a de 5: (5, 2). Complete a de 3: **(4, 3)**.
>
> 6 passos.

## Muito difícil

**16.** Mapa de trocas de moeda: as arestas têm taxas, e o ganho é o **produto**. Como achar, com métodos de menor caminho, um ciclo em que se ganha dinheiro do nada?

> [!resposta] Ver a resolução
>
> Use peso $-\log(\text{taxa})$: produto maior que 1 vira soma **negativa**.
>
> Ganhar do nada é um **ciclo negativo**: Bellman-Ford acha.

**17.** No sudoku, três casas da mesma linha só aceitam os números 2, 5 e 9 (em alguma combinação). O que se pode apagar, e por quê?

> [!resposta] Ver a resolução
>
> 2, 5 e 9 das **outras** casas da linha.
>
> As três casas precisam de 3 números diferentes, e só têm esses três: gastam todos. É Hall no limite, $|N(S)| = |S|$.

**18.** Prove que, em aulas com começo e fim, o número de salas necessárias é igual ao maior número de aulas simultâneas.

> [!resposta] Ver a resolução
>
> Ao menos isso, claro: seja $k$ esse máximo.
>
> Atribua por ordem de começo, usando sempre a menor sala livre. Se uma aula precisasse da sala $k + 1$, as $k$ primeiras estariam ocupadas **naquele instante**.
>
> Com ela, seriam $k + 1$ simultâneas. Contradição. $\blacksquare$

**19.** Prove o paradoxo da amizade: sorteando uma **ponta de aresta** ao acaso, o grau médio de quem está nela é ao menos o grau médio da rede.

> [!resposta] Ver a resolução
>
> Cada pessoa de grau $d$ aparece em $d$ pontas: a média é $\frac{\sum d_i^2}{\sum d_i}$.
>
> A variância não é negativa: $\frac{\sum d_i^2}{n} \ge \left(\frac{\sum d_i}{n}\right)^2$.
>
> Divida por $\frac{\sum d_i}{n}$: a média das pontas é ao menos a média comum. $\blacksquare$ Igual só se todos têm o mesmo grau.

**20.** Um centro de doação tem pares paciente e doador incompatíveis. Seta de $i$ para $j$: o doador do par $i$ serve ao paciente do par $j$. O que é uma troca em que todos recebem? Como maximizar trocas só entre **dois** pares?

> [!resposta] Ver a resolução
>
> Trocas são **ciclos dirigidos**: cada par doa e recebe uma vez.
>
> Para trocas de dois, ligue $i$ e $j$ quando há seta nos **dois** sentidos.
>
> Maximizar é achar o **emparelhamento máximo** desse grafo. É assim que funciona de verdade.

## Errou algum? Volte aqui

- **1, 2, 6, 10 e 18:** [Montar horários com cores](/conceitos/montar-horarios-com-cores)
- **3 e 17:** [Sudoku é um grafo](/conceitos/sudoku-e-um-grafo)
- **4, 8, 11 e 12:** [Dividir tarefas entre pessoas](/conceitos/dividir-tarefas-entre-pessoas)
- **5:** [Árvore geradora mínima](/conceitos/arvore-geradora-minima)
- **7, 13 e 19:** [Redes de amigos e seis graus](/conceitos/redes-de-amigos-e-seis-graus)
- **9:** [Caminho e circuito de Euler](/conceitos/caminho-de-euler)
- **14, 15 e 16:** [Menor caminho](/conceitos/menor-caminho)
- **20:** [Emparelhamento](/conceitos/emparelhamento-em-grafos)
