> [!definicao]
>
> **Lei de Little:** em um sistema estável, o número médio de pessoas dentro ($L$) é a taxa de chegada ($\lambda$) vezes o tempo médio que cada uma passa lá ($W$):

$$
L = \lambda W
$$

> [!analogia] O bar da esquina
>
> Entram 30 pessoas por hora, e cada uma fica 2 horas. Quantas há no bar? Sessenta. Não importa se chegam em grupo, se uns ficam 10 minutos e outros a noite toda. Se o bar comporta 60 e a música faz todo mundo ficar 3 horas, alguém vai ficar na rua.

```figura
titulo: Perto de 100%, a espera explode
plano: -0.05 1.05 -1.6 21
altura: 270
marcas: 0.25 5
controle: r 0.05 0.95 0.5 0.05
leitura: caixa ocupado {100*r}% do tempo: {r/(1-r)} pessoas em média, e cada uma leva {1/(1-r)} vezes o tempo do atendimento
curva verde: 1/(1-x) 0 0.953
ponto ambar: r 1/(1-r)
tracejado neutro: 1 0 1 21
```

## Por que é verdade

Imagine que cada pessoa dentro do bar paga R\$ 1 por hora. Conte o dinheiro de $T$ horas de dois jeitos.

```conta
O mesmo dinheiro, contado duas vezes
L \cdot T | por hora: há $L$ pessoas dentro, em média, durante $T$ horas
\lambda T \cdot W | por pessoa: entraram $\lambda T$ pessoas, e cada uma pagou $W$
L \cdot T = \lambda T \cdot W | é o mesmo dinheiro; as pontas do período pesam pouco se $T$ é grande
L = \lambda W | divida por $T$
L = 30 \cdot 2 = 60 | no bar: 30 por hora, 2 horas cada
```

## Usar Little

Sabendo dois, sai o terceiro.

**Um sistema tem 50 pedidos em andamento e recebe 200 por segundo. Quanto demora cada um?**

$$
W = \frac{L}{\lambda} = \frac{50}{200} = 0{,}25 \text{ s}
$$

**Uma equipe tem 24 tarefas abertas e termina 6 por semana.** Uma tarefa nova sai em 4 semanas. Para entregar mais **rápido** sem trabalhar mais, abra menos tarefas de uma vez.

## A fila mais simples

Chegadas ao acaso com taxa $\lambda$ e um atendente com taxa $\mu$ (os dois [exponenciais](/conceitos/distribuicao-exponencial)). A **utilização** é

$$
\rho = \frac{\lambda}{\mu}
$$

Se $\rho \ge 1$, chega mais do que sai: a fila cresce para sempre. Se $\rho < 1$:

$$
L = \frac{\rho}{1 - \rho} \qquad W = \frac{1}{\mu - \lambda}
$$

```conta
Primeiro, a chance de haver $n$ pessoas
\lambda\,p_n = \mu\,p_{n+1} | em equilíbrio, sobe-se de $n$ para $n + 1$ tanto quanto se desce
p_{n+1} = \rho\,p_n \Rightarrow p_n = \rho^n p_0 | cada degrau multiplica por $\rho = \frac{\lambda}{\mu}$
p_0(1 + \rho + \rho^2 + \cdots) = \frac{p_0}{1 - \rho} = 1 | as chances somam 1: série geométrica
p_n = (1 - \rho)\,\rho^n | então $p_0 = 1 - \rho$
```

```conta
Depois, a média
L = \sum_{n} n(1 - \rho)\rho^n = (1-\rho)\,\rho\,(1 + 2\rho + 3\rho^2 + \cdots) | valor vezes chance; tire um $\rho$
1 + 2\rho + 3\rho^2 + \cdots = \frac{1}{(1-\rho)^2} | é a derivada da série geométrica
L = \frac{\rho}{1 - \rho} | um $1 - \rho$ cancela
W = \frac{L}{\lambda} = \frac{\lambda/\mu}{\lambda\,(1 - \lambda/\mu)} | agora use Little e troque $\rho$
= \frac{1}{\mu - \lambda} | o $\lambda$ cancela, e $\mu(1 - \frac{\lambda}{\mu}) = \mu - \lambda$
```

## Passo a passo

**Chegam 9 clientes por hora, e o caixa atende 10 por hora.**

### 1. Utilização

$\rho = 0{,}9$

### 2. Pessoas no sistema

$\frac{0{,}9}{0{,}1} = 9$

### 3. Tempo de cada uma

$\frac{1}{10 - 9} = 1$ hora

### 4. Little confere

$9 = 9 \cdot 1$ ✓

O atendimento leva **6 minutos**, e o cliente passa **uma hora** lá. Um caixa “com 10% de folga” parece ótimo e é um desastre.

## O joelho da curva

```conta
De onde sai o “quantas vezes”
\frac{1}{\mu} | quanto dura um atendimento, sem fila
\frac{W}{1/\mu} = \frac{\mu}{\mu - \lambda} | o tempo total, medido em atendimentos
= \frac{1}{1 - \rho} | divida em cima e embaixo por $\mu$
\frac{1}{1 - 0,8} = 5 \qquad \frac{1}{1 - 0,95} = 20 | duas linhas da tabela
```

| Uso | Tempo total |
| --- | --- |
| 50% | 2 vezes o atendimento |
| 80% | 5 vezes |
| 90% | 10 vezes |
| 95% | 20 vezes |
| 99% | 100 vezes |

De 50% para 80%, quase nada muda. De 90% para 95%, a espera **dobra**. Por isso servidores são planejados para rodar com 60% ou 70% de uso.

> [!atencao] Média de chegada igual à de saída não basta
>
> “Chegam 10, atendo 10, está equilibrado.” Não: quando o acaso manda três juntos, forma-se uma fila que ninguém tem folga para gastar. O tempo ocioso perdido **não volta**.

> [!sim] Uma fila, vários caixas
>
> Dois caixas com uma fila única atendem melhor do que duas filas separadas: nunca há caixa parado enquanto alguém espera no outro. E ninguém fica preso atrás do cliente que esqueceu a senha.

> [!nao] Reduzir a variação ajuda tanto quanto a velocidade
>
> Se todo atendimento durasse **exatamente** o mesmo tempo, a espera na fila cairia pela metade, com o mesmo uso. Agendar horários ataca a variação das chegadas.

## Treine

**1.** Um museu tem 120 pessoas dentro, e entram 80 por hora. Quanto dura a visita?

> [!resposta] Ver a resposta
>
> De $L = \lambda W$, isole o $W$:
>
> $$
> W = \frac{L}{\lambda} = \frac{120}{80} = 1{,}5 \text{ hora}
> $$

**2.** $\lambda = 4$, $\mu = 5$ por minuto. Quantos no sistema e quanto tempo?

> [!resposta] Ver a resposta
>
> $\rho = \frac{4}{5} = 0{,}8$.
>
> $$
> L = \frac{0{,}8}{1 - 0{,}8} = \frac{0{,}8}{0{,}2} = 4 \text{ pessoas}
> $$
>
> $$
> W = \frac{1}{5 - 4} = 1 \text{ minuto}
> $$
>
> Little confere: $4 = 4 \cdot 1$ ✓

**3.** Se o atendimento dobra de velocidade no exemplo do caixa ($\mu = 20$), quanto vira o tempo?

> [!resposta] Ver a resposta
>
> $$
> W = \frac{1}{20 - 9} = \frac{1}{11} \text{ de hora}
> $$
>
> $\frac{60}{11} \approx 5{,}5$ minutos, contra 60. Dobrar a velocidade cortou o tempo em 11 vezes.
