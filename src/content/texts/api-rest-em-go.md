> [!definicao]
>
> Uma **API REST** oferece dados pela rede usando o próprio HTTP: o **endereço** diz de que coisa se fala, o **método** diz o que fazer, e o **status** diz como foi. Os dados vão em [JSON](/conceitos/json-no-go).

> [!analogia] O balcão da biblioteca
>
> Estante 5, livro 42 é o **endereço**. “Quero ver”, “quero devolver”, “quero doar um novo” são os **verbos**. E a resposta da bibliotecária é sempre clara: “aqui está”, “esse não existe”, “faltou preencher a ficha”. Você não precisa conhecer o depósito.

```animacao
ficha-da-biblioteca-go
```

## O mapa

| Pedido | Faz | Se deu certo |
| --- | --- | --- |
| `GET /livros` | Lista | 200 |
| `POST /livros` | Cria | 201 |
| `GET /livros/42` | Mostra um | 200 |
| `DELETE /livros/42` | Apaga | 204, sem corpo |

## As duas ajudantes

```go json.go
package main

import (
	"encoding/json"
	"fmt"
	"net/http"
)

func escrever(w http.ResponseWriter, status int, dados any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(dados)
}

func falhar(w http.ResponseWriter, status int, mensagem string) {
	escrever(w, status, map[string]string{"erro": mensagem})
}

// ler lê um valor JSON do corpo, com limite de 1 MB.
func ler[T any](w http.ResponseWriter, r *http.Request) (T, error) {
	var dados T
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&dados); err != nil {
		return dados, fmt.Errorf("ler JSON: %w", err)
	}
	return dados, nil
}
```

O **`MaxBytesReader`** corta quem mandar mais de 1 MB. Sem ele, um único pedido de 10 GB derruba o servidor.

## A API

```go main.go
package main

import (
	"log"
	"net/http"
	"strconv"
	"sync"
)

type Livro struct {
	ID     int    `json:"id"`
	Titulo string `json:"titulo"`
}

type Biblioteca struct {
	mu      sync.Mutex // protege os dois campos abaixo
	livros  map[int]Livro
	proximo int
}

func (b *Biblioteca) criar(w http.ResponseWriter, r *http.Request) {
	entrada, err := ler[struct {
		Titulo string `json:"titulo"`
	}](w, r)
	if err != nil || entrada.Titulo == "" {
		falhar(w, http.StatusBadRequest, "envie um título")
		return
	}

	b.mu.Lock()
	b.proximo++
	livro := Livro{ID: b.proximo, Titulo: entrada.Titulo}
	b.livros[livro.ID] = livro
	b.mu.Unlock()

	w.Header().Set("Location", "/livros/"+strconv.Itoa(livro.ID))
	escrever(w, http.StatusCreated, livro)
}

func (b *Biblioteca) ver(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		falhar(w, http.StatusBadRequest, "id inválido")
		return
	}

	b.mu.Lock()
	livro, ok := b.livros[id]
	b.mu.Unlock()

	if !ok {
		falhar(w, http.StatusNotFound, "livro não encontrado")
		return
	}
	escrever(w, http.StatusOK, livro)
}

func main() {
	b := &Biblioteca{livros: map[int]Livro{}}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /livros", b.criar)
	mux.HandleFunc("GET /livros/{id}", b.ver)
	log.Fatal(http.ListenAndServe("localhost:8080", mux))
}
```

```bash
curl -i -d '{"titulo":"Dom Casmurro"}' localhost:8080/livros
curl localhost:8080/livros/1
curl localhost:8080/livros/9
curl -d '{"titulo":' localhost:8080/livros
```

```text
HTTP/1.1 201 Created
Content-Type: application/json
Location: /livros/1
Date: Sun, 27 Dec 2026 09:01:49 GMT
Content-Length: 33

{"id":1,"titulo":"Dom Casmurro"}
{"id":1,"titulo":"Dom Casmurro"}
{"erro":"livro não encontrado"}
{"erro":"envie um título"}
```

Repare: o corpo de entrada é uma struct **diferente** da `Livro`. Assim, ninguém escolhe o próprio `id`. E a trava foi solta **antes** de escrever a resposta, porque o cliente pode ser lento.

## Os status que resolvem quase tudo

| Status | Quer dizer |
| --- | --- |
| 200, 201, 204 | Deu certo; criou; deu certo e não há o que mostrar |
| 400 | O pedido está malfeito |
| 401 e 403 | Não sei quem é você; sei, e você não pode |
| 404 | Não existe |
| 409 | Briga com o estado atual, como e-mail repetido |
| 422 | Li, e os [valores não servem](/conceitos/validacao-de-entrada-no-go) |
| 500 | A culpa é nossa |

A lista ficou grande? Veja [paginação](/conceitos/paginacao-no-go). Outros times vão usar a API? Descreva-a com [OpenAPI](/conceitos/openapi-no-go).

> [!nao] Mandar o erro cru para o cliente
>
> `falhar(w, 500, err.Error())` pode contar o nome da tabela, o caminho do arquivo ou a consulta. Registre o erro completo no [log](/conceitos/slog-no-go) e responda “erro interno”.

> [!atencao] Lista vazia é lista
>
> Um slice `nil` vira `null` no JSON da versão 1. Quem está do outro lado faz `livros.map(...)`, e a tela quebra. Comece com `livros := []Livro{}` ou use o [json/v2](/conceitos/json-v2-no-go).
