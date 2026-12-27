> [!definicao]
>
> O **GoReleaser** automatiza o **lançamento**: compila o projeto para cada sistema, compacta, gera a lista de conferência, escreve as novidades e publica na página do projeto.

> [!analogia] A linha de embalagem
>
> O biscoito está pronto. Falta pesar, ensacar, etiquetar com a validade, pôr na caixa de **cada mercado** e entregar. Feito à mão, um dia a validade sai errada. A **esteira** faz sempre igual, e o trabalho da pessoa é apertar o botão, depois de um ensaio com sacos vazios.

```animacao
linha-de-embalagem-go
```

## O programa

```go main.go
package main

import "fmt"

var versao = "dev" // trocada ao compilar

func main() { fmt.Println("loja", versao) }
```

## A configuração

```yaml .goreleaser.yaml
version: 2
project_name: loja
builds:
  - env:
      - CGO_ENABLED=0
    goos: [linux, darwin, windows]
    goarch: [amd64, arm64]
    flags: ["-trimpath"]
    ldflags: ["-s -w -X main.versao={{ .Version }}"]
archives:
  - formats: [tar.gz]
    format_overrides:
      - goos: windows
        formats: [zip]
checksum:
  name_template: SHA256SUMS
```

São três sistemas vezes dois processadores: **seis** executáveis. É a [compilação cruzada](/conceitos/cross-compile-no-go) de sempre, escrita uma vez.

## Ensaiar

```bash
goreleaser release --snapshot --clean > /dev/null 2>&1
ls dist | grep -E 'zip|gz|SUMS'
echo
./dist/loja_linux_amd64_v1/loja
```

```text
SHA256SUMS
loja_0.0.0-SNAPSHOT-none_darwin_amd64.tar.gz
loja_0.0.0-SNAPSHOT-none_darwin_arm64.tar.gz
loja_0.0.0-SNAPSHOT-none_linux_amd64.tar.gz
loja_0.0.0-SNAPSHOT-none_linux_arm64.tar.gz
loja_0.0.0-SNAPSHOT-none_windows_amd64.zip
loja_0.0.0-SNAPSHOT-none_windows_arm64.zip

loja 0.0.0-SNAPSHOT-none
```

O `--snapshot` inventa uma versão e **não publica nada**. O `--clean` esvazia a pasta `dist` antes. Ponha `dist/` no `.gitignore`.

## Lançar de verdade

A versão é uma [etiqueta do Git](/conceitos/versionamento-de-modulos-go):

```bash
git tag v1.2.0
git push origin v1.2.0
```

E a esteira roda na integração contínua, quando a etiqueta chega:

```yaml .github/workflows/lancar.yml
name: lancar
on:
  push:
    tags: ["v*"]

permissions:
  contents: write # para criar a página da versão

jobs:
  goreleaser:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0 # precisa da história para escrever as novidades
      - uses: actions/setup-go@v7
        with:
          go-version-file: go.mod
      - uses: goreleaser/goreleaser-action@v7
        with:
          version: "~> v2"
          args: release --clean
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## O que mais ele faz

| Recurso | Para |
| --- | --- |
| Novidades (*changelog*) | Lista os commits desde a versão anterior, agrupados se você quiser |
| Homebrew, Scoop, winget | A pessoa instala com o gerenciador do sistema dela |
| Pacotes `.deb`, `.rpm`, `.apk` | Servidores Linux |
| Imagens de contêiner | Um lançamento só para tudo |
| [Assinatura e lista de peças](/conceitos/assinatura-e-sbom-no-go) | Quem baixa consegue conferir |

Parte dos recursos é só da versão paga, a Pro. A página da documentação avisa em cada um.

## Preciso dele?

| Projeto | Escolha |
| --- | --- |
| Um serviço que roda no seu servidor | Não: uma [imagem de contêiner](/conceitos/docker-minimo-para-go) basta |
| Uma biblioteca | Não: a etiqueta já é a publicação |
| Uma ferramenta que outras pessoas baixam | **Sim** |
| Ferramenta só para quem programa em Go | Talvez: `go install exemplo.com/loja@latest` resolve |

> [!sim] Mostre a versão no programa
>
> Um comando `loja version` com a versão e o commit poupa a pergunta “qual você está usando?” em todo relato de defeito. O `debug.ReadBuildInfo` já traz o commit, mesmo sem configurar nada.

> [!nao] Mover uma etiqueta já publicada
>
> Alguém baixou a `v1.2.0` ontem. Se hoje ela aponta para outro código, há duas `v1.2.0` no mundo, e a conferência do Go acusa. Saiu errada? Lance a `v1.2.1`.

> [!atencao] Lance do servidor, e não do seu computador
>
> No seu, há mudanças não enviadas, outra versão do Go e as suas chaves. No servidor, todo lançamento parte do mesmo lugar limpo, e qualquer pessoa do time consegue fazer um.
