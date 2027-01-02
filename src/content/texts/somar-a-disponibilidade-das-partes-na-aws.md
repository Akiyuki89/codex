> [!definicao]
>
> A **disponibilidade** é a parte do tempo em que algo funciona: 99,9% quer dizer que falha em 0,1%. Um sistema é feito de várias peças, e a disponibilidade do conjunto **não é** a da melhor peça nem a média. É preciso fazer a conta.

> [!analogia] O pisca-pisca
>
> O pisca-pisca antigo tem as lâmpadas **em fila**: queimou uma, apaga a árvore inteira. Quanto mais lâmpadas, mais vezes ela apaga. Duas lâmpadas acesas **lado a lado** no mesmo quarto são outra história: para ficar escuro, as duas precisam queimar na mesma noite.

```animacao
pisca-pisca-em-fila-aws
```

## Quanto tempo é cada "nove"

```py noves.py
def tempo(minutos):
    if minutos >= 60: return f"{minutos / 60:.1f} h"
    return f"{minutos:.1f} min" if minutos >= 1 else f"{minutos * 60:.0f} s"

print("disponível    fora por mês   fora por ano")
for d in (99, 99.5, 99.9, 99.95, 99.99, 99.999):
    f = 1 - d / 100
    print(f"{d:>7}%  {tempo(f * 730 * 60):>12}  {tempo(f * 8760 * 60):>12}".replace(".", ","))
```

O resultado:

```text saída
disponível    fora por mês   fora por ano
     99%         7,3 h        87,6 h
   99,5%         3,7 h        43,8 h
   99,9%      43,8 min         8,8 h
  99,95%      21,9 min         4,4 h
  99,99%       4,4 min      52,6 min
 99,999%          26 s       5,3 min
```

Com 99,99%, são quatro minutos por mês. Nenhuma pessoa acorda, entra no computador e conserta algo em quatro minutos. Acima de três noves, só automação.

## Em fila: multiplica

O pedido da quitanda passa pelo balanceador, pelos servidores, pelo banco e pela fila. Se qualquer um falha, o pedido falha.

```py fila.py
from math import prod

pecas = {"balanceador": 99.99, "servidores em 3 zonas": 99.99, "RDS Multi-AZ": 99.95,
         "fila SQS": 99.9, "pagamento (de fora)": 99.5}

def junto(d): return 100 * prod(x / 100 for x in d)
def fora(d):  return f"{(100 - d) / 100 * 730 * 60:.0f} min por mês"

total = junto(pecas.values())
print(f"tudo em fila:                  {total:.2f}%  {fora(total)}")
sem = junto(v for k, v in pecas.items() if "pagamento" not in k)
print(f"pagamento fora do caminho:     {sem:.2f}%  {fora(sem)}")
sem2 = junto(v for k, v in pecas.items() if k not in ("pagamento (de fora)", "fila SQS"))
print(f"e a fila também:               {sem2:.2f}%  {fora(sem2)}")
```

O resultado:

```text saída
tudo em fila:                  99.33%  293 min por mês
pagamento fora do caminho:     99.83%  74 min por mês
e a fila também:               99.93%  31 min por mês
```

Os números são os do **SLA** de cada serviço, o contrato de nível de serviço, em janeiro de 2027. O pagamento de fora é um exemplo.

A melhoria grande não veio de trocar um serviço. Veio de **tirar do caminho**: o pedido é gravado e confirmado, e a cobrança acontece depois, por uma [fila](/conceitos/filas-entre-funcoes-na-aws). Se o pagamento cai por uma hora, os pedidos esperam, e ninguém vê erro.

## Lado a lado: multiplica a falha

Duas peças que fazem a mesma coisa só param se **as duas** pararem. Um servidor sozinho tem SLA de 99,5%:

```py lado.py
import random
random.seed(5)

falha = 0.005
print("cópias   na conta      no sorteio de 2 milhões")
for n in (1, 2, 3):
    conta = 1 - falha ** n
    ruins = sum(all(random.random() < falha for _ in range(n)) for _ in range(2_000_000))
    print(f"{n:6}   {100 * conta:.5f}%   {100 * (1 - ruins / 2_000_000):.5f}%")
print("\ncom 1 em cada 1.000 momentos derrubando todas juntas:")
for n in (2, 3): print(f"{n:6}   {100 * (1 - falha ** n) * 0.999:.5f}%")
```

```text conta e simulação
cópias   na conta      no sorteio de 2 milhões
     1   99.50000%   99.50420%
     2   99.99750%   99.99815%
     3   99.99999%   99.99995%

com 1 em cada 1.000 momentos derrubando todas juntas:
     2   99.89750%
     3   99.89999%
```

No papel, três cópias são quase perfeitas. As duas últimas linhas mostram a vida real: uma causa **em comum** (a mesma publicação ruim, a mesma senha vencida, o mesmo banco) derruba todas, e a terceira cópia não acrescenta nada. Depois de duas ou três cópias, o dinheiro rende mais **separando as causas**: [publicação gradual](/conceitos/publicacao-blue-green-e-canario-no-ecs), contas separadas, [células](/conceitos/celulas-e-shuffle-sharding-na-aws).

## O que o SLA promete

| Serviço | SLA mensal | Condição |
|---|---|---|
| EC2 e Fargate | 99,99% | espalhados em duas ou mais zonas |
| Uma instância sozinha | 99,5% | |
| Balanceador (ALB e NLB) | 99,99% | em várias zonas |
| RDS Multi-AZ | 99,95% | uma zona só: 99,5% |
| Aurora | 99,99% | com réplica em outra zona |
| DynamoDB | 99,99% | tabela global: 99,999% |
| Lambda e API Gateway | 99,95% | |
| S3 Standard, SQS, SNS | 99,9% | |

Se a AWS não cumprir, você recebe um **crédito** na fatura, de 10% a 100% do valor **daquele serviço**, e precisa pedir. Uma tarde parada de US$ 5.000 pode render US$ 9 de crédito. O SLA mostra quanto a AWS confia em cada desenho. Ele não cobre o seu prejuízo.

## Como usar isso em uma reunião

1. Desenhe o caminho de um pedido e conte as caixas em fila.
2. Multiplique. Se deu menos que a meta, não prometa a meta.
3. Para cada caixa, pergunte: precisa estar **no caminho**?
4. Só depois pense em duplicar.

> [!atencao] Seis noves de mentira
>
> Alguém multiplica quatro réplicas e escreve 99,99999% na proposta. A conta supõe que cada uma falha por conta própria, e que existe um mecanismo perfeito para trocar entre elas. Esse mecanismo também é uma peça, e está **em fila** com todas.
