> [!definicao]
>
> Numa API, um erro precisa virar **duas** mensagens: uma para o **cliente**, curta e segura, e outra para **você**, com todos os detalhes. A tradução para o status HTTP fica num **lugar só**.

> [!analogia] A recepção do laboratório
>
> O técnico escreve no prontuário: “centrífuga 2 travou às 14h07”. A recepcionista diz ao paciente: “**Tivemos um problema. O seu protocolo é 8841.**” Os dois falam a verdade. Com o protocolo na mão, o laboratório acha a página certa do prontuário.

```animacao
recepcao-do-laboratorio-go
```

## O miolo não sabe de HTTP

```go loja.go
package main

import (
	"errors"
	"fmt"
)

var (
	ErrNaoExiste  = errors.New("não existe")
	ErrSemEstoque = errors.New("sem estoque")
)

func comprar(item string) error {
	switch item {
	case "cola":
		return nil
	case "fita":
		return fmt.Errorf("comprar %s: %w", item, ErrSemEstoque)
	case "serra":
		return errors.New("dial tcp 10.0.3.7:5432: connection refused")
	default:
		return fmt.Errorf("comprar %s: %w", item, ErrNaoExiste)
	}
}
```

São [sentinelas](/conceitos/erros-proprios-no-go) comuns. A mesma função serve à API, a um comando de terminal e a um teste.

## O tradutor

```go erros.go
package main

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"uuid"
)

// Problema segue o formato da RFC 9457 (Problem Details).
type Problema struct {
	Titulo  string `json:"title"`
	Status  int    `json:"status"`
	Detalhe string `json:"detail,omitempty"`
	Pedido  string `json:"instance"`
}

func traduzir(err error) (int, string) {
	switch {
	case errors.Is(err, ErrNaoExiste):
		return http.StatusNotFound, "Esse item não está no catálogo."
	case errors.Is(err, ErrSemEstoque):
		return http.StatusConflict, "O item acabou."
	default:
		return http.StatusInternalServerError, "" // nada de detalhe para fora
	}
}

func responderErro(w http.ResponseWriter, r *http.Request, err error) {
	id := "urn:uuid:" + uuid.New().String()
	status, detalhe := traduzir(err)
	if status >= 500 {
		slog.ErrorContext(r.Context(), "falha no pedido", "id", id, "rota", r.Pattern, "erro", err)
	}
	w.Header().Set("Content-Type", "application/problem+json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(Problema{http.StatusText(status), status, detalhe, id})
}
```

## O handler que devolve erro

Um [tipo função com método](/conceitos/metodos-como-valores-no-go) deixa cada handler só dizer o que deu errado:

```go main.go
package main

import (
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
)

type rota func(w http.ResponseWriter, r *http.Request) error

func (f rota) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if err := f(w, r); err != nil {
		responderErro(w, r, err)
	}
}

func postCompra(w http.ResponseWriter, r *http.Request) error {
	if err := comprar(r.PathValue("item")); err != nil {
		return err // sem status, sem JSON, sem registro
	}
	fmt.Fprintln(w, "comprado")
	return nil
}

func main() {
	slog.SetDefault(slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{ReplaceAttr: semHoraNemID})))

	mux := http.NewServeMux()
	mux.Handle("POST /compras/{item}", rota(postCompra))

	for _, item := range []string{"cola", "fita", "serra"} {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest("POST", "/compras/"+item, nil))
		corpo, _ := io.ReadAll(w.Body)
		texto, _, _ := strings.Cut(string(corpo), `,"instance"`) // o id muda sempre
		fmt.Println(w.Code, strings.TrimSpace(texto))
	}
}

// só para a saída deste exemplo não mudar a cada execução
func semHoraNemID(_ []string, a slog.Attr) slog.Attr {
	if a.Key == "time" || a.Key == "id" {
		return slog.Attr{}
	}
	return a
}
```

```bash
go run .
```

```text
200 comprado
409 {"title":"Conflict","status":409,"detail":"O item acabou."
level=ERROR msg="falha no pedido" rota="POST /compras/{item}" erro="dial tcp 10.0.3.7:5432: connection refused"
500 {"title":"Internal Server Error","status":500
```

O endereço do banco apareceu no registro, e **não** na resposta. O `id` está nos dois lados: quando a Ana mandar o print da tela, você acha a linha.

## Qual status

| O que houve | Status |
| --- | --- |
| O corpo não é um JSON válido | 400 |
| Não se identificou | 401 |
| Identificou-se, e não pode | 403 |
| Não existe | 404 |
| Conflita com o estado atual | 409 |
| Leu bem, mas os dados não passam na regra | 422 |
| Pedidos demais | 429 |
| Culpa sua | 500 |
| Um serviço de que você depende falhou ou demorou | 502 ou 504 |

> [!sim] Registre uma vez, na borda
>
> O tradutor é o único que registra. Se cada camada fizer isso, uma falha vira cinco linhas iguais, e você conta cinco problemas.

> [!nao] Mandar err.Error() ao cliente
>
> Parece prático, e um dia a mensagem traz o nome da tabela, o endereço interno ou um pedaço da consulta. Texto para fora é texto que **você** escreveu.

> [!atencao] Depois da primeira letra, o status já foi
>
> Se o handler começou a escrever o corpo e só então falhou, o 200 já saiu, e `WriteHeader` não muda mais nada. Monte a resposta inteira primeiro, e escreva no fim.
