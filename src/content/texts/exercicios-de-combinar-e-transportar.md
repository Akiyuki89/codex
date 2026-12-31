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

## Fácil

**1.** Qual o emparelhamento máximo de um caminho com 4 vértices?

> [!resposta] Ver a resolução
>
> **2** arestas.

**2.** Um grafo com 9 vértices pode ter emparelhamento perfeito?

> [!resposta] Ver a resolução
>
> **Não**: 9 é ímpar.

**3.** Três pessoas só aceitam as mesmas duas vagas. Todos conseguem?

> [!resposta] Ver a resolução
>
> **Não**: falha a condição de Hall.

**4.** Um grafo dirigido com ciclo tem ordenação topológica?

> [!resposta] Ver a resolução
>
> **Não**.

**5.** Na rede, quanto passa pelo caminho s, a, c, t?

> [!resposta] Ver a resolução
>
> O menor: $\min(8, 4, 6) = 4$

## Médio

**6.** Tarefas: 1 antes de 2, 1 antes de 3, 2 antes de 4, 3 antes de 4. Quantas ordens?

> [!resposta] Ver a resolução
>
> 1, {2, 3 em qualquer ordem}, 4: **2**

**7.** A = {1, 2}, B = {1}, C = {2, 3}. Dê um para cada.

> [!resposta] Ver a resolução
>
> B com 1, A com 2, C com 3.

**8.** Na rede, qual a capacidade do corte logo na saída de $s$?

> [!resposta] Ver a resolução
>
> $8 + 5 = 13$

**9.** Na rede, qual o fluxo máximo?

> [!resposta] Ver a resolução
>
> Por s, a, c, t: 4. Por s, b, d, t: 5. Por s, a, d, t: sobra 1 em d–t: 1.
>
> Total **10**.

**10.** Em Gale e Shapley, quem sai com a melhor opção possível?

> [!resposta] Ver a resolução
>
> Quem **propõe**.

## Difícil

**11.** Quantos emparelhamentos perfeitos tem $K_{4,4}$?

> [!resposta] Ver a resolução
>
> $4! = 24$

**12.** Tarefas: A 3 dias; B 2; C 4, depois de A; D 3, depois de A e B; E 1, depois de C e D. Qual o prazo e o caminho crítico?

> [!resposta] Ver a resolução
>
> C termina em 7; D, em 6; E, em **8**.
>
> Caminho A, C, E.

**13.** Na rede, qual é o corte mínimo? Que cano vale a pena alargar?

> [!resposta] Ver a resolução
>
> O corte $\{a \to c, d \to t\}$: $4 + 6 = 10$.
>
> Só esses dois ajudam: alargue um deles.

**14.** Um grafo bipartido 3-regular tem lados com 10 e quantos vértices? Tem emparelhamento perfeito?

> [!resposta] Ver a resolução
>
> $3 \cdot 10 = 3k$: **10**.
>
> Todos com o mesmo grau: **sim**, por Hall.

**15.** Preferências: A: x, y. B: x, y. x: B, A. y: A, B. Ache o emparelhamento estável com A e B propondo.

> [!resposta] Ver a resolução
>
> Os dois propõem a x, que fica com **B**. A vai para **y**.
>
> B–x e A–y.

## Muito difícil

**16.** Prove que, em um grafo bipartido $k$-regular, as arestas podem ser divididas em $k$ emparelhamentos perfeitos.

> [!resposta] Ver a resolução
>
> Por Hall, há um emparelhamento perfeito. Tire-o: sobra um bipartido $(k - 1)$-regular.
>
> Repita até acabar. $\blacksquare$
>
> É por isso que $n$ times de cada lado jogam todos contra todos em $n$ rodadas.

**17.** Em 8 linhas por 8 colunas há peças em algumas casas, com ao menos **uma** em cada linha e coluna. O maior número de torres sem se atacar, só em casas com peça, é 6. Quantas linhas e colunas bastam para cobrir todas as peças?

> [!resposta] Ver a resolução
>
> Linhas e colunas são os dois lados; peças são arestas; torres sem ataque são um emparelhamento.
>
> König: a menor cobertura tem o **mesmo tamanho**: **6**.

**18.** Prove que todo retângulo latino 2 por 5 (duas linhas com 1 a 5, sem repetir em coluna) pode ganhar uma **terceira** linha.

> [!resposta] Ver a resolução
>
> Colunas de um lado, números do outro; ligue a coluna ao número que ela **ainda não tem**.
>
> Cada coluna tem $5 - 2 = 3$ opções; cada número falta em $5 - 2 = 3$ colunas.
>
> Bipartido 3-regular: há emparelhamento perfeito, e ele é a nova linha. $\blacksquare$

**19.** Quantos caminhos **sem arestas em comum** há entre dois vértices opostos do cubo?

> [!resposta] Ver a resolução
>
> Do vértice saem 3 arestas: no máximo 3.
>
> E há 3: mude as coordenadas nas ordens 1-2-3, 2-3-1 e 3-1-2.
>
> Fluxo com capacidade 1 em tudo: **3**, e o corte mínimo também é 3.

**20.** Um conjunto com ordem parcial tem 10 elementos, e o maior grupo de elementos **incomparáveis dois a dois** tem 3. Em quantas filas (cadeias), no mínimo, ele se reparte?

> [!resposta] Ver a resolução
>
> Ao menos 3: incomparáveis não ficam na mesma fila.
>
> O **teorema de Dilworth** diz que esse é o número exato: **3**.
>
> É mais um “máximo de um lado, mínimo do outro”, e se prova com emparelhamento.

## Errou algum? Volte aqui

- **1, 2, 11 e 17:** [Emparelhamento](/conceitos/emparelhamento-em-grafos)
- **3, 7, 14, 16 e 18:** [Teorema de Hall](/conceitos/teorema-de-hall)
- **4, 6 e 12:** [Ordenação topológica](/conceitos/ordenacao-topologica)
- **5 e 9:** [Fluxo máximo](/conceitos/fluxo-maximo)
- **8, 13 e 19:** [Corte mínimo](/conceitos/corte-minimo)
- **10 e 15:** [Casamentos estáveis](/conceitos/casamentos-estaveis)
- **20:** [Relação de ordem](/conceitos/relacao-de-ordem)
