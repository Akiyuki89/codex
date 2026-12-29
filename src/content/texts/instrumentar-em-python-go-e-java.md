> [!definicao]
>
> Cada linguagem tem uma **biblioteca cliente** oficial do Prometheus. Os nomes mudam um pouco, mas as peças são as mesmas: criar a métrica, somar ou observar, e mostrar a página `/metrics`.

> [!analogia] A mesma receita em três cozinhas
>
> Fogão a lenha, a gás ou elétrico: o **bolo é o mesmo**. Muda onde fica o botão. Se cada cozinha inventar o próprio nome para “farinha”, porém, ninguém consegue somar a compra do mês.

```animacao
tres-cozinhas-uma-receita
```

## Python

```py api.py
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from prometheus_client import Histogram, start_http_server

DURACAO = Histogram(
    "http_request_duration_seconds", "Duração das requisições.",
    ["rota", "status"], buckets=[.01, .05, .1, .3, 1, 3])

class API(BaseHTTPRequestHandler):
    def log_message(self, *args): pass

    def do_GET(self):
        inicio = time.perf_counter()
        ok = self.path == "/cardapio"
        self.send_response(200 if ok else 404)
        self.end_headers()
        self.wfile.write(b"calabresa\n" if ok else b"")
        rota, status = (self.path, 200) if ok else ("outra", 404)
        DURACAO.labels(rota, status).observe(time.perf_counter() - inicio)

start_http_server(9101)
ThreadingHTTPServer(("", 8001), API).serve_forever()
```

```bash
pip install prometheus-client
```

**A pegadinha:** servidores como o Gunicorn ligam **vários processos**, cada um com os seus contadores. Defina a variável `PROMETHEUS_MULTIPROC_DIR`, e a biblioteca passa a somar todos por meio de arquivos. Nesse modo, as métricas do próprio processo deixam de aparecer.

## Go

```go main.go
package main

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

var duracao = promauto.NewHistogramVec(prometheus.HistogramOpts{
	Name:    "http_request_duration_seconds",
	Help:    "Duração das requisições.",
	Buckets: []float64{.01, .05, .1, .3, 1, 3},
}, []string{"rota", "status"})

func medir(rota string, f func(http.ResponseWriter, *http.Request) int) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		inicio := time.Now()
		status := f(w, r)
		duracao.WithLabelValues(rota, strconv.Itoa(status)).Observe(time.Since(inicio).Seconds())
	}
}

func main() {
	go http.ListenAndServe(":9102", promhttp.Handler())

	http.HandleFunc("GET /cardapio", medir("/cardapio", func(w http.ResponseWriter, r *http.Request) int {
		fmt.Fprintln(w, "calabresa")
		return http.StatusOK
	}))
	http.ListenAndServe(":8002", nil)
}
```

O `promauto` cria **e** registra a métrica. Sem ele, esquecer o registro é o erro clássico: o contador soma, e ninguém vê.

O Go traz de graça as `go_goroutines`, a memória e o tempo de coleta de lixo. Goroutines que só crescem indicam vazamento.

## Java

```java Api.java
import com.sun.net.httpserver.HttpServer;
import io.prometheus.metrics.core.metrics.Histogram;
import io.prometheus.metrics.exporter.httpserver.HTTPServer;
import io.prometheus.metrics.instrumentation.jvm.JvmMetrics;
import java.net.InetSocketAddress;

void main() throws Exception {
    JvmMetrics.builder().register();

    var duracao = Histogram.builder()
        .name("http_request_duration_seconds").help("Duração das requisições.")
        .labelNames("rota", "status")
        .classicUpperBounds(.01, .05, .1, .3, 1, 3)
        .register();

    var api = HttpServer.create(new InetSocketAddress(8003), 0);
    api.createContext("/cardapio", troca -> {
        var inicio = System.nanoTime();
        var corpo = "calabresa\n".getBytes();
        troca.sendResponseHeaders(200, corpo.length);
        troca.getResponseBody().write(corpo);
        troca.close();
        duracao.labelValues("/cardapio", "200").observe((System.nanoTime() - inicio) / 1e9);
    });
    api.start();
    HTTPServer.builder().port(9103).buildAndStart();
}
```

Com **Spring Boot**, não use esta biblioteca direto. O Spring já mede tudo com o [Micrometer](/conceitos/metricas-com-micrometer) e entrega em `/actuator/prometheus`. Basta acrescentar a dependência `micrometer-registry-prometheus`.

A biblioteca de Java já emite **histogramas nativos** junto com o formato comum. A de Go também, com a opção `NativeHistogramBucketFactor`.

## As três ao mesmo tempo

Três programas, uma métrica. Depois de alguns acessos a cada um:

```text saída
9101  http_request_duration_seconds_count{rota="/cardapio",status="200"} 3.0
9102  http_request_duration_seconds_count{rota="/cardapio",status="200"} 3
9103  http_request_duration_seconds_count{rota="/cardapio",status="200"} 5
```

Como o **nome e os rótulos são iguais**, uma consulta só serve para os três. O Prometheus separa cada um pelo `job`:

```promql
sum by (job) (rate(http_request_duration_seconds_count[5m]))
```

É por isso que o padrão de nomes da casa vale mais do que a escolha da biblioteca.

## O que muda entre elas

| | Python | Go | Java |
| --- | --- | --- | --- |
| Biblioteca | `prometheus-client` | `client_golang` | `prometheus-metrics` |
| Somar 1 | `.inc()` | `.Inc()` | `.inc()` |
| Rótulos | `.labels(a, b)` | `.WithLabelValues(a, b)` | `.labelValues(a, b)` |
| Histograma nativo | não | sim | sim |
| Vários processos | modo especial | não precisa | não precisa |

E outras linguagens? Há bibliotecas para Rust, .NET, Ruby, PHP e quase todas as outras. O **OpenTelemetry** também mede e entrega ao Prometheus, com a mesma biblioteca servindo para métricas, logs e traces.

> [!nao] Criar a métrica dentro da função
>
> Ela nasceria de novo a cada pedido. Na maioria das bibliotecas, a segunda vez dá erro de nome repetido. Crie uma vez, ao ligar o programa.

> [!atencao] A ordem dos rótulos importa
>
> Em `WithLabelValues("/cardapio", "200")`, trocar a ordem não dá erro nenhum. Você só terá uma rota chamada `200`. Se forem muitos rótulos, use a forma com nomes.
