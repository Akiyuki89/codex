> [!analogia] O tradutor
>
> O cliente fala “salas, professores, alunos, confusão”. O matemático fala “vértices, arestas, cores”. O difícil nunca foi a conta: é a **tradução**. Nestes exercícios, você é o intérprete.

## Um exercício feito do começo ao fim

Um problema que não está na lista: **cinco provas precisam de horário. Há aluno em comum entre 1 e 2, 1 e 3, 2 e 3, 3 e 4, e 4 e 5. Quantos horários são precisos?**

```conta
Traduzir, achar um piso e mostrar que ele chega
\text{vértice} = \text{prova} | o que precisa receber um horário
\text{aresta} = \text{aluno em comum} | ligadas não podem ficar no mesmo horário
\text{cor} = \text{horário} | vizinhas com cores diferentes: é um problema de colorir
1, 2, 3:\ \text{um triângulo} | as três se chocam entre si: **pelo menos 3** horários
1 \to A,\ 2 \to B,\ 3 \to C | comece pelo triângulo, que não dá escolha
4 \to A,\ 5 \to B | a 4 só foge da 3; a 5 só foge da 4
\mathbf{3}\ \text{horários} | o piso era 3 e a divisão usa 3: não dá para melhorar
```

## Fácil

**1.** Marcar reuniões sem choque de pessoas: aresta quer dizer o quê?

> [!resposta] Ver a resolução
>
> Cada reunião é um vértice, e a cor é o horário. Vizinhos têm cores diferentes, então a aresta marca quem **não pode** ser junto.
>
> Duas reuniões não podem ser juntas quando têm **alguém em comum**: essa é a aresta.

**2.** Cinco reuniões, todas com o mesmo diretor. Quantos horários?

> [!resposta] Ver a resolução
>
> O diretor está em todas: cada duas têm alguém em comum. O grafo é o completo $K_5$, e nenhum horário se repete.
>
> **5** horários.

**3.** Quantas vizinhas tem uma casa no grafo do sudoku 9 por 9?

> [!resposta] Ver a resolução
>
> As vizinhas são as casas que não podem ter o mesmo número.
>
> **Na linha:** 8. **Na coluna:** 8. **No quadro 3 por 3:** 8, mas 4 delas já foram contadas na linha ou na coluna: sobram 4.
>
> $$
> 8 + 8 + 4 = 20
> $$

**4.** Três pessoas e três tarefas: quantas divisões?

> [!resposta] Ver a resolução
>
> A primeira pessoa escolhe entre 3 tarefas; a segunda, entre 2; a terceira fica com a que sobrou:
>
> $$
> 3 \cdot 2 \cdot 1 = 6
> $$

**5.** Ligar todas as casas à rede de água com o mínimo de cano: qual ferramenta?

> [!resposta] Ver a resolução
>
> É preciso ligar **todas** as casas, sem gastar cano em ligações a mais. Um ciclo teria um cano sobrando: então é árvore. A mais barata: **árvore geradora mínima**.
>
> Não é menor caminho: ele liga só duas casas.

## Médio

**6.** Aulas das 8 às 10, 9 às 11, 10 às 12 e 11 às 13. Quantas salas?

> [!resposta] Ver a resolução
>
> Veja quem está acontecendo em cada hora.
>
> Das 8 às 9: uma. Das 9 às 10: a 1ª e a 2ª. Das 10 às 11: a 2ª e a 3ª. Das 11 às 12: a 3ª e a 4ª. Das 12 às 13: uma.
>
> Nunca há três ao mesmo tempo: **2** salas. Uma recebe a 1ª e a 3ª; a outra, a 2ª e a 4ª.

**7.** Se cada pessoa traz 50 contatos novos, quantos passos para alcançar 6 milhões?

> [!resposta] Ver a resolução
>
> A cada passo, multiplica por 50: 50, 2.500, 125.000, e então
>
> $$
> 50^4 = 6.250.000
> $$
>
> Passa de 6 milhões: **4** passos. Supõe contatos sempre novos; na vida real, eles se repetem.

**8.** Custos: Ana faz X por 4 e Y por 7; Beto faz X por 6 e Y por 5. Melhor divisão?

