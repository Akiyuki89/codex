> [!analogia] O domingo do organizador
>
> De manhã, ele monta duplas para o torneio (quem topa com quem?). À tarde, põe em ordem as tarefas da mudança (o que vem antes?). À noite, calcula quantos carros cabem na única estrada de volta (onde entope?). Emparelhamento, ordenação e fluxo: o mesmo cansaço, três grafos.

```figura
titulo: A rede dos exercícios 5, 8, 9 e 13
plano: -0.75 8.95 -0.75 4.75
altura: igual
eixos: nenhum
seta neutro: 0.33 2.26 2.23 3.72
seta neutro: 0.33 1.74 2.23 0.28
seta neutro: 3.02 4 5.14 4
seta neutro: 2.85 3.66 5.32 0.37
seta neutro: 3.02 0 5.14 0
seta neutro: 5.93 3.74 7.83 2.28
seta neutro: 5.93 0.26 7.83 1.72
texto neutro: 1.09 3.27 | 8
texto neutro: 1.51 1.27 | 5
texto neutro: 4.1 4.34 | 4
texto neutro: 4.37 2.2 | 3
texto neutro: 4.1 0.34 | 5
texto neutro: 7.11 3.27 | 6
texto neutro: 6.69 1.27 | 6
disco verde: 0 2 0.42 | s
disco neutro: 2.6 4 0.42 | a
disco neutro: 2.6 0 0.42 | b
disco neutro: 5.6 4 0.42 | c
disco neutro: 5.6 0 0.42 | d
disco ambar: 8.2 2 0.42 | t
```

## Um exercício feito do começo ao fim

Uma rede que não está na lista: **s–a leva 5, s–b leva 4, a–b leva 2, a–t leva 3 e b–t leva 6. Qual o fluxo máximo de s até t?**

```conta
Encher os caminhos e provar que não dá mais
s \to a \to t:\quad \min(5, 3) = 3 | o cano mais fino do caminho manda; a–t encheu
s \to b \to t:\quad \min(4, 6) = 4 | s–b encheu; em b–t ainda cabem 2
s \to a \to b \to t:\quad \min(2, 2, 2) = 2 | sobras: 2 em s–a, 2 em a–b e 2 em b–t
3 + 4 + 2 = 9 | o total que se conseguiu passar
\text{corte na saída: } 5 + 4 = 9 | tudo o que sai de s passa por esses dois canos
\text{fluxo} = \text{corte} = 9 | prova real: ninguém passa mais que um corte, e este foi alcançado
```

## Fácil

**1.** Qual o emparelhamento máximo de um caminho com 4 vértices?

> [!resposta] Ver a resolução
>
> Emparelhar é escolher arestas que não dividem vértice. No caminho 1–2–3–4, pegue 1–2 e 3–4.
>
> São **2**, e todos os 4 vértices foram usados: não dá mais. Quem começa por 2–3 fica com uma só, e perde.

**2.** Um grafo com 9 vértices pode ter emparelhamento perfeito?

> [!resposta] Ver a resolução
>
> Cada aresta do emparelhamento ocupa 2 vértices. Cobrir todos pede um número par.
>
> 9 é ímpar: **não**. Sobra sempre pelo menos um.

**3.** Três pessoas só aceitam as mesmas duas vagas. Todos conseguem?

> [!resposta] Ver a resolução
>
> São 3 pessoas para 2 vagas. Alguém fica de fora: **não**.
>
> É a condição de Hall: todo grupo precisa aceitar, junto, pelo menos tantas vagas quantas pessoas tem. Aqui, $3 > 2$.

**4.** Um grafo dirigido com ciclo tem ordenação topológica?

> [!resposta] Ver a resolução
>
> Em um ciclo, 1 vem antes de 2, 2 antes de 3 e 3 antes de 1. Então 1 viria antes de si mesmo.
>
> **Não** tem ordem. Dependência em círculo não tem por onde começar.

**5.** Na rede, quanto passa pelo caminho s, a, c, t?

> [!resposta] Ver a resolução
>
> Os canos são s–a com 8, a–c com 4 e c–t com 6. Passa o que cabe no mais estreito:
>
> $$
> \min(8, 4, 6) = 4
> $$

## Médio

**6.** Tarefas: 1 antes de 2, 1 antes de 3, 2 antes de 4, 3 antes de 4. Quantas ordens?

> [!resposta] Ver a resolução
>
> O 1 vem antes de todos: é o primeiro. O 4 vem depois de 2 e de 3: é o último.
>
> No meio, 2 e 3 não dependem um do outro: $2! = 2$ jeitos.
>
> **2** ordens: 1, 2, 3, 4 e 1, 3, 2, 4.

**7.** A = {1, 2}, B = {1}, C = {2, 3}. Dê um para cada.

> [!resposta] Ver a resolução
>
> Comece por quem tem menos escolha. B só aceita o **1**.
>
> A aceita 1 e 2, e o 1 já foi: **2**.
>
> C aceita 2 e 3, e o 2 já foi: **3**.

**8.** Na rede, qual a capacidade do corte logo na saída de $s$?

