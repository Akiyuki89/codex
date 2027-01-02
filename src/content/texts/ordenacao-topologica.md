> [!definicao]
>
> Uma **ordenação topológica** de um grafo dirigido é uma **fila** com todos os vértices em que toda seta $u \to v$ tem $u$ **antes** de $v$. Existe se, e somente se, o grafo **não tem ciclo dirigido** (é um DAG).

> [!analogia] Fazer um bolo
>
> Untar a forma, bater a massa, assar, esfriar, pôr a cobertura. Untar e bater podem trocar de lugar; assar antes de bater, não. Várias filas servem, desde que nenhuma ponha a cobertura antes do forno.

```figura
titulo: Se vestir na ordem certa
plano: -0.75 6.75 0.65 4.55
altura: igual
eixos: nenhum
passo: Cueca, meia, calça, sapato, rua. As setas dizem o que vem antes.
seta neutro: 0.55 3.8 2.4 3.8
seta neutro: 0.55 1.4 2.4 1.4
seta neutro: 3 3.25 3 2
seta neutro: 3.51 3.6 5.44 2.82
seta neutro: 3.51 1.6 5.44 2.38
disco neutro: 0 3.8 0.55 | 1
disco neutro: 0 1.4 0.55 | 2
disco neutro: 3 3.8 0.55 | 3
disco neutro: 3 1.4 0.55 | 4
disco neutro: 6 2.6 0.55 | 5
passo: Sem setas chegando: 1 e 2. Tire os dois.
seta neutro: 0.55 3.8 2.4 3.8
seta neutro: 0.55 1.4 2.4 1.4
seta neutro: 3 3.25 3 2
seta neutro: 3.51 3.6 5.44 2.82
seta neutro: 3.51 1.6 5.44 2.38
disco verde: 0 3.8 0.55 | 1
disco verde: 0 1.4 0.55 | 2
disco neutro: 3 3.8 0.55 | 3
disco neutro: 3 1.4 0.55 | 4
disco neutro: 6 2.6 0.55 | 5
passo: Agora o 3 está livre. Depois, o 4. Depois, o 5.
seta neutro: 0.55 3.8 2.4 3.8
seta neutro: 0.55 1.4 2.4 1.4
seta neutro: 3 3.25 3 2
seta neutro: 3.51 3.6 5.44 2.82
seta neutro: 3.51 1.6 5.44 2.38
disco verde: 0 3.8 0.55 | 1
disco verde: 0 1.4 0.55 | 2
disco ambar: 3 3.8 0.55 | 3
disco neutro: 3 1.4 0.55 | 4
disco neutro: 6 2.6 0.55 | 5
```

Na figura: 1 cueca, 2 meia, 3 calça, 4 sapato, 5 rua.

## O método

### 1. Ache um vértice sem setas chegando

ele não depende de ninguém

### 2. Ponha na fila e apague-o

com as setas que saem dele

### 3. Repita

se em algum momento não houver nenhum livre, há um ciclo

É o algoritmo de **Kahn**.

```conta
Kahn na figura
1 \to 3, \; 2 \to 4, \; 3 \to 4, \; 3 \to 5, \; 4 \to 5 | as cinco setas
(0, 0, 1, 2, 2) | quantas chegam em 1, 2, 3, 4 e 5
\text{tire } 1: \; 3 \text{ cai para } 0 | sai a seta $1 \to 3$
\text{tire } 2: \; 4 \text{ cai para } 1 | sai a seta $2 \to 4$
\text{tire } 3: \; 4 \to 0, \; 5 \to 1 | saem duas setas
\text{tire } 4: \; 5 \text{ cai para } 0 | sai a última
1, 2, 3, 4, 5 | tire o 5: a **fila** está pronta
```

## Por que sempre há um livre

Suponha que todos tenham uma seta chegando. Escolha um e ande **para trás** sem parar. Como há um número finito de vértices, você repete algum: achou um ciclo. Então, sem ciclos, sempre há um livre. $\blacksquare$

## Quantas filas?

Pode haver muitas. No desenho, são três:

- 1, 2, 3, 4, 5
- 2, 1, 3, 4, 5
- 1, 3, 2, 4, 5

A fila é **única** quando cada vértice tem seta para o seguinte.

## O caminho crítico

Dê a cada tarefa uma **duração**. Com ajudantes à vontade, quanto demora tudo? O tempo do **caminho mais longo**. Percorra na ordem topológica: o início de cada tarefa é o maior fim entre as que vêm antes.

| Tarefa | Dura | Depende de | Termina em |
| --- | --- | --- | --- |
| A | 3 | | 3 |
| B | 2 | | 2 |
| C | 4 | A | 7 |
| D | 1 | A, B | 4 |
| E | 2 | C, D | **9** |

```conta
De onde vem a última coluna
A = 0 + 3 = 3, \quad B = 0 + 2 = 2 | não dependem de ninguém: começam no zero
C = 3 + 4 = 7 | começa quando A termina
D = \max(3, 2) + 1 = 4 | espera **as duas**: vale a que termina por último
E = \max(7, 4) + 2 = 9 | espera C e D
3 + 4 + 2 = 9 | o caminho A, C, E soma o prazo inteiro
```

E se B atrasar um dia? $D = \max(3, 3) + 1 = 4$: nada muda. Se A atrasar um dia, $C = 4 + 4 = 8$ e $E = 8 + 2 = 10$.

O caminho A, C, E dita o prazo. Atrasar A atrasa tudo; atrasar B em um dia não muda **nada**.

> [!atencao] Ciclo é impasse
>
> O setor A espera o B, que espera o C, que espera o A. Nenhuma fila existe, e ninguém trabalha. Ache o ciclo e quebre uma das dependências.

> [!sim] Onde já rodou hoje
>
> Instalar um programa com dependências, recalcular uma planilha, montar um projeto de software, planejar a grade do curso.

## Treine

**1.** As dependências A antes de B, B antes de C, A antes de C. Quantas filas?

> [!resposta] Ver a resposta
>
> A tem de vir antes de B e de C. Depois, B antes de C.
>
> Cada posição tem uma opção só: **1** fila, A, B, C.

**2.** E sem dependência nenhuma, com 4 tarefas?

> [!resposta] Ver a resposta
>
> Qualquer ordem serve: $4! = 4 \cdot 3 \cdot 2 \cdot 1 =$ **24**

**3.** No exemplo, D passa a durar 5. Qual o novo prazo?

> [!resposta] Ver a resposta
>
> $D = \max(3, 2) + 5 = 8$
>
> $E = \max(7, 8) + 2 =$ **10**. O caminho crítico agora é A, D, E.