> [!resposta] Ver a resolução
>
> São só 2 divisões.
>
> Ana X e Beto Y: $4 + 5 = 9$. Ana Y e Beto X: $7 + 6 = 13$.
>
> Melhor: **Ana com X e Beto com Y**, 9.

**9.** Um caminhão de lixo tem de passar por todas as ruas. Que problema é?

> [!resposta] Ver a resolução
>
> Ele passa por todas as **ruas**, que são as arestas: é problema de **Euler**.
>
> Se há mais de dois cruzamentos com número ímpar de ruas, algumas terão de ser repetidas. Escolher as mais baratas é o problema do carteiro chinês.
>
> Passar por todos os **cruzamentos** seria Hamilton, bem mais difícil.

**10.** Seis produtos: A não pode ficar com B e C; B não pode com C e D; E não pode com F. Quantos armários?

> [!resposta] Ver a resolução
>
> **Arestas:** A–B, A–C, B–C, B–D, E–F.
>
> **Pelo menos 3:** A, B e C são proibidos entre si, e pedem 3 armários.
>
> **E 3 chegam.** Ponha A, B, C em armários diferentes. D só foge de B: fica com A. E fica com A também, porque só foge de F. F vai com B.
>
> $$
> \{A, D, E\},\ \{B, F\},\ \{C\}
> $$
>
> Confira: A–D, A–E, D–E e B–F não estão na lista de proibidos. **3**.

## Difícil

**11.** Tabela de custos com linhas $(2, 4)$ e $(3, 7)$. Tire o menor de cada linha e de cada coluna e ache a melhor divisão.

> [!resposta] Ver a resolução
>
> Tirar o mesmo valor de uma linha inteira não muda qual divisão é a melhor: toda divisão usa a linha uma vez.
>
> **Linhas:** de $(2, 4)$ tire 2: $(0, 2)$. De $(3, 7)$ tire 3: $(0, 4)$.
>
> **Coluna 2:** o menor é 2. Tire: $(0, 0)$ e $(0, 2)$.
>
> **Procure zeros**, um em cada linha e coluna: a primeira na coluna 2, a segunda na coluna 1.
>
> Nos custos do começo: $4 + 3 = 7$.
>
> A outra divisão dá $2 + 7 = 9$. O 7 é também a soma do que se tirou: $2 + 3 + 2$.

**12.** Custos: linhas $(9, 2, 7)$, $(6, 4, 3)$, $(5, 8, 1)$. Ache o mínimo.

> [!resposta] Ver a resolução
>
> São $3! = 6$ divisões. Escreva a coluna de cada linha:
>
> 1, 2, 3: $9 + 4 + 1 = 14$. 1, 3, 2: $9 + 3 + 8 = 20$.
>
> 2, 1, 3: $2 + 6 + 1 = \mathbf{9}$. 2, 3, 1: $2 + 3 + 5 = 10$.
>
> 3, 1, 2: $7 + 6 + 8 = 21$. 3, 2, 1: $7 + 4 + 5 = 16$.
>
> Mínimo: **9**.
>
> Pegar o menor de cada linha daria $2 + 3 + 1 = 6$, mas o 3 e o 1 estão na mesma coluna: não vale.

**13.** Em uma rede, os graus são 9, 1, 1, 1, 1, 1, 1, 1, 1, 1 (uma estrela). Qual a média de amigos? E a média do número de amigos **de um amigo**, sorteando uma pessoa e depois um amigo dela?

> [!resposta] Ver a resolução
>
> **A média de amigos:** some os graus e divida por 10 pessoas: $\frac{9 + 9 \cdot 1}{10} = 1,8$.
>
> **Os amigos de um amigo.** Veja quem foi sorteado.
>
> Uma ponta, com chance $\frac{9}{10}$: o único amigo dela é o centro, que tem **9**.
>
> O centro, com chance $\frac{1}{10}$: o amigo é uma ponta, que tem **1**.
>
> $$
> 0,9 \cdot 9 + 0,1 \cdot 1 = 8,2
> $$
>
> Seus amigos têm, em média, muito mais amigos que você. Quem tem muitos aparece na lista de muita gente.

