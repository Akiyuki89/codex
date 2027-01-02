> [!definicao]
>
> Uma **métrica** é um número que o programa vai somando: quantos pedidos, quantos erros, quanto demorou. O .NET já traz as ferramentas em `System.Diagnostics.Metrics`. Um sistema como o [Prometheus](/conceitos/opentelemetry-com-prometheus) recolhe os números e desenha o gráfico.

> [!analogia] O painel do carro
>
> O painel não conta a história da viagem. Mostra **quatro números**, agora: velocidade, combustível, temperatura, quilometragem. Você bate o olho e sabe se está tudo bem. Acendeu a luz vermelha? Aí, sim, abre o capô e lê os detalhes. Log é o capô. Métrica é o painel.

```animacao
painel-do-carro-cs
```

## Os quatro medidores

| Medidor | Faz | Na lavanderia |
| --- | --- | --- |
| `Counter` | Só soma | Pedidos abertos |
| `UpDownCounter` | Soma e diminui | Cestos na fila |
| `Histogram` | Guarda a distribuição | Peso de cada cesto |
| `ObservableGauge` | Lê um valor quando perguntam | Temperatura da caldeira |

## Criar e publicar

```csharp Program.cs
using System.Diagnostics.Metrics;
using OpenTelemetry.Metrics;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<MedidasDaLoja>();
builder.Services.AddOpenTelemetry().WithMetrics(m => m
    .AddMeter("Lavanderia", "Microsoft.AspNetCore.Hosting")
    .AddView("lavanderia.cesto.peso", new ExplicitBucketHistogramConfiguration { Boundaries = [2, 5, 10, 20] })
    .AddPrometheusExporter());

var app = builder.Build();
app.MapPost("/pedidos", (string servico, double quilos, MedidasDaLoja medidas) =>
{
    medidas.PedidoAberto(servico, quilos);
    return Results.NoContent();
});
app.MapPrometheusScrapingEndpoint("/metrics");
app.Run();

class MedidasDaLoja
{
    readonly Counter<int> pedidos;
    readonly Histogram<double> peso;

    public MedidasDaLoja(IMeterFactory fabrica)
    {
        var medidor = fabrica.Create("Lavanderia");
        pedidos = medidor.CreateCounter<int>("lavanderia.pedidos", "{pedido}", "Pedidos abertos");
        peso = medidor.CreateHistogram<double>("lavanderia.cesto.peso", "kg", "Peso do cesto");
    }

    public void PedidoAberto(string servico, double quilos)
    {
        pedidos.Add(1, new KeyValuePair<string, object?>("servico", servico));
        peso.Record(quilos);
    }
}
```

```bash
for p in "lavar 3" "lavar 8" "passar 4" "lavar 30"; do
  set -- $p; curl -s -X POST "localhost:5000/pedidos?servico=$1&quilos=$2"
done
curl -s localhost:5000/metrics | grep -E '^lavanderia'
echo "as da casa:"
curl -s localhost:5000/metrics | grep '^http_server_request_duration_seconds_count'
```

```text saída
lavanderia_cesto_peso_kg_bucket{le="2"} 0
lavanderia_cesto_peso_kg_bucket{le="5"} 2
lavanderia_cesto_peso_kg_bucket{le="10"} 3
lavanderia_cesto_peso_kg_bucket{le="20"} 3
lavanderia_cesto_peso_kg_bucket{le="+Inf"} 4
lavanderia_cesto_peso_kg_sum{} 45
lavanderia_cesto_peso_kg_count{} 4
lavanderia_pedidos_total{servico="lavar"} 3
lavanderia_pedidos_total{servico="passar"} 1
as da casa:
http_server_request_duration_seconds_count{http_request_method="POST",http_response_status_code="204",http_route="/pedidos"} 4
```

O histograma guarda **faixas acumuladas**: `le="5"` conta os cestos de até 5 quilos, `le="10"` conta os de até 10, e assim por diante. Com elas, o Prometheus responde "95% dos cestos pesam até quanto?". A média esconderia o cesto de 30.

E a última linha veio **de graça**: o ASP.NET já mede a duração de cada rota.

## O perigo das etiquetas

Cada combinação de etiquetas vira uma **série** guardada na memória do Prometheus.

| Etiqueta | Valores possíveis | Pode? |
| --- | --- | --- |
| `servico` | 4 | ✔ |
| `status` | 5 | ✔ |
| `cliente_id` | 90 mil | ✘ derruba o Prometheus |
| `caminho` com o número do pedido | Sem fim | ✘ |

Quer saber **qual** cliente? Isso é trabalho do log ou do rastro.

## O que medir primeiro

Comece pelos [quatro sinais](/conceitos/quatro-sinais-de-ouro): quantos pedidos, quantos erros, quanto demora, quão cheio está. Depois, **um ou dois números do negócio**: pedidos fechados por minuto. Esse último é o que avisa quando tudo parece saudável e ninguém está conseguindo comprar.

## Testar

O pacote `Microsoft.Extensions.Diagnostics.Testing` traz o `MetricCollector`, que guarda o que foi medido para o teste conferir. Vale para métrica que dispara alerta: se alguém a apagar sem querer, ninguém é avisado de nada.

> [!nao] Exportador em beta
>
> O pacote que abre o `/metrics` ainda leva o selo de prévia em janeiro de 2027. O caminho estável é **enviar** por OTLP, com `UseOtlpExporter()`, para um coletor ou direto ao Prometheus 3, que aceita esse formato.

> [!atencao] Não abra o /metrics para a rua
>
> Ele conta rotas, volumes e versões. Ponha em uma porta interna, com `RequireHost`, ou atrás da rede da empresa.
