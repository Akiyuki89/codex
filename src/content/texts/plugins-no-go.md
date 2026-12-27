> [!definicao]
>
> Uma **extensão** (*plugin*) acrescenta uma função a um programa **sem mudar o código dele**. A pergunta que decide o desenho: quem escreve a extensão, e **quanto você confia** nessa pessoa?

> [!analogia] Os acessórios da batedeira
>
> O **gancho de massa** encaixa no eixo e vira parte da máquina. Precisa ser **do mesmo modelo**: um de outro ano entorta tudo. Já o **moedor da vizinha** fica na bancada ao lado. Você passa a tigela, e ele devolve. Dá mais trabalho, mas, se ele pegar fogo, a sua batedeira continua inteira.

```animacao
acessorios-da-batedeira-go
```

## 1. Registrar ao compilar

É o que o [database/sql](/conceitos/database-sql-no-go) faz. O programa tem uma lista, e cada extensão se inscreve:

```go desconto/desconto.go
// Package desconto guarda as regras de desconto disponíveis.
package desconto

import (
	"maps"
	"slices"
)

type Regra func(centavos int) int

var regras = map[string]Regra{}

// Registrar inscreve uma regra. Chame num init.
func Registrar(nome string, r Regra) {
	if _, ja := regras[nome]; ja {
		panic("desconto: regra repetida " + nome)
	}
	regras[nome] = r
}

func Aplicar(nome string, centavos int) (int, bool) {
	r, ok := regras[nome]
	if !ok {
		return centavos, false
	}
	return r(centavos), true
}

func Nomes() []string { return slices.Sorted(maps.Keys(regras)) }
```

```go natal/natal.go
// Package natal inscreve o desconto de Natal.
package natal

import "exemplo/desconto"

func init() {
	desconto.Registrar("natal", func(c int) int { return c * 80 / 100 })
}
```

```go main.go
package main

import (
	"fmt"

	"exemplo/desconto"
	_ "exemplo/natal" // só pelo init
)

func main() {
	v, _ := desconto.Aplicar("natal", 1000)
	fmt.Println(desconto.Nomes(), v)
}
```

```bash
go run .
```

```text
[natal] 800
```

Para ter outra extensão, acrescenta-se um import e compila-se de novo. Tudo é conferido, nada falha em funcionamento. Na maioria dos casos, **pare aqui**.

## 2. O pacote plugin

O Go compila um pacote para um arquivo `.so`, que outro programa Go carrega enquanto roda:

```go pascoa/pascoa.go
package main

func Desconto(centavos int) int { return centavos * 90 / 100 }

func main() {} // nunca é chamado
```

```go carregar/main.go
package main

import (
	"fmt"
	"os"
	"plugin"
)

func main() {
	p, err := plugin.Open(os.Args[1])
	if err != nil {
		fmt.Println("não carregou:", err)
		os.Exit(1)
	}
	simbolo, err := p.Lookup("Desconto") // procura pelo nome
	if err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
	f, ok := simbolo.(func(int) int)
	if !ok {
		fmt.Printf("forma inesperada: %T\n", simbolo)
		os.Exit(1)
	}
	fmt.Println("com desconto:", f(1000))
}
```

```bash
go build -buildmode=plugin -o pascoa.so ./pascoa
go build -o carregar-bin ./carregar
./carregar-bin ./pascoa.so
```

```text
com desconto: 900
```

Parece ótimo. Agora compile os dois de um jeito um pouquinho diferente:

```bash
go build -trimpath -buildmode=plugin -o pascoa.so ./pascoa
./carregar-bin ./pascoa.so
```

```text
não carregou: plugin.Open("./pascoa"): plugin was built with a different version of package internal/goarch
```

O gancho é de outro modelo. As duas partes exigem a **mesma versão do Go**, as mesmas opções e as mesmas versões de **toda** dependência comum. Além disso:

- Não funciona no Windows, e precisa do [cgo](/conceitos/cgo-e-unsafe).
- Não dá para descarregar.
- Um panic lá dentro derruba o programa inteiro.

A própria documentação diz que, na prática, uma pessoa só precisa compilar tudo junto. Nesse caso, a opção 1 é mais simples.

## 3. Outro processo

O programa chama um executável e conversa por texto. É o moedor na bancada:

```go frete/main.go
package main

import (
	"encoding/json"
	"os"
)

func main() {
	var pedido struct{ Centavos int }
	if err := json.NewDecoder(os.Stdin).Decode(&pedido); err != nil {
		os.Exit(1)
	}
	json.NewEncoder(os.Stdout).Encode(map[string]int{"Centavos": pedido.Centavos + 1500})
}
```

```go chamar/main.go
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os/exec"
	"strings"
	"time"
)

func main() {
	ctx, cancelar := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancelar()

	cmd := exec.CommandContext(ctx, "./extensoes/frete")
	cmd.Stdin = strings.NewReader(`{"Centavos": 1000}`)
	saida, err := cmd.Output()
	if err != nil {
		fmt.Println("a extensão falhou, sigo sem ela:", err)
		return
	}
	var resposta struct{ Centavos int }
	if err := json.Unmarshal(saida, &resposta); err != nil {
		fmt.Println("resposta estranha:", err)
		return
	}
	fmt.Println("com frete:", resposta.Centavos)
}
```

```bash
mkdir -p extensoes
go build -o extensoes/frete ./frete
go run ./chamar
rm extensoes/frete
go run ./chamar
```

```text
com frete: 2500
a extensão falhou, sigo sem ela: fork/exec ./extensoes/frete: no such file or directory
```

A extensão pode ser em Python, travar ou sumir, e o programa **segue**. É como funcionam as extensões do `git`, do `kubectl` e do Terraform. Para conversas longas, a biblioteca `hashicorp/go-plugin` mantém o processo aberto e usa [gRPC](/conceitos/grpc-em-go).

## 4. WebAssembly

A extensão vira um arquivo `.wasm`, e uma biblioteca como a `wazero` o executa **dentro** do seu processo. Ele não vê arquivos nem rede, a não ser que você entregue. É a escolha quando quem escreve a extensão é um **cliente**. Veja [WebAssembly com Go](/conceitos/webassembly-com-go).

## Qual usar

| Maneira | Sem recompilar | Outra linguagem | Se ela quebra | Uso |
| --- | --- | --- | --- | --- |
| Registrar ao compilar | Não | Não | Derruba | Extensões suas |
| Pacote `plugin` | Sim | Não | Derruba | Raro |
| Outro processo | Sim | Sim | Você segue | Ferramentas, integrações |
| WebAssembly | Sim | Várias | Você segue | Código de terceiros |

> [!sim] Um número de versão na conversa
>
> Inclua `"versao": 1` no pedido desde o primeiro dia. Quando a forma mudar, o programa reconhece a extensão antiga e avisa, em vez de falhar de um jeito misterioso.

> [!nao] Rodar qualquer coisa que esteja na pasta
>
> Outro processo tem os **mesmos poderes** do usuário que o iniciou: lê os arquivos e usa a rede. Só execute o que a pessoa instalou de propósito, de uma pasta que só ela pode escrever.

> [!atencao] Às vezes basta um aviso
>
> Muita “extensão” é só alguém querendo saber que algo aconteceu. Um endereço HTTP que você chama a cada [evento](/conceitos/eventos-internos-em-go) resolve, e o código fica do outro lado.
