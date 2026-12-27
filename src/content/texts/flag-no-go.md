> [!definicao]
>
> O pacote **`flag`** lê as **opções** que a pessoa digita depois do nome do programa, converte para o tipo certo e monta a **ajuda** sozinho.

> [!analogia] O pedido na lanchonete
>
> “Um sanduíche, **sem cebola**, **com pão integral**.” O sanduíche é o pedido, e o resto são opções. Se você não fala nada, vem no padrão da casa. E, se pergunta “o que dá para mudar?”, o atendente mostra o cartaz.

```animacao
sanduiche-sem-cebola-go
```

## Um programa com botões

```go main.go
package main

import (
	"flag"
	"fmt"
	"strings"
	"time"
)

func main() {
	vezes := flag.Int("vezes", 1, "quantas vezes repetir")
	gritar := flag.Bool("gritar", false, "usar maiúsculas")
	espera := flag.Duration("espera", 0, "pausa entre as repetições")
	flag.Parse()

	nome := "mundo"
	if flag.NArg() > 0 {
		nome = flag.Arg(0)
	}

	frase := "olá, " + nome
	if *gritar {
		frase = strings.ToUpper(frase)
	}
	for range *vezes {
		fmt.Println(frase)
		time.Sleep(*espera)
	}
}
```

```bash
go build -o ola .
./ola
./ola -vezes 2 -gritar -espera 10ms Ana
```

```text
olá, mundo
OLÁ, ANA
OLÁ, ANA
```

- `flag.Int` devolve um **ponteiro**. Por isso o `*vezes` na hora de usar.
- `flag.Duration` entende `10ms`, `2s`, `1h30m`.
- `Ana` não é flag. É um **argumento** e sai em `flag.Arg(0)`.

## A ajuda vem de graça

```bash
./ola -h
```

```text
Usage of ./ola:
  -espera duration
        pausa entre as repetições
  -gritar
        usar maiúsculas
  -vezes int
        quantas vezes repetir (default 1)
```

E um valor errado também recebe resposta:

```bash
./ola -vezes muitas
```

```text
invalid value "muitas" for flag -vezes: parse error
…
```

A frase de ajuda é a documentação que as pessoas realmente leem. Capriche.

## As formas aceitas

| Digitado | Funciona? |
| --- | --- |
| `-vezes 2`, `-vezes=2`, `--vezes=2` | Sim, as três são iguais |
| `-gritar` | Sim: booleano sem valor é verdadeiro |
| `-gritar=false` | Sim |
| `-gritar false` | **Não**: o `false` vira argumento |
| `Ana -vezes 2` | **Não**: depois do primeiro argumento, ele para de procurar flags |

## Subcomandos

O `git` tem `git add` e `git commit`, cada um com as suas opções. Faça igual com um `FlagSet` para cada:

```go main.go
package main

import (
	"flag"
	"fmt"
	"os"
)

func executar(args []string) error {
	if len(args) == 0 {
		return fmt.Errorf("uso: loja <abrir|vender> [opções]")
	}
	switch args[0] {
	case "abrir":
		fmt.Println("loja aberta")
		return nil
	case "vender":
		fs := flag.NewFlagSet("vender", flag.ContinueOnError)
		qtd := fs.Int("qtd", 1, "quantidade")
		if err := fs.Parse(args[1:]); err != nil {
			return err
		}
		fmt.Println("vendendo", *qtd, "de", fs.Arg(0))
		return nil
	}
	return fmt.Errorf("comando desconhecido: %s", args[0])
}

func main() {
	// No programa real: executar(os.Args[1:])
	for _, args := range [][]string{{"abrir"}, {"vender", "-qtd", "3", "cola"}, {"dormir"}} {
		if err := executar(args); err != nil {
			fmt.Fprintln(os.Stderr, "erro:", err)
		}
	}
}
```

```text
loja aberta
vendendo 3 de cola
erro: comando desconhecido: dormir
```

O `os.Args` guarda tudo o que foi digitado, e a posição 0 é o nome do programa. Receber a lista como **parâmetro** deixa a função testável.

## Flag, ambiente ou arquivo?

| Fonte | Boa para |
| --- | --- |
| Flag | O que muda a cada execução |
| [Variável de ambiente](/conceitos/configuracao-no-go) | O que muda por servidor, e segredos |
| Arquivo | Muitas opções de uma vez |

> [!nao] Senha numa flag
>
> O que você digita fica no histórico do terminal e aparece para outros usuários na lista de processos. Segredo vai em variável de ambiente ou arquivo.

> [!atencao] Quando procurar uma biblioteca
>
> O `flag` não tem opção curta e longa ao mesmo tempo (`-v` e `--verbose`) nem completa no Tab. Se o seu programa cresceu a ponto de fazer falta, veja o **cobra**, usado pelo Kubernetes e pelo GitHub CLI.
