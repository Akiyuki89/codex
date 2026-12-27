> [!definicao]
>
> O **OpenTelemetry** é o padrão aberto para programas contarem o que estão fazendo. Um ***trace*** mostra o caminho de **um** pedido. As **métricas** mostram os **números** de todos.

> [!analogia] O pacote com código de rastreio
>
> O pacote sai do Recife com um **código**. Em cada parada, alguém bipa: “chegou 10h, saiu 10h20”. Com o código, você vê a viagem inteira e descobre que ele ficou parado em Salvador. Se uma parada esquece de **passar o código adiante**, dali em diante o pacote é um desconhecido.

```animacao
codigo-de-rastreio-go
```

## As palavras

| Palavra | É |
| --- | --- |
| *Trace* | A viagem toda. Tem um código |
| *Span* | Um trecho, com começo, fim e nome |
| *Atributo* | Uma etiqueta no trecho: `pedido.id=42` |
| *Propagação* | Mandar o código ao próximo, num cabeçalho HTTP |
| *Exportador* | Quem envia tudo isso a um painel |

## Dois serviços, uma viagem

A `loja` chama o `estoque`. Aqui os dois rodam no mesmo programa, e um exportador de memória guarda os trechos para podermos ver:

```go main.go
package main

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"

	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/propagation"
	"go.opentelemetry.io/otel/sdk/trace"
	"go.opentelemetry.io/otel/sdk/trace/tracetest"
)

func main() {
	memoria := tracetest.NewInMemoryExporter()
	tp := trace.NewTracerProvider(trace.WithSyncer(memoria))
	defer tp.Shutdown(context.Background())
	otel.SetTracerProvider(tp)
	otel.SetTextMapPropagator(propagation.TraceContext{}) // passa o código adiante

	tracer := otel.Tracer("exemplo")

	estoque := httptest.NewServer(otelhttp.NewHandler(
		http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			_, span := tracer.Start(r.Context(), "consultar banco")
			defer span.End()
			span.SetAttributes(attribute.String("peca", "parafuso"))
		}), "estoque"))
	defer estoque.Close()

	cliente := &http.Client{Transport: otelhttp.NewTransport(http.DefaultTransport)}

	ctx, span := tracer.Start(context.Background(), "fechar pedido")
	req, _ := http.NewRequestWithContext(ctx, "GET", estoque.URL, nil)
	if resp, err := cliente.Do(req); err == nil {
		resp.Body.Close()
	}
	span.End()

	mostrar(memoria.GetSpans())
}

func mostrar(spans tracetest.SpanStubs) {
	filhos := map[string][]tracetest.SpanStub{}
	viagens := map[string]bool{}
	for _, s := range spans {
		pai := s.Parent.SpanID().String()
		filhos[pai] = append(filhos[pai], s)
		viagens[s.SpanContext.TraceID().String()] = true
	}
	var descer func(pai, recuo string)
	descer = func(pai, recuo string) {
		for _, s := range filhos[pai] {
			fmt.Println(recuo + s.Name)
			descer(s.SpanContext.SpanID().String(), recuo+"  ")
		}
	}
	descer("0000000000000000", "")
	fmt.Println("viagens:", len(viagens))
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
fechar pedido
  GET
    GET
      consultar banco
viagens: 1
```

**Uma** viagem só, atravessando os dois serviços. O `otelhttp` pôs o código no cabeçalho `traceparent` de um lado e leu do outro.

## O fio é o context

Repare no `ctx` que sai do `tracer.Start` e entra no pedido. É [ele](/conceitos/context-no-go) que carrega o código. Se uma função no meio do caminho usar `context.Background()`, a viagem se parte em duas.

## Contar

```go
package main

import (
	"context"
	"fmt"
	"log"

	"go.opentelemetry.io/otel/attribute"
	otelmetric "go.opentelemetry.io/otel/metric"
	"go.opentelemetry.io/otel/sdk/metric"
	"go.opentelemetry.io/otel/sdk/metric/metricdata"
)

func main() {
	ctx := context.Background()
	leitor := metric.NewManualReader() // em produção: o exportador
	medidor := metric.NewMeterProvider(metric.WithReader(leitor)).Meter("loja")

	pedidos, err := medidor.Int64Counter("pedidos_total")
	if err != nil {
		log.Fatal(err)
	}
	pix := otelmetric.WithAttributes(attribute.String("pagamento", "pix"))
	pedidos.Add(ctx, 1, pix)
	pedidos.Add(ctx, 2, pix)

	var dados metricdata.ResourceMetrics
	if err := leitor.Collect(ctx, &dados); err != nil {
		log.Fatal(err)
	}
	soma := dados.ScopeMetrics[0].Metrics[0].Data.(metricdata.Sum[int64])
	fmt.Println("pedidos no pix:", soma.DataPoints[0].Value)
}
```

```text
pedidos no pix: 3
```

> [!nao] Etiqueta com valor infinito
>
> `pagamento` tem uns cinco valores. `cliente_id` tem um milhão, e cada um cria uma série nova, que o painel precisa guardar. Dado único vai no **trace**, e não na métrica.

## Em produção

**O caminho dos dados**

```fluxo
Seu programa, com o exportador OTLP
Coletor do OpenTelemetry
Jaeger ou Tempo para traces, Prometheus para métricas
Grafana, para ver
```

Troque o exportador de memória pelo `otlptracegrpc`, e o `WithSyncer` por `WithBatcher`, que envia em lotes. O endereço vem da variável `OTEL_EXPORTER_OTLP_ENDPOINT`. O nome do serviço, de `OTEL_SERVICE_NAME`. Só precisa de números e gráficos? Veja [Prometheus](/conceitos/prometheus-em-go).

> [!sim] O número da viagem no registro
>
> Acrescente o `trace_id` em cada linha do [slog](/conceitos/slog-no-go). Do painel de erros, você pula para a viagem exata daquele pedido.

> [!atencao] Comece pelas bordas
>
> HTTP, gRPC e banco já têm instrumentação pronta. Só com ela, você enxerga uns 80% do caminho. Crie spans seus depois, onde aparecer um buraco sem explicação.
