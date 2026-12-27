> [!definicao]
>
> Na **[arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal)**, a regra do negócio fica no **núcleo**, que só conhece Go. Ele declara **portas** (interfaces). Banco, HTTP e fila são **adaptadores**, encaixados por fora.

> [!analogia] O videogame
>
> O console tem uma saída de vídeo e entradas para controle. Ele não sabe se a TV é nova, nem se o controle é com fio. O **jogo** roda igual. Trocar de TV não pede outro console. E dá para testar o jogo na loja, ligado num **monitor qualquer**.

```animacao
videogame-e-tv-go
```

## As pastas

```arvore
loja/
├── go.mod
├── main.go  # encaixa as peças
└── internal/
    ├── pedido/  # o núcleo: regras e portas
    │   └── pedido.go
    ├── memoria/  # adaptador: guarda
    │   └── memoria.go
    └── web/  # adaptador: recebe HTTP
        └── web.go
```

## O núcleo

```go internal/pedido/pedido.go
// Package pedido tem as regras de pedidos. Não conhece banco nem HTTP.
package pedido

import (
	"context"
	"errors"
	"fmt"
)

var (
	ErrNaoExiste   = errors.New("pedido não existe")
	ErrJaCancelado = errors.New("pedido já cancelado")
	ErrEnviado     = errors.New("pedido enviado não pode ser cancelado")
)

type Pedido struct {
	ID        int
	Enviado   bool
	Cancelado bool
}

// Cancelar é a regra. Ela mora na própria struct.
func (p *Pedido) Cancelar() error {
	switch {
	case p.Cancelado:
		return ErrJaCancelado
	case p.Enviado:
		return ErrEnviado
	}
	p.Cancelado = true
	return nil
}

// Guarda é uma porta: o que o núcleo precisa de quem guarda pedidos.
type Guarda interface {
	Buscar(ctx context.Context, id int) (Pedido, error)
	Salvar(ctx context.Context, p Pedido) error
}

type Servico struct{ guarda Guarda }

func NovoServico(g Guarda) *Servico { return &Servico{guarda: g} }

func (s *Servico) Cancelar(ctx context.Context, id int) error {
	p, err := s.guarda.Buscar(ctx, id)
	if err != nil {
		return fmt.Errorf("cancelar pedido %d: %w", id, err)
	}
	if err := p.Cancelar(); err != nil {
		return err
	}
	return s.guarda.Salvar(ctx, p)
}
```

A porta está **aqui**, do lado de quem precisa. É o costume das [interfaces em Go](/conceitos/desenho-de-interfaces-no-go), e é o coração desta arquitetura.

## Os adaptadores

```go internal/memoria/memoria.go
// Package memoria guarda pedidos num map. Em produção, o irmão dele usa um banco.
package memoria

import (
	"context"
	"sync"

	"exemplo/internal/pedido"
)

type Guarda struct {
	mu      sync.Mutex
	pedidos map[int]pedido.Pedido
}

func Nova(iniciais ...pedido.Pedido) *Guarda {
	g := &Guarda{pedidos: map[int]pedido.Pedido{}}
	for _, p := range iniciais {
		g.pedidos[p.ID] = p
	}
	return g
}

func (g *Guarda) Buscar(_ context.Context, id int) (pedido.Pedido, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	p, ok := g.pedidos[id]
	if !ok {
		return p, pedido.ErrNaoExiste // o erro é do núcleo, não do banco
	}
	return p, nil
}

func (g *Guarda) Salvar(_ context.Context, p pedido.Pedido) error {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.pedidos[p.ID] = p
	return nil
}
```

```go internal/web/web.go
// Package web traduz HTTP para o núcleo, e os erros do núcleo para status.
package web

import (
	"errors"
	"net/http"
	"strconv"

	"exemplo/internal/pedido"
)

func Rotas(s *pedido.Servico) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("DELETE /pedidos/{id}", func(w http.ResponseWriter, r *http.Request) {
		id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			http.Error(w, "id inválido", http.StatusBadRequest)
			return
		}
		switch err := s.Cancelar(r.Context(), id); {
		case err == nil:
			w.WriteHeader(http.StatusNoContent)
		case errors.Is(err, pedido.ErrNaoExiste):
			http.Error(w, "não existe", http.StatusNotFound)
		case errors.Is(err, pedido.ErrEnviado), errors.Is(err, pedido.ErrJaCancelado):
			http.Error(w, err.Error(), http.StatusConflict)
		default:
			http.Error(w, "erro interno", http.StatusInternalServerError)
		}
	})
	return mux
}
```

## Encaixar

```go main.go
package main

import (
	"fmt"
	"net/http/httptest"

	"exemplo/internal/memoria"
	"exemplo/internal/pedido"
	"exemplo/internal/web"
)

func main() {
	guarda := memoria.Nova(pedido.Pedido{ID: 1}, pedido.Pedido{ID: 2, Enviado: true})
	h := web.Rotas(pedido.NovoServico(guarda)) // só aqui todos se conhecem

	for _, url := range []string{"/pedidos/1", "/pedidos/1", "/pedidos/2", "/pedidos/3"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("DELETE", url, nil))
		fmt.Println(url, w.Code)
	}
}
```

```bash
go run .
echo
go list -f '{{.Name}} importa {{join .Imports ", "}}' ./internal/...
```

```text
/pedidos/1 204
/pedidos/1 409
/pedidos/2 409
/pedidos/3 404

memoria importa context, exemplo/internal/pedido, sync
pedido importa context, errors, fmt
web importa errors, exemplo/internal/pedido, net/http, strconv
```

A segunda parte é a **prova**. O `pedido` importa três pacotes da biblioteca padrão, e mais nada. No dia em que aparecer `net/http` ou `pgx` ali, alguém furou o desenho.

## Quando usar

| Projeto | Escolha |
| --- | --- |
| Uma ferramenta de terminal, um serviço de três rotas | Não. Uma pasta e funções bastam |
| CRUD puro, sem regra nenhuma | Pouco ganho: as camadas só repassam |
| Regras que mudam muito, vários jeitos de entrar | **Sim** |
| Vai viver anos, com várias pessoas | **Sim** |

> [!sim] Comece pelo núcleo e pela memória
>
> Escreva a regra, o adaptador de memória e os testes. Só depois escolha o banco. Você descobre do que a porta precisa **antes** de o SQL opinar.

> [!nao] Uma interface para cada struct
>
> `Servico` não precisa de interface: só existe um. Porta é para o que fica **do outro lado** da fronteira, como banco, e-mail e relógio.

> [!atencao] Os nomes dizem o assunto
>
> Pastas chamadas `ports`, `adapters`, `usecases` e `entities` contam qual livro você leu. `pedido`, `estoque` e `web` contam o que o sistema **faz**. A arquitetura está nos imports, e não nas placas.
