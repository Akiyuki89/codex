> [!definicao]
>
> **Inclusão e exclusão** conta quantos elementos estão em **pelo menos um** dos grupos, sem contar ninguém duas vezes. Para dois grupos:

$$
|A \cup B| = |A| + |B| - |A \cap B|
$$

> [!analogia] A lista de chamada dupla
>
> Na escola, 20 alunos fazem futebol e 15 fazem xadrez. Somando, 35. Mas a Lia faz os dois e assinou as duas listas. E mais 5 como ela. Esses 6 foram contados **duas vezes**. Tire uma: $35 - 6 = 29$ alunos.

```figura
titulo: Três grupos que se cruzam
plano: -3.6 3.6 -3.2 3.4
altura: igual
eixos: nenhum
passo: Some os três círculos. O miolo entra 3 vezes, as pétalas, 2.
disco verde: -0.9 0.6 1.7
disco lilas: 0.9 0.6 1.7
disco ambar: 0 -0.9 1.7
texto erro: 0 0.1 | 3
texto erro: 0 1.3 | 2
texto erro: -1.05 -0.55 | 2
texto erro: 1.05 -0.55 | 2
passo: Tire os três pares. As pétalas ficam certas, e o miolo some.
disco verde: -0.9 0.6 1.7
disco lilas: 0.9 0.6 1.7
disco ambar: 0 -0.9 1.7
texto erro: 0 0.1 | 0
texto verde: 0 1.3 | 1
texto verde: -1.05 -0.55 | 1
texto verde: 1.05 -0.55 | 1
passo: Devolva o miolo. Agora todos contam uma vez.
disco verde: -0.9 0.6 1.7
disco lilas: 0.9 0.6 1.7
disco ambar: 0 -0.9 1.7
texto verde: 0 0.1 | 1
texto verde: 0 1.3 | 1
texto verde: -1.05 -0.55 | 1
texto verde: 1.05 -0.55 | 1
```

## De onde vem o “menos”

Separe as pessoas em três pedaços que não se misturam: só em A, só em B, e nos dois.

```conta
Contar os pedaços
\lvert A \rvert + \lvert B \rvert | some as duas listas
= (\text{só A} + \erro{\text{os dois}}) + (\text{só B} + \erro{\text{os dois}}) | cada lista contém quem está nas duas
= \text{só A} + \text{só B} + 2 \cdot \erro{\text{os dois}} | o pedaço do meio entrou duas vezes
\lvert A \cup B \rvert = \lvert A \rvert + \lvert B \rvert - \lvert A \cap B \rvert | tire uma das duas
```

```conta
Com o futebol e o xadrez
20 - 6 = 14 | só futebol
15 - 6 = 9 | só xadrez
14 + 9 + 6 = 29 | os três pedaços, sem repetir ninguém
20 + 15 - 6 = 29 | a fórmula dá o mesmo
```

## Três grupos

$$
|A \cup B \cup C| = |A| + |B| + |C|
$$

$$
-\,|A \cap B| - |A \cap C| - |B \cap C|
$$

$$
+\,|A \cap B \cap C|
$$

Por que **devolver** o trio? Siga uma pessoa que está nos três grupos:

```conta
Quantas vezes ela foi contada
+3 | ela está na lista de A, na de B e na de C
3 - 3 = 0 | está também nos três pares: foi tirada três vezes
0 + 1 = 1 | sumiu da conta; somar o trio a traz de volta uma vez
```

Quem está em exatamente dois grupos foi somado 2 vezes e tirado 1: também conta uma vez. Com mais grupos o sinal continua alternando: some os sozinhos, tire os pares, some os trios, tire os quartetos.

## Exemplo: múltiplos

**Quantos números de 1 a 100 são múltiplos de 2, de 3 ou de 5?**

### 1. Sozinhos

$50 + 33 + 20 = 103$

### 2. Pares (6, 10 e 15)

$16 + 10 + 6 = 32$

### 3. Trio (30)

$3$

### 4. Junte

$103 - 32 + 3 = 74$

```conta
De onde saiu cada número
100 \div 2 = 50,\quad 100 \div 3 = 33,3,\quad 100 \div 5 = 20 | a parte inteira conta os múltiplos: 50, 33 e 20
100 \div 6 = 16,6,\quad 100 \div 10 = 10,\quad 100 \div 15 = 6,6 | múltiplo de 2 e 3 é múltiplo de 6: 16, 10 e 6
100 \div 30 = 3,3 | múltiplo dos três: 30, 60 e 90
103 - 32 = 71 | tire os pares, contados duas vezes
71 + 3 = 74 | devolva o trio, que tinha sumido
```

E os que **não** são múltiplos de nenhum: $100 - 74 = 26$.

## Com diagrama: comece do meio

**Em uma pesquisa com 100 pessoas: 45 usam o app A, 40 o B, 35 o C, 15 A e B, 12 A e C, 10 B e C, e 5 os três. Quantas não usam nenhum?**

### 1. O miolo

5

### 2. Só A e B, só A e C, só B e C

$10$, $7$ e $5$

### 3. Só A, só B, só C

$23$, $20$ e $18$

### 4. Some tudo

$5 + 22 + 61 = 88$

### 5. Fora

$12$

```conta
Do centro para fora
15 - 5 = 10,\quad 12 - 5 = 7,\quad 10 - 5 = 5 | tire o miolo de cada par: só A e B, só A e C, só B e C
45 - 10 - 7 - 5 = 23 | só A: tire tudo o que A divide com alguém
40 - 10 - 5 - 5 = 20 | só B
35 - 7 - 5 - 5 = 18 | só C
5 + (10 + 7 + 5) + (23 + 20 + 18) = 88 | os sete pedaços
100 - 88 = 12 | quem não usa nenhum
```

Pela fórmula: $45 + 40 + 35 - 15 - 12 - 10 + 5 = 88$ ✓

> [!atencao] “A e B” inclui quem usa os três
>
> Os 15 que usam A e B **contêm** os 5 do miolo. Quem escreve 15 na pétala conta gente a mais. Por isso se começa pelo centro.

> [!sim] Onde mais aparece
>
> Contar [desarranjos](/conceitos/desarranjos), calcular a [probabilidade de uma união](/conceitos/probabilidade-da-uniao) e descobrir quantos números menores que $n$ não têm fator em comum com ele, base da criptografia RSA.

## Treine

**1.** Em uma turma de 30, 18 gostam de samba, 15 de rock e 7 dos dois. Quantos não gostam de nenhum?

> [!resposta] Ver a resposta
>
> Gostam de pelo menos um: $18 + 15 - 7 = 26$. Os 7 estavam nas duas listas.
>
> $$
> 30 - 26 = 4
> $$
>
> **4** não gostam de nenhum.

**2.** De 1 a 60, quantos são múltiplos de 4 ou de 6?

> [!resposta] Ver a resposta
>
> De 4: $60 \div 4 = 15$. De 6: $60 \div 6 = 10$.
>
> Dos dois: múltiplos de 12, o menor múltiplo comum. $60 \div 12 = 5$.
>
> $$
> 15 + 10 - 5 = 20
> $$

**3.** Quantas cartas de um baralho são vermelhas ou figuras (J, Q, K)?

> [!resposta] Ver a resposta
>
> Vermelhas: 26. Figuras: $3 \cdot 4 = 12$.
>
> Figuras vermelhas, contadas duas vezes: $3 \cdot 2 = 6$.
>
> $$
> 26 + 12 - 6 = 32
> $$
