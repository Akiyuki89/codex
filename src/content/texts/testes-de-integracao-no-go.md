> [!definicao]
>
> Um **teste de integração** liga **várias peças de verdade** e confere o conjunto: a configuração, as rotas, o banco, o encerramento. O teste comum olha uma função. Este olha o **programa**.

> [!analogia] O ensaio geral
>
> O ator sabe o texto. A banda sabe a música. A luz foi testada. No **ensaio geral**, com tudo junto, descobre-se que o ator entra pelo lado em que a porta não abre. Ninguém errou sozinho. O ensaio é longo, e por isso se faz **um**, e não um a cada fala decorada.

```animacao
ensaio-geral-go
```

## O programa

```go main.go
package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()

	nome := os.Getenv("LOJA_NOME")
	if nome == "" {
		log.Fatal("falta LOJA_NOME")
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /saude", func(w http.ResponseWriter, r *http.Request) {})
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, "bem-vindo à ", nome) })

	porta, err := net.Listen("tcp", os.Getenv("LOJA_ENDERECO"))
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("ouvindo em", porta.Addr()) // o teste lê esta linha

	srv := &http.Server{Handler: mux}
	go srv.Serve(porta)
	<-ctx.Done()
	srv.Shutdown(context.Background())
}
```

## Testar por fora

```go main_test.go
package main

import (
	"bufio"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"testing"
)

var programa string // caminho do executável

func TestMain(m *testing.M) {
	pasta, err := os.MkdirTemp("", "loja")
	if err != nil {
		panic(err)
	}
	programa = filepath.Join(pasta, "loja")
	if saida, err := exec.Command("go", "build", "-cover", "-o", programa, ".").CombinedOutput(); err != nil {
		panic(string(saida))
	}
	m.Run()
	os.RemoveAll(pasta)
}

// ligar sobe o programa e devolve o endereço em que ele ouve.
func ligar(t *testing.T) string {
	t.Helper()
	cmd := exec.CommandContext(t.Context(), programa)
	cmd.Env = append(os.Environ(), "LOJA_NOME=Oficina", "LOJA_ENDERECO=127.0.0.1:0")
	cmd.Cancel = func() error { return cmd.Process.Signal(syscall.SIGTERM) }
	saida, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if err := cmd.Wait(); cmd.ProcessState.ExitCode() != 0 {
			t.Errorf("terminou mal: %v", err)
		}
	})
	linha, err := bufio.NewReader(saida).ReadString('\n') // espera ficar pronto
	if err != nil {
		t.Fatal("não ligou:", err)
	}
	return "http://" + strings.TrimSpace(strings.TrimPrefix(linha, "ouvindo em "))
}

func TestLojaNoAr(t *testing.T) {
	if testing.Short() {
		t.Skip("lento: liga o programa inteiro")
	}
	url := ligar(t)

	resp, err := http.Get(url + "/")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	corpo, _ := io.ReadAll(resp.Body)
	if string(corpo) != "bem-vindo à Oficina" {
		t.Errorf("veio %q", corpo)
	}
}

func TestSemConfiguracao(t *testing.T) {
	if testing.Short() {
		t.Skip("lento")
	}
	saida, err := exec.CommandContext(t.Context(), programa).CombinedOutput()
	if err == nil || !strings.Contains(string(saida), "falta LOJA_NOME") {
		t.Errorf("deveria recusar: %v\n%s", err, saida)
	}
}
```

```bash
go test -short -v . | grep -- '---'
echo
mkdir -p cob
GOCOVERDIR=$PWD/cob go test -count=1 -v . | grep -- '---'
go tool covdata percent -i=cob
```

```text
--- SKIP: TestLojaNoAr (0.00s)
--- SKIP: TestSemConfiguracao (0.00s)

--- PASS: TestLojaNoAr (0.01s)
--- PASS: TestSemConfiguracao (0.00s)
    exemplo        coverage: 94.1% of statements
```

Três detalhes que valem para qualquer projeto:

- **Porta 0**: o sistema escolhe uma livre, e dois testes nunca brigam pela mesma.
- **Esperar perguntando**: o teste lê a linha “ouvindo em…”. Um `time.Sleep(2 * time.Second)` seria longo demais no seu computador e curto demais no servidor de testes.
- **`-cover`** no build e **`GOCOVERDIR`** na hora de rodar: a [cobertura](/conceitos/cobertura-e-ajudantes-de-teste) conta também o que o programa fez de verdade, inclusive a `main`.

## Separar os lentos

| Jeito | Roda com | Observação |
| --- | --- | --- |
| `testing.Short()` | `go test ./...` roda tudo; `-short` pula | O padrão inclui os lentos |
| [Etiqueta](/conceitos/build-tags-no-go) `//go:build integracao` | `go test -tags integracao ./...` | O padrão esconde os lentos. Um erro de compilação neles também se esconde |

A primeira é mais segura: ninguém esquece que os testes existem.

## Quantos de cada

```ramos
testes do projeto
muitos: uma função, em milissegundos
alguns: com banco de verdade
poucos: o programa inteiro ligado
```

Quanto mais peças, mais lento o teste e mais difícil saber **qual** falhou. Regra e cálculo se testam na função. Aqui, confira o que só aparece junto: a configuração chega, a rota existe, o programa encerra direito.

> [!sim] Teste o caminho feliz e uma recusa
>
> Um pedido completo que dá certo, e um programa mal configurado que **se nega a ligar**. Esses dois pegam a maioria dos sustos de publicação.

> [!nao] Testes que dependem um do outro
>
> O segundo usa o cadastro que o primeiro fez. Um dia alguém roda só o segundo, e ele falha. Cada teste cria o que precisa.

> [!atencao] Falha às vezes é defeito, e não azar
>
> Um teste que passa na segunda tentativa costuma ter uma corrida ou uma espera mal feita. Rode `go test -race -count=50 -run NomeDoTeste` até reproduzir. Mandar tentar de novo esconde um problema que o cliente também vai ter.
