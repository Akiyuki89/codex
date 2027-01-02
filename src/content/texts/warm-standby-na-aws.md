> [!definicao]
>
> Na **Warm Standby** (reserva morna), a segunda região tem o sistema **completo e funcionando**, só que pequeno. Se São Paulo parar, ela já responde. O trabalho do dia é fazê-la **crescer**.

> [!analogia] O goleiro no aquecimento
>
> O goleiro reserva não assiste ao jogo sentado. Ele fica na beira do campo, de luva, **aquecido**, trocando passes. Se o titular se machuca, ele entra em um minuto. Nos primeiros lances, o time segura o jogo, até ele pegar o ritmo. Um reserva em casa, de chinelo, perderia a partida no caminho.

```animacao
goleiro-no-aquecimento-aws
```

## O que fica ligado

| Peça | São Paulo | Virgínia, em dia normal | Virgínia, no desastre |
|---|---|---|---|
| Programa | 6 cópias | **2** cópias | 6 ou mais |
| Banco | Multi-AZ | réplica, uma zona | promovida, depois Multi-AZ |
| Balanceador | ligado | ligado | ligado |
| Tarefas agendadas | ligadas | **desligadas** | ligadas pelo roteiro |
| Tráfego | 100% | testes, ou 1% dos clientes | 100% |

Duas cópias, e não uma: a reserva também precisa aguentar a queda de uma máquina.

## Os primeiros minutos

Duas cópias recebem, de repente, o movimento de seis. Se todo mundo entra de uma vez, quase **ninguém** é atendido: a fila cresce, as respostas passam do tempo limite, e as máquinas trabalham para quem já foi embora.

A saída é recusar uma parte com uma resposta rápida e educada, e atender bem o resto. Uma simulação, com pessoas que desistem depois de dez segundos:

```py crescer.py
from collections import deque
POR_COPIA, PEDIDOS, PACIENCIA = 100, 550, 10      # por segundo; segundos de espera

def copias(s):                                    # as novas só começam a chegar aos 3 minutos
    m = s // 60
    return 2 if m < 3 else min(6, 2 + 2 * (m - 2))

def dia(limita, segundos=8 * 60):
    fila, bons, avisados, tarde = deque(), 0, 0, 0
    for s in range(segundos):
        cabe = copias(s) * POR_COPIA
        entra = PEDIDOS
        if limita:
            avisados += max(0, entra - cabe); entra = min(entra, cabe)
        fila.append([s, entra])
        while cabe and fila:                      # atende por ordem de chegada
            quando, quantos = fila[0]
            n = min(cabe, quantos); cabe -= n; fila[0][1] -= n
            if s - quando <= PACIENCIA: bons += n
            else: tarde += n                      # a pessoa já fechou a tela
            if not fila[0][1]: fila.popleft()
    total = PEDIDOS * segundos
    return bons / total, avisados / total, tarde / total

for nome, limita in (("deixa todos entrarem", False), ("limita a entrada", True)):
    b, a, t = dia(limita)
    print(f"{nome:21} atendidos {b:4.0%}   avisados na hora {a:4.0%}   respondidos tarde demais {t:4.0%}")
```

```text simulação: oito minutos depois da troca
deixa todos entrarem  atendidos   1%   avisados na hora   0%   respondidos tarde demais  76%
limita a entrada      atendidos  73%   avisados na hora  27%   respondidos tarde demais   0%
```

Nos dois casos as máquinas são as mesmas. Limitar a entrada se faz no [WAF](/conceitos/regras-gerenciadas-e-limite-de-requisicoes-na-aws), no [API Gateway](/conceitos/limites-chaves-e-planos-de-uso-no-api-gateway) ou no próprio programa, com uma sala de espera.

## Crescer depende de quem?

Aumentar cópias usa o **plano de controle** da AWS, a parte que cria coisas. Em um dia de crise, ele pode estar lento. Duas posturas:

- **Reserva morna**: pequena e barata, aceita esse risco.
- **Reserva quente** (*hot standby*): já no tamanho cheio, só esperando. Não precisa criar nada, e custa perto do dobro do sistema.

A diferença tem nome e artigo: [estabilidade estática](/conceitos/estabilidade-estatica-na-aws).

## Quanto custa

```text um mês, com preços de São Paulo
réplica, uma zona                                       730 horas  US$    100,01
RDS, disco gp3                                             100 GB  US$     21,90
2 cópias do programa                                730 vCPU-hora  US$     40,66
Fargate, memória (ARM)                              1.460 GB-hora  US$      8,94
Application Load Balancer, ligado                       730 horas  US$     24,82
Tráfego de São Paulo para a Virgínia                        60 GB  US$      8,28
S3 Standard, guardar                                       200 GB  US$      8,10
ECR, imagens                                                 5 GB  US$      0,50
Route 53, opção extra da verificação (HTTPS, 10 s)     2 recursos  US$      2,00
CloudWatch Logs, receber                                     5 GB  US$      4,50
--------------------------------------------------------------------------------
Total do mês                                                       US$    219,71
```

Em relação à [chama piloto](/conceitos/pilot-light-na-aws), a diferença é pequena neste tamanho: duas cópias e um balanceador. Em sistemas grandes, a distância aumenta.

## A vantagem escondida

Um lado vivo pode ser **testado sem desastre**:

- a cada cinco minutos, um [teste automático](/conceitos/testes-automaticos-de-fora-com-synthetics) faz um pedido de mentira na Virgínia;
- a publicação nova vai primeiro para lá, e só depois para São Paulo;
- uma vez por mês, 1% dos clientes de verdade passa uma hora nela.

Com isso, a reserva deixa de ser uma promessa. O projeto completo, com Aurora, Route 53 e roteiro de troca, está em [sistema em duas regiões](/conceitos/duas-regioes-na-aws-o-caso).

> [!atencao] O relatório que rodou duas vezes
>
> A reserva é uma cópia fiel, inclusive da tarefa que cobra as mensalidades às 2h. Nas duas regiões. Toda tarefa agendada precisa perguntar "sou eu a principal?" em um lugar só, ou nascer desligada na reserva.
