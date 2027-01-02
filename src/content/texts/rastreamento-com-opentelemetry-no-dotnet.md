> [!definicao]
>
> **Rastrear** é seguir um pedido por todas as paradas: a API, o banco, o serviço vizinho, com o **tempo** de cada uma. O **OpenTelemetry** é o padrão aberto para isso. No .NET, cada etapa é um objeto **`Activity`**, que o mundo lá fora chama de *span*.

> [!analogia] O código da encomenda
>
> O pacote sai da loja com um **código**. Em cada posto, alguém anota: chegou às 9h, saiu às 9h05. No fim, você lê o caminho inteiro, e vê na hora que ele ficou **três dias parado em um posto só**. Sem o código, cada posto jura que a culpa é do outro.

```animacao
codigo-da-encomenda-cs
```

## Ligar e criar uma etapa sua

```csharp Program.cs
using System.Diagnostics;
using OpenTelemetry;
using OpenTelemetry.Trace;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddHttpClient();
builder.Services.AddOpenTelemetry().WithTracing(t => t
    .AddAspNetCoreInstrumentation()          // cada pedido que chega
    .AddHttpClientInstrumentation()          // cada chamada que sai
    .AddSource(Loja.Nome)                    // as etapas que você criou
    .AddProcessor(new SimpleActivityExportProcessor(new NaTela())));

var app = builder.Build();
app.MapGet("/precos/{peca}", async (string peca) => { await Task.Delay(120); return 9.90m; });

app.MapPost("/pedidos", async (string peca, int quantas, IHttpClientFactory clientes, HttpRequest pedido) =>
{
    using var etapa = Loja.Etapas.StartActivity("calcular total");
    etapa?.SetTag("pedido.quantas", quantas);
    var preco = await clientes.CreateClient().GetFromJsonAsync<decimal>($"http://{pedido.Host}/precos/{peca}");
    return preco * quantas;
});
app.Run();

static class Loja
{
    public const string Nome = "Lavanderia";
    public static readonly ActivitySource Etapas = new(Nome);
}
```

```bash
curl -s -X POST "localhost:5000/pedidos?peca=camisa&quantas=3"; echo
```

```text saída
29.70
--- log da API
rastro 4ca890c980c6895447d3185f1a2a87ba
POST /pedidos                 230 ms  Server   http.response.status_code=200
  calcular total              173 ms  Internal pedido.quantas=3
    GET                       150 ms  Client   http.response.status_code=200
      GET /precos/{peca}      126 ms  Server   http.response.status_code=200
```

O `NaTela` é uma classe pequena nossa, só para mostrar o rastro aqui em texto. Na vida real, ele aparece desenhado, no painel do [Aspire](/conceitos/painel-e-integracoes-do-aspire), no Jaeger ou no Grafana Tempo.

Leia de cima para baixo: quase todo o tempo foi no preço. Não adianta otimizar a conta.

## O fio que liga dois programas

O `HttpClient` manda um cabeçalho com o código do rastro, e quem recebe continua dele:

```http o cabeçalho
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

Vale entre linguagens: um serviço em Go ou Java, com OpenTelemetry, entra no mesmo desenho. Em **fila**, o código precisa viajar dentro da mensagem, e as bibliotecas maduras já fazem isso.

## Mandar para algum lugar

```csharp trecho
builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("pedidos"))
    .WithTracing(t => t.AddAspNetCoreInstrumentation().AddHttpClientInstrumentation().AddNpgsql())
    .UseOtlpExporter();                        // para onde: variável OTEL_EXPORTER_OTLP_ENDPOINT
```

`AddNpgsql` vem do pacote `Npgsql.OpenTelemetry`. O destino fica fora do código, em uma variável de ambiente.

## Guardar tudo?

Em uma loja pequena, sim. Com muito tráfego, guarde uma **amostra**: `OTEL_TRACES_SAMPLER=parentbased_traceidratio` e `OTEL_TRACES_SAMPLER_ARG=0.1` ficam com 10%. Um coletor consegue ser mais esperto, e ficar com **todos** os que deram erro ou demoraram.

## O log entra no rastro

Um registro feito dentro de um pedido já leva o número do rastro. Você vê um erro no log, copia o código, e abre o caminho inteiro. É a ligação que mais economiza tempo em uma madrugada.

> [!nao] Por que Activity
>
> A classe existia no .NET antes do OpenTelemetry. Em vez de criar outra, o padrão adotou a que havia. Por isso `StartActivity` pode devolver **nulo**: ninguém está ouvindo. Use sempre `etapa?.`.

> [!atencao] Dados pessoais nas etiquetas
>
> O endereço completo da chamada e o texto da consulta podem ir junto. O OpenTelemetry já esconde os valores da *query string* por padrão. Não ponha nome, e-mail ou documento em `SetTag`.
