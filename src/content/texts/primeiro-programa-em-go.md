> [!definicao]
>
> Um programa em Go é um arquivo de texto com final `.go`. Ele precisa de duas coisas para rodar: o pacote **`main`** e, dentro dele, a função **`main`**, por onde tudo começa.

> [!analogia] A porta da frente
>
> Um prédio pode ter cem salas, mas o carteiro entra por **uma porta**. Ela sempre se chama “entrada”. A função `main` é essa porta. O Go não adivinha por onde começar: ele procura a placa com esse nome.

```animacao
porta-da-frente-go
```

## O programa

Crie uma pasta e, dentro dela, o arquivo `main.go`:

```go main.go
package main

import "fmt"

// main é onde o programa começa.
func main() {
	fmt.Println("Olá, oficina!")
}
```

No terminal, dentro da pasta:

```bash
go run main.go
```

```text
Olá, oficina!
```

## Linha por linha

| Trecho | O que diz |
| --- | --- |
| `package main` | “Este arquivo faz parte do pacote `main`”, o dos programas executáveis |
| `import "fmt"` | “Vou usar o pacote `fmt`”, que escreve na tela |
| `// texto` | Comentário: é para pessoas, e o compilador pula |
| `func main()` | Declara a função `main`, a porta de entrada |
| `fmt.Println(…)` | Chama a função `Println` do pacote `fmt` e pula a linha no fim |

Leia o ponto de `fmt.Println` como “de dentro de”: a `Println` **de dentro do** `fmt`.

## Mais de um import

Quando há vários, eles entram entre parênteses, um por linha:

```go main.go
package main

import (
	"fmt"
	"strings"
	"time"
)

func main() {
	nome := strings.ToUpper("bancada")
	fmt.Println(nome, "aberta em", time.Date(2026, 12, 27, 8, 0, 0, 0, time.UTC).Year())
}
```

```text
BANCADA aberta em 2026
```

Esses três vêm com o Go. Eles fazem parte da **biblioteca padrão**, um conjunto grande de pacotes prontos.

## Duas regras que surpreendem

**Import sem uso é erro.** Não é aviso, o programa não compila:

```go
package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println("oi")
}
```

```text
./main.go:5:2: "os" imported and not used
```

A ideia é não deixar ferramenta largada na bancada. O editor remove a linha para você ao salvar.

**A chave abre na mesma linha.** Isto não compila:

```go
package main

func main()
{
}
```

```text
./main.go:4:1: syntax error: unexpected semicolon or newline before {
```

O Go põe um ponto e vírgula invisível no fim da linha. Com a chave na linha de baixo, a frase termina cedo demais.

> [!atencao] Você nunca escreve ponto e vírgula
>
> Ele existe na gramática, mas quem coloca é o compilador. Daí nasce a regra da chave. A vantagem é que nenhum projeto em Go discute onde a chave deve ficar.
