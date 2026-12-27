> [!definicao]
>
> O **`log/slog`** é o pacote de registro da biblioteca padrão. Cada linha tem hora, **nível**, uma mensagem e **campos** com nome. Isso se chama *log estruturado*.

> [!analogia] O diário de bordo com colunas
>
> “Hoje cedo o motor fez um barulho estranho” é difícil de procurar entre mil páginas. Num diário com **colunas** (data, peça, problema), você passa o dedo na coluna “peça” e acha todos os motores em segundos.

```animacao
diario-com-colunas-go
```

## O primeiro

```go
package main

import (
	"log/slog"
	"os"
)

// semHora tira a hora, só para o exemplo sair sempre igual.
func semHora(grupos []string, a slog.Attr) slog.Attr {
	if a.Key == slog.TimeKey && len(grupos) == 0 {
		return slog.Attr{}
	}
	return a
}

func main() {
	op := &slog.HandlerOptions{ReplaceAttr: semHora}

	log := slog.New(slog.NewTextHandler(os.Stdout, op))
	log.Info("pedido criado", "pedido", 77, "cliente", "Ana")

	log = slog.New(slog.NewJSONHandler(os.Stdout, op))
	log.Info("pedido criado", "pedido", 77, "cliente", "Ana")
}
```

```text
level=INFO msg="pedido criado" pedido=77 cliente=Ana
{"level":"INFO","msg":"pedido criado","pedido":77,"cliente":"Ana"}
```

A chamada é a mesma. O **handler** decide o formato. No seu computador, texto. No servidor, JSON, que as ferramentas de busca entendem.

Depois da mensagem, vêm pares: nome, valor, nome, valor.

## Mensagem fixa, dado no campo

| Assim | Em vez de |
| --- | --- |
| `log.Info("pedido criado", "pedido", id)` | `log.Info("pedido " + id + " criado")` |

Com a mensagem fixa, você conta quantos “pedido criado” houve hoje e filtra pelo número do cliente. Com o texto colado, cada linha é diferente de todas as outras.

## Níveis

```go
package main

import (
	"log/slog"
	"os"
)

func main() {
	nivel := new(slog.LevelVar) // Info por padrão, e pode mudar com tudo rodando
	log := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
		Level: nivel,
		ReplaceAttr: func(g []string, a slog.Attr) slog.Attr {
			if a.Key == slog.TimeKey {
				return slog.Attr{}
			}
			return a
		},
	}))

	log.Debug("abri a gaveta")
	log.Warn("estoque baixo", "peca", "cola", "resta", 2)

	nivel.Set(slog.LevelDebug)
	log.Debug("abri a gaveta")
}
```

```text
level=WARN msg="estoque baixo" peca=cola resta=2
level=DEBUG msg="abri a gaveta"
```

| Nível | Para |
| --- | --- |
| `Debug` | Detalhe de quem está investigando |
| `Info` | O que aconteceu de normal e importante |
| `Warn` | Estranho, e o sistema se virou |
| `Error` | Falhou, e alguém precisa olhar |

## Campos que acompanham

Num servidor, toda linha de um pedido deveria ter o número dele. O `With` cria um registrador que já leva o campo:

```go
package main

import (
	"errors"
	"log/slog"
	"os"
)

func main() {
	base := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		ReplaceAttr: func(g []string, a slog.Attr) slog.Attr {
			if a.Key == slog.TimeKey {
				return slog.Attr{}
			}
			return a
		},
	}))

	log := base.With("pedido", 77)
	log.Info("pagamento iniciado")
	log.Error("pagamento falhou", "erro", errors.New("cartão recusado"),
		slog.Group("cartao", "bandeira", "X", "final", "1234"))
}
```

```text
{"level":"INFO","msg":"pagamento iniciado","pedido":77}
{"level":"ERROR","msg":"pagamento falhou","pedido":77,"erro":"cartão recusado","cartao":{"bandeira":"X","final":"1234"}}
```

O `slog.Group` junta campos sob um nome.

## Esconder segredos

Um tipo com o método `LogValue` decide como aparece no registro:

```go
package main

import (
	"log/slog"
	"os"
)

type Token string

func (Token) LogValue() slog.Value { return slog.StringValue("***") }

func main() {
	log := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
		ReplaceAttr: func(g []string, a slog.Attr) slog.Attr {
			if a.Key == slog.TimeKey {
				return slog.Attr{}
			}
			return a
		},
	}))
	log.Info("entrou", "token", Token("abc123"))
}
```

```text
level=INFO msg=entrou token=***
```

> [!nao] Registrar e devolver o mesmo erro
>
> A mesma falha vira cinco linhas. Registre [uma vez, no topo](/conceitos/embrulhar-erros-no-go).

> [!atencao] Par faltando vira BADKEY
>
> `log.Info("oi", "pedido")`, sem o valor, imprime `!BADKEY=pedido`. O `go vet` avisa. Em trechos muito chamados, use `slog.Int("pedido", 77)`: o tipo fica certo, e há menos trabalho para a memória.
