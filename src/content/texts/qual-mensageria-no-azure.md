> [!definicao]
>
> O Azure tem três serviços principais de mensagens, e um simples. O que muda é **o que você está mandando**.

> [!analogia] Três formas de contar
>
> O **Service Bus** é uma **carta registrada**. O **Event Grid** é uma **campainha**. O **Event Hubs** é a **câmera** que grava tudo. Ninguém entrega intimação tocando a campainha.

```animacao
carta-campainha-camera
```

## O quadro

| | Service Bus | Event Grid | Event Hubs |
| --- | --- | --- | --- |
| Você manda | **Trabalho** | **Aviso** | **Fluxo** |
| Exemplo | *Cobre o pedido 991* | *Arquivo criado* | 50 mil cliques por segundo |
| Quem lê | Puxa | **Recebe empurrado** | Puxa |
| Ler apaga? | Sim, ao confirmar | Sim, ao entregar | **Não** |
| Ordem | Por sessão | Não | Por partição |
| Guarda por | Dias ou meses | Até 24 horas | De 1 a 90 dias |
| Falhou | Dead-letter própria | Dead-letter no Blob | Você relê |

## A decisão

```ramos
O que é a mensagem?
Uma tarefa que alguém precisa cumprir -> Service Bus
Um fato, e quero reagir rápido -> Event Grid
Milhares de medições por segundo -> Event Hubs
Um recado simples, muito barato -> Storage Queue
Já temos Kafka e queremos manter o código -> Event Hubs
```

## Um pedido usando os três

```fluxo
Pedido criado: Service Bus leva a cobrança
Nota gerada no Blob: Event Grid avisa
O aviso cai em uma fila do Service Bus
Cada clique da compra vai para o Event Hubs
```

> [!nao] Event Hubs como fila
>
> Não há *"terminei esta"* por mensagem, nem dead-letter, nem nova tentativa de **uma** só. Uma mensagem ruim **trava a partição** inteira ou é pulada. Para tarefas, use Service Bus.

> [!sim] Na dúvida
>
> Se a frase começa com um **verbo de ordem** (*cobre, envie, gere*), é Service Bus. Se está no **passado** (*criado, pago, enviado*), é um evento, e a pergunta passa a ser o **volume**.
