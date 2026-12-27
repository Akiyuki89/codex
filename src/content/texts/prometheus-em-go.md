> [!definicao]
>
> Uma **métrica** é um número medido ao longo do tempo: quantos pedidos, quanto demoram. O **[Prometheus](/conceitos/metricas-do-prometheus)** é o programa que passa de tempos em tempos, **anota** os números de cada serviço e desenha os gráficos.

> [!analogia] O medidor de luz
>
> Na parede de cada casa há um **relógio** que só gira para a frente. O funcionário passa, anota o número e vai embora. Uma leitura sozinha não diz nada. **Duas** dizem quanto se gastou no mês. O relógio não telefona para a companhia: ele fica ali, à vista, para quem vier ler.

```animacao
medidor-de-luz-go
```

## Medir

```go metricas.go
package main

import (
	"net/http"
	"strconv"
	"time"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

type Metricas struct {
	pedidos *prometheus.CounterVec
	demora  *prometheus.HistogramVec
	dentro  prometheus.Gauge
}

func NovasMetricas(r prometheus.Registerer) *Metricas {
	f := promauto.With(r)
	return &Metricas{
		pedidos: f.NewCounterVec(prometheus.CounterOpts{
			Name: "http_pedidos_total",
			Help: "Pedidos respondidos.",
		}, []string{"rota", "status"}),
		demora: f.NewHistogramVec(prometheus.HistogramOpts{
			Name:    "http_demora_segundos",
			Help:    "Tempo até responder.",
			Buckets: []float64{0.01, 0.05, 0.1, 0.5, 1}, // as gavetas
		}, []string{"rota"}),
		dentro: f.NewGauge(prometheus.GaugeOpts{
			Name: "http_pedidos_em_andamento",
			Help: "Pedidos sendo atendidos agora.",
		}),
	}
}

type comStatus struct {
	http.ResponseWriter
	status int
}

func (c *comStatus) WriteHeader(s int) { c.status = s; c.ResponseWriter.WriteHeader(s) }

func (c *comStatus) Unwrap() http.ResponseWriter { return c.ResponseWriter }

// Medir é um middleware. Fica por fora do mux.
func (m *Metricas) Medir(proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		m.dentro.Inc()
		defer m.dentro.Dec()
		inicio := time.Now()
		cs := &comStatus{w, http.StatusOK}

		proximo.ServeHTTP(cs, r)

		rota := r.Pattern // "GET /pecas/{id}", preenchido pelo mux
		if rota == "" {
			rota = "desconhecida"
		}
		m.pedidos.WithLabelValues(rota, strconv.Itoa(cs.status)).Inc()
		m.demora.WithLabelValues(rota).Observe(time.Since(inicio).Seconds())
	})
}
```

## Mostrar

