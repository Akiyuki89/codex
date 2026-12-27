> [!definicao]
>
> O comando `go` compila, testa, formata e cuida das dependências. Esta página junta o que se usa no dia a dia, na ordem em que um projeto acontece.

## Começar

| Quero | Digito |
| --- | --- |
| Criar um projeto | `go mod init exemplo.com/loja` |
| Rodar | `go run .` |
| Compilar | `go build -o loja .` |
| Instalar uma ferramenta | `go install pacote@latest` |
| Ver a versão e as variáveis | `go version`, `go env` |
| Ler a [documentação](/conceitos/comentarios-e-documentacao-no-go) | `go doc strings.Cut` |
| Ler o código da função | `go doc -src strings.Cut` |
| Abrir o manual no navegador | `go doc -http` |

## Dependências

| Quero | Digito |
| --- | --- |
| Acrescentar | `go get pacote@v1.2.3` |
| Atualizar tudo | `go get -u ./...` |
| Só correções | `go get -u=patch ./...` |
| Remover | `go get pacote@none` |
| Limpar o `go.mod` | `go mod tidy` |
| Só ver o que mudaria | `go mod tidy -diff` |
| Por que isto está aqui? | `go mod why pacote` |
| Há versão mais nova? | `go list -m -u all` |
| Registrar uma ferramenta | `go get -tool pacote` |
| Usar a registrada | `go tool nome` |
| Trabalhar em dois módulos | `go work init ./a ./b` |

Mais em [dependências](/conceitos/dependencias-no-go) e [versionamento](/conceitos/versionamento-de-modulos-go).

## Testar

| Quero | Digito |
| --- | --- |
| Tudo | `go test ./...` |
| Um teste | `go test -run '^TestFrete$' .` |
| Um caso da tabela | `go test -run 'TestFrete/leve' .` |
| Ver os nomes | `go test -v` |
| Sem usar o resultado guardado | `go test -count=1 ./...` |
| Achar [corrida de dados](/conceitos/data-race-no-go) | `go test -race ./...` |
| Cobertura | `go test -coverprofile=c.out ./...` |
| Abrir a cobertura no navegador | `go tool cover -html=c.out` |
| Medir velocidade | `go test -bench=. -benchmem` |
| [Fuzzing](/conceitos/fuzzing-no-go) | `go test -fuzz=FuzzX -fuzztime=30s` |
| Ordem embaralhada | `go test -shuffle=on ./...` |
| Pular os demorados | `go test -short ./...` |
| Com os de [integração](/conceitos/testes-de-integracao-no-go) | `go test -tags integracao ./...` |
| Regravar os [golden files](/conceitos/golden-files-no-go) | `go test -update .`, se o seu teste criou essa opção |
| Cobertura do programa rodando | `go build -cover`, rodar com `GOCOVERDIR=cob`, `go tool covdata percent -i=cob` |

## Cuidar do código

| Quero | Digito |
| --- | --- |
| Formatar | `gofmt -w .` |
| Só listar os sem formato | `gofmt -l .` |
| Trocar uma chamada em todo lugar | `gofmt -r 'a.Velho(x) -> a.Novo(x)' -w .` |
| Procurar enganos | `go vet ./...` |
| Com uma [regra sua](/conceitos/ast-no-go) | `go vet -vettool=./minha-regra ./...` |
| Modernizar | `go fix ./...` |
| Gerar código | `go generate ./...` |
| Falhas de segurança | `govulncheck ./...` |
| No executável já pronto | `govulncheck -mode=binary programa` |

## Entregar

| Quero | Digito |
| --- | --- |
| Para outro sistema | `GOOS=windows GOARCH=amd64 go build` |
| Sem depender de C | `CGO_ENABLED=0 go build` |
| Mais leve | `go build -trimpath -ldflags="-s -w"` |
| Gravar a versão | `-ldflags="-X main.versao=1.0.0"` |
| Com etiqueta | `go build -tags integracao` |
| Ver como foi feito | `go version -m programa` |
| Com um [perfil de uso](/conceitos/pgo-no-go) | `default.pgo` na pasta da `main`, ou `go build -pgo=cpu.pprof` |
| Ensaiar um [lançamento](/conceitos/goreleaser-no-go) | `goreleaser release --snapshot --clean` |

Mais em [compilar para outros sistemas](/conceitos/cross-compile-no-go).

## Investigar

| Quero | Digito |
| --- | --- |
| Quem usa a CPU | `go test -bench=. -cpuprofile=cpu.prof` |
| Quem pede memória | `go test -bench=. -memprofile=mem.prof` |
| Abrir o perfil | `go tool pprof -http=: cpu.prof` |
| De um servidor no ar | `go tool pprof http://127.0.0.1:6060/debug/pprof/heap` |
| O que vai para o heap, e o que foi [embutido](/conceitos/inlining-no-go) | `go build -gcflags=-m` |
| As [instruções](/conceitos/assembly-no-go) de uma função | `go tool objdump -s 'main.Somar$' programa` |
| Linha do tempo | `go tool trace trace.out` |
| Passo a passo | `dlv debug` |

## Variáveis de ambiente

| Variável | Para |
| --- | --- |
| `GOMAXPROCS` | [Quantas goroutines rodam juntas](/conceitos/scheduler-do-go) |
| `GOMEMLIMIT` | [Teto de memória](/conceitos/coletor-de-lixo-do-go), como `450MiB` |
| `GOGC` | De quanto em quanto o coletor passa |
| `GOPRIVATE` | Endereços que não devem ir ao serviço público |
| `GOTOOLCHAIN` | Qual versão do Go usar |
| `GODEBUG` | Ajustes de investigação, como `gctrace=1` |
| `GOCOVERDIR` | Pasta em que o programa compilado com `-cover` grava a cobertura |
| `GOEXPERIMENT` | Liga recursos ainda em experiência, como o pacote `simd` |

## Um dia de trabalho

```bash
gofmt -l .               # vazio é bom
go vet ./...
go test -race ./...
go mod tidy
govulncheck ./...
```

## A anatomia do go.mod

```text go.mod
module exemplo.com/loja        // o nome, que entra nos imports

go 1.27.0                      // versão mínima do Go

require golang.org/x/sync v0.25.0

tool golang.org/x/tools/cmd/stringer
```

> [!atencao] Limpar a gaveta
>
> `go clean -cache` apaga o que foi compilado, e `go clean -modcache`, as dependências baixadas. Só faz falta quando o disco enche. O Go refaz tudo sozinho depois.
