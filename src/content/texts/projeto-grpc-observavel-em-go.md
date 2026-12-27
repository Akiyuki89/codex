> [!definicao]
>
> Um serviço de **frete** com [gRPC](/conceitos/grpc-em-go), e tudo o que ele precisa para ser operado: **registro** de cada chamada, [**rastreio**](/conceitos/opentelemetry-em-go) e **verificação de saúde**.

> [!analogia] O táxi com taxímetro
>
> O carro leva você, e isso é o serviço. Mas a cooperativa precisa saber mais: o **taxímetro** marca cada corrida, o **rastreador** mostra por onde passou, e o **rádio** pergunta “está livre?”. O motorista não faz nada disso à mão. Os aparelhos vão instalados no carro, e valem para toda corrida.

```animacao
taxi-com-taximetro-go
```

## 1. O contrato

```proto frete/frete.proto
syntax = "proto3";

package frete.v1;

option go_package = "exemplo/frete";

service Frete {
  rpc Cotar(CotarRequest) returns (CotarResponse);
}

message CotarRequest {
  string cep = 1;
  int32 gramas = 2;
}

message CotarResponse {
  int64 centavos = 1;
}
```

```bash
protoc --go_out=. --go_opt=paths=source_relative \
       --go-grpc_out=. --go-grpc_opt=paths=source_relative \
       frete/frete.proto
```

## 2. O serviço e os aparelhos

```go servidor.go
package main

import (
	"context"
	"log/slog"
	"time"

	"go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/health"
	"google.golang.org/grpc/health/grpc_health_v1"
	"google.golang.org/grpc/status"

	"exemplo/frete"
)

type servico struct {
	frete.UnimplementedFreteServer
}

func (servico) Cotar(_ context.Context, p *frete.CotarRequest) (*frete.CotarResponse, error) {
	if len(p.GetCep()) != 8 {
		return nil, status.Error(codes.InvalidArgument, "o CEP tem 8 números")
	}
	if p.GetGramas() <= 0 {
		return nil, status.Error(codes.InvalidArgument, "o peso deve ser positivo")
	}
	return &frete.CotarResponse{Centavos: 1200 + int64(p.GetGramas())/100*50}, nil
}

// registrar é o taxímetro: vale para toda chamada.
func registrar(log *slog.Logger) grpc.UnaryServerInterceptor {
	return func(ctx context.Context, pedido any, info *grpc.UnaryServerInfo, seguir grpc.UnaryHandler) (any, error) {
		inicio := time.Now()
		resposta, err := seguir(ctx, pedido)

		nivel := slog.LevelInfo
		if c := status.Code(err); c == codes.Internal || c == codes.Unknown {
			nivel = slog.LevelError // culpa nossa
		}
		log.Log(ctx, nivel, "chamada", "metodo", info.FullMethod,
			"codigo", status.Code(err).String(), "duracao", time.Since(inicio))
		return resposta, err
	}
}

func NovoServidor(log *slog.Logger) *grpc.Server {
	srv := grpc.NewServer(
		grpc.StatsHandler(otelgrpc.NewServerHandler()), // o rastreador
		grpc.ChainUnaryInterceptor(registrar(log)),
	)
	frete.RegisterFreteServer(srv, servico{})

	saude := health.NewServer() // o rádio
	saude.SetServingStatus("frete.v1.Frete", grpc_health_v1.HealthCheckResponse_SERVING)
	grpc_health_v1.RegisterHealthServer(srv, saude)
	return srv
}
```

A regra do frete tem dez linhas e não sabe que é vigiada. Um segundo serviço no mesmo servidor ganharia tudo de graça.

## 3. Ligar

```go main.go
package main

import (
	"context"
	"log/slog"
	"net"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	porta, err := net.Listen("tcp", "localhost:50051")
	if err != nil {
		log.Error("abrir porta", "erro", err)
		os.Exit(1)
	}
	srv := NovoServidor(log)

	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()
	go func() {
		<-ctx.Done()
		srv.GracefulStop() // termina as corridas em andamento
	}()

	log.Info("no ar", "endereço", porta.Addr().String())
	if err := srv.Serve(porta); err != nil {
		log.Error("servidor", "erro", err)
		os.Exit(1)
	}
}
```

Falta só dizer **para onde** vão os rastros: um exportador OTLP, configurado como em [OpenTelemetry](/conceitos/opentelemetry-em-go).

## 4. Testar sem abrir porta

