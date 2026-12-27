> [!definicao]
>
> Vamos construir a `anota`, uma ferramenta que você usa assim: `anota nova "comprar pão"`, `anota lista`, `anota feita 1`. Ela guarda tudo num arquivo JSON.

> [!analogia] O bloquinho na geladeira
>
> Você escreve, risca o que fez e olha de vez em quando. Se a folha rasga no meio da escrita, perde-se tudo. Por isso, quem é cuidadoso **passa a limpo numa folha nova** e só então troca a da geladeira. O programa vai fazer igual.

```animacao
folha-da-geladeira-go
```

## O plano

```arvore
anota/
  go.mod
  tarefas.go       # a regra e o arquivo
  main.go          # os comandos
  main_test.go
```

## 1. A regra e o arquivo

```go tarefas.go
package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
)

type Tarefa struct {
	Texto string `json:"texto"`
	Feita bool   `json:"feita"`
}

type Lista []Tarefa

func (l Lista) Concluir(numero int) error {
	if numero < 1 || numero > len(l) {
		return fmt.Errorf("não existe a tarefa %d", numero)
	}
	l[numero-1].Feita = true
	return nil
}

func Abrir(caminho string) (Lista, error) {
	dados, err := os.ReadFile(caminho)
	if errors.Is(err, fs.ErrNotExist) {
		return nil, nil // primeira vez: lista vazia
	}
	if err != nil {
		return nil, err
	}
	var l Lista
	if err := json.Unmarshal(dados, &l); err != nil {
		return nil, fmt.Errorf("arquivo %s estragado: %w", caminho, err)
	}
	return l, nil
}

func (l Lista) Salvar(caminho string) error {
	dados, err := json.MarshalIndent(l, "", "  ")
	if err != nil {
		return err
	}
	nova := caminho + ".nova"
	if err := os.WriteFile(nova, dados, 0o600); err != nil {
		return err
	}
	return os.Rename(nova, caminho) // troca a folha de uma vez
}
```

## 2. Os comandos

O segredo de uma ferramenta testável: o `main` não faz quase nada. Quem trabalha é o `run`, que **recebe** os argumentos e **o lugar onde escrever**.

```go main.go
package main

import (
	"cmp"
	"fmt"
	"io"
	"os"
	"strconv"
	"strings"
)

const ajuda = `uso:
  anota nova <texto>
  anota lista
  anota feita <número>`

func main() {
	arquivo := cmp.Or(os.Getenv("ANOTA_ARQUIVO"), "tarefas.json")
	if err := run(os.Args[1:], arquivo, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, "anota:", err)
		os.Exit(1)
	}
}

func run(args []string, arquivo string, saida io.Writer) error {
	if len(args) == 0 {
		return fmt.Errorf("falta o comando\n%s", ajuda)
	}
	lista, err := Abrir(arquivo)
	if err != nil {
		return err
	}

	switch comando, resto := args[0], args[1:]; comando {
	case "nova":
		texto := strings.TrimSpace(strings.Join(resto, " "))
		if texto == "" {
			return fmt.Errorf("escreva a tarefa\n%s", ajuda)
		}
		lista = append(lista, Tarefa{Texto: texto})
		return lista.Salvar(arquivo)

	case "lista":
		for i, t := range lista {
			marca := " "
			if t.Feita {
				marca = "x"
			}
			fmt.Fprintf(saida, "%2d [%s] %s\n", i+1, marca, t.Texto)
		}
		return nil

	case "feita":
		if len(resto) != 1 {
			return fmt.Errorf("diga o número da tarefa\n%s", ajuda)
		}
		n, err := strconv.Atoi(resto[0])
		if err != nil {
			return fmt.Errorf("%q não é um número", resto[0])
		}
		if err := lista.Concluir(n); err != nil {
			return err
		}
		return lista.Salvar(arquivo)

	default:
		return fmt.Errorf("não conheço %q\n%s", comando, ajuda)
	}
}
```

## 3. Usar

```bash
go build -o anota .
./anota nova comprar pão
./anota nova "ligar para a Bia"
./anota feita 1
./anota lista
```

```text
 1 [x] comprar pão
 2 [ ] ligar para a Bia
```

E quando algo dá errado, a mensagem vai para a saída de erro, com código 1, como todo programa de terminal deve fazer:

```bash
./anota feita 9
```

```text
anota: não existe a tarefa 9
```

## 4. Testar

Cada teste usa uma pasta só dele, que some no final:

```go main_test.go
package main

import (
	"path/filepath"
	"strings"
	"testing"
)

func TestFluxoCompleto(t *testing.T) {
	arquivo := filepath.Join(t.TempDir(), "t.json")
	rodar := func(args ...string) string {
		t.Helper()
		var saida strings.Builder
		if err := run(args, arquivo, &saida); err != nil {
			t.Fatalf("%v: %v", args, err)
		}
		return saida.String()
	}

	rodar("nova", "comprar", "pão")
	rodar("nova", "varrer")
	rodar("feita", "2")

	esperado := " 1 [ ] comprar pão\n 2 [x] varrer\n"
	if veio := rodar("lista"); veio != esperado {
		t.Errorf("veio:\n%sesperado:\n%s", veio, esperado)
	}
}

func TestPedidosInvalidos(t *testing.T) {
	arquivo := filepath.Join(t.TempDir(), "t.json")
	for _, args := range [][]string{{}, {"voar"}, {"nova"}, {"feita", "um"}, {"feita", "1"}} {
		if err := run(args, arquivo, &strings.Builder{}); err == nil {
			t.Errorf("%q deveria falhar", args)
		}
	}
}
```

```bash
go test -cover
```

```text
PASS
coverage: 80.0% of statements
ok      exemplo    0.003s
```

## 5. Entregar

`go install .` põe a `anota` na sua pasta de programas. Para dar a um amigo com Windows, [compile para o sistema dele](/conceitos/cross-compile-no-go).

## Desafios

- [ ] `anota apaga 2`.
- [ ] Uma [opção](/conceitos/flag-no-go) `-pendentes` no `lista`.
- [ ] Guardar a data e mostrar “há 3 dias”.
- [ ] Duas execuções ao mesmo tempo podem perder uma tarefa. Pesquise sobre trava de arquivo.

> [!atencao] Quando usar uma biblioteca
>
> Com três comandos, o `switch` basta. Com vinte, subcomandos dentro de subcomandos e ajuda automática, o Cobra faz esse trabalho. O `run` continua igual: só muda quem o chama.
