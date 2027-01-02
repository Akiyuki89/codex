> [!definicao]
>
> O **RabbitMQ** é um programa que guarda mensagens em **filas**. A API deixa o recado "pedido 7 fechado" e responde na hora. Outro programa pega o recado e manda o SMS, **quando puder**. Se ele estiver parado, a mensagem espera.

> [!analogia] O escaninho do correio
>
> Você não espera o carteiro na porta. Deixa a carta na **agência**, diz o assunto, e vai embora. Lá dentro, o **triador** olha o assunto e põe no escaninho certo. O carteiro pega **algumas** por vez, entrega e **assina** a folha. Se ele passar mal no caminho, sem assinar, a carta volta ao escaninho, e outro leva.

```animacao
escaninho-do-correio-cs
```

## Os nomes

```fluxo
Quem publica -> Exchange -> Fila -> Quem consome
```

| Peça | No correio |
| --- | --- |
| **Exchange** | O triador: recebe e distribui |
| **Routing key** | O assunto escrito no envelope |
| **Queue** | O escaninho, onde as mensagens esperam |
| **Binding** | A regra: "assunto `pedido.fechado` vai neste escaninho" |
| **Ack** | A assinatura: terminei |

## Publicar e consumir

```csharp correio.cs
#:package RabbitMQ.Client@7.*
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var fabrica = new ConnectionFactory { Uri = new("amqp://guest:guest@localhost:5672") };
await using var conexao = await fabrica.CreateConnectionAsync();   // uma por programa
await using var canal = await conexao.CreateChannelAsync(new CreateChannelOptions(
    publisherConfirmationsEnabled: true, publisherConfirmationTrackingEnabled: true));

// a planta: pode rodar sempre, só cria se não existir
await canal.ExchangeDeclareAsync("lavanderia", ExchangeType.Topic, durable: true);
await canal.QueueDeclareAsync("sms.ruins", durable: true, exclusive: false, autoDelete: false);
await canal.QueueDeclareAsync("sms", durable: true, exclusive: false, autoDelete: false, new Dictionary<string, object?>
{
    ["x-queue-type"] = "quorum",                    // copiada entre servidores
    ["x-dead-letter-exchange"] = "",
    ["x-dead-letter-routing-key"] = "sms.ruins",    // e depois vai para cá
});
await canal.QueueBindAsync("sms", "lavanderia", "pedido.fechado");

foreach (var texto in new[] { "Ana 1111", "Davi sem-telefone", "Rui 3333" })
    await canal.BasicPublishAsync("lavanderia", "pedido.fechado", mandatory: true,
        new BasicProperties { Persistent = true, MessageId = Guid.NewGuid().ToString() }, Encoding.UTF8.GetBytes(texto));

// quem entrega
await canal.BasicQosAsync(0, prefetchCount: 1, global: false);      // uma por vez
var carteiro = new AsyncEventingBasicConsumer(canal);
carteiro.ReceivedAsync += async (_, carta) =>
{
    var texto = Encoding.UTF8.GetString(carta.Body.Span);           // copie: o espaço é reaproveitado
    for (var tentativa = 1; tentativa <= 3; tentativa++)
    {
        if (!texto.Contains("sem-telefone"))
        {
            Console.WriteLine($"SMS para: {texto}");
            await canal.BasicAckAsync(carta.DeliveryTag, multiple: false);   // só agora
            return;
        }
        Console.WriteLine($"falhou:   {texto} ({tentativa})");
        await Task.Delay(50 * tentativa);
    }
    await canal.BasicNackAsync(carta.DeliveryTag, multiple: false, requeue: false);   // desisto: fila das ruins
};
await canal.BasicConsumeAsync("sms", autoAck: false, carteiro);

while (await canal.MessageCountAsync("sms.ruins") == 0) await Task.Delay(50);
Console.WriteLine($"na fila das ruins: {await canal.MessageCountAsync("sms.ruins")}");
```

```bash terminal
docker run -d -p 5672:5672 -p 15672:15672 rabbitmq:4-management-alpine
```

```text saída
SMS para: Ana 1111
falhou:   Davi sem-telefone (1)
falhou:   Davi sem-telefone (2)
falhou:   Davi sem-telefone (3)
SMS para: Rui 3333
na fila das ruins: 1
```

A mensagem do Davi teve **três chances** e então foi separada, para alguém olhar depois.

Repare no `requeue: false`. Com `true`, ela volta para a fila **na mesma hora**, é entregue de novo, falha de novo, e assim por diante. Testamos: o programa não parou mais, gastando processador à toa. O limite de entregas das filas *quorum* só conta quando o consumidor **cai**, e não quando ele devolve de propósito.

A porta 15672 abre um painel no navegador, com as filas e o que há nelas.

## Cinco cuidados

1. **`autoAck: false`**. Com `true`, a mensagem some ao ser entregue, antes do trabalho.
2. **Confirmação de quem publica**, ligada no canal. Sem ela, `BasicPublishAsync` volta antes de o servidor guardar.
3. **Uma conexão** por programa, e um canal por tarefa. Abrir conexão por mensagem derruba o servidor.
4. **Prefetch** pequeno. Sem ele, o primeiro consumidor leva tudo, e os outros ficam parados.
5. **Pode chegar duas vezes**: o programa caiu depois do SMS e antes do ack. Por isso o [consumidor idempotente](/conceitos/consumidor-idempotente-em-csharp).

## Dentro do ASP.NET

Registre a conexão como *singleton* e consuma em um [`BackgroundService`](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet). Cada mensagem ganha o seu **escopo**, para ter um `DbContext` próprio:

```csharp trecho
await using var escopo = escopos.CreateAsyncScope();
await escopo.ServiceProvider.GetRequiredService<EnviarSms>().ExecutarAsync(mensagem);
```

> [!nao] Tutoriais antigos
>
> A versão 7 da biblioteca é toda assíncrona: `BasicPublishAsync`, `CreateChannelAsync`. Exemplos com `CreateModel` e `BasicPublish` são da 6 e não compilam.

> [!atencao] A ordem não é garantida
>
> Com dois consumidores, ou com uma mensagem que voltou, a 5 pode terminar antes da 4. Se a ordem importa, mande um número de versão junto, e ignore o que for mais velho.
