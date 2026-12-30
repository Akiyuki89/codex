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

Com mais grupos o sinal continua alternando: some os sozinhos, tire os pares, some os trios, tire os quartetos.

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
> $18 + 15 - 7 = 26$. Sobram 4.

**2.** De 1 a 60, quantos são múltiplos de 4 ou de 6?

> [!resposta] Ver a resposta
>
> $15 + 10 - 5 = 20$. A interseção são os múltiplos de 12.

**3.** Quantas cartas de um baralho são vermelhas ou figuras (J, Q, K)?

> [!resposta] Ver a resposta
>
> $26 + 12 - 6 = 32$.
