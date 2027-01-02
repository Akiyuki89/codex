> [!definicao]
>
> "O site tem que funcionar sempre" não ajuda ninguém a decidir nada. **SLO** (*Service Level Objective*) é uma meta com número: "em 30 dias, 99,9% dos pedidos respondem sem erro". O que sobra, o 0,1%, é a **folga de erro** (*error budget*). Enquanto há folga, a equipe ousa. Quando ela acaba, a equipe conserta.

> [!analogia] As faltas do ano letivo
>
> A escola exige 75% de presença. Ninguém chama o aluno de irresponsável por faltar um dia com febre: ele **tem faltas para gastar**. O problema é gastar todas até abril. Um bom pai não briga a cada falta. Ele olha a **velocidade**: três faltas na primeira semana pedem conversa hoje, mesmo com o ano inteiro pela frente.

```animacao
faltas-da-escola-aws
```

## Três siglas

| | É | Exemplo |
|---|---|---|
| **SLI** | a medida | pedidos sem erro ÷ total de pedidos |
| **SLO** | a meta de vocês | 99,9% em 30 dias |
| **SLA** | o contrato | abaixo de 99,5%, devolvemos 10% |

O contrato fica sempre **mais frouxo** que a meta. Assim o alarme toca antes de a multa chegar.

## Quanto vale cada nove

```py folga.py
for meta in (99, 99.5, 99.9, 99.95, 99.99):
    minutos = 30 * 24 * 60 * (100 - meta) / 100
    pedidos = 3_000_000 * (100 - meta) / 100
    print(f"{meta:>6}%   {minutos:>6.1f} min por mês   ou {pedidos:>7,.0f} pedidos com erro em 3 milhões")
```

O resultado:

```text saída
    99%    432.0 min por mês   ou  30,000 pedidos com erro em 3 milhões
  99.5%    216.0 min por mês   ou  15,000 pedidos com erro em 3 milhões
  99.9%     43.2 min por mês   ou   3,000 pedidos com erro em 3 milhões
 99.95%     21.6 min por mês   ou   1,500 pedidos com erro em 3 milhões
 99.99%      4.3 min por mês   ou     300 pedidos com erro em 3 milhões
```

Com 99,99% sobram quatro minutos por mês. Uma pessoa não acorda, abre o computador e conserta em quatro minutos. Essa meta exige que o sistema se recupere **sozinho**, e custa muito mais. Escolha a menor meta com que os clientes ficam satisfeitos.

## Escolher o que medir

```ramos
O cliente reclama quando...
A página dá erro -> Disponibilidade: % de pedidos sem 5xx
Demora -> Latência: % de pedidos abaixo de 800 ms
O e-mail do pedido não chega -> Tempo até o fim: % processado em 5 minutos
O relatório está velho -> Frescor: % do tempo com dados de menos de 1 hora
```

Dois ou três por caminho importante: comprar, entrar, acompanhar a entrega. CPU não é meta: nenhum cliente reclama de CPU.

Meça em **pedidos**, sempre que der. Dez minutos fora às 4h e dez minutos fora ao meio-dia não são a mesma coisa, e a conta por pedidos sabe disso.

## Criar no CloudWatch

O [Application Signals](/conceitos/application-signals-no-cloudwatch) guarda a meta e calcula a folga:

```json meta.json
{
  "Name": "compra-disponivel",
  "RequestBasedSliConfig": {
    "RequestBasedSliMetricConfig": {
      "KeyAttributes": { "Type": "Service", "Name": "quitanda-api", "Environment": "producao" },
      "OperationName": "POST /pedidos",
      "MetricType": "AVAILABILITY"
    }
  },
  "Goal": {
    "Interval": { "RollingInterval": { "DurationUnit": "DAY", "Duration": 30 } },
    "AttainmentGoal": 99.9,
    "WarningThreshold": 50
  },
  "BurnRateConfigurations": [{ "LookBackWindowMinutes": 60 }, { "LookBackWindowMinutes": 5 }]
}
```

```bash
aws application-signals create-service-level-objective --cli-input-json file://meta.json
```

Os campos do arquivo foram conferidos contra o modelo da API que vem no SDK, e ele não foi enviado: o emulador não tem o serviço. Uma meta também pode usar qualquer métrica do CloudWatch, um canário do [Synthetics](/conceitos/testes-automaticos-de-fora-com-synthetics) ou juntar de 2 a 20 operações em uma só.

## Avisar pela velocidade

A **velocidade de queima** (*burn rate*) diz quantas vezes mais rápido que o planejado a folga está indo. Em 1, ela acaba exatamente no fim do mês. Em 14, acaba em dois dias.

A regra da documentação é `% da folga × horas do período ÷ horas da janela`:

```py queima.py
def limite(pct, janela_h, periodo_h=720): return pct / 100 * periodo_h / janela_h

print("janela    gasta     limite   com meta de 99,9%, erro acima de")
for pct, longa, curta in ((2, 1, "5 min"), (5, 6, "30 min"), (10, 72, "6 h")):
    b = limite(pct, longa)
    print(f"{longa:>3} h {pct:>8}% {b:>9.1f}    {b * 0.1:>5.2f}%   (confirmar em {curta})")
```

```text três alarmes, do urgente ao calmo
janela    gasta     limite   com meta de 99,9%, erro acima de
  1 h        2%      14.4     1.44%   (confirmar em 5 min)
  6 h        5%       6.0     0.60%   (confirmar em 30 min)
 72 h       10%       1.0     0.10%   (confirmar em 6 h)
```

Cada linha são **dois** alarmes ligados por um `AND` em um [alarme composto](/conceitos/deteccao-de-anomalia-e-alarmes-compostos-no-cloudwatch). A janela longa garante que o problema é sério. A curta garante que ele **ainda está acontecendo**, e faz o aviso parar logo depois do conserto.

| Linha | O que fazer |
|---|---|
| 1 h | acordar alguém |
| 6 h | resolver hoje |
| 3 dias | abrir tarefa para a semana |

Veja a diferença para o alarme comum: um soluço de dois minutos com 1% de erro não toca nada, e quase não gasta folga.

## A folga decide

Combine antes, por escrito, com quem pede novidades:

- **folga sobrando**: publique à vontade, faça a migração, teste o plano de desastre;
- **metade gasta**: publicações menores, com mais conferência;
- **folga zerada**: só correção até a janela andar.

Sem esse acordo, a meta é um gráfico bonito. Com ele, acaba a briga entre "precisamos lançar" e "precisamos de estabilidade": o número responde.

Se a folga termina o mês **intacta** três vezes seguidas, a meta está frouxa ou a equipe está com medo de publicar.

## Quanto custa

No modo por gigabytes do Application Signals, você paga os dados enviados. No modo por sinais, cada meta gera dois sinais por período de medida: com período de um minuto, são cerca de 88 mil por mês, uns US$ 0,13 em São Paulo em janeiro de 2027. Alarmes de velocidade são cobrados como alarmes comuns.

> [!atencao] Depender de algo pior que a sua meta
>
> A loja promete 99,9% e chama, em todo pedido, um serviço de frete que entrega 99%. A conta não fecha: a loja herda os erros do frete. Ou a chamada sai do caminho (fila, cache, valor padrão), ou a meta desce. Some as dependências **antes** de prometer.
