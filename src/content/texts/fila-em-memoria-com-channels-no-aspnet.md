> [!definicao]
>
> Um **`Channel`** é uma fila **dentro do programa**. De um lado, a API põe trabalho. Do outro, um `BackgroundService` tira e faz. Serve para responder na hora e deixar o demorado para depois, sem instalar nada.

> [!analogia] A esteira do sushi
>
> O cozinheiro põe o prato na esteira e já faz o próximo. Você pega quando quiser. Ninguém espera ninguém. Mas a esteira tem **tamanho**: cheia, o cozinheiro **para** até sair um prato. Se fosse infinita, os pratos se acumulariam até o teto. E se faltar luz, o que estava em cima se perde.

```animacao
esteira-do-sushi-cs
```

## Do pedido ao trabalho

```csharp Program.cs
using System.Threading.Channels;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton(Channel.CreateBounded<Etiqueta>(new BoundedChannelOptions(3)
{
    FullMode = BoundedChannelFullMode.Wait, SingleReader = true,
}));
builder.Services.AddHostedService<Impressora>();
var app = builder.Build();

app.MapPost("/etiquetas/{id:int}", (int id, Channel<Etiqueta> esteira) =>
    esteira.Writer.TryWrite(new(id))
        ? Results.Accepted($"/etiquetas/{id}")
        : Results.StatusCode(503));               // esteira cheia: volte daqui a pouco

app.Run();

record Etiqueta(int Pedido);

class Impressora(Channel<Etiqueta> esteira) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken parar)
    {
        await foreach (var e in esteira.Reader.ReadAllAsync(parar))
        {
            await Task.Delay(300, parar);         // a impressora é lenta
            Console.WriteLine($"impressa: {e.Pedido}");
        }
    }
}
```

```bash
for id in 1 2 3 4 5 6; do curl -s -o /dev/null -w "$id: %{http_code}  " -X POST localhost:5000/etiquetas/$id; done; echo
sleep 1.5
curl -s -o /dev/null -w "depois: %{http_code}\n" -X POST localhost:5000/etiquetas/7
```

```text saída
1: 202  2: 202  3: 202  4: 202  5: 503  6: 503  
depois: 202
```

Uma estava na impressora, três na esteira, e as outras ouviram "volte depois". Pouco tempo depois, a fila andou, e a 7 entrou.

Dizer **não** logo é melhor que aceitar tudo e cair por falta de memória.

## Quando a esteira enche

| `FullMode` | O que acontece | Serve para |
| --- | --- | --- |
| `Wait` | `WriteAsync` espera; `TryWrite` devolve `false` | Quase tudo |
| `DropOldest` | Some o mais antigo | Posição de entregador: só a última importa |
| `DropWrite` | Some o que acabou de chegar | Medidas que podem faltar |

`CreateUnbounded` não tem limite. Evite, a não ser que você controle quem escreve.

## Três jeitos errados de "fazer depois"

```csharp trecho: ruim
app.MapPost("/a", () => { _ = Task.Run(() => Imprimir()); return Results.Accepted(); });
```

- Se falhar, **ninguém** fica sabendo.
- Usa serviços cujo escopo já terminou: *Cannot access a disposed object*.
- Ao desligar, morre no meio.

O canal com um `BackgroundService` resolve os três.

## Mais de um trabalhando

```csharp trecho
protected override Task ExecuteAsync(CancellationToken parar) =>
    Parallel.ForEachAsync(esteira.Reader.ReadAllAsync(parar),
        new ParallelOptions { MaxDegreeOfParallelism = 4, CancellationToken = parar },
        async (e, c) => await ImprimirAsync(e, c));
```

Cada item continua indo para **um** trabalhador só. A ordem de término deixa de ser garantida.

## Channel, Hangfire ou RabbitMQ?

```ramos
Se o programa reiniciar agora, posso perder o que estava na fila?
Posso: miniatura, aquecer cache -> Channel
Não posso, e é tarefa da própria API -> Hangfire, com o banco
Não posso, e outro programa vai consumir -> RabbitMQ
```

> [!nao] 202 quer dizer "recebi"
>
> E não "está pronto". Devolva um endereço onde a pessoa possa **consultar o andamento**, ou avise por [SignalR](/conceitos/signalr-no-aspnet).

> [!atencao] O log perde o fio
>
> O trabalho roda fora do pedido HTTP e não leva o identificador de rastreamento junto. Ponha o `Activity.Current?.Id` dentro do item para conseguir ligar os dois depois.
