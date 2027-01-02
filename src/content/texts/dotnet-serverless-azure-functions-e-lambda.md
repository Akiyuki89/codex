> [!definicao]
>
> Em **serverless**, você não liga uma API. Entrega um **método**, e diz o que o dispara: um pedido HTTP, uma mensagem na fila, um horário, um arquivo que chegou. A nuvem liga, roda e desliga. **Azure Functions** e **AWS Lambda** são os dois mais usados com C#.

> [!analogia] O táxi e o carro
>
> Ter carro custa todo mês, mesmo parado. O **táxi** só cobra a corrida. Só que você espera ele chegar, não deixa o casaco no banco, e, se roda o dia inteiro, sai **mais caro** que o carro.

```animacao
taxi-e-carro-cs
```

## Azure Functions

```csharp trecho de Program.cs
using Microsoft.Azure.Functions.Worker.Builder;
using Microsoft.Extensions.Hosting;

var builder = FunctionsApplication.CreateBuilder(args);
builder.ConfigureFunctionsWebApplication();
builder.Services.AddScoped<Recibos>();          // o mesmo container de serviços de sempre
builder.Build().Run();
```

```csharp trecho de Recibos.cs
public class AoPagar(Recibos recibos, ILogger<AoPagar> log)
{
    [Function("AoPagar")]
    public async Task Rodar([ServiceBusTrigger("pagos", Connection = "Fila")] PedidoPago pedido)
    {
        await recibos.MandarAsync(pedido.Id);
        log.LogInformation("Recibo do pedido {Id} enviado", pedido.Id);
    }

    [Function("FecharCaixa")]
    public Task Noite([TimerTrigger("0 0 23 * * *")] TimerInfo relogio) => recibos.FecharAsync();
}
```

A função roda em um **processo só dela**, e por isso o modelo se chama *isolated worker*. O modelo antigo, *in-process*, saiu de suporte em 10 de novembro de 2026, e só ia até o .NET 8. Se um tutorial usa `[FunctionName]`, é do antigo.

```bash terminal
func init Loja --worker-runtime dotnet-isolated --target-framework net10.0
func new --name AoPagar --template "ServiceBusQueueTrigger"
func start
```

## AWS Lambda

Um arquivo só, com o .NET 10, disponível lá desde janeiro de 2026:

```csharp trecho
public class AoPagar
{
    public async Task<SQSBatchResponse> Rodar(SQSEvent lote, ILambdaContext contexto)
    {
        var falhas = new List<SQSBatchResponse.BatchItemFailure>();
        foreach (var m in lote.Records)
        {
            try { await MandarAsync(JsonSerializer.Deserialize<PedidoPago>(m.Body)!); }
            catch (Exception e)
            {
                contexto.Logger.LogError(e.Message);
                falhas.Add(new() { ItemIdentifier = m.MessageId });      // só esta volta para a fila
            }
        }
        return new(falhas);
    }
}
```

```bash terminal
dotnet tool install -g Amazon.Lambda.Tools
dotnet lambda deploy-function AoPagar --function-runtime dotnet10
```

## Uma API inteira no Lambda

Com `Amazon.Lambda.AspNetCoreServer.Hosting`, a sua API comum vai sem mudar as rotas:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddAWSLambdaHosting(LambdaEventSource.HttpApi);
var app = builder.Build();
app.MapGet("/", () => "a mesma API, aqui e no Lambda");
app.Run();
```

```bash
curl -s localhost:5000
```

```text na sua máquina
a mesma API, aqui e no Lambda
```

Fora do Lambda, aquela linha **não faz nada**, e a API roda como sempre. É também o jeito de ir embora de lá, se um dia quiser.

## A partida fria

Depois de um tempo sem trabalho, a próxima chamada precisa **ligar tudo**. Com .NET, são algumas centenas de milissegundos, ou mais, com muitas bibliotecas.

| Remédio | Como |
| --- | --- |
| Menos coisa na partida | Nada de ler o banco ao ligar |
| [Native AOT](/conceitos/native-aot-em-uma-api-no-dotnet) | O maior ganho, com restrições |
| SnapStart, no Lambda | Uma foto do programa já ligado |
| Cópias sempre prontas | Pago, nos dois |

Para uma **fila**, ninguém percebe. Para uma tela esperando resposta, percebe.

## As regras da casa

- **Nada na memória**. A próxima chamada pode cair em outra cópia.
- **Tempo máximo**. No Lambda, 15 minutos.
- **Repete**. A mesma mensagem pode vir duas vezes: a função precisa aguentar.
- **Conexões**. Mil funções ao mesmo tempo abrem mil conexões no Postgres. Use um intermediário, como o RDS Proxy.

## Quando usar

```ramos
Como é o trabalho?
Chega de vez em quando, ou em ondas -> Serverless
Reage a um evento: arquivo, fila, horário -> Serverless
Tráfego constante o dia todo -> Uma API comum sai mais barata
Precisa de conexão aberta, como SignalR -> Uma API comum
```

> [!nao] O plano muda tudo
>
> No Azure, o plano **Flex Consumption** é o atual para pagar por uso. O comum do App Service deixa a função ligada o tempo todo, sem partida fria, e cobra por isso.

> [!atencao] A conta do laço infinito
>
> Uma função que grava um arquivo na **mesma pasta** que a dispara chama a si mesma, para sempre. Escreva em outro lugar, limite as cópias simultâneas e ligue o alerta de gasto.
