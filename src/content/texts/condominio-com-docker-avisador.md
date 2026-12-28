> [!definicao]
>
> Um **trabalhador** (*worker*) faz, fora da vista do cliente, o que pode esperar alguns segundos. A portaria grava a encomenda e responde na hora. O avisador encontra a novidade no banco e manda a mensagem.

> [!analogia] A tinta que reaparece
>
> O detetive mirim lê uma ordem escrita com tinta mágica. Assim que ele a pega, ela **some do quadro** por um tempo. Se ele cumprir a missão, risca de vez. Se tropeçar no caminho, a tinta **reaparece**, e outro detetive a vê.

```animacao
tinta-que-reaparece-docker
```

## A regra

```go avisador/aviso.go
package main

import (
	"context"
	"fmt"
	"log/slog"
)

// Aviso é uma encomenda que o morador ainda não sabe que chegou.
type Aviso struct {
	ID                      int64
	Apto, Descricao, Codigo string
}

// Fila entrega avisos e os esconde por um tempo: se este programa cair, eles reaparecem.
type Fila interface {
	Pegar(ctx context.Context, quantos int) ([]Aviso, error)
	Entregue(ctx context.Context, id int64) error
}

// Carteiro leva a mensagem. A chave repetida diz a ele que é a mesma mensagem.
type Carteiro interface {
	Entregar(ctx context.Context, chave, apto, texto string) error
}

// Rodada tenta avisar um punhado de moradores e diz quantos avisos pegou.
func Rodada(ctx context.Context, fila Fila, carteiro Carteiro) (int, error) {
	avisos, err := fila.Pegar(ctx, 10)
	if err != nil {
		return 0, err
	}
	for _, a := range avisos {
		texto := fmt.Sprintf("Chegou: %s. Código para retirar: %s", a.Descricao, a.Codigo)
		if err := carteiro.Entregar(ctx, fmt.Sprintf("encomenda-%d", a.ID), a.Apto, texto); err != nil {
			slog.Warn("vai de novo mais tarde", "encomenda", a.ID, "erro", err)
			continue
		}
		if err := fila.Entregue(ctx, a.ID); err != nil {
			return len(avisos), err
		}
	}
	return len(avisos), nil
}
```

`Rodada` não sabe o que é PostgreSQL nem HTTP. Uma recusa no segundo aviso não atrapalha o terceiro. O teste disso, que não liga banco nem rede, está no [artigo de testes](/conceitos/condominio-com-docker-testes-e-entrega).

## O lado de fora

```go avisador/fora.go
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type filaNoPostgres struct{ banco *pgxpool.Pool }

// Cada tentativa espera o dobro da anterior: 5 s, 10 s, 20 s… até uma hora.
const pegar = `
UPDATE encomendas SET tentativas = tentativas + 1,
       tentar_em = now() + LEAST(interval '5 seconds' * 2 ^ LEAST(tentativas, 12), interval '1 hour')
WHERE id IN (SELECT id FROM encomendas WHERE avisada_em IS NULL AND tentar_em <= now()
             ORDER BY tentar_em LIMIT $1 FOR UPDATE SKIP LOCKED)
RETURNING id, apto, descricao, codigo`

func (f filaNoPostgres) Pegar(ctx context.Context, quantos int) ([]Aviso, error) {
	linhas, err := f.banco.Query(ctx, pegar, quantos)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(linhas, pgx.RowToStructByPos[Aviso])
}

func (f filaNoPostgres) Entregue(ctx context.Context, id int64) error {
	_, err := f.banco.Exec(ctx, `UPDATE encomendas SET avisada_em = now() WHERE id = $1`, id)
	return err
}

type carteiroHTTP struct {
	url     string
	cliente *http.Client
}

func (c carteiroHTTP) Entregar(ctx context.Context, chave, apto, texto string) error {
	corpo, _ := json.Marshal(map[string]string{"para": apto, "texto": texto})
	pedido, err := http.NewRequestWithContext(ctx, http.MethodPost, c.url, strings.NewReader(string(corpo)))
	if err != nil {
		return err
	}
	pedido.Header.Set("Content-Type", "application/json")
	pedido.Header.Set("Idempotency-Key", chave)
	resposta, err := c.cliente.Do(pedido)
	if err != nil {
		return err
	}
	defer resposta.Body.Close()
	if resposta.StatusCode >= 300 {
		return fmt.Errorf("o carteiro respondeu %d", resposta.StatusCode)
	}
	return nil
}

func carteiroPorHTTP(url string) Carteiro {
	return carteiroHTTP{url, &http.Client{Timeout: 3 * time.Second}}
}
```

