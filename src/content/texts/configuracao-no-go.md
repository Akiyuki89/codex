> [!definicao]
>
> **Configuração** é tudo que muda conforme o lugar onde o programa roda: porta, endereço do banco, senha, nível de registro. O costume é ler de **variáveis de ambiente**, uma vez, na partida.

> [!analogia] O fogão que muda de casa
>
> É o **mesmo fogão**. Numa casa, o gás é de rua; na outra, de botijão. O técnico troca a regulagem, e não o fogão. E ele confere **antes** de você acender: melhor descobrir o vazamento na instalação do que no meio do almoço.

```animacao
fogao-de-mudanca-go
```

## Ler uma vez, conferir tudo

```go config.go
package main

import (
	"errors"
	"fmt"
	"os"
	"strconv"
	"time"
)

type Config struct {
	Porta    int
	Prazo    time.Duration
	BancoURL Segredo
}

func CarregarConfig() (Config, error) {
	var erros []error
	ler := func(nome, padrao string) string {
		v, ok := os.LookupEnv(nome)
		if !ok && padrao == "" {
			erros = append(erros, fmt.Errorf("%s é obrigatória", nome))
		}
		if !ok {
			return padrao
		}
		return v
	}

	c := Config{BancoURL: Segredo(ler("BANCO_URL", ""))}
	var err error
	if c.Porta, err = strconv.Atoi(ler("PORTA", "8080")); err != nil {
		erros = append(erros, fmt.Errorf("PORTA: %w", err))
	}
	if c.Prazo, err = time.ParseDuration(ler("PRAZO", "5s")); err != nil {
		erros = append(erros, fmt.Errorf("PRAZO: %w", err))
	}
	return c, errors.Join(erros...)
}

// Segredo não aparece por engano num registro.
type Segredo string

func (Segredo) String() string { return "***" }
```

```go main.go
package main

import (
	"fmt"
	"os"
)

func main() {
	c, err := CarregarConfig()
	if err != nil {
		fmt.Fprintln(os.Stderr, "configuração inválida:")
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Printf("%+v\n", c)
}
```

Com erro, ele reclama **de tudo de uma vez**, e não de um item por tentativa:

```bash
go build -o app .
PORTA=oitenta PRAZO=10 ./app
```

```text
configuração inválida:
BANCO_URL é obrigatória
PORTA: strconv.Atoi: parsing "oitenta": invalid syntax
PRAZO: time: missing unit in duration "10"
```

Com tudo certo:

```bash
BANCO_URL=postgres://ana:s3nha@db/loja PRAZO=2s ./app
```

```text
{Porta:8080 Prazo:2s BancoURL:***}
```

A senha saiu como `***`, porque o tipo `Segredo` tem um método [String](/conceitos/fmt-no-go).

## Getenv ou LookupEnv?

| Função | Se não existir |
| --- | --- |
| `os.Getenv("X")` | Devolve `""`. Não dá para saber se estava vazia ou ausente |
| `os.LookupEnv("X")` | Devolve `"", false` |

## No seu computador

Digitar tudo a cada vez cansa. Guarde num arquivo `.env`, **fora do Git**, e deixe um `.env.exemplo` sem senhas:

```bash .env
BANCO_URL=postgres://ana:s3nha@localhost/loja
PORTA=3000
```

```bash
set -a; source .env; set +a   # carrega para este terminal
./app
```

```text
{Porta:3000 Prazo:5s BancoURL:***}
```

O Docker Compose e a maioria dos editores também leem esse arquivo.

## Ambiente, opção ou arquivo?

| Use | Para |
| --- | --- |
| Variável de ambiente | Servidores e contêineres |
| [Opção de linha de comando](/conceitos/flag-no-go) | Ferramentas de terminal |
| Arquivo YAML ou JSON | Listas e estruturas grandes |
| Cofre de segredos | Senhas em produção |

> [!sim] Passe só o necessário
>
> Leia o ambiente **apenas** aqui. As outras peças [recebem](/conceitos/injecao-de-dependencia-no-go) o valor pronto. `os.Getenv` espalhado pelo projeto é impossível de listar depois.

> [!nao] Um valor padrão para senha
>
> `padrao: "admin123"` funciona no seu computador e vai para produção sem ninguém notar. Segredo não tem padrão: ou veio, ou o programa não liga.

> [!atencao] Diga a unidade
>
> `PRAZO=10` são segundos ou minutos? O `time.ParseDuration` recusa sem unidade, e isso é bom: `10s` não deixa dúvida.
