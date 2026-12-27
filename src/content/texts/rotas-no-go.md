> [!definicao]
>
> Uma **rota** liga um **método** e um **caminho** a um [handler](/conceitos/handlers-no-go). O roteador da biblioteca padrão se chama **`http.ServeMux`** e, desde o Go 1.22, entende parâmetros.

> [!analogia] A portaria do prédio comercial
>
> “Bom dia, vim **entregar** um pacote na sala **302**.” O porteiro olha o **que** você veio fazer e **onde**, e aponta o elevador certo. “Entregar” e “buscar” podem ter portas diferentes, mesmo na mesma sala.

```animacao
portaria-das-rotas-go
```

## Cadastrar rotas

```go main.go
package main

import (
	"fmt"
	"log"
	"net/http"
	"strconv"
)

func listar(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, "todas as peças")
}

func ver(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, "o id precisa ser um número", http.StatusBadRequest)
		return
	}
	fmt.Fprintln(w, "peça", id)
}

func criar(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusCreated)
	fmt.Fprintln(w, "criada")
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /pecas", listar)
	mux.HandleFunc("POST /pecas", criar)
	mux.HandleFunc("GET /pecas/{id}", ver)
	mux.HandleFunc("GET /fotos/{caminho...}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "foto", r.PathValue("caminho"))
	})

	log.Fatal(http.ListenAndServe("localhost:8080", mux))
}
```

```bash
curl localhost:8080/pecas
curl -X POST localhost:8080/pecas
curl localhost:8080/pecas/42
curl localhost:8080/pecas/abc
curl localhost:8080/fotos/2026/natal/arvore.jpg
```

```text
todas as peças
criada
peça 42
o id precisa ser um número
foto 2026/natal/arvore.jpg
```

O texto da rota é **método, espaço, caminho**. O que vem entre chaves é um buraco, e `r.PathValue` diz o que caiu nele. É sempre texto: converta e confira.

## As respostas que vêm de graça

```bash
curl -s -o /dev/null -w "%{http_code}\n" localhost:8080/nada
curl -s -i -X DELETE localhost:8080/pecas | head -3
```

```text
404
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD, POST
Content-Type: text/plain; charset=utf-8
```

Caminho que não existe: **404**. Caminho que existe com outro método: **405**, e o cabeçalho `Allow` conta quais valem.

## Os formatos

| Padrão | Combina com |
| --- | --- |
| `GET /pecas` | Só `/pecas` (e atende HEAD também) |
| `/pecas` | Qualquer método |
| `GET /pecas/{id}` | `/pecas/42`, mas não `/pecas/42/fotos` |
| `GET /fotos/{caminho...}` | Tudo dali para baixo |
| `/fotos/` | Tudo que começa assim |
| `GET /{$}` | **Só** a raiz `/` |

O `{$}` existe porque `GET /` sozinho combina com **tudo** o que sobrou. É a pegadinha mais comum: a página inicial aparecendo em qualquer endereço errado.

## Quem ganha quando duas combinam?

A **mais específica**. `GET /pecas/novidades` vence `GET /pecas/{id}`, em qualquer ordem de cadastro. Se duas empatam de um jeito que ninguém consegue decidir, o programa **nem começa**: ele para com um panic no cadastro.

## Agrupar

Para um prefixo comum, como `/api/v1`, use um mux dentro do outro:

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	api := http.NewServeMux()
	api.HandleFunc("GET /pecas", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, "peças da v1")
	})

	raiz := http.NewServeMux()
	raiz.Handle("/api/v1/", http.StripPrefix("/api/v1", api))

	resposta := httptest.NewRecorder()
	raiz.ServeHTTP(resposta, httptest.NewRequest("GET", "/api/v1/pecas", nil))
	fmt.Println(resposta.Code, resposta.Body)
}
```

```text
200 peças da v1
```

O `StripPrefix` tira o prefixo antes de entregar. Assim, o mux de dentro não sabe onde foi montado.

> [!sim] Crie o seu mux
>
> `http.HandleFunc`, sem mux, usa um roteador **global**. Qualquer pacote importado pode pendurar rotas nele. Com `http.NewServeMux()`, as rotas são só as suas.

> [!atencao] Espaço a mais quebra
>
> `"GET  /pecas"` com dois espaços funciona, mas `"/pecas/{id }"` não, e o panic aparece ao subir. A vantagem de falhar na partida: um teste que só **monta** as rotas já pega o engano.
