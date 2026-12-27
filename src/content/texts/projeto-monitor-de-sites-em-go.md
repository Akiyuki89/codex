> [!definicao]
>
> Vamos construir um **vigia**: ele visita uma lista de sites de tempos em tempos, **avisa** quando um cai ou volta, e responde a situação de todos numa página. Usa só a biblioteca padrão.

> [!analogia] A ronda do guarda-noturno
>
> De hora em hora, o guarda passa por cada porta e gira a maçaneta. Uma porta não abriu? Ele tenta **outra vez** antes de acordar o dono, porque podia ser só mau jeito. Avisa **uma vez** que está trancada, e não a cada volta. E, se uma porta emperra, ele não passa a noite nela.

```animacao
ronda-do-guarda-go
```

## O plano

```arvore
vigia/
  monitor.go        # a ronda e as regras do aviso
  visita.go         # uma visita HTTP
  main.go           # opções, página e encerramento
  monitor_test.go
```

## 1. A ronda

```go monitor.go
package main

import (
	"context"
	"slices"
	"strings"
	"sync"
	"time"
)

type Estado struct {
	Site   string    `json:"site"`
	Fora   bool      `json:"fora"`
	Falhas int       `json:"falhas_seguidas"`
	Motivo string    `json:"motivo,omitempty"`
	Visto  time.Time `json:"visto,omitzero"`
}

type Monitor struct {
	Intervalo time.Duration
	Prazo     time.Duration // por visita
	Visitar   func(ctx context.Context, site string) error
	Avisar    func(Estado)

	mu      sync.RWMutex
	estados map[string]Estado
}

// Rodar vigia até o ctx ser cancelado.
func (m *Monitor) Rodar(ctx context.Context, sites []string) {
	m.mu.Lock()
	m.estados = map[string]Estado{}
	for _, s := range sites {
		m.estados[s] = Estado{Site: s}
	}
	m.mu.Unlock()

	var rondas sync.WaitGroup
	for i, site := range sites {
		// espalha a primeira visita, para não sair tudo no mesmo instante
		atraso := m.Intervalo * time.Duration(i) / time.Duration(len(sites))
		rondas.Go(func() { m.vigiar(ctx, site, atraso) })
	}
	rondas.Wait()
}

func (m *Monitor) vigiar(ctx context.Context, site string, atraso time.Duration) {
	proxima := time.NewTimer(atraso)
	defer proxima.Stop()
	for {
		select {
		case <-proxima.C:
		case <-ctx.Done():
			return
		}
		visita, cancelar := context.WithTimeout(ctx, m.Prazo)
		err := m.Visitar(visita, site)
		cancelar()
		if ctx.Err() != nil {
			return // fomos nós que paramos; o site não tem culpa
		}
		m.anotar(site, err)
		proxima.Reset(m.Intervalo)
	}
}

const falhasParaAvisar = 2

func (m *Monitor) anotar(site string, err error) {
	m.mu.Lock()
	e := m.estados[site]
	antes := e.Fora
	e.Visto = time.Now()
	if err == nil {
		e.Fora, e.Falhas, e.Motivo = false, 0, ""
	} else {
		e.Falhas++
		e.Motivo = err.Error()
		e.Fora = e.Falhas >= falhasParaAvisar
	}
	m.estados[site] = e
	m.mu.Unlock()

	if e.Fora != antes {
		m.Avisar(e) // fora da trava: avisar pode demorar
	}
}

// Estados devolve uma cópia, em ordem alfabética.
func (m *Monitor) Estados() []Estado {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var todos []Estado
	for _, e := range m.estados {
		todos = append(todos, e)
	}
	slices.SortFunc(todos, func(a, b Estado) int { return strings.Compare(a.Site, b.Site) })
	return todos
}
```

Quatro decisões que valem a leitura:

- **Uma goroutine por site.** Um site lento só atrasa a própria ronda.
- **O relógio recomeça depois da visita.** Duas visitas ao mesmo site nunca se atropelam.
- **O aviso só sai na mudança.** Sem isso, um site fora por uma noite encheria o seu telefone.
- **O aviso sai fora da trava.** Se o envio demorar, a página de situação continua respondendo.

## 2. A visita

```go visita.go
package main

import (
	"context"
	"fmt"
	"io"
	"net/http"
)

func visitarHTTP(ctx context.Context, site string) error {
	pedido, err := http.NewRequestWithContext(ctx, http.MethodGet, site, nil)
	if err != nil {
		return err
	}
	pedido.Header.Set("User-Agent", "vigia/1.0")
	r, err := http.DefaultClient.Do(pedido)
	if err != nil {
		return err
	}
	defer r.Body.Close()
	io.Copy(io.Discard, io.LimitReader(r.Body, 64<<10)) // permite reusar a conexão
	if r.StatusCode >= 400 {
		return fmt.Errorf("respondeu %s", r.Status)
	}
	return nil
}
```

## 3. Ligar

```go main.go
package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	porta := flag.String("porta", "127.0.0.1:8080", "endereço da página de situação")
	intervalo := flag.Duration("intervalo", time.Minute, "tempo entre visitas")
	flag.Parse()
	if flag.NArg() == 0 {
		fmt.Fprintln(os.Stderr, "uso: vigia [-intervalo 1m] site...")
		os.Exit(2)
	}

	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()

	m := &Monitor{
		Intervalo: *intervalo,
		Prazo:     10 * time.Second,
		Visitar:   visitarHTTP,
		Avisar: func(e Estado) { // troque por e-mail, Slack...
			if e.Fora {
				fmt.Println("CAIU ", e.Site)
			} else {
				fmt.Println("VOLTOU", e.Site)
			}
		},
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(m.Estados())
	})
	srv := &http.Server{Addr: *porta, Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	falhou := make(chan error, 1)
	go func() { falhou <- srv.ListenAndServe(); parar() }()

	m.Rodar(ctx, flag.Args()) // fica aqui até o Ctrl+C

	fim, cancelar := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancelar()
	srv.Shutdown(fim)
	if err := <-falhou; !errors.Is(err, http.ErrServerClosed) {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("fim da ronda")
}
```

