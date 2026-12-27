> [!definicao]
>
> Uma ***build tag*** é uma linha no topo do arquivo que diz ao compilador **em que condição** ele entra. Fora dela, é como se o arquivo não existisse.

> [!analogia] A lista da mala
>
> Você tem uma lista só para todas as viagens. Ao lado de alguns itens, há uma anotação: “casaco — **só se for frio**”, “protetor — **só se for praia**”. Na hora de arrumar, você olha o destino e pega o que vale. O casaco não vai “desligado” na mala: ele **não vai**.

```animacao
lista-da-mala-go
```

## Pelo nome do arquivo

```go som_linux.go
package main

func tocar() string { return "usando o som do Linux" }
```

```go som_windows.go
package main

func tocar() string { return "usando o som do Windows" }
```

```go main.go
package main

import "fmt"

func main() {
	fmt.Println(tocar())
}
```

Duas funções iguais, e nenhum erro de repetição, porque só uma entra:

```bash
go run .
GOOS=windows go list -f '{{.GoFiles}}' .
```

```text
usando o som do Linux
[main.go som_windows.go]
```

Vale para `_linux`, `_windows`, `_darwin`, e também para o processador: `_arm64`.

## Pela linha no topo

Quando a condição é maior, escreva-a. A linha vem **antes** do `package`, com uma linha em branco depois:

```go som_resto.go
//go:build !linux && !windows

package main

func tocar() string { return "sem som neste sistema" }
```

```bash
GOOS=darwin go list -f '{{.GoFiles}}' .
```

```text
[main.go som_resto.go]
```

| Símbolo | Quer dizer |
| --- | --- |
| `&&` | E |
| `\|\|` | Ou |
| `!` | Não |

## Etiquetas suas

O uso de todo dia: testes que precisam de banco e demoram. Eles ficam de fora do `go test` comum.

```go rapido_test.go
package main

import "testing"

func TestSoma(t *testing.T) {
	if 1+1 != 2 {
		t.Fatal("conta errada")
	}
}
```

```go banco_test.go
//go:build integracao

package main

import "testing"

func TestComBancoDeVerdade(t *testing.T) {
	t.Log("aqui conectaria no banco")
}
```

```bash
go test -v . | grep RUN
echo ---
go test -v -tags integracao . | grep RUN
```

```text
=== RUN   TestSoma
---
=== RUN   TestComBancoDeVerdade
=== RUN   TestSoma
```

## Outros usos

| Etiqueta | Para |
| --- | --- |
| `cgo` | Entra só com o C ligado |
| `go1.27` | Entra a partir dessa versão do Go |
| `ignore` | Nunca entra. Um costume para arquivos avulsos |

> [!sim] Avise o editor
>
> Ele também ignora o arquivo e o mostra apagado, sem autocompletar. No VS Code, acrescente a etiqueta em `gopls`, na opção `buildFlags`: `["-tags=integracao"]`.

> [!nao] Errar a escrita
>
> `// go:build`, com **espaço** depois das barras, é um comentário qualquer, e o arquivo entra sempre. O certo é `//go:build`, colado. O `go vet` avisa de vários desses enganos.

> [!atencao] Se dá para decidir rodando, decida rodando
>
> Um `if runtime.GOOS == "windows"` resolve diferenças pequenas e é compilado e verificado sempre. Etiqueta é para quando o código **nem compila** no outro sistema.
