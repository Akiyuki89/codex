> [!definicao]
>
> O pacote **`net/http/httptest`** tem duas ferramentas. O **`NewRecorder`** testa o **seu** servidor sem abrir porta. O **`NewServer`** finge ser o servidor **dos outros**, para testar o seu cliente.

> [!analogia] O ensaio e o figurante
>
> Para ensaiar a sua fala, você nem precisa de plateia: fala para um **gravador** e escuta depois. É o `Recorder`. Já para ensaiar um **diálogo**, precisa de alguém que responda. Chama um figurante e combina as falas dele. É o `NewServer`.

```animacao
gravador-e-figurante-go
```

## Testar o seu servidor

```go api.go
package loja

import (
	"encoding/json"
	"net/http"
)

// Rotas monta a API inteira.
func Rotas(precos map[string]int) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /precos/{peca}", func(w http.ResponseWriter, r *http.Request) {
		preco, ok := precos[r.PathValue("peca")]
		if !ok {
			http.Error(w, "não encontrada", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]int{"preco": preco})
	})
	return mux
}
```

```go api_test.go
package loja

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestPrecos(t *testing.T) {
	api := Rotas(map[string]int{"cola": 500})

	casos := []struct {
		nome, metodo, caminho string
		status                int
		corpo                 string
	}{
		{"existe", "GET", "/precos/cola", http.StatusOK, `{"preco":500}`},
		{"não existe", "GET", "/precos/serrote", http.StatusNotFound, "não encontrada"},
		{"método errado", "DELETE", "/precos/cola", http.StatusMethodNotAllowed, "Method Not Allowed"},
	}
	for _, c := range casos {
		t.Run(c.nome, func(t *testing.T) {
			pedido := httptest.NewRequest(c.metodo, c.caminho, nil)
			gravador := httptest.NewRecorder()

			api.ServeHTTP(gravador, pedido)

			if gravador.Code != c.status {
				t.Errorf("status = %d, esperado %d", gravador.Code, c.status)
			}
			if corpo := strings.TrimSpace(gravador.Body.String()); corpo != c.corpo {
				t.Errorf("corpo = %q, esperado %q", corpo, c.corpo)
			}
		})
	}
}
```

```bash
go test -v | grep -E '^ *(---|ok)'
```

```text
--- PASS: TestPrecos (0.00s)
    --- PASS: TestPrecos/existe (0.00s)
    --- PASS: TestPrecos/não_existe (0.00s)
    --- PASS: TestPrecos/método_errado (0.00s)
ok      exemplo    0.002s
```

O teste passa pelo **roteador inteiro**, com `api.ServeHTTP`. Se alguém errar o caminho da rota ou o método, ele pega. Chamar a função do handler direto deixaria isso de fora, e o `PathValue` viria vazio.

Para isso funcionar, a montagem das rotas fica numa função, a `Rotas`, e não na `main`.

## Testar o seu cliente

```go cliente.go
package loja

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
)

type Fornecedor struct {
	Base    string // o endereço vem de fora
	Cliente *http.Client
}

func (f Fornecedor) Preco(ctx context.Context, peca string) (int, error) {
	req, err := http.NewRequestWithContext(ctx, "GET", f.Base+"/precos/"+peca, nil)
	if err != nil {
		return 0, err
	}
	resp, err := f.Cliente.Do(req)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return 0, fmt.Errorf("fornecedor respondeu %d", resp.StatusCode)
	}
	var corpo struct{ Preco int }
	if err := json.NewDecoder(resp.Body).Decode(&corpo); err != nil {
		return 0, fmt.Errorf("ler preço: %w", err)
	}
	return corpo.Preco, nil
}
```

O teste sobe um fornecedor de mentira que está **fora do ar**, situação difícil de pedir ao de verdade:

```go
func TestFornecedorFora(t *testing.T) {
	falso := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer falso.Close()

	f := Fornecedor{Base: falso.URL, Cliente: falso.Client()}
	_, err := f.Preco(t.Context(), "cola")
	if err == nil || err.Error() != "fornecedor respondeu 503" {
		t.Errorf("erro = %v", err)
	}
}
```

```bash
go test -v -run Fornecedor | grep -E '^(---|ok)'
```

```text
--- PASS: TestFornecedorFora (0.00s)
--- PASS: TestFornecedorOK (0.00s)
ok      exemplo    0.005s
```

Repare que o endereço do fornecedor é um **campo**. Com o endereço escrito dentro da função, não haveria como trocar.

## Qual usar

| Quero testar | Ferramenta |
| --- | --- |
| Um handler ou as rotas | `NewRecorder` |
| O meu cliente HTTP | `NewServer` |
| HTTPS | `NewTLSServer` |
| Prazos e esperas, sem esperar de verdade | `NewTestServer`, do Go 1.27, com o [synctest](/conceitos/synctest-no-go) |

> [!atencao] O Recorder perdoa demais
>
> Ele não tem rede, prazos nem limite de conexões. Um erro de `WriteTimeout`, por exemplo, só aparece com um servidor de verdade. Tenha a maioria dos testes com o `Recorder` e alguns poucos com o `NewServer`.
