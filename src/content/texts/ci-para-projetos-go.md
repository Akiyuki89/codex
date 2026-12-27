> [!definicao]
>
> **Integração contínua** (CI) é uma máquina que, a cada mudança enviada, baixa o projeto **do zero** e confere tudo: formato, testes, segurança. Só entra o que passa.

> [!analogia] A revisão na porta do ônibus
>
> Antes de o ônibus escolar sair, o motorista segue **a mesma lista**, todo dia: pneus, luzes, porta, combustível. Começa pelo que se vê num segundo. Ele sabe dirigir muito bem. A lista existe para o dia em que ele está com pressa.

```animacao
revisao-do-onibus-go
```

## As conferências

```go preco.go
// Package preco calcula descontos.
package preco

// Desconto tira pct por cento de centavos.
func Desconto(centavos, pct int) int { return centavos - centavos*pct/100 }
```

```go preco_test.go
package preco

import "testing"

func TestDesconto(t *testing.T) {
	if v := Desconto(1000, 10); v != 900 {
		t.Errorf("veio %d", v)
	}
}
```

Ponha tudo num script, que serve para você **e** para a máquina:

```bash conferir.sh
#!/usr/bin/env bash
set -euo pipefail   # para no primeiro erro

echo "1. formato";      test -z "$(gofmt -l .)"
echo "2. go.mod";       go mod tidy -diff
echo "3. enganos";      go vet ./...
echo "4. testes";       go test -race -shuffle=on ./...
echo "5. compila";      CGO_ENABLED=0 go build -trimpath ./...
echo "tudo certo"
```

```bash
bash conferir.sh | grep -v shuffle
```

```text
1. formato
2. go.mod
3. enganos
4. testes
ok      exemplo    1.007s
5. compila
tudo certo
```

| Conferência | Pega |
| --- | --- |
| `gofmt -l .` | Arquivo sem formatar. Lista os nomes; vazio é bom |
| `go mod tidy -diff` | Dependência que falta ou sobra no `go.mod`, sem mexer nele |
| `go vet` | Enganos que compilam |
| `-race` | [Corridas de dados](/conceitos/data-race-no-go) |
| `-shuffle=on` | Teste que só passa numa certa ordem. Ele mostra o número do sorteio, para repetir |

E quando falha? Um espaço fora do lugar basta:

```bash
echo 'func  Sobra( ) {}' >> preco.go
gofmt -l .
bash conferir.sh
```

```text
preco.go
1. formato
```

## O arquivo do GitHub Actions

```yaml .github/workflows/ci.yml
name: ci
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency: # chegou outra mudança no mesmo ramo? cancela a antiga
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  conferir:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-go@v7
        with:
          go-version-file: go.mod # a versão mora num lugar só
      - run: bash conferir.sh

  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-go@v7
        with:
          go-version-file: go.mod
      - uses: golangci/golangci-lint-action@v10
        with:
          version: v2.16

  vulnerabilidades:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-go@v7
        with:
          go-version-file: go.mod
      - run: go run golang.org/x/vuln/cmd/govulncheck@latest ./...
```

O `setup-go` guarda os módulos e o cache de compilação entre uma execução e outra. Os três trabalhos rodam **ao mesmo tempo**: um problema de estilo não esconde uma falha de teste.

## Com banco de dados

Os [testes com banco](/conceitos/testes-com-banco-no-go) precisam de um PostgreSQL ao lado. O GitHub sobe um contêiner para o trabalho:

```yaml
    services:
      postgres:
        image: postgres:18-alpine
        env: { POSTGRES_PASSWORD: teste }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 2s --health-retries 15
    env:
      DATABASE_URL: postgres://postgres:teste@localhost:5432/postgres
```

As linhas `--health` fazem os passos esperarem o banco responder.

## Também vale conferir

- [ ] O código gerado está em dia: `go generate ./...` e depois `git diff --exit-code`.
- [ ] Todos os alvos compilam: `GOOS=windows go build ./...`, se você entrega para Windows.
- [ ] Um pouco de [fuzzing](/conceitos/fuzzing-no-go), numa tarefa da madrugada.
- [ ] O ramo principal exige que tudo passe antes de juntar.

> [!sim] Menos de cinco minutos
>
> Quando a resposta demora meia hora, as pessoas começam outra tarefa e param de ler. Mova o que é longo para uma execução noturna.

> [!nao] Rodar outra vez até ficar verde
>
> Um teste que falha de vez em quando ensina o time a **ignorar o vermelho**. Conserte ou tire no mesmo dia. Veja como caçar em [testes de integração](/conceitos/testes-de-integracao-no-go).

> [!atencao] Fixe as ações por código em projetos sensíveis
>
> `@v7` é uma etiqueta que o dono da ação pode mover. Numa conta invadida, o que você roda muda sem aviso. O endereço completo do commit, com a versão num comentário ao lado, não muda. O Dependabot atualiza os dois.
