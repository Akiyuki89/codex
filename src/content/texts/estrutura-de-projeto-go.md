> [!definicao]
>
> Não existe uma estrutura oficial obrigatória. Existem **duas pastas com sentido próprio** (`internal`, para o compilador, e `cmd`, por costume) e um conselho que funciona: **uma pasta por assunto**.

> [!analogia] A loja e a placa na porta
>
> Na frente, o **balcão**, onde o cliente é atendido: é o `cmd`. Atrás, uma porta com a placa **“só funcionários”**: é o `internal`. Lá dentro, as salas têm nome do que fazem: estoque, entregas, caixa. Ninguém batiza uma sala de “coisas” nem de “gavetas”.

```animacao
placa-so-funcionarios-go
```

## Primeiro dia

```arvore
encurtador/
  go.mod
  main.go
  links.go       # a regra
  links_test.go
```

Tudo em `package main`. Para um programa de até umas mil linhas, é o bastante. Não crie pastas à espera de um futuro.

## Quando cresce

```arvore
loja/
  go.mod
  cmd/
    api/main.go        # o servidor
    importar/main.go   # uma ferramenta
  internal/
    pedido/
      pedido.go        # os tipos e as regras
      http.go          # as rotas de pedido
      banco.go         # as consultas de pedido
      pedido_test.go
    estoque/
    config/
  migrations/
```

Cada pasta de `cmd` vira **um executável**: `go build ./cmd/api`. O `main.go` de lá é curto: lê a configuração, monta as peças e liga.

## A placa funciona de verdade

Um pacote dentro de `internal` só pode ser usado por quem mora **na pasta de cima** dele. Aqui, `estoque` tem uma sala só sua:

```go internal/estoque/internal/calculo/calculo.go
package calculo

func Reserva(vendas int) int { return vendas * 2 }
```

```go internal/estoque/estoque.go
package estoque

import "exemplo/internal/estoque/internal/calculo"

func Minimo(vendas int) int { return calculo.Reserva(vendas) }
```

```go cmd/api/main.go
package main

import (
	"fmt"

	"exemplo/internal/estoque/internal/calculo"
)

func main() {
	fmt.Println(calculo.Reserva(10))
}
```

```bash
go build ./cmd/api
```

```text
package exemplo/cmd/api
    cmd/api/main.go:6:2: use of internal package exemplo/internal/estoque/internal/calculo not allowed
```

O caminho certo é passar pela porta da frente:

```go cmd/api/main.go
package main

import (
	"fmt"

	"exemplo/internal/estoque"
)

func main() {
	fmt.Println(estoque.Minimo(10))
}
```

```bash
go run ./cmd/api
```

```text
20
```

Com isso, você muda o `calculo` quando quiser: só o `estoque` depende dele.

## Por assunto, e não por tipo

| Por tipo | Por assunto |
| --- | --- |
| `models/`, `handlers/`, `services/` | `pedido/`, `estoque/`, `cliente/` |
| Mudar “pedido” mexe em três pastas | Mexe em uma |
| `models.Pedido`, `services.PedidoService` | `pedido.Pedido`, `pedido.Servico` |
| Fácil cair em importação em círculo | Raro |

> O Go **proíbe** importação em círculo: se `pedido` importa `estoque`, `estoque` não pode importar `pedido`. Quando acontecer, uma [interface pequena](/conceitos/desenho-de-interfaces-no-go) do lado de quem usa resolve.

## E a pasta pkg?

Você vai encontrar projetos com `pkg/`, querendo dizer “isto pode ser usado por outros”. É um costume de alguns, sem efeito para o compilador. Na dúvida, ponha em `internal`: abrir depois é tranquilo, fechar depois quebra quem usava.

> [!sim] O nome do pacote é parte da frase
>
> Quem usa lê `pedido.Novo()`, e não `pedido.NovoPedido()`. E fuja de `util`, `common` e `helpers`: não dizem o que há dentro, e viram depósito. Para separar a regra do banco e da web, veja [arquitetura hexagonal](/conceitos/arquitetura-hexagonal-em-go).

> [!nao] Copiar um esqueleto com vinte pastas
>
> Há modelos prontos na internet que parecem oficiais, e não são. Pasta vazia “para o futuro” só atrapalha quem chega.

> [!atencao] Um teste para a sua divisão
>
> Conte em voz alta o que cada pacote faz, em uma frase, sem usar “e”. Se não der, ele tem dois assuntos.
