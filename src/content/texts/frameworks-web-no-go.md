> [!definicao]
>
> Um **framework web** é uma biblioteca que acrescenta atalhos ao servidor: grupos de rotas, leitura e validação do corpo, middlewares prontos. Em Go, ele é **opcional**.

> [!analogia] Cozinhar em casa ou assinar um kit
>
> A sua cozinha já tem fogão, panela e faca: dá para fazer o jantar. O **kit** chega com tudo picado e receita impressa. Poupa tempo, e você passa a depender do cardápio dele. Se o jantar é um ovo frito, o kit só atrapalha.

```animacao
kit-de-jantar-go
```

## O que o net/http já faz

- [Rotas](/conceitos/rotas-no-go) com método e parâmetros.
- [Middlewares](/conceitos/middlewares-no-go), por composição.
- HTTPS e HTTP/2, [prazos](/conceitos/timeouts-e-encerramento-gracioso), arquivos, cookies.
- [Teste](/conceitos/httptest-no-go) sem abrir porta.

O que falta são **atalhos**: grupos com middleware próprio, leitura de JSON numa linha, erro devolvido pelo handler.

## A mesma rota em três sotaques

```go main.go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"

	"github.com/gin-gonic/gin"
	"github.com/go-chi/chi/v5"
)

func comNetHTTP() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /ola/{nome}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, "olá, ", r.PathValue("nome"))
	})
	return mux
}

func comChi() http.Handler {
	r := chi.NewRouter()
	r.Get("/ola/{nome}", func(w http.ResponseWriter, r *http.Request) { // o mesmo handler
		fmt.Fprint(w, "olá, ", chi.URLParam(r, "nome"))
	})
	return r
}

func comGin() http.Handler {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.GET("/ola/:nome", func(c *gin.Context) { // handler com a forma do Gin
		c.String(http.StatusOK, "olá, %s", c.Param("nome"))
	})
	return r
}

func main() {
	for _, h := range []http.Handler{comNetHTTP(), comChi(), comGin()} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "/ola/Ana", nil))
		fmt.Println(w.Code, w.Body)
	}
}
```

```text
200 olá, Ana
200 olá, Ana
200 olá, Ana
```

Olhe os parênteses do handler. No **Chi**, é o mesmo `(w, r)` da biblioteca padrão: dá para sair dele quando quiser. No **Gin**, é `*gin.Context`: todo o seu código passa a falar essa língua.

## Lado a lado

| | Forma do handler | Ponto forte | O preço |
| --- | --- | --- | --- |
| `net/http` | A padrão | Nenhuma dependência | Você escreve as ajudantes |
| **Chi** | A padrão | Grupos e middlewares prontos | Uma dependência pequena |
| **Gin** | Própria | Leitura e validação numa linha, muita gente usa | Acopla os handlers a ele |
| **Echo** | Própria | O handler devolve `error` | Acopla os handlers a ele |
| **Fiber** | Própria | Parecido com o Express, do Node | Usa o *fasthttp*: middlewares do `net/http` não encaixam direto |

## Como decidir

**Três perguntas**

```fluxo
São menos de umas trinta rotas? Biblioteca padrão
Quer grupos e middlewares sem mudar os handlers? Chi
O time já conhece Gin ou Echo? Use o que o time conhece
```

> [!sim] Proteja o miolo
>
> Seja qual for a escolha, o handler só **lê** o pedido, chama uma função sua e **escreve** a resposta. A função de negócio não recebe `gin.Context`. Assim, trocar de framework é trocar uma casca.

> [!nao] Escolher pelo gráfico de velocidade
>
> Os testes de framework medem uma rota que responde “olá”. Na sua API, quem gasta o tempo é o banco. A diferença entre roteadores some.

> [!atencao] Menos peças, menos manutenção
>
> Cada dependência é algo a atualizar e a vigiar por anos. Escreva a primeira versão com a biblioteca padrão. Se você se pegar reescrevendo um framework inteiro, aí adote um.
