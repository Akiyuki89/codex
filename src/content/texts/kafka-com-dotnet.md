> [!definicao]
>
> O **Kafka** é um **registro** em que mensagens são escritas uma após a outra. Diferente de uma fila, ler **não apaga**. Cada leitor marca a **página** em que parou, e um leitor novo pode começar do início. Serve para grandes volumes e para muitos interessados no mesmo fato.

> [!analogia] O diário da portaria
>
> O porteiro escreve tudo em um **caderno**, sempre na última linha. O síndico lê toda noite. A contadora, uma vez por mês. Cada um põe o **seu marcador de página**. Ninguém arranca a folha lida. Chegou um auditor? Ele começa da página um. Em uma **caixa de correio**, a carta lida some da caixa: essa é a diferença.

```animacao
diario-da-portaria-cs
```

## Escrever e ler

```csharp diario.cs
#:package Confluent.Kafka@2.*
#:property PublishAot=false
using Confluent.Kafka;
using Confluent.Kafka.Admin;

const string servidor = "localhost:9092"; var topico = "pedidos-" + Guid.NewGuid().ToString("N")[..6];
Action<object, LogMessage> quieto = (_, _) => { };

using (var admin = new AdminClientBuilder(new AdminClientConfig { BootstrapServers = servidor }).SetLogHandler(quieto).Build())
    await admin.CreateTopicsAsync([new TopicSpecification { Name = topico, NumPartitions = 3, ReplicationFactor = 1 }]);

var config = new ProducerConfig { BootstrapServers = servidor, EnableIdempotence = true, Acks = Acks.All };
using (var caneta = new ProducerBuilder<string, string>(config).SetLogHandler(quieto).Build())
{
    foreach (var (pedido, fato) in new[] { ("7", "aberto"), ("8", "aberto"), ("7", "lavando"), ("7", "pronto"), ("8", "cancelado") })
        await caneta.ProduceAsync(topico, new() { Key = pedido, Value = fato });   // a chave é o pedido
}

Console.WriteLine($"sindico:  {Ler("sindico")}");
Console.WriteLine($"contadora: {Ler("contadora")}");      // outro grupo: recebe tudo de novo
Console.WriteLine($"sindico outra vez: {Ler("sindico")}");  // continua de onde parou

string Ler(string grupo)
{
    using var leitor = new ConsumerBuilder<string, string>(new ConsumerConfig
    {
        BootstrapServers = servidor, GroupId = grupo,
        AutoOffsetReset = AutoOffsetReset.Earliest,   // grupo novo começa do início
        EnableAutoCommit = false, EnablePartitionEof = true,
    }).SetLogHandler(quieto).Build();
    leitor.Subscribe(topico);

    var porPedido = new SortedDictionary<string, List<string>>(); var fins = 0;
    while (fins < 3)
    {
        var r = leitor.Consume(TimeSpan.FromSeconds(10)) ?? throw new TimeoutException();
        if (r.IsPartitionEOF) { fins++; continue; }
        if (!porPedido.TryGetValue(r.Message.Key, out var fatos)) porPedido[r.Message.Key] = fatos = [];
        fatos.Add(r.Message.Value);
        leitor.Commit(r);                             // marca a página, depois do trabalho
    }
    leitor.Close();
    return porPedido.Count == 0 ? "nada novo" : string.Join(" | ", porPedido.Select(p => $"{p.Key}: {string.Join(" > ", p.Value)}"));
}
```

```bash terminal
docker run -d -p 9092:9092 apache/kafka-native:4.3.1
```

```text saída
sindico:  7: aberto > lavando > pronto | 8: aberto > cancelado
contadora: 7: aberto > lavando > pronto | 8: aberto > cancelado
sindico outra vez: nada novo
```

O pedido 7 chegou **em ordem**: aberto, lavando, pronto. E a contadora recebeu tudo, mesmo depois de o síndico ter lido.

## Partições e chave

Um tópico é dividido em **partições**, que são cadernos paralelos. O Kafka garante ordem **dentro** de cada uma. A **chave** decide o caderno: tudo do pedido 7 vai para o mesmo.

- Sem chave, as mensagens se espalham, e a ordem se perde.
- Com três partições, no máximo **três** leitores do mesmo grupo trabalham. O quarto fica olhando.
- Aumentar partições depois muda em qual caderno cada chave cai. Comece com folga.

## Marcar a página

`EnableAutoCommit` vem **ligado**, e marca a página de tempos em tempos, terminado o trabalho ou não. Se o programa cai, você perde ou repete. Desligue e marque depois de concluir. Ainda assim pode repetir: o consumidor precisa ser [idempotente](/conceitos/consumidor-idempotente-em-csharp).

Para volume alto, marque a cada lote, e não a cada mensagem como no exemplo.

## RabbitMQ ou Kafka?

| | RabbitMQ | Kafka |
| --- | --- | --- |
| É | Uma **caixa de correio** | Um **diário** |
| Mensagem lida | Some | Fica, pelo prazo que você definir |
| Rotear por regras | Muito flexível | Pouco |
| Tentar de novo uma só | Natural | Trabalhoso: a fila é em ordem |
| Volume | Alto | Altíssimo |
| Serve para | **Tarefas**: mande este SMS | **Fatos**: o pedido foi pago |

Para uma lavanderia, o RabbitMQ. Para juntar os fatos de duzentas lojas e alimentar cinco sistemas, o Kafka.

## No ASP.NET

`Consume` **bloqueia** a linha de execução. Em um `BackgroundService`, ponha o laço em uma tarefa própria, com `Task.Factory.StartNew(…, TaskCreationOptions.LongRunning)`, para não travar a subida do programa.

> [!nao] Mensagem que não dá para ler
>
> Um JSON quebrado para a partição **inteira**: a próxima só vem depois dela. Grave a ruim em um tópico separado, marque a página e siga.

> [!atencao] Um produtor por programa
>
> Ele junta mensagens em lotes e mantém conexões. Registre como *singleton*. E chame `Flush` ao desligar, ou as últimas ficam no caminho.
