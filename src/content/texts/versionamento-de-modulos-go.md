> [!definicao]
>
> Todo [módulo](/conceitos/modulos-e-go-mod) tem uma versão como **`v1.4.2`**: **maior**, **menor** e **correção**. Cada número é uma promessa para quem usa.

> [!analogia] As edições de um livro
>
> **Reimpressão** com a errata corrigida: troque sem pensar (`v1.4.2` para `v1.4.3`). **Edição ampliada**, com um capítulo a mais no fim: as páginas que você citou continuam no lugar (`v1.5.0`). **Livro reescrito**, com outra numeração: ganha **outro código de barras**, e as duas convivem na estante (`v2.0.0`).

```animacao
edicoes-do-livro-go
```

## A promessa

| Muda | Quando | Quem usa precisa mexer? |
| --- | --- | --- |
| `v1.4.3` | Conserto, sem função nova | Não |
| `v1.5.0` | Função nova, nada removido | Não |
| `v2.0.0` | Algo foi tirado ou mudou de forma | **Sim** |
| `v0.x` | Ainda em rascunho | Pode quebrar a qualquer momento |

Ver o que existe:

```bash
go list -m -versions golang.org/x/sync | tr ' ' '\n' | tail -4
```

```text
v0.22.0
v0.23.0
v0.24.0
v0.25.0
```

## Publicar é criar uma tag

```bash
go test ./... && go vet ./...
git tag v1.5.0
git push origin v1.5.0
```

Não há cadastro. O nome do módulo **é** o endereço do repositório, e quem fizer `go get` já acha.

> [!nao] Mover uma tag já publicada
>
> O Go guarda uma cópia do que cada versão tinha. Se o conteúdo mudar, quem baixar recebe um erro de segurança. Errou? Publique a `v1.5.1`.

Para marcar uma versão ruim, escreva no `go.mod` da seguinte: `retract v1.5.0 // perde dados ao salvar`. O `go get` passa a evitá-la e avisa quem já usa.

## A v2 mora em outro endereço

```text go.mod
module github.com/loja/precos/v2
```

O `/v2` entra no `go.mod` e em **todo** import: `import "github.com/loja/precos/v2"`. Parece estranho, e resolve um problema antigo: um programa pode usar a v1 numa ponta e a v2 na outra, **ao mesmo tempo**, e migrar aos poucos.

> Antes de lançar uma v2, pergunte se dá para só **acrescentar**. Uma função nova ao lado da antiga evita que todos tenham de mudar.

## Qual versão o Go escolhe

Seu projeto pede a `v1.2` de um pacote. Outra dependência pede a `v1.4` do mesmo. Ele usa a **maior das pedidas**: `v1.4`. E nunca uma mais nova que ninguém pediu. Assim, o mesmo código compila igual hoje e daqui a um ano.

```go main.go
package main

import (
	"fmt"

	"golang.org/x/sync/errgroup"
)

func main() {
	var g errgroup.Group
	fmt.Println(g.Wait())
}
```

```bash
go get golang.org/x/sync@v0.10.0 2>&1 | grep added
go list -m -u golang.org/x/sync   # -u: há versão mais nova?
go mod verify
```

```text
go: added golang.org/x/sync v0.10.0
golang.org/x/sync v0.10.0 [v0.25.0]
all modules verified
```

## O go.sum

Guarda a **impressão digital** de cada dependência. Se um byte mudar, a compilação para. Vai para o Git junto com o `go.mod`, e você nunca o edita à mão.

## Ajustes no go.mod

| Linha | Para quê |
| --- | --- |
| `replace x => ../x` | Usar uma cópia local. Prefira um [workspace](/conceitos/workspaces-no-go) |
| `exclude x v1.2.3` | Nunca usar essa |
| `retract v1.5.0` | Desaconselhar uma versão **sua** |
| `// indirect` | Dependência de uma dependência |

## Módulos privados

O Go busca pacotes por um serviço público. Repositório fechado precisa ser avisado:

```bash
go env -w GOPRIVATE='github.com/minha-empresa/*'
```

Com isso, ele vai direto ao seu servidor de Git, com as suas credenciais, sem perguntar o nome a ninguém de fora.

> [!sim] Atualize aos poucos e sempre
>
> `go get -u=patch ./...` pega só correções. Uma vez por semana, com os testes rodando, sai barato. Uma vez por ano vira projeto.

> [!atencao] Rascunho é compromisso zero
>
> Fique em `v0.x` enquanto desenha a API. Ao lançar a `v1.0.0`, você está dizendo: “pode contar com isto”.
