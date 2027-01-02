> [!definicao]
>
> Alguns grafos têm nome próprio: o **completo** $K_n$, o **caminho** $P_n$, o **ciclo** $C_n$, o **bipartido completo** $K_{m,n}$, a **estrela**, a **roda** e o **hipercubo** $Q_n$.

> [!analogia] Tipos de grupo de amigos
>
> **Completo:** todo mundo fala com todo mundo. **Estrela:** todos só falam com a organizadora. **Ciclo:** a fofoca passa de um para o seguinte e volta. **Caminho:** a fila do banco. Você já esteve em todos.

```figura
titulo: Uma galeria
plano: -2.65 2.65 -2.37 2.75
altura: igual
eixos: nenhum
passo: K₅, o completo: 10 arestas.
segmento verde: 0.18 1.87 1.72 0.75
segmento verde: 0.07 1.79 1.11 -1.41
segmento verde: -0.07 1.79 -1.11 -1.41
segmento verde: -0.18 1.87 -1.72 0.75
segmento verde: 1.83 0.41 1.25 -1.41
segmento verde: 1.72 0.49 -1 -1.49
segmento verde: 1.68 0.62 -1.68 0.62
segmento verde: 0.96 -1.62 -0.96 -1.62
segmento verde: 1 -1.49 -1.72 0.49
segmento verde: -1.25 -1.41 -1.83 0.41
disco neutro: 0 2 0.22
disco neutro: 1.9 0.62 0.22
disco neutro: 1.18 -1.62 0.22
disco neutro: -1.18 -1.62 0.22
disco neutro: -1.9 0.62 0.22
passo: C₅, o ciclo: 5 arestas.
segmento ambar: 0.18 1.87 1.72 0.75
segmento ambar: 1.83 0.41 1.25 -1.41
segmento ambar: 0.96 -1.62 -0.96 -1.62
segmento ambar: -1.25 -1.41 -1.83 0.41
segmento ambar: -1.72 0.75 -0.18 1.87
disco neutro: 0 2 0.22
disco neutro: 1.9 0.62 0.22
disco neutro: 1.18 -1.62 0.22
disco neutro: -1.18 -1.62 0.22
disco neutro: -1.9 0.62 0.22
```

```figura
titulo: Estrela, roda e K₃,₃
plano: 0 12 0 4.4
altura: 190
eixos: nenhum
segmento verde: 2 2.82 2 3.78
segmento verde: 2.22 2.6 3.18 2.6
segmento verde: 2 2.38 2 1.42
segmento verde: 1.78 2.6 0.82 2.6
segmento ambar: 6 2.82 6 3.78
segmento ambar: 6.22 2.6 7.18 2.6
segmento ambar: 6 2.38 6 1.42
segmento ambar: 5.78 2.6 4.82 2.6
segmento ambar: 6.16 3.84 7.24 2.76
segmento ambar: 7.24 2.44 6.16 1.36
segmento ambar: 5.84 1.36 4.76 2.44
segmento ambar: 4.76 2.76 5.84 3.84
segmento lilas: 9.42 4 10.98 4
segmento lilas: 9.38 3.87 11.02 2.73
segmento lilas: 9.33 3.82 11.07 1.38
segmento lilas: 9.38 2.73 11.02 3.87
segmento lilas: 9.42 2.6 10.98 2.6
segmento lilas: 9.38 2.47 11.02 1.33
segmento lilas: 9.33 1.38 11.07 3.82
segmento lilas: 9.38 1.33 11.02 2.47
segmento lilas: 9.42 1.2 10.98 1.2
disco neutro: 2 2.6 0.22
disco neutro: 2 4 0.22
disco neutro: 3.4 2.6 0.22
disco neutro: 2 1.2 0.22
disco neutro: 0.6 2.6 0.22
disco neutro: 6 2.6 0.22
disco neutro: 6 4 0.22
disco neutro: 7.4 2.6 0.22
disco neutro: 6 1.2 0.22
disco neutro: 4.6 2.6 0.22
disco neutro: 9.2 4 0.22
disco neutro: 9.2 2.6 0.22
disco neutro: 9.2 1.2 0.22
disco neutro: 11.2 4 0.22
disco neutro: 11.2 2.6 0.22
disco neutro: 11.2 1.2 0.22
texto verde: 2 0.4 | estrela
texto ambar: 6 0.4 | roda
texto lilas: 10.2 0.4 | K₃,₃
```

## A tabela

| Grafo | Vértices | Arestas |
| --- | --- | --- |
| $K_n$ | $n$ | $\frac{n(n-1)}{2}$ |
| $P_n$ | $n$ | $n - 1$ |
| $C_n$ | $n$ | $n$ |
| $K_{m,n}$ | $m + n$ | $mn$ |
| $Q_n$ | $2^n$ | $n \cdot 2^{n-1}$ |

