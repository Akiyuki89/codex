> [!definicao]
>
> Um ***workspace*** é um arquivo `go.work` que diz: “estes módulos estão **aqui**, use estas cópias”. Serve para mexer numa biblioteca e no programa que a usa **ao mesmo tempo**.

> [!analogia] Provar o sapato com a roupa
>
> A costureira faz a calça, e o sapateiro, o sapato. Sem combinar, você só descobre que a barra ficou curta **no dia da festa**. O workspace é provar os dois juntos, em casa, antes de entregar qualquer um. Quando servir, cada um vai para a sua loja.

```animacao
calca-e-sapato-go
```

## Dois módulos

```arvore
bancada/
  precos/          # a biblioteca, com o seu go.mod
    precos.go
  loja/            # o programa, com o seu go.mod
    main.go
```

```go precos/precos.go
package precos

func ComImposto(centavos int) int { return centavos * 110 / 100 }
```

```go loja/main.go
package main

import (
	"fmt"

	"exemplo.com/precos"
)

func main() {
	fmt.Println(precos.ComImposto(1000))
}
```

A `precos` ainda não foi publicada. O programa não a encontra:

```bash
cd loja && go run .
```

```text
main.go:6:2: no required module provides package exemplo.com/precos; to add it:
    go get exemplo.com/precos
```

## Juntar na bancada

```bash
go work init ./precos ./loja
cat go.work
go run ./loja
```

```text
go 1.27.5

use (
    ./loja
    ./precos
)
1100
```

Nenhum `go.mod` mudou. Agora altere o imposto na biblioteca e rode de novo, sem publicar nada:

```bash
sed -i 's/110/120/' precos/precos.go
go run ./loja
```

```text
1200
```

## Comandos

| Comando | Faz |
| --- | --- |
| `go work init ./a ./b` | Cria o arquivo |
| `go work use ./c` | Acrescenta um módulo |
| `go work sync` | Alinha as versões das dependências entre eles |
| `GOWORK=off go build` | Ignora o workspace desta vez |
| `go env GOWORK` | Mostra qual arquivo está valendo |

## Workspace ou replace?

| | `go.work` | `replace` no `go.mod` |
| --- | --- | --- |
| Onde fica | Num arquivo à parte | Dentro do módulo |
| Risco | Baixo: é só do seu computador | Ir para o Git sem querer e quebrar os outros |
| Serve para | Desenvolver junto | Trocar uma dependência por uma cópia sua, de forma duradoura |

## Precisa de vários módulos?

Quase sempre, **não**. Um repositório com um módulo só e [várias pastas](/conceitos/estrutura-de-projeto-go) é mais tranquilo: tudo muda junto, com uma versão. Separe em módulos quando outra equipe, ou outro projeto, for usar aquela parte **com versão própria**.

> [!sim] Fora do Git, quase sempre
>
> O `go.work` descreve as pastas **do seu** computador. Ponha no `.gitignore`. A exceção é o repositório que já nasceu com vários módulos: aí ele vai junto, para todos terem a mesma bancada.

> [!nao] “Na minha máquina funciona”
>
> Com o workspace ligado, a sua loja usa a cópia local da biblioteca. O servidor de integração usa a **publicada**. Antes de enviar, rode com `GOWORK=off`.

> [!atencao] A ordem de publicar
>
> Primeiro a biblioteca, com a [tag nova](/conceitos/versionamento-de-modulos-go). Depois, no programa, `go get` da versão nova. Só então apague o módulo da bancada.
