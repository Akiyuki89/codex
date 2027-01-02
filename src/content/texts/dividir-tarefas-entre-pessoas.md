> [!definicao]
>
> **Problema da atribuição:** são $n$ pessoas, $n$ tarefas e uma tabela de custos. Dê **uma** tarefa a cada pessoa para que a **soma** seja a menor. É o [emparelhamento](/conceitos/emparelhamento-em-grafos) perfeito de menor peso.

> [!analogia] A faxina de sábado
>
> Três irmãos, três tarefas. O mais novo leva uma hora no banheiro e dez minutos na louça; a mais velha faz tudo rápido. Dar a ela a tarefa em que é **mais rápida** pode ser um erro: talvez o tempo dela valha mais naquilo em que os outros são **muito lentos**.

```figura
titulo: Minutos de cada um em cada tarefa
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
texto ambar: 4.1 5.1 | louça
texto ambar: 6.1 5.1 | chão
texto ambar: 8.1 5.1 | roupa
texto verde: 1.6 4 | Ana
texto verde: 1.6 2.6 | Beto
texto verde: 1.6 1.2 | Caio
passo: O impulso: Ana na louça, por ser o seu melhor. Total 10 + 50 + 30 = 90.
retangulo erro: 3.1 3.3 2 1.4
texto erro: 4.1 4 | 10
retangulo neutro: 5.1 3.3 2 1.4
texto neutro: 6.1 4 | 20
retangulo neutro: 7.1 3.3 2 1.4
texto neutro: 8.1 4 | 30
retangulo neutro: 3.1 1.9 2 1.4
texto neutro: 4.1 2.6 | 15
retangulo erro: 5.1 1.9 2 1.4
texto erro: 6.1 2.6 | 50
retangulo neutro: 7.1 1.9 2 1.4
texto neutro: 8.1 2.6 | 40
retangulo neutro: 3.1 0.5 2 1.4
texto neutro: 4.1 1.2 | 20
retangulo neutro: 5.1 0.5 2 1.4
texto neutro: 6.1 1.2 | 60
retangulo erro: 7.1 0.5 2 1.4
texto erro: 8.1 1.2 | 30
passo: O melhor: Ana no chão. Total 20 + 15 + 30 = 65.
retangulo neutro: 3.1 3.3 2 1.4
texto neutro: 4.1 4 | 10
retangulo verde: 5.1 3.3 2 1.4
texto verde: 6.1 4 | 20
retangulo neutro: 7.1 3.3 2 1.4
texto neutro: 8.1 4 | 30
retangulo verde: 3.1 1.9 2 1.4
texto verde: 4.1 2.6 | 15
retangulo neutro: 5.1 1.9 2 1.4
texto neutro: 6.1 2.6 | 50
retangulo neutro: 7.1 1.9 2 1.4
texto neutro: 8.1 2.6 | 40
retangulo neutro: 3.1 0.5 2 1.4
texto neutro: 4.1 1.2 | 20
retangulo neutro: 5.1 0.5 2 1.4
texto neutro: 6.1 1.2 | 60
retangulo verde: 7.1 0.5 2 1.4
texto verde: 8.1 1.2 | 30
```

## Por que não testar tudo

São $n!$ divisões. Com 20 pessoas, mais de dois quintilhões. Com 3, são só 6, e dá para ver todas:

```conta
Ana, Beto e Caio, nessa ordem
10 + 50 + 30 = 90 | louça, chão, roupa: o do impulso
10 + 40 + 60 = 110 | louça, roupa, chão
20 + 15 + 30 = 65 | chão, louça, roupa: o **menor**
20 + 40 + 20 = 80 | chão, roupa, louça
30 + 15 + 60 = 105 | roupa, louça, chão
30 + 50 + 20 = 100 | roupa, chão, louça
```

## A ideia do método húngaro

**Tirar o mesmo valor de uma linha inteira não muda quem ganha.** Alguém daquela linha vai fazer exatamente uma tarefa, então **toda** divisão cai no mesmo tanto. Vale também para colunas. Então fabrique zeros:

```conta
Tirando 15 da linha do Beto
15, \; 50, \; 40 \;\to\; 0, \; 35, \; 25 | os custos dele, menos 15
20 + 15 + 30 = 65 \;\to\; 50 | a melhor caiu 15
10 + 50 + 30 = 90 \;\to\; 75 | a do impulso também caiu 15
90 - 65 = 75 - 50 | a distância entre elas é a **mesma**
```

### 1. Tire de cada linha o menor dela

$$
\begin{pmatrix} 0 & 10 & 20 \\ 0 & 35 & 25 \\ 0 & 40 & 10 \end{pmatrix}
$$

### 2. Tire de cada coluna o menor dela

$$
\begin{pmatrix} 0 & 0 & 10 \\ 0 & 25 & 15 \\ 0 & 30 & 0 \end{pmatrix}
$$

### 3. Escolha zeros, um por linha e um por coluna

Ana no chão, Beto na louça, Caio na roupa: três zeros que não se atrapalham

### 4. Se não der

há um grupo apertado, como no [teorema de Hall](/conceitos/teorema-de-hall); ajuste os números para criar mais zeros e repita

Se a tabela só tem números $\ge 0$ e você achou uma escolha que soma **zero**, não há melhor. Está provado.

```conta
A prova de que 65 é o mínimo
10 + 15 + 20 = 45 | tirado das linhas
0 + 10 + 10 = 20 | tirado das colunas
\text{custo} = 65 + \text{custo na tabela nova} | toda divisão perdeu esses $45 + 20 = 65$
\text{custo na tabela nova} \ge 0 | não há número negativo nela
\text{custo} \ge 65 | nenhuma divisão sai por menos
65 + 0 = 65 | e os três zeros **alcançam** esse valor
```

> [!atencao] Guloso falha
>
> Pegar sempre o menor número da tabela (o 10 da Ana) deu 90. O barato de hoje empurrou os outros para o caro.

> [!sim] Para maximizar
>
> Se a tabela é de **lucro**, troque cada número por “o maior da tabela menos ele” e minimize.

## Quando não é um para um

- Mais pessoas que tarefas: crie tarefas **fantasmas** de custo zero.
- Pessoa que aguenta duas: ponha-a em **duas** linhas.
- Proibido: custo enorme.

> [!nao] Húngaro por quê?
>
> Harold Kuhn deu o nome em 1955, em homenagem aos húngaros König e Egerváry, cujas ideias usou. Depois se descobriu que Jacobi já tinha a solução antes de 1851, em latim.

## Treine

**1.** Custos: A faz 1 ou 2; B faz 3 ou 9 (tarefas X e Y). Melhor divisão?

> [!resposta] Ver a resposta
>
> A em X e B em Y: $1 + 9 = 10$.
>
> A em Y e B em X: $2 + 3 = 5$.
>
> A segunda: **A em Y e B em X**, mesmo com A longe do seu melhor.

**2.** Somar 100 a toda a linha do Beto muda a melhor divisão?

> [!resposta] Ver a resposta
>
> Beto faz exatamente uma tarefa, então toda divisão sobe 100: 65 vira 165, 90 vira 190.
>
> **Não** muda, só o total.

**3.** Quantas divisões há com 6 pessoas?

> [!resposta] Ver a resposta
>
> $6! = 6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 =$ **720**
