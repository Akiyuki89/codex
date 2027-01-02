> [!definicao]
>
> O **fecho** de $R$ para uma propriedade é a **menor** relação que contém $R$ e tem a propriedade. O **fecho transitivo**, $R^+$, liga $a$ a $b$ sempre que existe um **caminho** de $a$ até $b$.

> [!analogia] O boato
>
> Ana conta segredos a Beto, Beto conta a Caio, Caio conta a Dora. Ana nunca falou com Dora. Mesmo assim, contou a Ana, **Dora vai saber**. A lista de “quem conta para quem” é a relação. A lista de “quem acaba sabendo” é o fecho transitivo.

```figura
titulo: Acrescentar os atalhos
plano: 0 10 0 4.8
altura: 220
eixos: nenhum
passo: Quem conta para quem.
seta neutro: 1.6 1.7 3.36 3.06
seta neutro: 4.2 3.1 5.96 1.74
seta neutro: 6.78 1.72 8.38 3.05
disco neutro: 1.2 1.4 0.5 | A
disco neutro: 3.8 3.4 0.5 | B
disco neutro: 6.4 1.4 0.5 | C
disco neutro: 8.8 3.4 0.5 | D
passo: Caminhos de dois passos: A chega a C, B chega a D.
seta neutro: 1.6 1.7 3.36 3.06
seta neutro: 4.2 3.1 5.96 1.74
seta neutro: 6.78 1.72 8.38 3.05
seta verde: 1.7 1.4 5.85 1.4
seta verde: 4.3 3.4 8.25 3.4
disco neutro: 1.2 1.4 0.5 | A
disco neutro: 3.8 3.4 0.5 | B
disco neutro: 6.4 1.4 0.5 | C
disco neutro: 8.8 3.4 0.5 | D
passo: E de três: A chega a D. Agora está fechada.
seta neutro: 1.6 1.7 3.36 3.06
seta neutro: 4.2 3.1 5.96 1.74
seta neutro: 6.78 1.72 8.38 3.05
seta verde: 1.7 1.4 5.85 1.4
seta verde: 4.3 3.4 8.25 3.4
seta ambar: 1.68 1.53 8.27 3.26
disco neutro: 1.2 1.4 0.5 | A
disco neutro: 3.8 3.4 0.5 | B
disco neutro: 6.4 1.4 0.5 | C
disco neutro: 8.8 3.4 0.5 | D
```

## Os três fechos

Com $R = \{(1, 2), (2, 3)\}$ em $\{1, 2, 3\}$:

- **Reflexivo:** some $(1, 1), (2, 2), (3, 3)$.
- **Simétrico:** some $(2, 1), (3, 2)$.
- **Transitivo:** some $(1, 3)$.

Só o que **falta**. Nada a mais.

```conta
Conferir o transitivo
(1, 2) \text{ e } (2, 3) | há um caminho de dois passos, de 1 a 3
(1, 3) \notin R | falta o atalho: acrescente
\{(1, 2), (2, 3), (1, 3)\} | procure de novo caminhos de dois passos
1 \to 2 \to 3:\; (1, 3) \text{ está} | nada mais falta: **fechado**
```

## Calcular o transitivo

$$
R^+ = R \cup R^2 \cup R^3 \cup \cdots
$$

Com $n$ elementos, pode parar em $R^n$: um caminho mais longo passaria duas vezes por alguém, e dava para cortar a volta.

Na fila da figura, com $A, B, C, D$:

```conta
Somar os caminhos, por tamanho
R^1 = \{AB, BC, CD\} | um passo: os pares do começo
R^2 = \{AC, BD\} | dois passos: $A \to B \to C$ e $B \to C \to D$
R^3 = \{AD\} | três passos: $A \to B \to C \to D$
R^4 = \varnothing | não há caminho de quatro passos
R^+ = \{AB, BC, CD, AC, BD, AD\} | a união: 3 + 2 + 1 = **6** pares
```

> [!atencao] Uma rodada não basta
>
> Acrescentar os atalhos de dois passos cria caminhos novos de dois passos. Repita **até nada mudar**.

## O jeito esperto (Warshall)

Vá liberando as pessoas uma a uma como “intermediárias”:

### 1. Libere a primeira

se $a$ alcança ela, e ela alcança $c$, marque $a \to c$

### 2. Libere a segunda

idem, usando o que já foi marcado

### 3. Até a última

acabou, com uma passada por pessoa

```conta
Warshall na mesma fila
\text{libere } A:\; \text{ninguém chega em } A | nada a marcar
\text{libere } B:\; A \to B \to C | marque $AC$
\text{libere } C:\; A \to C \to D,\; B \to C \to D | marque $AD$ e $BD$; o $AC$ acabou de ser marcado
\text{libere } D:\; \text{ninguém sai de } D | nada a marcar
AB, BC, CD, AC, AD, BD | quatro passadas, os mesmos seis pares
```

São $n$ passadas em uma tabela $n \times n$: $n^3$ contas.

## Para que serve

- **Mapa:** dá para ir de uma cidade a outra, com quantas trocas for preciso?
- **Programas:** se eu mudar este arquivo, quais são afetados, direta ou indiretamente?
- **Permissões:** quem herda o acesso de quem?
- **Família:** o fecho de “é pai ou mãe de” é “é antepassado de”.

> [!sim] Os três juntos
>
> Feche $R$ para as três propriedades, na ordem reflexivo, simétrico, transitivo, e você ganha uma [equivalência](/conceitos/relacao-de-equivalencia). As classes são os grupos de quem está ligado de algum jeito.

## Treine

**1.** Qual o fecho transitivo de “é filho de”?

> [!resposta] Ver a resposta
>
> “É **descendente** de”.

**2.** $R = \{(1, 2), (2, 1)\}$. Ache o fecho transitivo.

> [!resposta] Ver a resposta
>
> $1 \to 2 \to 1$ pede $(1, 1)$. $2 \to 1 \to 2$ pede $(2, 2)$.
>
> Fecho: **$\{(1, 2), (2, 1), (1, 1), (2, 2)\}$**.

**3.** O fecho de uma relação que já é transitiva?

> [!resposta] Ver a resposta
>
> **Ela mesma**.
