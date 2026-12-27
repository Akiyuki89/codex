> [!definicao]
>
> O **`go vet`** lê o código e aponta trechos que compilam, mas **quase certamente** estão errados. O **`go fix`** lê o código e o **reescreve** com recursos mais novos da linguagem.

> [!analogia] O revisor e o tradutor de gírias
>
> O **revisor** lê o texto e avisa: “aqui você escreveu ‘há dez anos atrás’”. Ele não mexe, só aponta. O **tradutor** pega uma carta de 1970, cheia de gíria antiga, e devolve a mesma carta em português de hoje. O recado não muda.

```animacao
revisor-e-tradutor-go
```

## go vet: isto compila, mas…

```go main.go
package main

import (
	"fmt"
	"sync"
	"time"
)

type Caixa struct {
	mu    sync.Mutex
	total int
}

func mostrar(c Caixa) { // copia a trava junto
	fmt.Printf("total: %s\n", c.total) // %s espera texto
}

func main() {
	mostrar(Caixa{total: 3})
	for {
		time.Sleep(time.Second)
	}
	fmt.Println("tchau") // nunca chega aqui
}
```

```bash
go vet
```

```text
main.go:23:2: unreachable code
main.go:14:16: mostrar passes lock by value: exemplo.Caixa contains sync.Mutex
main.go:15:21: fmt.Printf format %s has arg c.total of wrong type int
```

Três defeitos, nenhum apontado pelo compilador. Rode sempre com `./...`, para pegar o projeto todo.

| O que ele pega | Exemplo |
| --- | --- |
| Verbo errado no `Printf` | `%d` com texto |
| [Trava copiada](/conceitos/mutex-e-rwmutex) | Mutex passado por valor |
| [Tag malfeita](/conceitos/tags-de-struct) | `json: "nome"` com espaço |
| Cancelamento perdido | `ctx, _ := context.WithTimeout(...)` |
| `%w` com o tipo errado | Embrulhar algo que não é erro |

## go fix: a máquina do tempo

Desde o **Go 1.26**, o `go fix` é um **modernizador**. Este código é de uns anos atrás:

```go antigo.go
package main

import (
	"sort"
	"strings"
	"sync"
)

func processar(linhas []string, f func(string)) {
	var wg sync.WaitGroup
	for i := 0; i < len(linhas); i++ {
		linha := linhas[i]
		wg.Add(1)
		go func() {
			defer wg.Done()
			f(linha)
		}()
	}
	wg.Wait()
}

func maior(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func ordenar(xs []int, extra interface{}) {
	sort.Slice(xs, func(i, j int) bool { return xs[i] < xs[j] })
}

func chave(s string) string {
	i := strings.Index(s, "=")
	if i < 0 {
		return s
	}
	return s[:i]
}
```

Primeiro, veja o que ele **faria**, sem mexer em nada:

```bash
go fix -diff .
```

```text
--- /home/ana/go-vet-e-go-fix/antigo.go (old)
+++ /home/ana/go-vet-e-go-fix/antigo.go (new)
…
 package main

 import (
-    "sort"
+    "slices"
     "strings"
     "sync"
 )

 func processar(linhas []string, f func(string)) {
     var wg sync.WaitGroup
-    for i := 0; i < len(linhas); i++ {
+    for i := range linhas {
         linha := linhas[i]
-        wg.Add(1)
-        go func() {
-            defer wg.Done()
+        wg.Go(func() {
             f(linha)
-        }()
+        })
     }
     wg.Wait()
 }
…
     return b
 }

-func ordenar(xs []int, extra interface{}) {
-    sort.Slice(xs, func(i, j int) bool { return xs[i] < xs[j] })
+func ordenar(xs []int, extra any) {
+    slices.Sort(xs)
 }

 func chave(s string) string {
-    i := strings.Index(s, "=")
-    if i < 0 {
+    before, _, ok := strings.Cut(s, "=")
+    if !ok {
         return s
     }
-    return s[:i]
+    return before
 }
```

Gostou? `go fix ./...` aplica. Faça num commit separado, só com isso, para a revisão ficar tranquila.

## Quando rodar

**Ao subir a versão do Go**

```fluxo
Trocar a versão no go.mod
go vet e go test, para ver se tudo passa
go fix, num commit à parte
go test de novo
```

O `go fix` só sugere o que existe na versão escrita no `go.mod`. Quer a novidade? Suba a versão primeiro.

> [!sim] Na integração contínua
>
> `go vet ./...` em todo pedido de mudança. Para garantir o formato, `test -z "$(gofmt -l .)"` falha se houver arquivo fora do padrão.

> [!nao] Calar o vet
>
> Se ele reclama, 99 vezes em 100 há mesmo um engano. Entenda antes de contornar.

> [!atencao] Aposentar uma função sua
>
> Se você mantém um pacote, a marca `//go:fix inline` em cima de uma função velha, cujo corpo só chama a nova, faz o `go fix` dos **seus usuários** trocar uma pela outra. A migração deles vira um comando. E dá para [escrever a sua própria conferência](/conceitos/ast-no-go).