```go main.go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/collectors"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

func main() {
	registro := prometheus.NewRegistry()
	registro.MustRegister(collectors.NewGoCollector()) // memória, goroutines, coletor de lixo
	m := NovasMetricas(registro)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /pecas/{id}", func(w http.ResponseWriter, r *http.Request) {
		if r.PathValue("id") == "9" {
			http.Error(w, "não existe", http.StatusNotFound)
		}
	})
	h := m.Medir(mux)
	for _, url := range []string{"/pecas/7", "/pecas/8", "/pecas/9", "/robo.php"} {
		h.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", url, nil))
	}

	// num serviço, esta página fica numa porta interna
	w := httptest.NewRecorder()
	promhttp.HandlerFor(registro, promhttp.HandlerOpts{}).ServeHTTP(w, httptest.NewRequest("GET", "/metrics", nil))
	for linha := range strings.Lines(w.Body.String()) {
		if strings.HasPrefix(linha, "http_") && !strings.Contains(linha, "_sum") {
			fmt.Print(linha)
		}
	}
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
http_demora_segundos_bucket{rota="GET /pecas/{id}",le="0.01"} 3
http_demora_segundos_bucket{rota="GET /pecas/{id}",le="0.05"} 3
http_demora_segundos_bucket{rota="GET /pecas/{id}",le="0.1"} 3
http_demora_segundos_bucket{rota="GET /pecas/{id}",le="0.5"} 3
http_demora_segundos_bucket{rota="GET /pecas/{id}",le="1"} 3
http_demora_segundos_bucket{rota="GET /pecas/{id}",le="+Inf"} 3
http_demora_segundos_count{rota="GET /pecas/{id}"} 3
http_demora_segundos_bucket{rota="desconhecida",le="0.01"} 1
http_demora_segundos_bucket{rota="desconhecida",le="0.05"} 1
http_demora_segundos_bucket{rota="desconhecida",le="0.1"} 1
http_demora_segundos_bucket{rota="desconhecida",le="0.5"} 1
http_demora_segundos_bucket{rota="desconhecida",le="1"} 1
http_demora_segundos_bucket{rota="desconhecida",le="+Inf"} 1
http_demora_segundos_count{rota="desconhecida"} 1
http_pedidos_em_andamento 0
http_pedidos_total{rota="GET /pecas/{id}",status="200"} 2
http_pedidos_total{rota="GET /pecas/{id}",status="404"} 1
http_pedidos_total{rota="desconhecida",status="404"} 1
```

As linhas `_bucket` são as gavetas, e elas **acumulam**: `le="0.1"` conta todos os que levaram **até** 0,1 segundo.

## Os três tipos

| Tipo | Comporta-se como | Exemplo |
| --- | --- | --- |
| Contador (*counter*) | O medidor de luz: só sobe | Pedidos, erros, bytes |
| Medidor (*gauge*) | O termômetro: sobe e desce | Conexões abertas, itens na fila |
| Histograma | Gavetas por faixa | Demora, tamanho |

Demora em **média** engana: 99 pedidos de 10 ms e um de 10 segundos dão uma média de 110 ms, que não descreve ninguém. O histograma mostra que um em cem sofreu.

## Perguntar

No Prometheus, as perguntas usam a linguagem PromQL:

```text
# pedidos por segundo, por rota
sum by (rota) (rate(http_pedidos_total[5m]))

# parte que deu erro nosso
sum(rate(http_pedidos_total{status=~"5.."}[5m])) / sum(rate(http_pedidos_total[5m]))

# em quanto tempo 95% são atendidos
histogram_quantile(0.95, sum by (le) (rate(http_demora_segundos_bucket[5m])))
```

O `rate` é a subtração entre duas leituras do medidor. Se o serviço reinicia e o contador volta a zero, ele percebe.

## Cuidado com as etiquetas

Cada combinação de etiquetas é uma **série** guardada na memória do Prometheus. Rota e status dão algumas dezenas. O **id do cliente** daria milhões, e derruba o Prometheus.

Por isso o código usa `r.Pattern`: `/pecas/7`, `/pecas/8` e `/pecas/9` viram uma série só. E o robô que tenta endereços aleatórios cai em `desconhecida`.

## Prometheus ou OpenTelemetry?

Os dois convivem. O [OpenTelemetry](/conceitos/opentelemetry-em-go) é um padrão para métricas, rastros e registros, e sabe **exportar** para o Prometheus. Só precisa de métricas? O `client_golang` tem menos peças. Já usa rastreio? Faça as métricas pelo mesmo caminho.

> [!sim] Comece pelas quatro
>
> Quantos pedidos, quantos deram erro, quanto demoram, e quão cheio está o recurso que acaba primeiro, como o pool do banco. Com elas, você responde a quase toda pergunta de madrugada.

> [!nao] Deixar /metrics aberto na internet
>
> A página conta rotas, versões e movimento. Sirva numa porta interna, junto do [pprof](/conceitos/pprof-no-go).

> [!atencao] Um registro seu, e não o global
>
> O exemplo cria um `NewRegistry` e o passa adiante. Com o registro global do pacote, dois testes que criam as mesmas métricas dão panic por nome repetido.
