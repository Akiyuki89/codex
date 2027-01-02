> [!definicao]
>
> Um **conjunto** é um grupo de coisas em que só importa **quem está dentro**. A ordem não conta, e ninguém aparece duas vezes.

> [!analogia] Os dois grupos de mensagem
>
> Você está no grupo da família e no do futebol. Avisar os dois grupos é a **união**: todo mundo recebe. Procurar quem está nos dois é a **interseção**: talvez só você e o seu primo. Tirar do grupo da família quem joga bola é a **diferença**.

```figura
titulo: Família e futebol
plano: 0 10 0 6
altura: igual
eixos: nenhum
passo: O grupo da família tem 5 pessoas, e o do futebol tem 4.
circulo verde: 3.6 3 2.4
circulo lilas: 6.4 3 2.4
texto verde: 2.3 5.6 | família
texto lilas: 7.8 5.6 | futebol
ponto verde: 2 3.6 | Ana
ponto verde: 2.8 2 | Rui
ponto verde: 3.4 4.1 | Lia
ponto ambar: 5 3.4 | você
ponto ambar: 5 2.2 | Beto
ponto lilas: 7 3.6 | Caio
ponto lilas: 7.4 2 | Duda
passo: Interseção: quem está nos dois. Só você e o Beto.
circulo neutro: 3.6 3 2.4
circulo neutro: 6.4 3 2.4
ponto ambar: 5 3.4 | você
ponto ambar: 5 2.2 | Beto
passo: União: 7 pessoas, e não 9. Quem está nos dois conta uma vez.
disco ambar: 3.6 3 2.4
disco ambar: 6.4 3 2.4
ponto ambar: 2 3.6 | Ana
ponto ambar: 2.8 2 | Rui
ponto ambar: 3.4 4.1 | Lia
ponto ambar: 5 3.4 | você
ponto ambar: 5 2.2 | Beto
ponto ambar: 7 3.6 | Caio
ponto ambar: 7.4 2 | Duda
passo: Família menos futebol: sobram Ana, Rui e Lia.
circulo neutro: 3.6 3 2.4
circulo erro: 6.4 3 2.4
ponto verde: 2 3.6 | Ana
ponto verde: 2.8 2 | Rui
ponto verde: 3.4 4.1 | Lia
```

Esse desenho de círculos se chama **diagrama de Venn**.

## Como se escreve

Um conjunto pode ser escrito de dois jeitos. Pela **lista**:

$$
A = \{2, 4, 6, 8\}
$$

Ou pela **regra** que decide quem entra. A barra se lê “tal que”:

$$
A = \{x \in \mathbb{N} \mid x \text{ é par e } 0 < x < 10\}
$$

Os sinais que aparecem o tempo todo:

| Sinal | Lê-se | Exemplo |
| --- | --- | --- |
| $\in$ | pertence a | $4 \in A$ |
| $\notin$ | não pertence a | $5 \notin A$ |
| $\subset$ | está contido em | $\{2, 4\} \subset A$ |
| $\varnothing$ | conjunto vazio | ninguém entrou |
| $n(A)$ | quantos elementos | $n(A) = 4$ |

> [!nao] Elemento e conjunto são coisas diferentes
>
> Escreve-se $4 \in A$, mas $\{4\} \subset A$. O $4$ é uma pessoa. O $\{4\}$ é um **grupo** com uma pessoa só.

## As quatro operações

Com $A = \{1, 2, 3, 4\}$ e $B = \{3, 4, 5\}$:

| Operação | Quem fica | Resultado |
| --- | --- | --- |
| união, $A \cup B$ | quem está em um **ou** no outro | $\{1, 2, 3, 4, 5\}$ |
| interseção, $A \cap B$ | quem está em um **e** no outro | $\{3, 4\}$ |
| diferença, $A - B$ | quem está em $A$ e **não** em $B$ | $\{1, 2\}$ |
| complementar, $A^c$ | quem **não** está em $A$ | o resto do mundo |

Reconheceu? São o **ou**, o **e** e o **não** da [lógica booleana](/conceitos/logica-booleana). Até as leis de De Morgan voltam:

$$
(A \cup B)^c = A^c \cap B^c
$$

```conta
Conferir entre os números de 1 a 9
A \cup B = \{1, 2, 3, 4, 5\} | junte $A = \{1, 2, 3, 4\}$ e $B = \{3, 4, 5\}$
(A \cup B)^c = \{6, 7, 8, 9\} | quem sobrou: o lado esquerdo
A^c = \{5, 6, 7, 8, 9\} | quem não está em $A$
B^c = \{1, 2, 6, 7, 8, 9\} | quem não está em $B$
A^c \cap B^c = \{6, 7, 8, 9\} | quem está nas duas listas: deu igual
```

O complementar precisa de um **universo** combinado antes. “Quem não está em $A$” entre os números de 1 a 6 é $\{5, 6\}$. Entre todos os números, é uma lista sem fim.

## Contar sem repetir ninguém

