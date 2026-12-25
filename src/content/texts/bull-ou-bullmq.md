> [!definicao]
>
> As duas são do mesmo autor e usam o Redis. O **Bull** está em manutenção; o **BullMQ** recebe as novidades.

> [!analogia] Consertar ou trocar
>
> O celular antigo liga e manda mensagem. Se é só isso que você faz, ele serve. Se precisa de um aplicativo novo que não roda nele, chegou a hora.

## Lado a lado

| | Bull | BullMQ |
| --- | --- | --- |
| Situação | Só correções | Ativo |
| Classes | Uma, a `Queue` | Queue, Worker, QueueEvents, FlowProducer |
| Tipos | Pacote que acompanha | Escrito em TypeScript |
| Pai e filho | Não | Sim |
| Deduplicação com prazo | Não | Sim |
| Limite global de concorrência | Não | Sim |
| Outras linguagens | Não | Python, PHP, Elixir e outras |
| Onde guarda | Redis | Redis ou, desde a versão 6, PostgreSQL |

## Decida assim

```fluxo
O projeto é novo? → BullMQ
Já usa Bull e atende? → fique, e planeje
Falta um recurso ou há um bug sem correção? → migre
```

> [!atencao] Talvez não seja nenhum dos dois
>
> Bull e BullMQ entregam cada job a **um** worker. Se cinco sistemas precisam reagir ao mesmo acontecimento, compare com [RabbitMQ e Kafka](/conceitos/rabbitmq-ou-kafka).
