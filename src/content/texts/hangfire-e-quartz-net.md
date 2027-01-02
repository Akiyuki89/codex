> [!definicao]
>
> Um `BackgroundService` esquece tudo quando o programa reinicia. Um **agendador** guarda as tarefas **no banco**: "daqui a dois dias, lembre a Ana", "todo dia às três, feche o caixa". Se o servidor cair, a tarefa continua lá. **Hangfire** e **Quartz.NET** são os dois mais usados.

> [!analogia] O caderno de recados
>
> O zelador com boa memória é ótimo até ficar doente: **os recados estavam na cabeça dele**. Um caderno na portaria resolve. Qualquer um lê, faz e risca. Não deu certo? Escreve "tentar amanhã". E quem chega de manhã vê na primeira página o que ficou pendente.

```animacao
caderno-de-recados-cs
```

## Hangfire

```csharp Program.cs
using Hangfire;
using Hangfire.InMemory;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddHangfire(c => c.UseInMemoryStorage());   // em produção: Hangfire.PostgreSql
builder.Services.AddHangfireServer(o => o.SchedulePollingInterval = TimeSpan.FromMilliseconds(200));
builder.Services.AddScoped<Lembretes>();
var app = builder.Build();

app.MapPost("/pedidos/{id:int}/pronto", (int id, IBackgroundJobClient agenda) =>
{
    agenda.Enqueue<Lembretes>(l => l.Avisar(id));                                       // assim que der
    agenda.Schedule<Lembretes>(l => l.Cobrar(id), TimeSpan.FromSeconds(1));             // na vida real: três dias
    return Results.Accepted();
});

app.Services.GetRequiredService<IRecurringJobManager>().AddOrUpdate<Lembretes>(
    "fechar-caixa", l => l.FecharCaixa(), "0 22 * * 1-6", new RecurringJobOptions { TimeZone = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo") });

app.Run();

public class Lembretes
{
    static int vezes;

    [AutomaticRetry(Attempts = 3, DelaysInSeconds = [1])]
    public void Avisar(int id)
    {
        if (++vezes == 1) { Console.WriteLine($"aviso {id}: operadora fora"); throw new TimeoutException(); }
        Console.WriteLine($"aviso {id}: enviado na tentativa {vezes}");
    }
    public void Cobrar(int id) => Console.WriteLine($"pedido {id}: ainda está aqui, venha buscar");
    public void FecharCaixa() => Console.WriteLine("caixa fechado");
}
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:5000/pedidos/7/pronto; sleep 4
```

```text o que a API escreveu
aviso 7: enviado na tentativa 2
aviso 7: operadora fora
pedido 7: ainda está aqui, venha buscar
```

A chamada `l => l.Avisar(id)` **não roda** ali. O Hangfire lê a expressão e grava no banco "classe Lembretes, método Avisar, com 7". Por isso os parâmetros devem ser pequenos: mande o **Id**, e não o pedido inteiro.

## O painel

`app.MapHangfireDashboard("/tarefas")` mostra filas, falhas e um botão de repetir. Por padrão, só aceita acesso da **própria máquina**. Para abrir, exija login:

```csharp trecho
app.MapHangfireDashboardWithAuthorizationPolicy("gerente", "/tarefas");
```

## Quartz.NET

Ele pensa em duas peças: o **trabalho** e o **gatilho**.

```csharp trecho
builder.Services.AddQuartz(q => q.ScheduleJob<FecharCaixa>(g => g
    .WithIdentity("fechar-caixa")
    .WithCronSchedule("0 0 22 ? * MON-SAT", x => x.InTimeZone(saoPaulo))));
builder.Services.AddQuartzHostedService(o => o.WaitForJobsToComplete = true);

[DisallowConcurrentExecution]
class FecharCaixa(Caixa caixa) : IJob
{
    public Task Execute(IJobExecutionContext c) => caixa.FecharAsync(c.CancellationToken);
}
```

Note que o cron do Quartz tem **segundos** na frente: seis campos, e não cinco.

## Qual dos dois

| | Hangfire | Quartz.NET |
| --- | --- | --- |
| Brilha em | "Faça isto depois" com painel | Calendários: feriados, intervalos, último dia útil |
| Novas tentativas | Automáticas | Você escreve |
| Painel | Incluído | À parte |
| Licença | LGPL, com versão paga para recursos extras | Apache 2.0 |

Os dois funcionam com várias cópias da API: o banco garante que **uma** pegue cada tarefa.

## Cuidados

- A tarefa pode rodar **de novo**. Precisa ser [idempotente](/conceitos/consumidor-idempotente-em-csharp).
- Escreva o **fuso**. Sem ele, "às 22h" é em UTC: 19h em São Paulo.
- Renomeou a classe ou o método? As tarefas já gravadas procuram o nome **antigo**, e falham.
- Agendar e salvar o pedido são dois passos. Se um falhar… é o problema da [outbox](/conceitos/outbox-em-csharp) outra vez.

> [!nao] E o cron do Linux ou do Kubernetes?
>
> Para "rode este programa às três", eles servem muito bem, e nada precisa ficar ligado. O agendador ganha quando as tarefas nascem **da aplicação**, uma por pedido.

> [!atencao] Horário redondo
>
> Todo mundo agenda para a meia-noite em ponto. Ponha 00h17, e fuja do congestionamento no banco e nos serviços de fora.