Em uma sala, 18 pessoas tomam café, 12 tomam chá e 5 tomam os dois. Quantas tomam alguma coisa?

Somar $18 + 12$ conta **duas vezes** quem toma os dois. Desconte uma:

$$
n(A \cup B) = n(A) + n(B) - n(A \cap B)
$$

```conta
A mesma conta, pedaço por pedaço
18 - 5 = 13 | só café: tire quem também toma chá
12 - 5 = 7 | só chá
13 + 5 + 7 = 25 | só café, os dois e só chá: cada pessoa uma vez
18 + 12 - 5 = 25 | pela fórmula: o 5 foi somado duas vezes, tire uma
```

Com três grupos, o desconto passa do ponto, e quem está nos três precisa **voltar**:

$$
n(A \cup B \cup C) = \underbrace{n(A) + n(B) + n(C)}_{\text{soma tudo}} - \underbrace{n(A \cap B) - n(A \cap C) - n(B \cap C)}_{\text{tira os pares}} + \underbrace{n(A \cap B \cap C)}_{\text{devolve}}
$$

```conta
Por que devolver: siga uma pessoa que está nos três
+1 +1 +1 = 3 | ela foi contada em $n(A)$, em $n(B)$ e em $n(C)$
3 - 1 - 1 - 1 = 0 | está nos três pares, e cada um tirou uma
0 + 1 = 1 | a última parcela a traz de volta: contada **uma** vez
```

```conta
Com números: café, chá e suco
18 + 12 + 10 = 40 | 18 no café, 12 no chá, 10 no suco
40 - 5 - 4 - 3 = 28 | 5 em café e chá, 4 em café e suco, 3 em chá e suco
28 + 2 = 30 | 2 tomam os três: são 30 pessoas
```

## Intervalos: pedaços da reta

Um **intervalo** é o conjunto de todos os números reais entre duas pontas. O sinal de cada ponta diz se ela entra:

| Escrita | Quer dizer | As pontas |
| --- | --- | --- |
| $[2, 5]$ | $2 \le x \le 5$ | as duas entram |
| $(2, 5)$ | $2 < x < 5$ | nenhuma entra |
| $[2, 5)$ | $2 \le x < 5$ | só o 2 entra |
| $[2, +\infty)$ | $x \ge 2$ | começa no 2 e não acaba |

```figura
titulo: A bolinha cheia entra; a vazia fica de fora
plano: 0 8 -1.2 1.2
altura: 130
eixos: x
marcas: 1 1
segmento verde: 2 0.5 5 0.5
ponto verde: 2 0.5 | [2, 5)
aberto verde: 5 0.5
segmento lilas: 4 -0.9 7 -0.9
aberto lilas: 4 -0.9
ponto lilas: 7 -0.9 | (4, 7]
```

O infinito leva sempre parêntese: ele não é um número, e ninguém chega lá para incluí-lo. Em livros brasileiros, o parêntese também aparece como colchete virado: $]2, 5[$ é o mesmo que $(2, 5)$.

## Indo mais fundo: quantos subgrupos existem

De um conjunto com $n$ elementos, saem $2^n$ subconjuntos. O motivo é simples: para montar um, você passa por cada elemento e decide **entra ou não entra**. São duas escolhas por elemento.

$$
\underbrace{2 \cdot 2 \cdot 2 \cdots 2}_{n \text{ vezes}} = 2^n
$$

De $\{a, b\}$ saem quatro: $\varnothing$, $\{a\}$, $\{b\}$ e $\{a, b\}$. O vazio e o próprio conjunto contam.

```conta
Um elemento a mais dobra a lista
\{a, b\}: \; 2^2 = 4 | os quatro de cima, todos sem o $c$
\{c\},\ \{a, c\},\ \{b, c\},\ \{a, b, c\} | os mesmos quatro, agora com o $c$
4 + 4 = 8 = 2^3 | entrou um elemento, e o total dobrou
```

## Treine

**1.** Com $A = \{1, 3, 5, 7\}$ e $B = \{5, 7, 9\}$, ache $A \cup B$, $A \cap B$ e $B - A$.

> [!resposta] Ver a resposta
>
> União: todos, sem repetir o 5 e o 7. $A \cup B = \{1, 3, 5, 7, 9\}$.
>
> Interseção: quem está nas duas listas. $A \cap B = \{5, 7\}$.
>
> Diferença: comece em $B$ e tire o 5 e o 7, que estão em $A$. $B - A = \{9\}$.

**2.** Em uma turma de 40 pessoas, 25 gostam de rock, 20 de samba e 10 dos dois. Quantas não gostam de nenhum?

> [!resposta] Ver a resposta
>
> Gostam de pelo menos um: $25 + 20 - 10 = 35$. Sobram $40 - 35 = 5$.

**3.** Qual é a interseção de $[1, 6]$ com $(4, 9)$?

> [!resposta] Ver a resposta
>
> $(4, 6]$. Começa logo depois do 4, que o segundo intervalo deixa de fora, e termina no 6, que está nos dois.
