> [!definicao]
>
> Além de [prazo e cancelamento](/conceitos/context-no-go), o context leva **valores**: dados pendurados na entrada do pedido e lidos lá no fundo. Use **`context.WithValue`** para o que **acompanha** o pedido inteiro.

> [!analogia] A pulseira do parque
>
> Na entrada, você ganha uma **pulseira** com o seu número e a cor do ingresso. Todo brinquedo sabe ler. Você não precisa repetir quem é a cada fila. Mas ninguém escreve na pulseira “quero duas pipocas”: isso você **diz** no balcão.

```animacao
pulseira-do-parque-go
```

## Pôr e ler

```go pedido.go
// Package pedido guarda quem fez o pedido e o número dele.
package pedido

import "context"

type chave int // tipo minúsculo: só este pacote consegue criar a chave

const (
	chaveID chave = iota
	chaveUsuario
)

func ComID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, chaveID, id)
}

// ID devolve o número do pedido, ou "sem-id".
func ID(ctx context.Context) string {
	if id, ok := ctx.Value(chaveID).(string); ok {
		return id
	}
	return "sem-id"
}

func ComUsuario(ctx context.Context, nome string) context.Context {
	return context.WithValue(ctx, chaveUsuario, nome)
}

func Usuario(ctx context.Context) (string, bool) {
	nome, ok := ctx.Value(chaveUsuario).(string)
	return nome, ok
}
```

```go pedido_test.go
package pedido

import (
	"context"
	"fmt"
)

func Example() {
	ctx := ComID(context.Background(), "p-77")
	ctx = ComUsuario(ctx, "Ana")

	nome, ok := Usuario(ctx)
	fmt.Println(ID(ctx), nome, ok)
	fmt.Println(ID(context.Background()))
	// Output:
	// p-77 Ana true
	// sem-id
}
```

```bash
go test .
```

```text
ok      exemplo    0.001s
```

Repare no desenho:

- O `ctx.Value` devolve [`any`](/conceitos/type-assertion-e-type-switch). O **par de funções** faz a conversão num lugar só.
- O tipo `chave` é do pacote. Outro pacote com a sua própria chave `0` não atrapalha: os **tipos** são diferentes.
- `WithValue` não altera o context. Ele devolve **outro**, com o valor por cima.

## O lugar natural: um middleware

```go
type chaveID struct{}

func comNumero(proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := cmp.Or(r.Header.Get("X-Request-ID"), uuid.New().String())
		w.Header().Set("X-Request-ID", id)

		ctx := context.WithValue(r.Context(), chaveID{}, id)
		proximo.ServeHTTP(w, r.WithContext(ctx)) // o pedido segue com a pulseira
	})
}

func buscarNoBanco(ctx context.Context) { // lá no fundo, sem parâmetro a mais
	fmt.Println("consulta do pedido", ctx.Value(chaveID{}))
}

func main() {
	h := comNumero(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		buscarNoBanco(r.Context())
	}))
	r := httptest.NewRequest("GET", "/", nil)
	r.Header.Set("X-Request-ID", "p-77")
	h.ServeHTTP(httptest.NewRecorder(), r)
}
```

```text
consulta do pedido p-77
```

O número entrou na porta e chegou ao banco sem passar por cinco assinaturas. Com ele em cada linha do [slog](/conceitos/slog-no-go), você segue um pedido do começo ao fim.

## O que pendurar

| Dado | No context? |
| --- | --- |
| Número do pedido, rastreio | Sim |
| Quem está logado | Sim, posto pelo middleware de login |
| Idioma do pedido | Sim |
| Conexão com o banco, logger, configuração | **Não**: são do servidor, vão na [struct dele](/conceitos/injecao-de-dependencia-no-go) |
| O id do produto a buscar | **Não**: é parâmetro |

A pergunta que decide: **a função deixa de funcionar sem isso?** Se sim, é parâmetro. Quem lê a assinatura precisa ver.

## Como ele procura

Cada `WithValue` embrulha o anterior. A busca vai de fora para dentro, um por um:

```ramos
ctx.Value(chave)
usuário: não é
número do pedido: é este
raiz: vazio, devolve nil
```

Com cinco valores, ninguém nota. Com cinquenta, sim. Se há muitos dados do mesmo assunto, pendure **uma** struct.

> [!nao] Usar texto como chave
>
> `ctx.Value("usuario")` funciona até outra biblioteca escolher a mesma palavra. O [staticcheck](/conceitos/linters-e-govulncheck) reclama disso. Com um tipo próprio, o conflito é impossível.

> [!sim] O valor não muda depois de entrar
>
> Pendure algo que ninguém altera: um texto, um número, uma struct só de leitura. Um map ali seria compartilhado por todas as goroutines do pedido, sem trava.

> [!atencao] A ausência precisa ter resposta
>
> Um teste, ou uma tarefa noturna, chama a sua função com `context.Background()`, sem pulseira. Por isso `ID` devolve `"sem-id"`, e `Usuario` devolve o `bool`. Uma conversão direta, sem o `ok`, daria panic justo aí.