O `bufconn` é uma rede de mentira, dentro da memória. O resto é gRPC de verdade:

```go servidor_test.go
package main

import (
	"context"
	"log/slog"
	"net"
	"testing"

	"go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/propagation"
	"go.opentelemetry.io/otel/sdk/trace"
	"go.opentelemetry.io/otel/sdk/trace/tracetest"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/health/grpc_health_v1"
	"google.golang.org/grpc/status"
	"google.golang.org/grpc/test/bufconn"

	"exemplo/frete"
)

func conectar(t *testing.T) *grpc.ClientConn {
	t.Helper()
	rede := bufconn.Listen(1 << 20)
	srv := NovoServidor(slog.New(slog.NewTextHandler(t.Output(), nil)))
	go srv.Serve(rede)
	t.Cleanup(srv.Stop)

	conn, err := grpc.NewClient("passthrough:///memoria",
		grpc.WithContextDialer(func(context.Context, string) (net.Conn, error) { return rede.Dial() }),
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithStatsHandler(otelgrpc.NewClientHandler()))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { conn.Close() })
	return conn
}

func TestCotarERastrear(t *testing.T) {
	spans := tracetest.NewSpanRecorder()
	otel.SetTracerProvider(trace.NewTracerProvider(trace.WithSpanProcessor(spans)))
	otel.SetTextMapPropagator(propagation.TraceContext{})

	conn := conectar(t)
	cliente := frete.NewFreteClient(conn)

	r, err := cliente.Cotar(t.Context(), &frete.CotarRequest{Cep: "50000000", Gramas: 300})
	if err != nil || r.GetCentavos() != 1350 {
		t.Fatalf("r=%v err=%v", r, err)
	}
	if n := len(spans.Started()); n != 2 {
		t.Errorf("esperava o trecho do cliente e o do servidor, vieram %d", n)
	}
	if a, b := spans.Started()[0], spans.Started()[1]; a.SpanContext().TraceID() != b.SpanContext().TraceID() {
		t.Error("os dois trechos deviam ser da mesma viagem")
	}

	_, err = cliente.Cotar(t.Context(), &frete.CotarRequest{Cep: "5"})
	if status.Code(err) != codes.InvalidArgument {
		t.Errorf("veio %v", err)
	}

	s, err := grpc_health_v1.NewHealthClient(conn).Check(t.Context(),
		&grpc_health_v1.HealthCheckRequest{Service: "frete.v1.Frete"})
	if err != nil || s.GetStatus() != grpc_health_v1.HealthCheckResponse_SERVING {
		t.Errorf("saúde: %v %v", s, err)
	}
}
```

```bash
go mod tidy 2> /dev/null
go test -race -v
```

```text
=== RUN   TestCotarERastrear
    time=2026-12-27T13:40:41.114-03:00 level=INFO msg=chamada metodo=/frete.v1.Frete/Cotar codigo=OK duracao=2.496µs
    time=2026-12-27T13:40:41.114-03:00 level=INFO msg=chamada metodo=/frete.v1.Frete/Cotar codigo=InvalidArgument duracao=4.677µs
    time=2026-12-27T13:40:41.115-03:00 level=INFO msg=chamada metodo=/grpc.health.v1.Health/Check codigo=OK duracao=5.364µs
--- PASS: TestCotarERastrear (0.00s)
PASS
ok      exemplo    1.017s
```

Repare nas linhas de registro: três chamadas, cada uma com método, código e duração, sem uma linha disso no serviço.

## No Kubernetes

Ele sabe falar com o serviço de saúde do gRPC sem ajuda:

```yaml
readinessProbe:
  grpc:
    port: 50051
    service: frete.v1.Frete
```

## Desafios

- [ ] Uma métrica com o total de cotações, separada por código de resposta.
- [ ] Um interceptor que transforma `panic` em `codes.Internal`, para o servidor continuar de pé.
- [ ] No encerramento, `saude.Shutdown()` antes do `GracefulStop`.
- [ ] O `trace_id` em cada linha do registro.

> [!nao] Prazo é de quem chama
>
> Todo cliente gRPC deve usar `context.WithTimeout`. O prazo **viaja** com o pedido, e o servidor pode desistir quando ninguém mais espera. Sem ele, uma chamada presa fica presa para sempre.

> [!atencao] GracefulStop também pode demorar
>
> Ele espera todas as chamadas, sem limite. Em produção, dispare um `srv.Stop()` depois de uns 20 segundos, para não ser morto no meio.
