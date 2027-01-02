> [!definicao]
>
> Um **health check** é um endereço da API que responde **"estou bem"** ou **"não estou"**. Quem pergunta é o balanceador ou o Kubernetes, a cada poucos segundos. Conforme a resposta, ele manda clientes, para de mandar, ou **reinicia** o programa.

> [!analogia] Acordado e pronto
>
> O caixa chegou. Está **acordado**? Está. Está **pronto** para atender? Ainda não: falta o troco. O gerente esperto o deixa quieto, e manda a fila para outro caixa. O gerente ruim **demite** quem está sem troco, contrata outro, que também chega sem troco, e demite de novo.

```animacao
acordado-e-pronto-cs
```

## Duas perguntas

| | Vivo | Pronto |
| --- | --- | --- |
| Pergunta | O programa travou? | Pode atender agora? |
| Olha | Só ele mesmo | Banco, fila, aquecimento |
| Se falhar | **Reinicia** | Para de receber clientes |

```csharp Program.cs
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<Banco>();
builder.Services.AddHealthChecks()
    .AddCheck<BancoResponde>("banco", tags: ["pronto"], timeout: TimeSpan.FromMilliseconds(300));

var app = builder.Build();
app.MapHealthChecks("/vivo", new() { Predicate = _ => false });                       // não confere nada: respondeu, está vivo
app.MapHealthChecks("/pronto", new() { Predicate = c => c.Tags.Contains("pronto"), ResponseWriter = EmJson });

app.MapPost("/quebrar-banco", (Banco b) => { b.NoAr = false; return Results.NoContent(); });   // só para a aula
app.Run();

static Task EmJson(HttpContext http, HealthReport r) => http.Response.WriteAsJsonAsync(new
{
    estado = r.Status.ToString(),
    itens = r.Entries.ToDictionary(e => e.Key, e => new { estado = e.Value.Status.ToString(), motivo = e.Value.Description })
});

class BancoResponde(Banco banco) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext contexto, CancellationToken parar = default)
    {
        await banco.PerguntarAsync(parar);                       // na vida real: SELECT 1
        return HealthCheckResult.Healthy();
    }
}

class Banco
{
    public bool NoAr = true;
    public Task PerguntarAsync(CancellationToken parar) => NoAr ? Task.CompletedTask : Task.Delay(Timeout.Infinite, parar);
}
```

```bash
ver() { curl -s -w '  %{http_code} em %{time_total}s\n' localhost:5000/$1; }
ver vivo; ver pronto
curl -s -X POST localhost:5000/quebrar-banco; echo "--- o banco caiu"
ver vivo; ver pronto
```

```text saída
Healthy  200 em 0.049099s
{"estado":"Healthy","itens":{"banco":{"estado":"Healthy","motivo":null}}}  200 em 0.022980s
--- o banco caiu
Healthy  200 em 0.000525s
{"estado":"Unhealthy","itens":{"banco":{"estado":"Unhealthy","motivo":"A timeout occurred while running check."}}}  503 em 0.303061s
```

O banco caiu, e a API continua **viva**. Reiniciá-la não conserta o banco. Ela só avisa que não está **pronta**, e a fila vai para outro lugar.

E repare no **prazo**: sem os 300 ms, a pergunta ficaria pendurada, e o próprio health check viraria mais um problema.

## Com banco de verdade

```csharp trecho
builder.Services.AddHealthChecks().AddDbContextCheck<LojaDb>("banco", tags: ["pronto"]);
```

O pacote `Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore` traz isso. Para Redis, RabbitMQ e outros, há a coleção `AspNetCore.HealthChecks.*`, mantida pela comunidade.

## No Kubernetes

```yaml trecho
startupProbe:   { httpGet: { path: /vivo,   port: 8080 }, failureThreshold: 30, periodSeconds: 2 }
livenessProbe:  { httpGet: { path: /vivo,   port: 8080 }, periodSeconds: 10 }
readinessProbe: { httpGet: { path: /pronto, port: 8080 }, periodSeconds: 5 }
```

## O erro que derruba tudo

Pôr o banco no **vivo**. O banco engasga dez segundos. Todas as cópias respondem "não estou bem", **ao mesmo tempo**, e o Kubernetes reinicia **todas**. Elas voltam juntas, abrem centenas de conexões de uma vez, e o banco, que já ia se recuperar, cai de novo.

Cuidado parecido com o **pronto**: se um serviço **opcional** cair, a loja não precisa parar. Devolva `Degraded`, que ainda responde 200.

> [!nao] Não conte para todos
>
> O motivo de uma falha mostra nomes de servidores e versões. Deixe `/vivo` e `/pronto` só na rede interna, com `RequireHost("*:8081")` ou com autorização.

> [!atencao] Aquecer antes
>
> O primeiro pedido costuma ser o mais lento: conexões, cache, compilação. Faça um aquecimento na partida, e só então responda **pronto**. Ninguém pega a máquina fria.