**14.** Um lobo, uma cabra e uma couve cruzam o rio com um barqueiro, que leva um por vez. O lobo come a cabra, a cabra come a couve. Modele e resolva.

> [!resposta] Ver a resolução
>
> **Vértices:** as situações seguras, isto é, quem está em cada margem. São proibidas a cabra com o lobo, ou com a couve, sem o barqueiro.
>
> **Arestas:** uma travessia do barqueiro, só ou com um passageiro. O que se quer é o **menor caminho** de “todos aqui” a “todos lá”.
>
> 1. Leva a **cabra**: lobo e couve se ignoram. 2. Volta só.
>
> 3. Leva o lobo. 4. **Traz a cabra de volta**, para ela não ficar com o lobo.
>
> 5. Leva a couve: lobo e couve, juntos lá, não brigam. 6. Volta só.
>
> 7. Leva a cabra.
>
> **7** travessias. O passo 4 parece andar para trás, e é ele que muita gente não enxerga. No grafo, é só mais uma aresta do caminho.

**15.** Jarras de 5 e de 3 litros, sem marcas. Meça 4 litros. Quais são os vértices do grafo?

> [!resposta] Ver a resolução
>
> **Vértices:** pares $(x, y)$: litros na jarra de 5 e na de 3. **Arestas:** encher uma, esvaziar uma, ou despejar uma na outra até encher ou acabar.
>
> De $(0, 0)$ até $x = 4$:
>
> 1. Encha a de 5: $(5, 0)$.
>
> 2. Despeje na de 3: $(2, 3)$.
>
> 3. Esvazie a de 3: $(2, 0)$.
>
> 4. Passe os 2 para ela: $(0, 2)$.
>
> 5. Encha a de 5: $(5, 2)$.
>
> 6. Complete a de 3, que só aceita 1: $(4, 3)$.
>
> Sobraram **4** na de 5, em 6 passos.
>
> A ideia: $4 = 5 - 1$, e o 1 é o espaço que falta na de 3 quando ela tem 2.

## Muito difícil

**16.** Mapa de trocas de moeda: as arestas têm taxas, e o ganho é o **produto**. Como achar, com métodos de menor caminho, um ciclo em que se ganha dinheiro do nada?

> [!resposta] Ver a resolução
>
> Menor caminho trabalha com **soma**, e aqui há **produto**. O logaritmo troca um pelo outro: $\log(ab) = \log a + \log b$.
>
> **Ganhar** em um ciclo é ter produto das taxas maior que 1, isto é, soma dos logaritmos maior que 0.
>
> Menor caminho procura somas **pequenas**. Troque o sinal: peso $= -\log(\text{taxa})$.
>
> $$
> \text{produto} > 1 \iff \text{soma dos pesos} < 0
> $$
>
> Ganhar do nada é um **ciclo negativo**, e o método de Bellman-Ford acha um.
>
> Exemplo: taxas 2, 3 e $0,2$ dão $1,2$: cada volta rende 20%. (Dijkstra não serve: ele supõe pesos que não são negativos.)

**17.** No sudoku, três casas da mesma linha só aceitam os números 2, 5 e 9 (em alguma combinação). O que se pode apagar, e por quê?

> [!resposta] Ver a resolução
>
> São três casas, e juntas só aceitam três números. Como estão na mesma linha, os números têm de ser **diferentes**. Três casas, três números: cada um deles vai para alguma das três.
>
> Então 2, 5 e 9 já estão gastos, mesmo sem saber qual está em qual.
>
> **Apague 2, 5 e 9 das outras casas da linha.**
>
> É a condição de Hall no limite: o grupo de casas $S$ tem tantos números quanto casas, $\lvert N(S) \rvert = \lvert S \rvert$. Se alguém de fora pegasse um, faltaria para o grupo.

**18.** Prove que, em aulas com começo e fim, o número de salas necessárias é igual ao maior número de aulas simultâneas.

