> [!definicao]
>
> O **algoritmo de Dijkstra** acha a distância de $s$ a **todos** os vértices, com pesos $\ge 0$. A cada rodada, **fecha** o vértice aberto de menor distância provisória e atualiza os vizinhos dele.

> [!analogia] A água se espalhando
>
> Abra uma torneira na cidade $s$, com canos no lugar das estradas. A água corre sempre na mesma velocidade e chega primeiro à cidade mais **perto**. No instante em que ela molha uma cidade, a distância está decidida: nenhum outro cano poderia ter chegado antes. Dijkstra narra essa água.

```figura
titulo: Fechando um por um
plano: -0.75 5.95 -0.65 4.65
altura: igual
eixos: nenhum
passo: Começo: S vale 0, o resto é infinito.
segmento neutro: 0.38 2.3 2.02 3.6
segmento neutro: 0.38 1.7 2.02 0.4
segmento neutro: 2.4 3.42 2.4 0.58
segmento neutro: 2.88 3.9 4.72 3.9
segmento neutro: 2.88 0.1 4.72 0.1
segmento neutro: 5.2 3.42 5.2 0.58
segmento neutro: 2.68 3.51 4.92 0.49
texto neutro: 0.99 3.22 | 4
texto neutro: 1.41 1.32 | 1
texto neutro: 2.74 2 | 2
texto neutro: 3.8 4.24 | 5
texto neutro: 3.8 0.44 | 8
texto neutro: 5.54 2 | 3
texto neutro: 4.07 2.2 | 4
disco ambar: 0 2 0.48 | 0
disco neutro: 2.4 3.9 0.48 | ∞
disco neutro: 2.4 0.1 0.48 | ∞
disco neutro: 5.2 3.9 0.48 | ∞
disco neutro: 5.2 0.1 0.48 | ∞
passo: Fecha S. Vizinhos: A vale 4, B vale 1.
segmento verde: 0.38 2.3 2.02 3.6
segmento verde: 0.38 1.7 2.02 0.4
segmento neutro: 2.4 3.42 2.4 0.58
segmento neutro: 2.88 3.9 4.72 3.9
segmento neutro: 2.88 0.1 4.72 0.1
segmento neutro: 5.2 3.42 5.2 0.58
segmento neutro: 2.68 3.51 4.92 0.49
texto verde: 0.99 3.22 | 4
texto verde: 1.41 1.32 | 1
texto neutro: 2.74 2 | 2
texto neutro: 3.8 4.24 | 5
texto neutro: 3.8 0.44 | 8
texto neutro: 5.54 2 | 3
texto neutro: 4.07 2.2 | 4
disco verde: 0 2 0.48 | 0
disco neutro: 2.4 3.9 0.48 | 4
disco ambar: 2.4 0.1 0.48 | 1
disco neutro: 5.2 3.9 0.48 | ∞
disco neutro: 5.2 0.1 0.48 | ∞
passo: Fecha B (1). A melhora para 3; T vale 9.
segmento neutro: 0.38 2.3 2.02 3.6
segmento verde: 0.38 1.7 2.02 0.4
segmento verde: 2.4 3.42 2.4 0.58
segmento neutro: 2.88 3.9 4.72 3.9
segmento verde: 2.88 0.1 4.72 0.1
segmento neutro: 5.2 3.42 5.2 0.58
segmento neutro: 2.68 3.51 4.92 0.49
texto neutro: 0.99 3.22 | 4
texto verde: 1.41 1.32 | 1
texto verde: 2.74 2 | 2
texto neutro: 3.8 4.24 | 5
texto verde: 3.8 0.44 | 8
texto neutro: 5.54 2 | 3
texto neutro: 4.07 2.2 | 4
disco verde: 0 2 0.48 | 0
disco ambar: 2.4 3.9 0.48 | 3
disco verde: 2.4 0.1 0.48 | 1
disco neutro: 5.2 3.9 0.48 | ∞
disco neutro: 5.2 0.1 0.48 | 9
passo: Fecha A (3). C vale 8; T melhora para 7.
segmento neutro: 0.38 2.3 2.02 3.6
segmento verde: 0.38 1.7 2.02 0.4
segmento verde: 2.4 3.42 2.4 0.58
segmento verde: 2.88 3.9 4.72 3.9
segmento neutro: 2.88 0.1 4.72 0.1
segmento neutro: 5.2 3.42 5.2 0.58
segmento verde: 2.68 3.51 4.92 0.49
texto neutro: 0.99 3.22 | 4
texto verde: 1.41 1.32 | 1
texto verde: 2.74 2 | 2
texto verde: 3.8 4.24 | 5
texto neutro: 3.8 0.44 | 8
texto neutro: 5.54 2 | 3
texto verde: 4.07 2.2 | 4
disco verde: 0 2 0.48 | 0
disco verde: 2.4 3.9 0.48 | 3
disco verde: 2.4 0.1 0.48 | 1
disco neutro: 5.2 3.9 0.48 | 8
disco ambar: 5.2 0.1 0.48 | 7
passo: Fecha T (7) e depois C (8). Acabou.
segmento neutro: 0.38 2.3 2.02 3.6
segmento verde: 0.38 1.7 2.02 0.4
segmento verde: 2.4 3.42 2.4 0.58
segmento verde: 2.88 3.9 4.72 3.9
segmento neutro: 2.88 0.1 4.72 0.1
segmento neutro: 5.2 3.42 5.2 0.58
segmento verde: 2.68 3.51 4.92 0.49
texto neutro: 0.99 3.22 | 4
texto verde: 1.41 1.32 | 1
texto verde: 2.74 2 | 2
texto verde: 3.8 4.24 | 5
texto neutro: 3.8 0.44 | 8
texto neutro: 5.54 2 | 3
texto verde: 4.07 2.2 | 4
disco verde: 0 2 0.48 | 0
disco verde: 2.4 3.9 0.48 | 3
disco verde: 2.4 0.1 0.48 | 1
disco verde: 5.2 3.9 0.48 | 8
disco verde: 5.2 0.1 0.48 | 7
```

