> [!definicao]
>
> Um **handler** é quem atende um pedido HTTP: lê o **pedido** (`*http.Request`) e escreve a **resposta** (`http.ResponseWriter`). O pacote **`net/http`** cuida do resto e serve para produção.

> [!analogia] O guichê do cartório
>
> Cada pessoa chega com um **formulário** preenchido e sai com um **papel** na mão. O atendente lê o primeiro e escreve o segundo. E o cartório é grande: para cada pessoa que entra, surge um atendente. Ninguém espera o anterior terminar.

```animacao
guiche-do-cartorio-go
```

## O servidor

```go main.go
package main

import (
	"fmt"
	"log"
	"net/http"
)

func ola(w http.ResponseWriter, r *http.Request) {
	nome := r.URL.Query().Get("nome")
	if nome == "" {
		http.Error(w, "diga o seu nome", http.StatusBadRequest)
		return
	}
	fmt.Fprintf(w, "Olá, %s!\n", nome)
}

func main() {
	http.HandleFunc("/ola", ola)

	log.Println("ouvindo em http://localhost:8080")
	log.Fatal(http.ListenAndServe("localhost:8080", nil))
}
```

Rode com `go run .`. Em outro terminal:

```bash
curl "localhost:8080/ola?nome=Ana"
curl -i localhost:8080/ola
```

```text
Olá, Ana!
HTTP/1.1 400 Bad Request
Content-Type: text/plain; charset=utf-8
X-Content-Type-Options: nosniff
Date: Sun, 27 Dec 2026 09:01:39 GMT
Content-Length: 16

diga o seu nome
```

Uma função com esses dois parâmetros já é um handler. O `HandleFunc` a liga a um endereço.

## O que há no pedido

| Quero | Onde está |
| --- | --- |
| Método (GET, POST…) | `r.Method` |
| Caminho | `r.URL.Path` |
| `?nome=Ana` | `r.URL.Query().Get("nome")` |
| Cabeçalho | `r.Header.Get("Authorization")` |
| Corpo | `r.Body`, que é um [Reader](/conceitos/io-reader-e-io-writer) |
| Campo de formulário | `r.FormValue("email")` |
| Aviso de que o cliente desistiu | `r.Context()` |

## A ordem da resposta

**Sempre nesta ordem**

```fluxo
Cabeçalhos, com w.Header().Set
Status, com w.WriteHeader
Corpo, com w.Write ou fmt.Fprint
```

Escreveu o primeiro byte do corpo? O status **200** já foi embora, e não dá para mudar. Por isso, confira tudo antes de começar a escrever.

## Um handler com ferramentas

Handlers de verdade precisam de banco, registro, configuração. Ponha tudo numa struct e use **métodos**:

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
)

type Loja struct {
	nome    string
	visitas atomic.Int64 // muitos pedidos ao mesmo tempo
}

func (l *Loja) inicio(w http.ResponseWriter, r *http.Request) {
	n := l.visitas.Add(1)
	fmt.Fprintf(w, "%s, visita %d\n", l.nome, n)
}

func main() {
	loja := &Loja{nome: "Ferragens Sol"}

	// httptest faz um pedido de mentira, sem abrir porta.
	for range 2 {
		resposta := httptest.NewRecorder()
		loja.inicio(resposta, httptest.NewRequest("GET", "/", nil))
		fmt.Print(resposta.Body)
	}
}
```

```text
Ferragens Sol, visita 1
Ferragens Sol, visita 2
```

> [!nao] Um campo comum como contador
>
> Cada pedido roda em **outra goroutine**. Um `visitas++` num `int` seria uma [corrida de dados](/conceitos/data-race-no-go). Use atômico ou [Mutex](/conceitos/mutex-e-rwmutex).

> [!nao] Esquecer o return
>
> O `http.Error` **não para** a função. Sem o `return` depois dele, o handler continua e escreve uma segunda resposta em cima da primeira.

## Servir arquivos

`http.FileServerFS(site)` entrega uma pasta inteira. Junto com o [embed](/conceitos/embed-no-go), as páginas vão dentro do executável.

> [!atencao] Este servidor ainda não está pronto para a rua
>
> O `http.ListenAndServe` não tem **nenhum** limite de tempo. Uma conexão que manda um byte por minuto segura um atendente para sempre. O [servidor com prazos](/conceitos/timeouts-e-encerramento-gracioso) resolve, com quatro linhas.