> [!resposta] Ver a resolução
>
> De $s$ saem dois canos: s–a, com 8, e s–b, com 5. O corte é a soma:
>
> $$
> 8 + 5 = 13
> $$
>
> Nenhum fluxo passa de 13. Mas pode haver um corte mais apertado adiante.

**9.** Na rede, qual o fluxo máximo?

> [!resposta] Ver a resolução
>
> Encha um caminho de cada vez, sempre com o que cabe no mais fino.
>
> **s, a, c, t:** $\min(8, 4, 6) = 4$. Encheu a–c. Em s–a sobram 4.
>
> **s, b, d, t:** $\min(5, 5, 6) = 5$. Encheram s–b e b–d. Em d–t sobra 1.
>
> **s, a, d, t:** $\min(4, 3, 1) = 1$. Encheu d–t.
>
> $$
> 4 + 5 + 1 = 10
> $$
>
> Não há outro caminho com folga. Que **10** é mesmo o máximo, o exercício 13 confirma com um corte.

**10.** Em Gale e Shapley, quem sai com a melhor opção possível?

> [!resposta] Ver a resolução
>
> Quem **propõe**. Ele começa pelo favorito e só desce na lista quando é recusado por alguém que achou coisa melhor.
>
> Quem recebe só escolhe entre os que apareceram, e fica com o pior par estável possível.

## Difícil

**11.** Quantos emparelhamentos perfeitos tem $K_{4,4}$?

> [!resposta] Ver a resolução
>
> São 4 de cada lado, e todos aceitam todos. O primeiro da esquerda escolhe entre 4; o segundo, entre 3; e assim por diante:
>
> $$
> 4 \cdot 3 \cdot 2 \cdot 1 = 24
> $$

**12.** Tarefas: A 3 dias; B 2; C 4, depois de A; D 3, depois de A e B; E 1, depois de C e D. Qual o prazo e o caminho crítico?

> [!resposta] Ver a resolução
>
> Cada tarefa começa quando a **última** das que ela espera termina.
>
> A termina em 3. B, em 2.
>
> C espera A: $3 + 4 = 7$.
>
> D espera A e B: $\max(3, 2) + 3 = 6$.
>
> E espera C e D: $\max(7, 6) + 1 = 8$.
>
> Prazo: **8 dias**. De trás para a frente, quem segurou quem: E esperou C, que esperou A. Caminho crítico: **A, C, E**.
>
> B pode atrasar 2 dias sem mexer no prazo, e D, 1.

**13.** Na rede, qual é o corte mínimo? Que cano vale a pena alargar?

> [!resposta] Ver a resolução
>
> O fluxo de 10 encheu a–c e d–t. Veja se, sem esses dois, $s$ ainda chega a $t$.
>
> De $s$ vai-se a $a$, a $b$ e a $d$. Para chegar a $t$, só por c–t, mas a $c$ só se chega por a–c, ou por d–t. Os dois estão cheios.
>
> O corte é $\{a \to c,\ d \to t\}$:
>
> $$
> 4 + 6 = 10
> $$
>
> Um fluxo de 10 e um corte de 10: os dois são os melhores.
>
> **Que cano alargar?** Só um desses dois. Alargar s–a, que já tem folga, não muda nada.

**14.** Um grafo bipartido 3-regular tem lados com 10 e quantos vértices? Tem emparelhamento perfeito?

> [!resposta] Ver a resolução
>
> **Quantos do outro lado.** Conte as arestas pelos dois lados. De um: $3 \cdot 10 = 30$. Do outro: $3k$. São as mesmas: $k = 10$.
>
> **Emparelhamento perfeito.** Tome um grupo de $g$ vértices de um lado. Saem dele $3g$ arestas. Cada vértice do outro lado recebe no máximo 3. Então os vizinhos são pelo menos $\frac{3g}{3} = g$.
>
> É a condição de Hall, e ela vale para todo grupo: **sim**.

**15.** Preferências: A: x, y. B: x, y. x: B, A. y: A, B. Ache o emparelhamento estável com A e B propondo.

> [!resposta] Ver a resolução
>
> **Primeira rodada.** A propõe a x, a primeira da sua lista. B também propõe a x.
>
> **x escolhe.** A lista de x é B, A: fica com **B** e recusa A.
>
> **Segunda rodada.** A desce na lista e propõe a **y**, que está livre e aceita.
>
> Resultado: **B–x e A–y**.
>
> **É estável?** A preferia x, mas x prefere B. Ninguém tem com quem fugir.

## Muito difícil

**16.** Prove que, em um grafo bipartido $k$-regular, as arestas podem ser divididas em $k$ emparelhamentos perfeitos.

> [!resposta] Ver a resolução
>
> Indução em $k$.
>
> **O passo principal.** Um bipartido $k$-regular tem os dois lados iguais e cumpre Hall, pela conta do exercício 14 com $k$ no lugar de 3. Logo há um emparelhamento perfeito, $E_1$.
>
> **Tire $E_1$.** Cada vértice perde exatamente uma aresta: sobra um bipartido $(k - 1)$-regular.
>
> **Repita:** $E_2, E_3, \ldots$ até o grau chegar a zero. Foram $k$ vezes.
>
> $$
> \text{arestas} = E_1 \cup E_2 \cup \cdots \cup E_k \ \blacksquare
> $$
>
> É por isso que $n$ times de um lado jogam contra $n$ do outro em $n$ rodadas, com todos jogando em todas: o grafo é $K_{n,n}$, que é $n$-regular.

