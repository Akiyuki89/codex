> [!definicao]
>
> **Opções funcionais** são um padrão em que a função aceita, no fim, **quantas opções você quiser**: `Novo("api", ComPrazo(2*time.Second))`. Cada opção é uma função pequena que ajusta um campo.

> [!analogia] O pedido no balcão de sanduíches
>
> “Um misto.” Ele já vem de um jeito: pão francês, queijo, presunto. Quem quer diferente **diz só a diferença**: “um misto, **sem cebola**, **com ovo**”. Ninguém recita a lista inteira. E, se amanhã houver abacaxi, os pedidos antigos continuam valendo.

```animacao
misto-com-ovo-go
```

## O problema

```go
c := NovoCliente("https://api.exemplo.com", 5*time.Second, 3, true, nil, false)
```

O que é o `true`? E o `nil`? Quem lê precisa abrir a outra tela. E acrescentar um sétimo parâmetro quebra **todos** que chamam.

## Primeira solução: uma struct

```go
type Opcoes struct {
	Prazo      time.Duration // zero vira 5 s
	Tentativas int           // zero vira 3
}

novo := func(url string, o Opcoes) string {
	o.Prazo = cmp.Or(o.Prazo, 5*time.Second)
	o.Tentativas = cmp.Or(o.Tentativas, 3)
	return fmt.Sprintf("%s prazo=%v tentativas=%d", url, o.Prazo, o.Tentativas)
}

fmt.Println(novo("api", Opcoes{Tentativas: 5}))
fmt.Println(novo("api", Opcoes{Tentativas: 0})) // queria zero mesmo
```

```text
api prazo=5s tentativas=5
api prazo=5s tentativas=3
```

Os campos têm nome, e o que falta ganha um padrão. É a forma mais direta, e a biblioteca padrão usa muito (`http.Server`, `slog.HandlerOptions`).

O limite apareceu na segunda linha: o **zero** quer dizer “não informei”. Não dá para pedir zero tentativas.

## Segunda solução: opções funcionais

```go cliente.go
package main

import (
	"errors"
	"fmt"
	"time"
)

type Cliente struct {
	url        string
	prazo      time.Duration
	tentativas int
}

type Opcao func(*Cliente) error

func ComPrazo(d time.Duration) Opcao {
	return func(c *Cliente) error {
		if d <= 0 {
			return errors.New("o prazo deve ser positivo")
		}
		c.prazo = d
		return nil
	}
}

func SemTentativas() Opcao {
	return func(c *Cliente) error {
		c.tentativas = 0
		return nil
	}
}

func Novo(url string, opcoes ...Opcao) (*Cliente, error) {
	c := &Cliente{url: url, prazo: 5 * time.Second, tentativas: 3} // os padrões
	for _, aplicar := range opcoes {
		if err := aplicar(c); err != nil {
			return nil, fmt.Errorf("novo cliente: %w", err)
		}
	}
	return c, nil
}
```

```go main.go
package main

import (
	"fmt"
	"time"
)

func main() {
	a, _ := Novo("api")
	b, _ := Novo("api", ComPrazo(2*time.Second), SemTentativas())
	_, err := Novo("api", ComPrazo(-1))

	fmt.Println(a.prazo, a.tentativas)
	fmt.Println(b.prazo, b.tentativas)
	fmt.Println(err)
}
```

```bash
go run .
```

```text
5s 3
2s 0
novo cliente: o prazo deve ser positivo
```

Cada opção é uma [closure](/conceitos/closures-no-go): guarda o `d` e o usa quando `Novo` a chama. As `...` significam “zero ou mais”.

## Qual usar

| Situação | Escolha |
| --- | --- |
| Um ou dois ajustes | Parâmetros comuns |
| Vários, dentro do seu projeto | Struct de opções |
| Biblioteca pública, que vai crescer | Opções funcionais |
| O zero é um valor que alguém quer | Opções funcionais |

Você verá esse padrão no gRPC (`grpc.WithTransportCredentials`), no OpenTelemetry e em muitas bibliotecas.

> [!sim] Nomes que se leem em voz alta
>
> `ComPrazo`, `SemTentativas`, `ComLogger`. Em inglês, o costume é `With…`. Numa lista, o editor mostra todas as opções ao digitar o começo.

> [!nao] Usar em tudo
>
> São quinze linhas para dois ajustes. Se só o seu programa chama a função, a struct é mais curta e mais direta.

> [!atencao] O que é obrigatório não é opção
>
> A `url` ficou como parâmetro comum, na frente. Se o cliente não funciona sem ela, o compilador deve cobrar.
