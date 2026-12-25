> [!definicao]
>
> Os quatro levam mensagens de um lado a outro. A diferença está no que acontece **depois** que alguém lê.

> [!analogia] Correio, diário, comanda e rádio
>
> **RabbitMQ** é o correio: entregou a carta, ela não está mais lá. **Kafka** é o diário: fica escrito, e cada leitor marca a página onde parou. **BullMQ** é a comanda da cozinha. **NATS** é o rádio: rápido, e quem não estava ouvindo perdeu.

## Lado a lado

| | RabbitMQ | Kafka | BullMQ | NATS |
| --- | --- | --- | --- | --- |
| Depois de lida | Apagada | Fica pelo prazo definido | Marcada como concluída | Some; com JetStream, fica |
| Reler o passado | Só com streams | **Sim** | Não | Com JetStream |
| Escolher quem recebe | **Regras ricas** | Por tópico | Por fila | Por assunto |
| Ponto forte | Roteamento e tentativas | Volume e histórico | Agenda e jobs em Node | Leveza |
| Precisa de | Um broker | Um cluster | Redis ou PostgreSQL | Um servidor pequeno |

## Perguntas que decidem

1. **É tarefa de uma aplicação Node?** BullMQ.
2. **Vários sistemas, em linguagens diferentes, com regras de quem recebe o quê?** RabbitMQ.
3. **Precisa reprocessar o mês passado, ou alimentar análise de dados?** Kafka.
4. **Muitas mensagens curtas entre serviços, com baixa latência?** NATS.

> [!nao] "Kafka, porque é o que as grandes usam"
>
> Um cluster de Kafka dá trabalho. Se ninguém vai reler o histórico, você paga por um recurso que não usa.
