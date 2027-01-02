> [!definicao]
>
> Em uma rede dirigida com **capacidades**, uma **fonte** $s$ e um **sorvedouro** $t$, um **fluxo** respeita duas regras: em cada seta, $0 \le f \le c$; em cada vértice do meio, **entra o mesmo que sai**. O **fluxo máximo** é o que mais entrega em $t$.

> [!analogia] A água da caixa até a torneira
>
> A caixa-d’água é a fonte; a cidade, o sorvedouro. Cada cano aguenta um tanto. Nenhuma junção guarda água: o que chega, segue. Quantos litros por segundo dá para entregar? Não é a soma dos canos que saem da caixa, porque lá na frente pode haver um **gargalo**.

```figura
titulo: Enchendo os canos
plano: -0.75 6.35 -0.55 4.95
altura: igual
eixos: nenhum
passo: Cada seta: quanto passa e quanto cabe.
seta neutro: 0.34 2.44 2.42 3.93
seta neutro: 0.34 1.96 2.42 0.47
seta neutro: 2.8 3.78 2.8 0.66
seta neutro: 3.14 3.96 5.22 2.47
seta neutro: 3.14 0.44 5.22 1.93
texto neutro: 1.2 3.48 | 0/4
texto neutro: 1.6 1.48 | 0/3
texto neutro: 3.14 2.2 | 0/2
texto neutro: 4.4 3.48 | 0/3
texto neutro: 4 1.48 | 0/5
disco verde: 0 2.2 0.42 | s
disco neutro: 2.8 4.2 0.42 | a
disco neutro: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
passo: Por s, a, t: cabem 3.
seta verde: 0.34 2.44 2.42 3.93
seta neutro: 0.34 1.96 2.42 0.47
seta neutro: 2.8 3.78 2.8 0.66
seta verde: 3.14 3.96 5.22 2.47
seta neutro: 3.14 0.44 5.22 1.93
texto verde: 1.2 3.48 | 3/4
texto neutro: 1.6 1.48 | 0/3
texto neutro: 3.14 2.2 | 0/2
texto verde: 4.4 3.48 | 3/3
texto neutro: 4 1.48 | 0/5
disco verde: 0 2.2 0.42 | s
disco neutro: 2.8 4.2 0.42 | a
disco neutro: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
passo: Por s, b, t: mais 3.
seta neutro: 0.34 2.44 2.42 3.93
seta verde: 0.34 1.96 2.42 0.47
seta neutro: 2.8 3.78 2.8 0.66
seta neutro: 3.14 3.96 5.22 2.47
seta verde: 3.14 0.44 5.22 1.93
texto neutro: 1.2 3.48 | 3/4
texto verde: 1.6 1.48 | 3/3
texto neutro: 3.14 2.2 | 0/2
texto neutro: 4.4 3.48 | 3/3
texto verde: 4 1.48 | 3/5
disco verde: 0 2.2 0.42 | s
disco neutro: 2.8 4.2 0.42 | a
disco neutro: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
passo: Por s, a, b, t: mais 1. Total 7.
seta verde: 0.34 2.44 2.42 3.93
seta neutro: 0.34 1.96 2.42 0.47
seta verde: 2.8 3.78 2.8 0.66
seta neutro: 3.14 3.96 5.22 2.47
seta verde: 3.14 0.44 5.22 1.93
texto verde: 1.2 3.48 | 4/4
texto neutro: 1.6 1.48 | 3/3
texto verde: 3.14 2.2 | 1/2
texto neutro: 4.4 3.48 | 3/3
texto verde: 4 1.48 | 4/5
disco verde: 0 2.2 0.42 | s
disco neutro: 2.8 4.2 0.42 | a
disco neutro: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
```

```conta
Caminho por caminho
s, a, t: \; \min(4, 3) = 3 | passa a menor folga: $a \to t$ enche
s, b, t: \; \min(3, 5) = 3 | $s \to b$ enche; em $b \to t$ sobram 2
s, a, b, t: \; \min(1, 2, 2) = 1 | as folgas de agora: $4 - 3$, $2 - 0$, $5 - 3$
3 + 3 + 1 = 7 | o total
```

