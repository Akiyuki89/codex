> [!definicao]
>
> **CORS** (*Cross-Origin Resource Sharing*) é a regra que diz se uma página de `loja.com` pode **ler** a resposta de `api.outra.com`. Quem aplica é o **navegador**. Quem autoriza é a **sua API**, com cabeçalhos.

> [!analogia] O porteiro e a lista de autorizados
>
> O mensageiro de outro prédio pede uma encomenda. O porteiro **interfona**: “a Loja Azul pode levar?”. Você responde “pode”, e ele entrega. Se ninguém atende, ele não entrega. O porteiro trabalha para **quem mora lá**, e não para você: é ele que protege o visitante da página.

```animacao
porteiro-e-lista-go
```

## O que é outra origem

Origem é **esquema + domínio + porta**. Mudou um dos três, é outra:

| Página | API | Mesma origem? |
| --- | --- | --- |
| `https://loja.com` | `https://loja.com/api` | Sim: nem precisa de CORS |
| `https://loja.com` | `https://api.loja.com` | Não |
| `http://localhost:5173` | `http://localhost:8080` | Não: a porta mudou |

A última linha é a que pega todo mundo no primeiro dia.

## O middleware

```go cors.go
package main

import (
	"net/http"
	"slices"
)

func cors(origens []string, proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Add("Vary", "Origin") // a resposta muda conforme a origem

		origem := r.Header.Get("Origin")
		if origem == "" || !slices.Contains(origens, origem) {
			proximo.ServeHTTP(w, r) // sem cabeçalho: o navegador não deixa ler
			return
		}
		h := w.Header()
		h.Set("Access-Control-Allow-Origin", origem)
		h.Set("Access-Control-Allow-Credentials", "true") // só se usa cookies

		pergunta := r.Method == http.MethodOptions && r.Header.Get("Access-Control-Request-Method") != ""
		if !pergunta {
			proximo.ServeHTTP(w, r)
			return
		}
		h.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE")
		h.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		h.Set("Access-Control-Max-Age", "600") // não pergunte de novo por 10 minutos
		w.WriteHeader(http.StatusNoContent)
	})
}
```

É um [middleware](/conceitos/middlewares-no-go) comum. Ele fica **por fora** do login: a pergunta do navegador chega sem cookie nem token, e não pode receber um 401.

## Conferir

```go main.go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	api := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, "peças") })
	h := cors([]string{"https://loja.com"}, api)

	for _, c := range []struct{ metodo, origem string }{
		{"OPTIONS", "https://loja.com"},
		{"POST", "https://loja.com"},
		{"POST", "https://golpe.com"},
	} {
		r := httptest.NewRequest(c.metodo, "/pecas", nil)
		r.Header.Set("Origin", c.origem)
		if c.metodo == "OPTIONS" {
			r.Header.Set("Access-Control-Request-Method", "POST")
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		fmt.Printf("%-7s %-17s %d corpo=%q libera=%q\n", c.metodo, c.origem,
			w.Code, w.Body, w.Header().Get("Access-Control-Allow-Origin"))
	}
}
```

```bash
go run .
```

```text
OPTIONS https://loja.com  204 corpo="" libera="https://loja.com"
POST    https://loja.com  200 corpo="peças" libera="https://loja.com"
POST    https://golpe.com 200 corpo="peças" libera=""
```

Olhe a **última linha** com atenção: o pedido do golpista **chegou** ao handler. Só faltou o cabeçalho, e o navegador esconde a resposta da página. CORS protege a **leitura**. Se o `POST` apagasse algo, teria apagado.

## Quem barra o pedido em si

Para isso existe a proteção contra pedidos de outra origem, o `http.CrossOriginProtection`. As duas se completam:

| | Decide |
| --- | --- |
| CORS | Quem pode **ler** a resposta |
| [CrossOriginProtection](/conceitos/seguranca-de-api-em-go) | Quem pode **mandar** um pedido que muda algo |

Se a sua página em outro domínio faz `POST` legítimo, libere-a nos dois: `AddTrustedOrigin("https://loja.com")`.

## A pergunta antes

O navegador manda o `OPTIONS`, chamado *preflight*, quando o pedido foge do que um formulário comum faria: um `PUT`, um `DELETE`, um JSON, um cabeçalho `Authorization`. Um `GET` simples vai direto.

Se você cadastrou `POST /pecas` no [mux](/conceitos/rotas-no-go), um `OPTIONS` ali daria 405. O middleware responde **antes** de chegar lá.

> [!sim] Mesmo endereço, sem CORS
>
> Se um proxy serve a página em `/` e a API em `/api`, tudo é a mesma origem, e este artigo deixa de ser necessário. Em desenvolvimento, o Vite e o Next fazem esse papel com um redirecionamento.

> [!nao] Devolver a origem que veio, sem conferir
>
> `Allow-Origin: <o que chegou>` junto de `Allow-Credentials: true` libera a internet inteira a ler com o cookie da Ana. E conferir com `strings.HasSuffix(origem, "loja.com")` aprova `golpeloja.com`.

> [!atencao] Funciona no curl, e não na página
>
> O `curl` não é navegador e ignora CORS. Se funciona num e falha no outro, abra a aba Rede, ache o `OPTIONS` e olhe os cabeçalhos da resposta. Quase sempre foi um 401, um 404 ou um 405 no lugar do 204. A biblioteca `rs/cors` cobre os casos menos comuns.
