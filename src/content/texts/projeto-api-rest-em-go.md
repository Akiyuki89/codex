> [!definicao]
>
> Um **encurtador de links**: você manda um endereço comprido e recebe um código curto. Quem visita o código é levado ao endereço, e a visita é contada.

> [!analogia] O guarda-volumes
>
> Você entrega a mala e recebe a **ficha 7F**. A ficha é pequena, cabe no bolso e não diz nada sozinha. Com ela, o atendente vai à prateleira e acha a mala. E ele anota no caderno cada vez que alguém pergunta.

```animacao
guarda-volumes-go
```

## O plano

| Pedido | Faz | Resposta |
| --- | --- | --- |
| `POST /links` | Guarda e devolve o código | 201 |
| `GET /{codigo}` | Leva ao endereço e conta a visita | 302 |
| `GET /links/{codigo}` | Mostra as visitas | 200 |

## 1. O banco

```go banco.go
package main

import (
	"context"
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"
	"strings"

	_ "modernc.org/sqlite"
)

var ErrNaoExiste = errors.New("link não existe")

type Link struct {
	Codigo  string `json:"codigo"`
	URL     string `json:"url"`
	Visitas int    `json:"visitas"`
}

type Banco struct{ db *sql.DB }

func AbrirBanco(ctx context.Context, caminho string) (*Banco, error) {
	db, err := sql.Open("sqlite", caminho)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1) // o SQLite aceita um escritor por vez
	_, err = db.ExecContext(ctx, `CREATE TABLE IF NOT EXISTS links (
		codigo  TEXT PRIMARY KEY,
		url     TEXT NOT NULL,
		visitas INTEGER NOT NULL DEFAULT 0
	)`)
	if err != nil {
		db.Close()
		return nil, fmt.Errorf("criar tabela: %w", err)
	}
	return &Banco{db}, nil
}

func (b *Banco) Criar(ctx context.Context, url string) (Link, error) {
	l := Link{Codigo: strings.ToLower(rand.Text()[:8]), URL: url}
	_, err := b.db.ExecContext(ctx, `INSERT INTO links (codigo, url) VALUES (?, ?)`, l.Codigo, l.URL)
	return l, err
}

// Visitar soma um e devolve o link, numa instrução só.
func (b *Banco) Visitar(ctx context.Context, codigo string) (Link, error) {
	return ler(b.db.QueryRowContext(ctx,
		`UPDATE links SET visitas = visitas + 1 WHERE codigo = ? RETURNING codigo, url, visitas`, codigo))
}

func (b *Banco) Buscar(ctx context.Context, codigo string) (Link, error) {
	return ler(b.db.QueryRowContext(ctx,
		`SELECT codigo, url, visitas FROM links WHERE codigo = ?`, codigo))
}

func ler(linha *sql.Row) (Link, error) {
	var l Link
	err := linha.Scan(&l.Codigo, &l.URL, &l.Visitas)
	if errors.Is(err, sql.ErrNoRows) {
		return Link{}, ErrNaoExiste
	}
	return l, err
}
```

O `visitas = visitas + 1` é feito **pelo banco**. Ler, somar em Go e gravar perderia contagens quando dois visitantes chegassem juntos.

## 2. As rotas

Cada rota devolve um `error`, e um tradutor só decide o status:

```go http.go
package main

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
)

var ErrPedido = errors.New("envie uma url que comece com http:// ou https://")

type rota func(http.ResponseWriter, *http.Request) error

func (f rota) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	err := f(w, r)
	switch {
	case err == nil:
	case errors.Is(err, ErrPedido):
		responder(w, http.StatusBadRequest, map[string]string{"erro": err.Error()})
	case errors.Is(err, ErrNaoExiste):
		responder(w, http.StatusNotFound, map[string]string{"erro": err.Error()})
	default:
		slog.ErrorContext(r.Context(), "falhou", "rota", r.Pattern, "erro", err)
		responder(w, http.StatusInternalServerError, map[string]string{"erro": "erro interno"})
	}
}

func responder(w http.ResponseWriter, status int, dados any) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	return json.NewEncoder(w).Encode(dados)
}

func Rotas(b *Banco) http.Handler {
	mux := http.NewServeMux()

	mux.Handle("POST /links", rota(func(w http.ResponseWriter, r *http.Request) error {
		var pedido struct {
			URL string `json:"url"`
		}
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 8<<10)).Decode(&pedido); err != nil {
			return ErrPedido
		}
		u, err := url.Parse(pedido.URL)
		if err != nil || u.Host == "" || (u.Scheme != "http" && u.Scheme != "https") {
			return ErrPedido
		}
		l, err := b.Criar(r.Context(), u.String())
		if err != nil {
			return err
		}
		return responder(w, http.StatusCreated, l)
	}))

	mux.Handle("GET /links/{codigo}", rota(func(w http.ResponseWriter, r *http.Request) error {
		l, err := b.Buscar(r.Context(), r.PathValue("codigo"))
		if err != nil {
			return err
		}
		return responder(w, http.StatusOK, l)
	}))

	mux.Handle("GET /{codigo}", rota(func(w http.ResponseWriter, r *http.Request) error {
		l, err := b.Visitar(r.Context(), r.PathValue("codigo"))
		if err != nil {
			return err
		}
		http.Redirect(w, r, l.URL, http.StatusFound)
		return nil
	}))
	return mux
}
```

