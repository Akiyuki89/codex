> [!definicao]
>
> O **painel** do Aspire é uma página que abre sozinha quando você liga tudo. Mostra cada pedaço, se está bem, o que ele escreveu, e o **caminho de cada pedido** entre eles. Tudo vem do [OpenTelemetry](/conceitos/rastreamento-com-opentelemetry-no-dotnet).

> [!analogia] A sala de câmeras
>
> Antes, para saber por que a fila parou, o gerente **corria** de sala em sala. Agora, há uma parede com todas as câmeras. Ele vê a fila parada na câmera 1, e a impressora sem papel na câmera 4. E as gravações mostram **o que houve antes**.

```animacao
sala-de-cameras-cs
```

## Um erro de propósito

O serviço de preços quebra quando a peça é um casaco. A API, na frente, só sabe dizer "deu erro".

```csharp apphost.cs
#:package Aspire.Hosting.AppHost@17.0.2
#:package Aspire.Hosting.Dotnet@17.0.2

var app = DistributedApplication.CreateBuilder(args);
var precos = app.AddDotnetProject("precos", "./precos.cs").WithHttpEndpoint(port: 5081);
app.AddDotnetProject("api", "./api.cs").WithHttpEndpoint(port: 5080).WithReference(precos).WaitFor(precos);
app.Build().Run();
```

```csharp precos.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
#:package OpenTelemetry.Extensions.Hosting@1.22.0
#:package OpenTelemetry.Instrumentation.AspNetCore@1.22.0
#:package OpenTelemetry.Exporter.OpenTelemetryProtocol@1.22.0
using OpenTelemetry;
using OpenTelemetry.Trace;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenTelemetry().WithTracing(t => t.AddAspNetCoreInstrumentation()).UseOtlpExporter();
var app = builder.Build();
app.MapGet("/precos/{peca}", (string peca, ILogger<Program> log) =>
{
    if (peca != "casaco") return Results.Ok(9.90m);
    log.LogError("sem preço cadastrado para {Peca}", peca);
    return Results.StatusCode(500);
});
app.Run();
```

```csharp api.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
#:package OpenTelemetry.Extensions.Hosting@1.22.0
#:package OpenTelemetry.Instrumentation.AspNetCore@1.22.0
#:package OpenTelemetry.Instrumentation.Http@1.22.0
#:package OpenTelemetry.Exporter.OpenTelemetryProtocol@1.22.0
using OpenTelemetry;
using OpenTelemetry.Trace;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenTelemetry().UseOtlpExporter()
    .WithTracing(t => t.AddAspNetCoreInstrumentation().AddHttpClientInstrumentation());
builder.Services.AddHttpClient();
var app = builder.Build();
var precos = Environment.GetEnvironmentVariable("services__precos__http__0");

app.MapGet("/total/{peca}", async (string peca, IHttpClientFactory clientes) =>
{
    var resposta = await clientes.CreateClient().GetAsync($"{precos}/precos/{peca}");
    return resposta.IsSuccessStatusCode ? Results.Ok(await resposta.Content.ReadAsStringAsync()) : Results.StatusCode(502);
});
app.Run();
```

```bash
curl -s -o /dev/null -w "camisa: %{http_code}\n" localhost:5080/total/camisa
curl -s -o /dev/null -w "casaco: %{http_code}\n" localhost:5080/total/casaco
sleep 6
echo; aspire otel traces
echo; echo "os registros de erro:"; aspire otel logs --severity Error
```

```text saída
camisa: 200
casaco: 502

Timestamp     Name                            Spans  Duration  Status
------------  ------------------------------  -----  --------  ------
19:45:40.872  api: GET /total/{peca} 7825030  3      0.16s     OK
19:45:41.032  api: GET /total/{peca} 7794766  3      3.66ms    ERR
Showing 2 of 2 traces

os registros de erro:
19:45:41.034 FAIL precos sem preço cadastrado para {Peca}
```

Cada rastro tem três etapas: o pedido que chegou na API, a chamada que saiu, e o pedido que chegou nos preços. Abrindo o que falhou:

```bash
curl -s -o /dev/null localhost:5080/total/casaco; sleep 6
aspire otel spans | tail -3
```

```text saída
19:46:01.869 ERR    0.14s api: GET /total/{peca} 34b6972
19:46:01.918 ERR  82.37ms api: GET dc844da
19:46:01.954 ERR  45.05ms precos: GET /precos/{peca} 523259a
```

O erro nasceu em **precos**. Ninguém precisou abrir três terminais.

## O que há no painel

| Página | Mostra |
| --- | --- |
| **Resources** | Os pedaços, o estado, e botões para parar e reiniciar |
| **Console** | O que cada um escreve na tela |
| **Structured** | Os registros com campos, com filtro |
| **Traces** | O caminho de cada pedido, desenhado |
| **Metrics** | Os gráficos dos medidores |

Nos registros, um clique leva ao **rastro** daquele pedido. E do rastro, aos registros.

## Duas metades de uma integração

| | Pacote | Onde |
| --- | --- | --- |
| Hospedagem | `Aspire.Hosting.PostgreSQL` | No AppHost: liga o container |
| Cliente | `Aspire.Npgsql` | Na API: conecta |

```csharp trecho de Program.cs
builder.AddNpgsqlDataSource("lavanderia");     // o mesmo nome do AppHost
```

A metade do cliente é **opcional**, e traz repetição, health check e rastros já ligados. Prefere o pacote comum? Leia o texto de conexão, e use do seu jeito.

## O painel sem o resto

Ele também vive sozinho, em um container. Qualquer programa que fale OpenTelemetry, em qualquer linguagem, pode mandar dados:

```bash terminal
docker run --rm -p 127.0.0.1:18888:18888 -p 127.0.0.1:4317:18889 mcr.microsoft.com/dotnet/aspire-dashboard
```

## Não é para produção

O painel guarda tudo na **memória**, e perde ao reiniciar. Não tem histórico nem alertas. Em produção, a API manda os mesmos dados para outro destino, como Grafana, Azure Monitor ou Datadog. Só muda a variável `OTEL_EXPORTER_OTLP_ENDPOINT`.

> [!nao] Assistentes de código
>
> O `aspire` oferece um servidor **MCP**: uma ferramenta de IA no seu editor consegue ler estado, registros e rastros para ajudar na investigação. Ela verá o que aparece nos logs, então a regra de não registrar segredos vale em dobro.

> [!atencao] A chave do painel
>
> O endereço vem com um código de entrada, que muda a cada partida. Não o desligue para "facilitar" em um computador dividido: o painel mostra variáveis de ambiente, e há senhas ali.