Se a porta já estiver em uso, o `ListenAndServe` falha, o `parar` encerra a ronda, e o erro aparece no fim. Sem isso, o programa ficaria vigiando sem a página, em silêncio.

## 4. Usar

Um site local de mentira cai e volta, enquanto o vigia olha:

```bash
go build -o vigia .
site() { python3 -m http.server 8098 --bind 127.0.0.1 > /dev/null 2>&1 & S=$!; }

site
sleep 1
./vigia -porta 127.0.0.1:8099 -intervalo 200ms http://127.0.0.1:8098 &
V=$!
sleep 1

kill $S; sleep 1
curl -s http://127.0.0.1:8099 | grep -o '"fora":[a-z]*'

site
sleep 2
curl -s http://127.0.0.1:8099 | grep -o '"fora":[a-z]*'
kill $V; wait $V
kill $S
```

```text
CAIU  http://127.0.0.1:8098
"fora":true
VOLTOU http://127.0.0.1:8098
"fora":false
fim da ronda
```

Um aviso para cada mudança, por mais voltas que ele tenha dado no meio.

## 5. Testar sem esperar

A visita é um campo do `Monitor`, então o teste põe outra no lugar. E o [synctest](/conceitos/synctest-no-go) faz o relógio pular:

```go monitor_test.go
package main

import (
	"context"
	"errors"
	"slices"
	"testing"
	"testing/synctest"
	"time"
)

func vigiarPor(t *testing.T, tempo time.Duration, respostas ...error) []bool {
	t.Helper()
	var avisos []bool
	synctest.Test(t, func(t *testing.T) {
		n := 0
		m := &Monitor{
			Intervalo: time.Minute,
			Prazo:     time.Second,
			Visitar: func(context.Context, string) error {
				err := respostas[min(n, len(respostas)-1)] // a última se repete
				n++
				return err
			},
			Avisar: func(e Estado) { avisos = append(avisos, e.Fora) },
		}
		ctx, cancelar := context.WithTimeout(t.Context(), tempo)
		defer cancelar()
		m.Rodar(ctx, []string{"loja"})
	})
	return avisos
}

func TestAvisos(t *testing.T) {
	caiu := errors.New("caiu")
	casos := []struct {
		nome      string
		respostas []error
		quer      []bool
	}{
		{"sempre no ar", []error{nil}, nil},
		{"um tropeço só não avisa", []error{nil, caiu, nil}, nil},
		{"fora a noite toda avisa uma vez", []error{nil, caiu}, []bool{true}},
		{"caiu e voltou", []error{caiu, caiu, caiu, nil}, []bool{true, false}},
	}
	for _, c := range casos {
		t.Run(c.nome, func(t *testing.T) {
			if veio := vigiarPor(t, 8*time.Hour, c.respostas...); !slices.Equal(veio, c.quer) {
				t.Errorf("veio %v, quero %v", veio, c.quer)
			}
		})
	}
}

func TestSiteTravadoNaoPrendeOVigia(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		var avisou time.Duration
		inicio := time.Now()
		ctx, cancelar := context.WithCancel(t.Context())
		m := &Monitor{
			Intervalo: time.Minute,
			Prazo:     10 * time.Second,
			Visitar: func(ctx context.Context, _ string) error {
				<-ctx.Done() // nunca responde
				return ctx.Err()
			},
			Avisar: func(Estado) { avisou = time.Since(inicio); cancelar() },
		}
		m.Rodar(ctx, []string{"travado"})
		if avisou != 80*time.Second { // 10 s + 1 min + 10 s
			t.Errorf("avisou em %v", avisou)
		}
	})
}
```

```bash
go test -race -v | grep -v RUN
```

```text
--- PASS: TestAvisos (0.04s)
    --- PASS: TestAvisos/sempre_no_ar (0.01s)
    --- PASS: TestAvisos/um_tropeço_só_não_avisa (0.01s)
    --- PASS: TestAvisos/fora_a_noite_toda_avisa_uma_vez (0.01s)
    --- PASS: TestAvisos/caiu_e_voltou (0.01s)
--- PASS: TestSiteTravadoNaoPrendeOVigia (0.00s)
PASS
ok      exemplo    1.051s
```

Oito horas de ronda, quatro vezes, num instante.

## Desafios

1. Guarde quanto cada visita demorou e exponha como [métrica](/conceitos/prometheus-em-go).
2. Avise dez dias antes de o certificado vencer: a resposta traz `r.TLS.PeerCertificates[0].NotAfter`.
3. Leia a lista de sites de um arquivo [CSV](/conceitos/csv-no-go), com um intervalo para cada um.
4. Mande o aviso por HTTP, com prazo e nova tentativa, como no [processador de tarefas](/conceitos/projeto-processador-de-tarefas-em-go).

> [!nao] Quem vigia o vigia?
>
> Se ele roda na mesma máquina do site, os dois caem juntos, e ninguém avisa. Rode em outro lugar, e peça a um serviço externo que cobre um sinal de vida dele.

> [!atencao] Visite o que o cliente usa
>
> Uma página inicial guardada em cache responde bem com o banco fora do ar. Vigie um endereço que passe pelo caminho inteiro, como o de [saúde](/conceitos/health-checks-em-go) que confere o banco.