Só aceitar `http` e `https` não é capricho: um link `javascript:` levaria código malicioso a quem clicasse.

## 3. Juntar e ligar

```go main.go
package main

import (
	"cmp"
	"context"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	if err := run(); err != nil {
		slog.Error("encerrado com erro", "erro", err)
		os.Exit(1)
	}
}

func run() error {
	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()

	banco, err := AbrirBanco(ctx, cmp.Or(os.Getenv("BANCO"), "links.db"))
	if err != nil {
		return err
	}
	defer banco.db.Close()

	srv := &http.Server{
		Addr:              cmp.Or(os.Getenv("ENDERECO"), "localhost:8080"),
		Handler:           Rotas(banco),
		ReadHeaderTimeout: 5 * time.Second,
		WriteTimeout:      10 * time.Second,
	}
	falha := make(chan error, 1)
	go func() { falha <- srv.ListenAndServe() }()
	slog.Info("no ar", "endereço", srv.Addr)

	select {
	case err := <-falha:
		return err
	case <-ctx.Done():
	}

	fim, cancelar := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelar()
	return srv.Shutdown(fim)
}
```

```bash
curl -d '{"url":"https://go.dev/doc/effective_go"}' localhost:8080/links | tee criado.json
codigo=$(grep -o '"codigo":"[^"]*' criado.json | cut -d'"' -f4)
curl -o /dev/null -w '%{http_code} %{redirect_url}\n' localhost:8080/$codigo
curl localhost:8080/links/$codigo
curl -d '{"url":"javascript:alert(1)"}' localhost:8080/links
curl localhost:8080/links/nada
```

```text
{"codigo":"coh67ytg","url":"https://go.dev/doc/effective_go","visitas":0}
302 https://go.dev/doc/effective_go
{"codigo":"coh67ytg","url":"https://go.dev/doc/effective_go","visitas":1}
{"erro":"envie uma url que comece com http:// ou https://"}
{"erro":"link não existe"}
```

## 4. Testar de ponta a ponta

Nada de banco de mentira: o SQLite na memória é rápido e pega erro de SQL.

```go http_test.go
package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
)

func pedir(t *testing.T, h http.Handler, metodo, caminho, corpo string) (int, Link) {
	t.Helper()
	w := httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest(metodo, caminho, strings.NewReader(corpo)))
	var l Link
	json.Unmarshal(w.Body.Bytes(), &l)
	return w.Code, l
}

func TestVisitasAoMesmoTempo(t *testing.T) {
	b, err := AbrirBanco(t.Context(), ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { b.db.Close() })
	h := Rotas(b)

	status, novo := pedir(t, h, "POST", "/links", `{"url":"https://go.dev"}`)
	if status != 201 {
		t.Fatalf("criar: %d", status)
	}

	var grupo sync.WaitGroup
	for range 50 {
		grupo.Go(func() { pedir(t, h, "GET", "/"+novo.Codigo, "") })
	}
	grupo.Wait()

	if _, l := pedir(t, h, "GET", "/links/"+novo.Codigo, ""); l.Visitas != 50 {
		t.Errorf("visitas = %d, esperado 50", l.Visitas)
	}
}
```

```bash
go test -race
```

```text
PASS
ok      exemplo    1.053s
```

## Desafios

- [ ] O código sorteado pode, com muito azar, já existir. Hoje isso vira erro 500. Sorteie de novo.
- [ ] Vencimento: o link deixa de valer depois de uma data. Qual status combina? Pesquise o 410.
- [ ] Trocar a criação da tabela por [migrações](/conceitos/migracoes-no-go).
- [ ] [Health checks](/conceitos/health-checks-em-go) e uma [imagem mínima](/conceitos/docker-minimo-para-go).
- [ ] Limite de criações por minuto, como em [segurança de API](/conceitos/seguranca-de-api-em-go).

> [!atencao] Por que tudo num pacote só?
>
> São quatro arquivos. Dividir em pastas agora só acrescentaria importações. Quando surgirem usuários e cobrança, `links/` vira um pacote, com o `banco.go` e o `http.go` indo juntos. Veja em [estrutura de projeto](/conceitos/estrutura-de-projeto-go).
