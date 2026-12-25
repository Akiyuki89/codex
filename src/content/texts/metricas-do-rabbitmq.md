> [!definicao]
>
> Monitorar o RabbitMQ é acompanhar **quantas mensagens esperam**, **quem está processando** e **se o servidor tem folga**.

> [!analogia] O gerente do galpão
>
> Ele olha três coisas: pacotes na esteira (**ready**), pacotes na mão dos entregadores (**unacked**) e a pilha dos extraviados (**DLQ**).

## Ler os números

| O que você vê | O que costuma ser |
| --- | --- |
| Ready subindo sem parar | Consumidores lentos, poucos ou parados |
| Unacked alto e parado | Consumidor travado, ou sem ack no código |
| Consumidores = 0 | O serviço caiu |
| Muitas reentregas | Falha com devolução imediata |
| Publicação bloqueada | Alarme de memória ou disco |

Meça também o **tempo de processamento** e a **idade** da mensagem, no próprio consumidor: o broker não sabe quanto o seu código demora.

## Expor para o Prometheus

```bash
rabbitmq-plugins enable rabbitmq_prometheus # vem ligado na imagem oficial
curl localhost:15692/metrics
```

As métricas saem somadas. Para ver por fila, consulte `/metrics/per-object`, com cuidado se houver milhares.

## Alertas que valem a pena

| Alerta | Regra de partida |
| --- | --- |
| Backlog crescendo | Ready sobe por 10 minutos |
| DLQ | Maior que zero |
| Consumidor travado | Unacked no máximo do prefetch por 5 minutos |
| Sem consumidor | Zero em uma fila importante |
| Memória ou disco | Qualquer alarme ligado |

> [!atencao] Tamanho da fila sozinho engana
>
> Dez mil mensagens que somem em um minuto estão ótimas. Vinte paradas há uma hora, não.