O comando `pegar` faz tudo em um passo: escolhe até dez avisos, pula os que outro trabalhador já pegou e empurra a próxima tentativa para o futuro. Se o programa morrer agora, ninguém precisa limpar nada. O prazo vence, e o aviso volta para a lista.

A espera dobra a cada tentativa. Um serviço de mensagens fora do ar há uma hora recebe uma batida de vez em quando, e não uma avalanche.

## O programa

```go avisador/main.go
package main

import (
	"context"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"sync/atomic"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

const porta = "127.0.0.1:9100"

func main() {
	if len(os.Args) > 1 && os.Args[1] == "-pronto" {
		os.Exit(perguntar())
	}
	ctx, parar := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)
	defer parar()

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	banco, err := abrirBanco(ctx)
	if err != nil {
		slog.Error("não consegui preparar o banco", "erro", err)
		os.Exit(1)
	}
	defer banco.Close()

	// A última rodada que falou com o banco. É ela que responde se estamos prontos.
	var ultima atomic.Int64
	go http.ListenAndServe(porta, http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		if time.Since(time.Unix(ultima.Load(), 0)) > 15*time.Second {
			w.WriteHeader(http.StatusServiceUnavailable)
		}
	}))

	fila, carteiro := filaNoPostgres{banco}, carteiroPorHTTP(os.Getenv("MENSAGENS_URL"))
	for ctx.Err() == nil {
		quantos, err := Rodada(ctx, fila, carteiro)
		if err != nil && ctx.Err() == nil {
			slog.Error("rodada falhou", "erro", err)
		}
		if err == nil {
			ultima.Store(time.Now().Unix())
		}
		if quantos == 0 {
			select {
			case <-ctx.Done():
			case <-time.After(time.Second):
			}
		}
	}
	slog.Info("fechando")
}

func abrirBanco(ctx context.Context) (*pgxpool.Pool, error) {
	config, err := pgxpool.ParseConfig(os.Getenv("BANCO_URL"))
	if err != nil {
		return nil, err
	}
	senha, err := os.ReadFile(os.Getenv("BANCO_SENHA_ARQUIVO"))
	if err != nil {
		return nil, err
	}
	config.ConnConfig.Password = strings.TrimSpace(string(senha))
	config.ConnConfig.ConnectTimeout = 3 * time.Second
	config.MaxConns = 2
	return pgxpool.NewWithConfig(ctx, config)
}

// A imagem final não tem shell nem curl. O próprio programa sabe perguntar por si.
func perguntar() int {
	resposta, err := (&http.Client{Timeout: 2 * time.Second}).Get("http://" + porta)
	if err != nil || resposta.StatusCode != http.StatusOK {
		return 1
	}
	return 0
}
```

Olhe a função `perguntar`. O healthcheck do compose chama `/avisador -pronto`: o **mesmo** arquivo, em outro papel, faz uma pergunta HTTP ao que está trabalhando. E a resposta não é um “estou vivo” vazio. Ela vale se a última rodada **falou com o banco** há menos de 15 segundos.

> [!atencao] Uma vez só, quase sempre
>
> Se o avisador cair depois de entregar e antes de anotar, a mensagem vai de novo. Quem evita a mensagem dupla é o carteiro, ao reconhecer a `Idempotency-Key`. Se o seu serviço de mensagens não olha essa chave, o morador pode receber duas. É melhor do que nenhuma.
