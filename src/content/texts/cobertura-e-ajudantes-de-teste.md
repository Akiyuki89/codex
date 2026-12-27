> [!definicao]
>
> A **cobertura** conta quais linhas do código rodaram durante os testes. Os **ajudantes** (`t.Helper`, `t.Cleanup`, `t.TempDir`) preparam o cenário e **arrumam a bagunça** depois.

> [!analogia] O mapa da faxina
>
> A equipe pinta no mapa cada cômodo por onde **passou**. O mapa mostra que ninguém entrou no depósito: ótimo aviso. Mas cômodo pintado quer dizer só que alguém passou por lá, e não que **limpou bem**.

```animacao
mapa-da-faxina-go
```

## Medir

```go nota.go
package escola

func Conceito(nota int) string {
	if nota < 0 || nota > 10 {
		return "inválida"
	}
	if nota >= 7 {
		return "aprovado"
	}
	return "recuperação"
}
```

```go nota_test.go
package escola

import "testing"

func TestConceito(t *testing.T) {
	if c := Conceito(8); c != "aprovado" {
		t.Errorf("Conceito(8) = %q", c)
	}
}
```

```bash
go test -coverprofile=c.out
go tool cover -func=c.out
```

```text
PASS
coverage: 60.0% of statements
ok      exemplo    0.003s
exemplo/nota.go:3:    Conceito    60.0%
total:            (statements)    60.0%
```

Para ver linha por linha, com cores, no navegador: `go tool cover -html=c.out`. O que está em vermelho nunca rodou. Aqui, são a nota inválida e a recuperação.

## Como usar o número

| Uso | Vale? |
| --- | --- |
| Achar um caminho importante sem teste | Sim, é para isso |
| Ver se a mudança de hoje tem teste | Sim |
| Exigir 100% de todo mundo | Não: vira teste feito para o número |

Um teste sem nenhuma conferência já pinta tudo de verde.

## Ajudantes que se arrumam

```go relatorio_test.go
package escola

import (
	"os"
	"path/filepath"
	"testing"
)

// gravar cria um arquivo de exemplo e devolve o caminho.
func gravar(t *testing.T, conteudo string) string {
	t.Helper() // se falhar, aponte para quem me chamou
	caminho := filepath.Join(t.TempDir(), "notas.txt")
	if err := os.WriteFile(caminho, []byte(conteudo), 0o600); err != nil {
		t.Fatalf("preparar arquivo: %v", err)
	}
	return caminho
}

func TestComArquivo(t *testing.T) {
	t.Setenv("ESCOLA_TURMA", "3B") // volta ao valor antigo no fim
	t.Cleanup(func() { t.Log("fim: solte aqui o que abriu") })

	caminho := gravar(t, "8\n9\n")
	dados, err := os.ReadFile(caminho)
	if err != nil || len(dados) != 4 {
		t.Fatalf("li %q, erro %v", dados, err)
	}
	t.Log("turma", os.Getenv("ESCOLA_TURMA"))
}
```

```bash
go test -v -run ComArquivo
```

```text
=== RUN   TestComArquivo
    relatorio_test.go:28: turma 3B
    relatorio_test.go:21: fim: solte aqui o que abriu
--- PASS: TestComArquivo (0.00s)
PASS
ok      exemplo    0.002s
```

| Ajudante | Faz | Desfaz sozinho? |
| --- | --- | --- |
| `t.TempDir()` | Cria uma pasta só do teste | Sim |
| `t.Setenv(k, v)` | Troca uma variável de ambiente | Sim |
| `t.Chdir(pasta)` | Muda de pasta | Sim |
| `t.Context()` | Um context cancelado no fim do teste | Sim |
| `t.Cleanup(f)` | Agenda a sua limpeza | É a própria limpeza |

O `Cleanup` funciona de dentro de uma **função ajudante**. Um `defer` ali rodaria cedo demais, ao sair da ajudante.

## Exemplos que são testes

Uma função `Example` aparece na documentação e **também** é conferida. A saída precisa bater com o comentário:

```go exemplo_test.go
package escola

import "fmt"

func ExampleConceito() {
	fmt.Println(Conceito(9))
	// Output: aprovado
}
```

```bash
go test -v -run ExampleConceito
```

```text
=== RUN   ExampleConceito
--- PASS: ExampleConceito (0.00s)
PASS
ok      exemplo    0.002s
```

Documentação velha é uma mentira educada. Esta, quando envelhece, **quebra**.

## Preparar uma vez para todos

A função `TestMain(m *testing.M)` roda antes de todos os testes do pacote. Serve para subir um banco de teste, por exemplo. Use só quando o preparo é caro. O estado dividido entre testes dá trabalho.

> [!atencao] Cobertura do programa inteiro
>
> `go build -cover` gera um executável que registra o que rodou. Rode o seu [teste de ponta a ponta](/conceitos/testes-e2e) contra ele, com `GOCOVERDIR` apontando para uma pasta, e veja o que nem o uso real alcançou. Há um exemplo em [testes de integração](/conceitos/testes-de-integracao-no-go).
