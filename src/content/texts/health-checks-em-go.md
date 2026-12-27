> [!definicao]
>
> Um ***health check*** é uma rota que o ambiente chama de tempos em tempos para saber se o programa está bem. São **duas** perguntas: “está vivo?” (`/livez`) e “pode atender?” (`/readyz`).

> [!analogia] A luz e a placa da loja
>
> A **luz acesa** diz que há gente lá dentro. A placa **“aberto”** diz que você pode entrar. De manhã, a luz está acesa e a placa diz “fechado”: estão arrumando o caixa. Você espera. Ninguém chama os bombeiros porque a loja ainda não abriu.

```animacao
luz-e-placa-go
```

## O que cada resposta causa

| Pergunta | Se falhar, o Kubernetes… |
| --- | --- |
| *Liveness* (`/livez`) | **Mata** e sobe outro |
| *Readiness* (`/readyz`) | **Para de mandar** pedidos, e espera |
| *Startup* | Segura as outras duas enquanto o programa liga |

## O código

```go saude.go
package main

import (
	"context"
	"net/http"
	"sync/atomic"
	"time"
)

type Saude struct {
	fechando atomic.Bool
	banco    func(context.Context) error // db.PingContext
}

// Só prova que o processo responde. Não olha banco nenhum.
func (s *Saude) Livez(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
}

func (s *Saude) Readyz(w http.ResponseWriter, r *http.Request) {
	if s.fechando.Load() {
		http.Error(w, "encerrando", http.StatusServiceUnavailable)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), time.Second)
	defer cancel()
	if err := s.banco(ctx); err != nil {
		http.Error(w, "banco indisponível", http.StatusServiceUnavailable)
		return
	}
	w.WriteHeader(http.StatusOK)
}
```

## Conferindo os quatro momentos

```go saude_test.go
package main

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func codigo(h http.HandlerFunc) int {
	w := httptest.NewRecorder()
	h(w, httptest.NewRequest("GET", "/", nil))
	return w.Code
}

func TestSaude(t *testing.T) {
	var erroDoBanco error
	s := &Saude{banco: func(context.Context) error { return erroDoBanco }}

	conferir := func(nome string, livez, readyz int) {
		t.Helper()
		vivo, pronto := codigo(s.Livez), codigo(s.Readyz)
		t.Logf("%-14s livez=%d readyz=%d", nome, vivo, pronto)
		if vivo != livez || pronto != readyz {
			t.Errorf("esperado livez=%d readyz=%d", livez, readyz)
		}
	}

	conferir("tudo certo", 200, 200)
	erroDoBanco = errors.New("caiu")
	conferir("banco fora", 200, 503)
	erroDoBanco = nil
	conferir("banco voltou", 200, 200)
	s.fechando.Store(true)
	conferir("encerrando", 200, 503)
}
```

```bash
go test -v
```

```text
=== RUN   TestSaude
    saude_test.go:30: tudo certo     livez=200 readyz=200
    saude_test.go:32: banco fora     livez=200 readyz=503
    saude_test.go:34: banco voltou   livez=200 readyz=200
    saude_test.go:36: encerrando     livez=200 readyz=503
--- PASS: TestSaude (0.00s)
PASS
ok      exemplo    0.003s
```

## No Kubernetes

```yaml
livenessProbe:
  httpGet: { path: /livez, port: 8080 }
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:
  httpGet: { path: /readyz, port: 8080 }
  periodSeconds: 5
```

> [!nao] Olhar o banco no livez
>
> O banco cai por um minuto. Todas as cópias “morrem”, e o Kubernetes reinicia todas, juntas, sem parar. O banco volta e recebe a avalanche. Um soluço vira uma queda de meia hora.

## A despedida

Ao receber o sinal de parada, o pedido de “não mande mais ninguém” leva alguns segundos para se espalhar. Por isso, a ordem é:

**Encerrar sem derrubar ninguém**

```fluxo
fechando.Store(true): o readyz passa a dizer 503
Esperar uns 5 a 10 segundos
srv.Shutdown: termina quem já está sendo atendido
Fechar o banco e sair
```

O `Shutdown` está em [encerramento gracioso](/conceitos/timeouts-e-encerramento-gracioso).

## Sem Kubernetes

O `HEALTHCHECK` do Docker roda um comando **dentro** do contêiner, e a [imagem mínima](/conceitos/docker-minimo-para-go) não tem `curl`. A saída é o próprio programa saber perguntar: `HEALTHCHECK CMD ["/app", "-saude"]`, com uma [opção](/conceitos/flag-no-go) que faz o pedido e sai com 0 ou 1.

> [!sim] Resposta curta e barata
>
> Ela é chamada dezenas de vezes por minuto, em cada cópia. Nada de consulta pesada. E tire essas rotas do registro de acessos, para não afogar o resto.

> [!atencao] Pronto para quê?
>
> Se o serviço usa cinco outros, e um deles é dispensável, a falta dele não deve dizer “não estou pronto”. Atenda sem aquela parte. Ponha no `readyz` só o que torna **todo** pedido impossível.