## A receita

### 1. Ponha 0 na origem e ∞ no resto

todos estão abertos

### 2. Feche o aberto de menor número

esse número não muda mais

### 3. Atualize os vizinhos abertos dele

novo valor: o menor entre o que ele tinha e “o do fechado mais a aresta”

### 4. Repita

até fechar o destino, ou todos

## Na tabela

| Fecha | A | B | C | T |
| --- | --- | --- | --- | --- |
| S | 4 | **1** | ∞ | ∞ |
| B | **3** | | ∞ | 9 |
| A | | | 8 | **7** |
| T | | | **8** | |

Cada número da tabela vem de um destes cálculos:

```conta
As atualizações, rodada por rodada
\text{fecha } S (0): \; A = 4, \; B = 1 | $0 + 4$ e $0 + 1$
\text{fecha } B (1): \; A = \min(4, 1 + 2) = 3 | por B sai mais barato: **melhorou**
T = \min(\infty, 1 + 8) = 9 | primeira vez que T ganha um número
\text{fecha } A (3): \; C = 3 + 5 = 8 | primeira vez que C ganha um número
T = \min(9, 3 + 4) = 7 | melhorou de novo
\text{fecha } T (7): \; C = \min(8, 7 + 3) = 8 | por T seriam 10: **fica** como está
\text{fecha } C (8) | acabou: $A = 3$, $B = 1$, $C = 8$, $T = 7$
```

Para saber a **rota**, anote de quem veio cada melhora. T veio de A, A veio de B, B veio de S: $S, B, A, T$.

Confira somando os trechos: $1 + 2 + 4 = 7$, o número de T.

## Por que dá certo

Quando $v$ é fechado com $d(v)$, suponha que existisse um caminho mais curto. Ele teria de sair do grupo dos fechados por algum vértice aberto $x$. Mas $d(x) \ge d(v)$, já que $v$ era o menor, e o resto do caminho só **soma** ($w \ge 0$). Não pode ser mais curto. $\blacksquare$

> [!atencao] Peso negativo quebra tudo
>
> A prova usou “o resto só soma”. Com um trecho de $-5$ mais adiante, um caminho que parecia pior ficaria melhor depois de já termos fechado. Use Bellman-Ford.

```conta
Um caso pequeno em que ele erra
S \to A = 4, \quad S \to B = 5, \quad B \to A = -3 | três setas, uma negativa
\text{fecha } S: \; A = 4, \; B = 5 | até aqui, tudo certo
\text{fecha } A (4) | é o menor aberto, e agora **não muda mais**
\text{fecha } B (5): \; 5 - 3 = 2 | por B, o A custaria 2, e já era tarde
4 \ne 2 | Dijkstra responde 4, e o certo é **2**
```

> [!atencao] O erro da prova
>
> Fechar o vértice **vizinho** mais próximo do atual, em vez do aberto de menor número **no grafo todo**. Olhe a linha inteira da tabela.

> [!nao] Vinte minutos
>
> Edsger Dijkstra inventou o método em 1956, em um café, sem papel, em uns vinte minutos. Ele dizia que a falta de papel o obrigou a deixar simples.

> [!sim] O GPS vai além
>
> Com milhões de esquinas, ele soma um palpite de quanto falta (a distância em linha reta) para não explorar o lado errado. É o **A\***.

## Treine

**1.** No desenho, qual a rota até C?

> [!resposta] Ver a resposta
>
> C veio de A, A veio de B, B veio de S: $S, B, A, C$.
>
> $1 + 2 + 5 =$ **8**

**2.** Se A–T custasse 7, quanto valeria T?

> [!resposta] Ver a resposta
>
> Por B: $1 + 8 = 9$. Por A: $3 + 7 = 10$. Por C: $8 + 3 = 11$.
>
> O menor é **9**

**3.** Em que ordem os vértices foram fechados?

> [!resposta] Ver a resposta
>
> S (0), B (1), A (3), T (7), C (8): em ordem de **distância**.