**17.** Em 8 linhas por 8 colunas há peças em algumas casas, com ao menos **uma** em cada linha e coluna. O maior número de torres sem se atacar, só em casas com peça, é 6. Quantas linhas e colunas bastam para cobrir todas as peças?

> [!resposta] Ver a resolução
>
> **Traduza.** As 8 linhas de um lado, as 8 colunas do outro. Cada peça é uma aresta entre a sua linha e a sua coluna.
>
> **Torres sem se atacar:** sem repetir linha nem coluna. São arestas sem vértice em comum: um **emparelhamento**. O máximo é 6.
>
> **Cobrir as peças** com linhas e colunas: escolher vértices que toquem todas as arestas.
>
> **Pelo menos 6:** as 6 torres não dividem linha nem coluna, e cada uma precisa da sua cobertura.
>
> **E 6 chegam:** é o teorema de König. Em grafos bipartidos, a menor cobertura tem o tamanho do maior emparelhamento.
>
> $$
> \text{máximo de torres} = \text{mínimo de filas} = 6
> $$
>
> Fila, aqui, é uma linha ou uma coluna.

**18.** Prove que todo retângulo latino 2 por 5 (duas linhas com 1 a 5, sem repetir em coluna) pode ganhar uma **terceira** linha.

> [!resposta] Ver a resolução
>
> A terceira linha dá a cada coluna um número que ela ainda não tem, sem repetir número. Isso é um **emparelhamento perfeito** entre colunas e números.
>
> **O grafo.** De um lado, as 5 colunas; do outro, os números de 1 a 5. Ligue cada coluna aos números que **não** estão nela.
>
> **Graus das colunas:** cada uma já tem 2 números, e faltam $5 - 2 = 3$.
>
> **Graus dos números:** cada número está uma vez em cada linha, em 2 colunas diferentes. Falta em $5 - 2 = 3$.
>
> É bipartido e 3-regular. Pelo exercício 14, há emparelhamento perfeito, e ele **é** a nova linha. $\blacksquare$
>
> Depois dela, o grau cai para 2, e dá para pôr a quarta, e a quinta. O retângulo sempre se completa.

**19.** Quantos caminhos **sem arestas em comum** há entre dois vértices opostos do cubo?

> [!resposta] Ver a resolução
>
> **No máximo 3:** do vértice de saída partem só 3 arestas, e cada caminho gasta uma.
>
> **E há 3.** Um caminho de 000 a 111 muda as coordenadas em alguma ordem:
>
> Ordem 1-2-3: $000, 100, 110, 111$.
>
> Ordem 2-3-1: $000, 010, 011, 111$.
>
> Ordem 3-1-2: $000, 001, 101, 111$.
>
> Nenhum vértice do meio se repete, e nenhuma aresta.
>
> Resposta: **3**. É um fluxo com capacidade 1 em tudo: o máximo é 3, e o corte mínimo, as 3 arestas da saída, também.

**20.** Um conjunto com ordem parcial tem 10 elementos, e o maior grupo de elementos **incomparáveis dois a dois** tem 3. Em quantas filas (cadeias), no mínimo, ele se reparte?

> [!resposta] Ver a resolução
>
> **Pelo menos 3.** Há 3 elementos que não se comparam entre si. Em uma cadeia, todos se comparam. Então eles ficam em cadeias diferentes.
>
> **E 3 chegam.** É o **teorema de Dilworth**: o menor número de cadeias que cobre tudo é igual ao tamanho do maior grupo de incomparáveis.
>
> $$
> \text{cadeias} = \text{incomparáveis} = 3
> $$
>
> Não depende de haver 10 elementos: com mil e o mesmo máximo, seriam 3.
>
> Um exemplo: os divisores de 12 são 1, 2, 3, 4, 6 e 12. O maior grupo de incomparáveis tem 2, como $\{4, 6\}$. Duas cadeias: 1, 2, 4, 12 e 3, 6.
>
> É mais um “máximo de um lado, mínimo do outro”, como König e como fluxo e corte, e se prova com emparelhamento.

## Errou algum? Volte aqui

- **1, 2, 11 e 17:** [Emparelhamento](/conceitos/emparelhamento-em-grafos)
- **3, 7, 14, 16 e 18:** [Teorema de Hall](/conceitos/teorema-de-hall)
- **4, 6 e 12:** [Ordenação topológica](/conceitos/ordenacao-topologica)
- **5 e 9:** [Fluxo máximo](/conceitos/fluxo-maximo)
- **8, 13 e 19:** [Corte mínimo](/conceitos/corte-minimo)
- **10 e 15:** [Casamentos estáveis](/conceitos/casamentos-estaveis)
- **20:** [Relação de ordem](/conceitos/relacao-de-ordem)