> [!resposta] Ver a resolução
>
> Seja $k$ o maior número de aulas ao mesmo tempo.
>
> **Pelo menos $k$:** naquele instante, $k$ aulas acontecem, cada uma em uma sala.
>
> **E $k$ chegam.** Ponha as aulas em ordem de **começo**. Dê a cada uma a menor sala livre.
>
> Suponha que alguma aula precise da sala $k + 1$. Quando ela começa, as salas de 1 a $k$ estão ocupadas: há $k$ aulas que começaram antes e ainda não acabaram.
>
> $$
> k + 1 \text{ aulas naquele instante}
> $$
>
> Mas o máximo era $k$. Absurdo. $\blacksquare$
>
> Em grafos quaisquer, o maior grupo de vizinhos pode ser menor que o número de cores, como em $C_5$. Com intervalos na reta, os dois são sempre iguais.

**19.** Prove o paradoxo da amizade: sorteando uma **ponta de aresta** ao acaso, o grau médio de quem está nela é ao menos o grau médio da rede.

> [!resposta] Ver a resolução
>
> Uma pessoa de grau $d$ está em $d$ pontas de aresta. Há $\sum d_i$ pontas ao todo.
>
> **O grau médio das pontas:** a pessoa $i$ aparece $d_i$ vezes, e cada vez contribui $d_i$:
>
> $$
> \frac{\sum d_i^2}{\sum d_i}
> $$
>
> **Compare com a média comum**, $m = \frac{\sum d_i}{n}$. A variância dos graus não é negativa: média dos quadrados menos quadrado da média.
>
> $$
> \frac{\sum d_i^2}{n} \ge m^2
> $$
>
> **Divida por $m$**, que é $\frac{\sum d_i}{n}$. À esquerda, os $n$ cortam:
>
> $$
> \frac{\sum d_i^2}{\sum d_i} \ge m
> $$
>
> $\blacksquare$ É igual só com variância zero: todos com o mesmo grau.
>
> Na estrela do exercício 13: $\frac{81 + 9}{18} = 5$, contra $1,8$. (Dá $5$, e não $8,2$, porque lá se sorteava primeiro a pessoa, e aqui, a ponta.)

**20.** Um centro de doação tem pares paciente e doador incompatíveis. Seta de $i$ para $j$: o doador do par $i$ serve ao paciente do par $j$. O que é uma troca em que todos recebem? Como maximizar trocas só entre **dois** pares?

> [!resposta] Ver a resolução
>
> **A troca.** Se o doador de 1 dá ao paciente de 2, o doador de 2 tem de dar a alguém, e alguém tem de dar ao paciente de 1. Para todos receberem, as setas fecham:
>
> $$
> 1 \to 2 \to 3 \to 1
> $$
>
> É um **ciclo dirigido**. Cada par doa uma vez e recebe uma vez. Várias trocas são ciclos sem par em comum.
>
> **Só entre dois pares.** É preciso $i \to j$ **e** $j \to i$. Faça um grafo novo, sem setas: ligue $i$ e $j$ quando as duas existem.
>
> Cada aresta é uma troca possível, e cada par entra em no máximo uma.
>
> Escolher o maior número de arestas sem vértice em comum é achar o **emparelhamento máximo**, e há método rápido para isso.
>
> É assim que funciona de verdade. As cirurgias de uma troca são feitas ao mesmo tempo, e por isso se preferem ciclos curtos.

## Errou algum? Volte aqui

- **1, 2, 6, 10 e 18:** [Montar horários com cores](/conceitos/montar-horarios-com-cores)
- **3 e 17:** [Sudoku é um grafo](/conceitos/sudoku-e-um-grafo)
- **4, 8, 11 e 12:** [Dividir tarefas entre pessoas](/conceitos/dividir-tarefas-entre-pessoas)
- **5:** [Árvore geradora mínima](/conceitos/arvore-geradora-minima)
- **7, 13 e 19:** [Redes de amigos e seis graus](/conceitos/redes-de-amigos-e-seis-graus)
- **9:** [Caminho e circuito de Euler](/conceitos/caminho-de-euler)
- **14, 15 e 16:** [Menor caminho](/conceitos/menor-caminho)
- **20:** [Emparelhamento](/conceitos/emparelhamento-em-grafos)