```conta
Confira as duas regras
s: \; 4 + 3 = 7 | o que sai da fonte
a: \; 4 = 3 + 1 | entra 4; saem 3 para $t$ e 1 para $b$
b: \; 3 + 1 = 4 | entra de $s$ e de $a$; saem 4 para $t$
t: \; 3 + 4 = 7 | o que chega: **o mesmo** que saiu
4 \le 4, \; 3 \le 3, \; 1 \le 2, \; 3 \le 3, \; 4 \le 5 | nenhum cano passou do limite
```

## O método de Ford e Fulkerson

### 1. Ache um caminho de $s$ a $t$ com folga

em que todo cano ainda aguente mais

### 2. Passe o máximo

a **menor** folga do caminho

### 3. Repita

até não haver caminho com folga

## O truque de devolver

E se uma escolha antiga atrapalha? Permite-se andar na seta **ao contrário**, desfazendo parte do que passava. Se por $a \to b$ passam 2, há folga 2 para “voltar” de $b$ a $a$. Na prática: “mande por outro lado o que você mandava por aqui”.

```conta
Cinco canos de capacidade 1
s \to a, \; s \to b, \; a \to b, \; a \to t, \; b \to t | a rede
s, a, b, t: \; +1 | a escolha ruim: gastou o cano do meio
s \to a \text{ cheio}, \quad b \to t \text{ cheio} | nenhum caminho direto sobrou
s, b, a, t: \; +1 | entre em $b$ e ande em $a \to b$ **ao contrário**, devolvendo 1
a \to b: \; 1 - 1 = 0 | o cano do meio ficou vazio
s, a, t \;\text{ e }\; s, b, t | o que passa no fim: **2**, o máximo
```

> [!atencao] Sem devolver, pode travar
>
> Um caminho ruim no começo entope os canos bons, e nenhum caminho direto sobra, mesmo sem ser o máximo. A devolução é o que garante a resposta certa.

## Como saber que acabou

Quando não há mais caminho com folga, existe um **corte** todo cheio: um conjunto de canos por onde tudo tem de passar, sem sobra. Isso **prova** que é o máximo. É o tema do [corte mínimo](/conceitos/corte-minimo).

> [!nao] Números inteiros
>
> Se as capacidades são inteiras, existe um fluxo máximo todo inteiro. Parece detalhe, e é o que permite usar fluxo para contar **pessoas**.

## Tudo vira fluxo

- **[Emparelhamento](/conceitos/emparelhamento-em-grafos):** fonte ligada a cada pessoa, cada vaga ligada ao sorvedouro, tudo com capacidade 1. O fluxo máximo é o número de duplas.
- **Rotas independentes:** capacidade 1 em cada rua conta os caminhos que não dividem rua.
- **Várias fontes:** crie uma **superfonte** ligada a todas.
- **Limite em um vértice:** parta-o em dois, com um cano no meio.

> [!sim] A escolha do caminho
>
> Escolher sempre o caminho com **menos setas** (Edmonds e Karp) evita casos bobos em que o método daria um milhão de voltas.

## Treine

**1.** Um caminho tem folgas 5, 2, 7. Quanto passa?

> [!resposta] Ver a resposta
>
> Passa a menor folga: $\min(5, 2, 7) =$ **2**. Depois disso, as folgas são 3, 0 e 5.

**2.** Em um vértice do meio entram 3 e 6, e sai um cano com 4. Quanto sai pelos outros?

> [!resposta] Ver a resposta
>
> Entra $3 + 6 = 9$, e tem de sair 9.
>
> $9 - 4 =$ **5**

**3.** No exemplo, aumentar $b \to t$ para 10 ajuda?

> [!resposta] Ver a resposta
>
> De $s$ saem no máximo $4 + 3 = 7$, e já saem 7.
>
> **Não**: o cano alargado nem estava cheio (4 de 5).
