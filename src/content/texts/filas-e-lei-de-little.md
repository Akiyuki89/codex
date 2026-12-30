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
> $1{,}5$ hora.

**2.** $\lambda = 4$, $\mu = 5$ por minuto. Quantos no sistema e quanto tempo?

> [!resposta] Ver a resposta
>
> $\frac{0{,}8}{0{,}2} = 4$ pessoas e 1 minuto.

**3.** Se o atendimento dobra de velocidade no exemplo do caixa ($\mu = 20$), quanto vira o tempo?

> [!resposta] Ver a resposta
>
> $\frac{1}{11}$ de hora, cerca de 5,5 minutos, contra 60.