```conta
De onde vem cada linha
K_n: \; \frac{n(n-1)}{2} | grau $n - 1$ em cada um dos $n$; divida por 2
P_n: \; n - 1 | uma ligação entre cada ponto e o seguinte; o último não tem seguinte
C_n: \; (n - 1) + 1 = n | o caminho mais a aresta que fecha a volta
K_{m,n}: \; m \cdot n | cada um dos $m$ se liga aos $n$ do outro lado
Q_n: \; \frac{2^n \cdot n}{2} | $2^n$ palavras, cada uma com $n$ letras para trocar
= n \cdot 2^{n-1} | divida a potência por 2
```

Com números: $K_5$ tem $\frac{5 \cdot 4}{2} = 10$, $K_{3,3}$ tem $3 \cdot 3 = 9$ e $Q_3$ tem $3 \cdot 2^2 = 12$.

## O hipercubo

Os vértices de $Q_n$ são as palavras de $n$ zeros e uns. Dois se ligam quando diferem em **uma** letra. $Q_1$ é um segmento, $Q_2$ é um quadrado, $Q_3$ é o cubo. $Q_4$ não cabe no nosso mundo, mas cabe em um grafo.

```conta
Os vizinhos de 000 no cubo $Q_3$
000 \to 100 | troque a 1ª letra
000 \to 010 | troque a 2ª
000 \to 001 | troque a 3ª: são **três** vizinhos, um por letra
8 \cdot 3 \div 2 = 12 | 8 palavras, grau 3: as 12 quinas do cubo
```

## O grafo de Petersen

Um pentágono por fora, uma estrela de cinco pontas por dentro, e cinco raios ligando os dois. 10 vértices, 15 arestas, todos de grau 3.

```conta
Conte de dois jeitos
5 + 5 + 5 = 15 | o pentágono, a estrela e os raios
\frac{10 \cdot 3}{2} = 15 | 10 vértices de grau 3, pelo aperto de mãos: **bateu**
```

```figura
titulo: Petersen
plano: -3.6 3.6 -3.18 3.75
altura: igual
eixos: nenhum
segmento verde: 0.18 2.87 2.67 1.06
segmento verde: 2.78 0.72 1.83 -2.22
segmento verde: 1.54 -2.43 -1.54 -2.43
segmento verde: -1.83 -2.22 -2.78 0.72
segmento verde: -2.67 1.06 -0.18 2.87
segmento neutro: 0 2.78 0 1.72
segmento neutro: 2.64 0.86 1.64 0.53
segmento neutro: 1.63 -2.25 1.01 -1.39
segmento neutro: -1.63 -2.25 -1.01 -1.39
segmento neutro: -2.64 0.86 -1.64 0.53
segmento ambar: 0.07 1.29 0.81 -1
segmento ambar: 0.7 -1.08 -1.25 0.33
segmento ambar: -1.21 0.46 1.21 0.46
segmento ambar: 1.25 0.33 -0.7 -1.08
segmento ambar: -0.81 -1 -0.07 1.29
disco neutro: 0 3 0.22
disco neutro: 2.85 0.93 0.22
disco neutro: 1.76 -2.43 0.22
disco neutro: -1.76 -2.43 0.22
disco neutro: -2.85 0.93 0.22
disco neutro: 0 1.5 0.22
disco neutro: 1.43 0.46 0.22
disco neutro: 0.88 -1.21 0.22
disco neutro: -0.88 -1.21 0.22
disco neutro: -1.43 0.46 0.22
```

Donald Knuth escreveu que ele serve de contraexemplo a muitas previsões otimistas sobre grafos. Vale a pena testar nele qualquer ideia nova.

> [!atencao] $K_n$ cresce rápido
>
> Ligar todos com todos parece justo, mas 100 computadores pedem 4.950 cabos. Por isso as redes de verdade usam estrelas ligadas a estrelas.

> [!sim] Peças escondidas
>
> Procurar um $K_n$ **dentro** de um grafo é procurar uma turma em que todos se conhecem: um **clique**.

## Treine

**1.** Quantas arestas tem $K_7$?

> [!resposta] Ver a resposta
>
> $\frac{7 \cdot 6}{2} = \frac{42}{2} =$ **21**

**2.** Quantos vértices e arestas tem $K_{3,4}$?

> [!resposta] Ver a resposta
>
> Vértices: $3 + 4 =$ **7**. Arestas: $3 \cdot 4 =$ **12**.

**3.** Que grafo famoso é o $K_3$? E o $K_{1,5}$?

> [!resposta] Ver a resposta
>
> $K_3$: 3 pontos e $\frac{3 \cdot 2}{2} = 3$ ligações, o **triângulo** (que também é $C_3$).
>
> $K_{1,5}$: um centro ligado a 5 pontas, uma **estrela**.
