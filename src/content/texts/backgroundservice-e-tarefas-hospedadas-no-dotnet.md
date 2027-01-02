> [!definicao]
>
> Um **`BackgroundService`** é uma classe que o ASP.NET liga **junto com a API** e que trabalha sem ninguém pedir: limpar cestos vencidos, ler uma fila, mandar lembretes. Ela vive enquanto o programa viver.

> [!analogia] O zelador do prédio
>
> O porteiro atende quem chega. O **zelador** não atende ninguém: de hora em hora, dá a volta, troca lâmpada, rega planta. Se ele escorregar em um balde e **ninguém o socorrer**, hoje em dia o prédio inteiro fecha. E se o prédio tem três blocos iguais, são três zeladores, cada um achando que as plantas são dele.

```animacao
zelador-do-predio-cs
```

## Uma volta a cada tanto

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders().AddSimpleConsole(o => o.SingleLine = true);
builder.Logging.AddFilter("Microsoft", LogLevel.Warning);
builder.Services.AddScoped<Cestos>();
builder.Services.AddHostedService<LimparVencidos>();
var app = builder.Build();
app.MapGet("/", () => "aberta");
app.Run();

class LimparVencidos(IServiceScopeFactory escopos, ILogger<LimparVencidos> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken parar)
    {
        using var relogio = new PeriodicTimer(TimeSpan.FromMilliseconds(200));   // na vida real, de hora em hora
        while (await relogio.WaitForNextTickAsync(parar))
        {
            try
            {
                await using var escopo = escopos.CreateAsyncScope();             // um DbContext novo a cada volta
                var quantos = await escopo.ServiceProvider.GetRequiredService<Cestos>().LimparAsync(parar);
                log.LogInformation("{Quantos} cestos limpos", quantos);
            }
            catch (Exception erro) when (erro is not OperationCanceledException)
            {
                log.LogError("volta perdida: {Motivo}", erro.Message);           // anota, e tenta na próxima
            }
        }
    }
}

class Cestos
{
    static int volta;
    public Task<int> LimparAsync(CancellationToken c) =>
        ++volta == 2 ? throw new TimeoutException("banco não respondeu") : Task.FromResult(volta);
}
```

```bash
curl -s localhost:5000; echo; sleep 0.8
```

```text log da API
info: LimparVencidos[0] 1 cestos limpos
fail: LimparVencidos[0] volta perdida: banco não respondeu
info: LimparVencidos[0] 3 cestos limpos
```

A segunda volta falhou, e a terceira aconteceu. A API respondeu o tempo todo.

## Três erros que todo mundo comete

**1. Pedir o `DbContext` no construtor.** O serviço vive para sempre, e o `DbContext` deveria durar uma volta. O contêiner até recusa, com a mensagem *Cannot consume scoped service*. Por isso o `IServiceScopeFactory`.

**2. Deixar a exceção escapar.** Desde o .NET 6, uma exceção que sai do `ExecuteAsync` **desliga o programa**. É de propósito: melhor cair e ser notado do que parar de limpar em silêncio. Por isso o `try` fica **dentro** do laço.

**3. Trabalho pesado antes do primeiro `await`.** Até o .NET 9, isso atrasava a subida da API. No .NET 10, o `ExecuteAsync` inteiro já roda em segundo plano.

## O PeriodicTimer

Ele não encavala: se uma volta demorar mais do que o intervalo, a próxima espera. Com um `Timer` antigo, duas voltas rodariam ao mesmo tempo.

Para "todo dia às três", a biblioteca **Cronos** calcula o próximo horário a partir de uma expressão como `0 3 * * *`. Ou use [Hangfire ou Quartz](/conceitos/hangfire-e-quartz-net).

## Três cópias, três zeladores

Na nuvem, a API costuma rodar em várias cópias, e **todas** terão o serviço.

```ramos
A tarefa pode rodar em todas ao mesmo tempo?
Pode: limpar cache local -> Nada a fazer
Pode, se dividirem o trabalho -> FOR UPDATE SKIP LOCKED no banco
Não pode: mandar o relatório -> Um agendador com trava, ou pg_try_advisory_lock
```

## Junto da API ou separado?

Junto, é uma publicação só, e o trabalho disputa processador com quem está navegando. Separado, com `dotnet new worker`, é outro programa, com o **mesmo** `BackgroundService` e os mesmos casos de uso. Comece junto, e separe quando um atrapalhar o outro.

> [!nao] Hospedagem que dorme
>
> Em planos que desligam a aplicação sem visitas, o zelador dorme junto. Tarefas com hora certa precisam de um plano sempre ligado ou de um agendador de fora.

> [!atencao] Como saber se ele está vivo?
>
> A API responde, e o zelador pode estar preso há dois dias. Guarde a hora da última volta e exponha no [health check](/conceitos/health-checks-no-aspnet).
