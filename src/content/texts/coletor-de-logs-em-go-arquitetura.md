> [!definicao]
>
> Em Go, **arquitetura limpa** aparece nos `import`. O pacote das regras não importa ninguém do projeto. Os pacotes de fora importam os de dentro. Se você tentar o caminho contrário, o compilador acusa um ciclo e não deixa.

> [!analogia] O xarope e o comprimido
>
> O remédio é a mesma substância no xarope, no comprimido e na injeção. O químico cuida da **substância**, e a fábrica escolhe a **embalagem**. Se a criança não engole comprimido, ninguém reinventa o remédio. A regra é a substância. HTTP e disco são embalagens.

```animacao
xarope-e-comprimido-go
```

## Quem importa quem

**As setas só apontam para dentro**

```fluxo
main conhece todo mundo
web conhece coleta e registro
disco conhece coleta
coleta conhece registro
registro não conhece ninguém
```

## As portas ficam com quem usa

O pacote `coleta` diz do que precisa, em duas interfaces curtas:

```go internal/coleta/coletor.go
// Lote é um punhado de linhas que vai ao disco junto, ou não vai.
type Lote struct {
	Bruto         []byte
	Primeira, Fim time.Time // menor e maior horário das linhas
}

// Trecho é um pedaço do diário que pode ser lido sem depender dos outros.
type Trecho interface {
	Lotes(visitar func(Lote) error) error
}

type Diario interface {
	// Gravar só devolve nil quando todos os lotes estão no disco.
	Gravar([]Lote) error
	// Trechos devolve os que podem ter linhas do período, do mais novo ao mais velho.
	Trechos(desde, ate time.Time) []Trecho
```

Em algumas linguagens, quem implementa declara “eu implemento Diario”. Em Go, basta **ter os métodos**. O pacote `disco` nem cita a palavra `Diario` da `coleta`, e o encaixe é conferido no `main`, durante a compilação.

Olhe o comentário do `Gravar`. Uma interface em Go não consegue dizer “só devolva nil quando estiver no disco”. Essa promessa mora no comentário e é cobrada nos testes.

## A camada HTTP só traduz

```go internal/web/servidor.go
// Package web traduz HTTP para o coletor, e os erros do coletor para HTTP.
package web

import (
	"encoding/json/v2"
	"errors"
	"log/slog"
	"net/http"
	"strconv"
	"time"

	"exemplo.com/coletor/internal/coleta"
	"exemplo.com/coletor/internal/registro"
)

const maiorCorpo = 1 << 20

func Rotas(c *coleta.Coletor) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /linhas", func(w http.ResponseWriter, r *http.Request) {
		linhas, err := c.Receber(r.Context(), http.MaxBytesReader(w, r.Body, maiorCorpo))
		var grande *http.MaxBytesError
		switch {
		case err == nil:
			responder(w, http.StatusOK, map[string]int{"gravadas": linhas})
		case errors.Is(err, coleta.ErrCheio):
			w.Header().Set("Retry-After", "1")
			http.Error(w, err.Error(), http.StatusTooManyRequests)
		case errors.Is(err, registro.ErrInvalida):
			http.Error(w, err.Error(), http.StatusBadRequest)
		case errors.As(err, &grande):
			http.Error(w, "lote acima de 1 MB", http.StatusRequestEntityTooLarge)
		case r.Context().Err() != nil: // o cliente desistiu
		default:
			slog.Error("não gravou", "erro", err)
			http.Error(w, "não foi gravado", http.StatusServiceUnavailable)
		}
	})
	mux.HandleFunc("GET /linhas", func(w http.ResponseWriter, r *http.Request) {
		q, agora := r.URL.Query(), time.Now()
		filtro := registro.Filtro{
			Desde: horario(q.Get("desde"), agora.Add(-time.Hour)), Ate: horario(q.Get("ate"), agora),
			Servico: q.Get("servico"), Texto: q.Get("texto"),
		}
		achadas, err := c.Consultar(r.Context(), filtro, 200)
		if err != nil {
			http.Error(w, "a consulta falhou", http.StatusInternalServerError)
			return
		}
		responder(w, http.StatusOK, achadas)
	})
	mux.HandleFunc("GET /contagem", func(w http.ResponseWriter, r *http.Request) {
		minutos, err := strconv.ParseInt(r.URL.Query().Get("minutos"), 10, 64)
		if err != nil || minutos < 1 || minutos > registro.Minutos {
			minutos = 5
		}
		type item struct {
			registro.Serie
			Total uint64 `json:"total"`
		}
		itens := []item{}
		for serie, total := range c.Contar(minutos) {
			itens = append(itens, item{serie, total})
		}
		responder(w, http.StatusOK, itens)
	})
	return mux
}

func horario(texto string, padrao time.Time) time.Time {
	if t, err := time.Parse(time.RFC3339, texto); err == nil {
		return t
	}
	return padrao
}

func responder(w http.ResponseWriter, status int, corpo any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.MarshalWrite(w, corpo); err != nil {
		slog.Warn("resposta interrompida", "erro", err)
	}
}
```

