> [!definicao]
>
> Um processo que passa por vários sistemas pode ser organizado de dois jeitos. Na **coreografia**, cada sistema ouve eventos e faz a sua parte, sem ninguém mandando. Na **orquestração**, um fluxo central chama cada um, na ordem, e sabe o que falta. Na AWS, o primeiro costuma usar [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge), e o segundo, [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions).

> [!analogia] A roda de samba e a orquestra
>
> Na **roda de samba**, ninguém rege. O pandeiro entra, o cavaquinho responde, chega mais um e a música continua. Na **orquestra**, o maestro aponta quem toca e quando. Na roda, dá para **somar** alguém na hora. Na orquestra, dá para saber **quem errou** e em que compasso está.

```animacao
samba-e-orquestra-aws
```

## O mesmo pedido, dos dois jeitos

Este modelo em Python faz o pedido andar pelos dois estilos. Nos dois, a entrega falha:

```py estilos.py
from collections import defaultdict

# --- coreografia: cada um só conhece eventos ---
ouvintes, registro = defaultdict(list), []

def quando(evento):
    return lambda f: ouvintes[evento].append(f) or f

def publicar(evento, pedido, quem):
    registro.append((pedido, quem, evento))
    for f in ouvintes[evento]: f(pedido)

@quando("PedidoCriado")
def pagamento(p): publicar("PedidoPago", p, "pagamento")
@quando("PedidoPago")
def estoque(p): publicar("EstoqueBaixado", p, "estoque")
@quando("PedidoPago")
def recibo(p): publicar("ReciboEnviado", p, "recibo")
@quando("EstoqueBaixado")
def entrega(p): publicar("EntregaFalhou", p, "entrega")
# ninguém escreveu o ouvinte de "EntregaFalhou"

publicar("PedidoCriado", "P-1042", "site")
print("coreografia: juntando os registros de todos")
for p, quem, evento in registro: print(f"   {quem:10} {evento}")

# --- orquestração: um lugar conhece a ordem ---
def orquestrar(p):
    passos = [("pagamento", True), ("estoque", True), ("recibo", True), ("entrega", False)]
    for nome, deu_certo in passos:
        print(f"   {nome:10} {'certo' if deu_certo else 'FALHOU -> desfazer estoque e pagamento'}")
        if not deu_certo: return "cancelado"

print("orquestração: o fluxo conta sozinho")
print("   situação do P-1042:", orquestrar("P-1042"))
```

O resultado:

```text saída
coreografia: juntando os registros de todos
   site       PedidoCriado
   pagamento  PedidoPago
   estoque    EstoqueBaixado
   entrega    EntregaFalhou
   recibo     ReciboEnviado
orquestração: o fluxo conta sozinho
   pagamento  certo
   estoque    certo
   recibo     certo
   entrega    FALHOU -> desfazer estoque e pagamento
   situação do P-1042: cancelado
```

Na coreografia, a entrega falhou e **ninguém ouviu**. O cliente pagou, o recibo saiu, e o pedido está parado. Nenhum sistema deu erro. Para descobrir, foi preciso **juntar** os registros de quatro lugares.

Na orquestração, o fluxo sabe em que passo está e o que desfazer. Em troca, ele conhece **todo mundo**: um passo novo muda o fluxo.

## Lado a lado

| | Coreografia | Orquestração |
|---|---|---|
| Quem conhece a ordem | ninguém, sozinho | o fluxo |
| Somar um interessado | uma regra a mais | mudar o fluxo |
| "Onde está o pedido?" | juntar registros | olhar a execução |
| Desfazer | cada um ouve a falha | o fluxo manda |
| Se um sistema cai | a fila dele espera | o fluxo tenta de novo |
| Ligação entre os times | só o formato do evento | o fluxo chama os outros |
| Na AWS | EventBridge, SNS e SQS | Step Functions |

## Use os dois

A pergunta útil não é qual é melhor, e sim **onde fica a fronteira**:

```ramos
O que liga esses dois passos?
Fazem parte da mesma promessa ao cliente -> orquestre
A ordem importa, e a falha precisa ser desfeita -> orquestre
Outro time só quer saber que aconteceu -> evento
O processo terminou, e começa a vida de outro -> evento
```

Na quitanda, **conferir, cobrar e reservar** são um fluxo só, no Step Functions. Quando ele termina, publica `PedidoPago`. Daí em diante, o recibo, os pontos e o painel **reagem**. Se os pontos falharem, ninguém cancela o pedido.

```text a fronteira
┌── Step Functions: pedido ───────┐        ┌─▶ recibo
│ conferir ─▶ cobrar ─▶ reservar  │─evento─┼─▶ pontos
└─────────────────────────────────┘        └─▶ painel
```

É o desenho do [projeto da loja](/conceitos/loja-na-aws-pedido-e-pagamento-com-step-functions).

## O que a coreografia exige de você

1. Um **número de correlação** em todo evento e todo registro. Sem ele, não há como juntar as peças. O número do pedido serve.
2. Um **vigia do que não aconteceu**: "pedido pago há uma hora e sem entrega". A falta de evento não gera evento. Um [agendamento](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) que consulta os atrasados resolve.
3. Um **desenho** atualizado de quem publica e quem ouve. Ninguém o lê no código.
4. [Fila de mortos](/conceitos/dead-letter-queue-no-sqs) em cada ponta.

## O que a orquestração exige

Cuidado com o fluxo que sabe **demais**. Ele deve dizer "cobre" e não "abra o banco, some o imposto e chame a operadora". Quando um fluxo passa de umas vinte casas, separe em dois e ligue com um evento.

## Quanto custa

Um milhão de pedidos por mês. Quatro eventos por pedido, ou um fluxo de seis transições:

```text coreografia: 4 eventos por pedido
EventBridge, eventos próprios  4.000.000 eventos  US$      4,00
---------------------------------------------------------------
Total do mês                                      US$      4,00
```

```text orquestração: 6 transições por pedido
Step Functions Standard  6.000.000 transições  US$    225,00
------------------------------------------------------------
Total do mês                                   US$    225,00
```

A diferença é grande e engana. Com mil pedidos por mês, as duas custam **centavos**, e uma tarde procurando um pedido perdido custa mais que um ano de transições.

> [!atencao] Evento com cara de ordem
>
> Um evento chamado `EnviarRecibo` é uma **ordem** fantasiada: quem publica já decidiu quem faz o quê. Se é ordem, mande direto para a fila daquele sistema. Evento conta um **fato**, no passado: `PedidoPago`. O nome do evento mostra se os sistemas estão mesmo separados.
