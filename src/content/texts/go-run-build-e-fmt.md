> [!definicao]
>
> O comando `go` é a **ferramenta única** do dia a dia. `go run` compila e executa. `go build` gera o arquivo executável. `go fmt` arruma a aparência do código.

> [!analogia] A padaria
>
> `go run` é **provar a massa** com a colher: você sente o gosto agora, e nada fica guardado. `go build` é **assar o pão**: sai um produto que você põe na sacola e leva embora. `go fmt` é **limpar o balcão** antes de abrir a loja.

```animacao
provar-ou-assar-go
```

## O material

```go main.go
package main

import "fmt"

func main() {
	fmt.Println("pão saindo!")
}
```

Antes de tudo, dê um nome ao projeto. É só uma vez, e o próximo capítulo explica o [arquivo que nasce daí](/conceitos/modulos-e-go-mod):

```bash
go mod init padaria
```

```text
go: creating new go.mod: module padaria
go: to add module requirements and sums:
    go mod tidy
```

## Provar: go run

```bash
go run .
```

```text
pão saindo!
```

O ponto quer dizer “**esta pasta**”. É melhor que `go run main.go`, porque junta todos os arquivos do pacote, e não só um.

## Assar: go build

```bash
go build
ls
./padaria
```

```text
go.mod
main.go
padaria
pão saindo!
```

Nasceu o arquivo `padaria`. Ele roda sozinho, em outra máquina do mesmo tipo, **sem o Go instalado**. Para escolher o nome, use `-o`:

```bash
go build -o bin/loja .
./bin/loja
```

```text
pão saindo!
```

> [!sim] No dia a dia
>
> Enquanto escreve, `go run .`. Para entregar a alguém ou pôr no servidor, `go build`.

## Limpar o balcão: go fmt

Este código funciona, e dói na vista:

```go torto.go
package main
import "fmt"
func saudar( nome string ){
fmt.Println("oi, "+nome)
      }
```

```bash
go fmt ./...
cat torto.go
```

```text
torto.go
package main

import "fmt"

func saudar(nome string) {
    fmt.Println("oi, " + nome)
}
```

O `./...` significa “esta pasta **e todas dentro dela**”. Você vai ver esses três pontos em muitos comandos.

Não há opções para configurar, e isso é de propósito. O alinhamento usa tabulação, e ninguém gasta reunião discutindo espaço.

## Verificar antes de confiar: go vet

O `go vet` procura enganos que compilam, mas não fazem o que você queria:

```go engano.go
package main

import "fmt"

func total() { fmt.Printf("total: %d\n", "dez") }
```

```bash
go vet ./...
```

```text
engano.go:5:35: fmt.Printf format %d has arg "dez" of wrong type string
```

O `%d` espera um número, e veio um texto. O compilador deixa passar. O `vet`, não.

## O mapa do comando

| Comando | Para quê |
| --- | --- |
| `go run .` | Executar agora |
| `go build` | Gerar o executável |
| `go install` | Gerar e guardar em `$HOME/go/bin` |
| `go fmt ./...` | Arrumar o formato |
| `go vet ./...` | Achar enganos comuns |
| `go test ./...` | Rodar os [testes](/conceitos/testes-em-go) |
| `go mod tidy` | Acertar a lista de [dependências](/conceitos/dependencias-no-go) |

> [!atencao] A segunda vez é mais rápida
>
> O Go guarda o que já compilou numa pasta de cache. Mudou um arquivo? Ele refaz só o necessário. Se um dia desconfiar do cache, `go clean -cache` esvazia tudo, e a próxima compilação demora mais.