| Erro do coletor | Status | O que o cliente faz |
| --- | --- | --- |
| Nenhum | 200 | Esquece o lote |
| `ErrCheio` | 429 com `Retry-After` | Espera e manda de novo |
| `ErrInvalida` | 400 | Conserta. Repetir não adianta |
| Lote grande demais | 413 | Divide em dois |
| Disco com problema | 503 | Guarda e tenta mais tarde |

A diferença entre 400 e 503 é o que faz um bom cliente. Um erro 4xx diz “o problema é o seu pedido”. Um 5xx, e o 429, dizem “guarde e tente depois”.

O `http.MaxBytesReader` corta corpos acima de 1 MB. Sem ele, um único pedido poderia encher a memória.

## A montagem

```go cmd/coletor/main.go
package main

import (
	"context"
	"errors"
	"flag"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"exemplo.com/coletor/internal/coleta"
	"exemplo.com/coletor/internal/disco"
	"exemplo.com/coletor/internal/web"
)

func main() {
	endereco := flag.String("endereco", "127.0.0.1:8088", "onde escutar")
	pasta := flag.String("pasta", "dados", "onde ficam os segmentos")
	porSegmento := flag.Int64("segmento", 64<<20, "tamanho de cada segmento, em bytes")
	noTotal := flag.Int64("disco", 10<<30, "teto de disco, em bytes")
	vagas := flag.Int("vagas", 256, "lotes atendidos ao mesmo tempo")
	flag.Parse()
	if err := rodar(*endereco, *pasta, *porSegmento, *noTotal, *vagas); err != nil {
		slog.Error("coletor parou", "erro", err)
		os.Exit(1)
	}
}

func rodar(endereco, pasta string, porSegmento, noTotal int64, vagas int) error {
	diario, err := disco.Abrir(pasta, porSegmento, noTotal)
	if err != nil {
		return err
	}
	coletor, err := coleta.Novo(diario, vagas, 200*time.Millisecond)
	if err != nil {
		return err
	}
	servidor := &http.Server{
		Addr: endereco, Handler: web.Rotas(coletor),
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second, IdleTimeout: time.Minute,
	}

	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()
	caiu := make(chan error, 1)
	go func() { caiu <- servidor.ListenAndServe() }()
	slog.Info("coletor aberto", "endereco", endereco, "pasta", pasta)

	select {
	case err = <-caiu:
	case <-ctx.Done():
		parar() // um segundo Ctrl+C encerra na hora
		slog.Info("fechando: ninguém novo entra, quem está dentro termina")
		prazo, cancelar := context.WithTimeout(context.Background(), 20*time.Second)
		defer cancelar()
		err = servidor.Shutdown(prazo)
	}
	if err != nil && !errors.Is(err, http.ErrServerClosed) {
		return err // com gente ainda dentro, fechar a fila seria pior que sair
	}
	coletor.Encerrar()
	return diario.Close()
}
```

A ordem do desligamento é a parte delicada:

1. `Shutdown` fecha a porta e espera os pedidos em andamento.
2. `Encerrar` fecha a fila e espera a última gravação.
3. `Close` fecha o arquivo.

Trocar a ordem quebra o programa. Fechar a fila com alguém ainda mandando causa pânico: em Go, enviar para um *channel* fechado derruba tudo.

> [!nao] Interface para cada struct
>
> É comum ver `ColetorInterface`, `ServidorInterface` e uma só implementação de cada. Não ajuda ninguém. Aqui há interface onde **existem duas peças**: o disco de verdade e o disco lento dos testes.

> [!atencao] E a senha?
>
> O coletor escuta só em `127.0.0.1` e não pede autenticação. Para receber de outras máquinas, ponha na frente um servidor com HTTPS e senha por cliente. Log guarda segredo sem querer: e-mail, endereço, às vezes um *token* que alguém imprimiu por descuido.
