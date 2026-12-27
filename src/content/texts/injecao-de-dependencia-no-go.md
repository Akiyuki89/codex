> [!definicao]
>
> **Injeção de dependência** é uma peça **receber pronto** aquilo de que precisa, em vez de criar por dentro. Em Go, isso é um parâmetro de função. Não precisa de biblioteca.

> [!analogia] O abajur e a tomada
>
> Um abajur com o fio **soldado na parede** só acende naquela casa. O que tem **plugue** acende em qualquer uma, e dá para testar na bancada da loja. O plugue é a interface. Ligar o plugue é a injeção. Quem liga tudo é o eletricista: o `main`.

```animacao
abajur-com-plugue-go
```

## Soldado na parede

```go
type Lembrete struct{}

func (Lembrete) Enviar(cliente string) error {
	servidor := smtp.PlainAuth("", "loja", os.Getenv("SENHA"), "smtp.exemplo.com") // soldado
	msg := []byte("Seu pedido saiu")
	return smtp.SendMail("smtp.exemplo.com:587", servidor, "loja@exemplo.com", []string{cliente}, msg)
}
```

Para testar isto, você teria de mandar um e-mail de verdade. E, para trocar por SMS, reescrever.

## Com plugue

```go lembrete.go
package main

import (
	"errors"
	"fmt"
	"time"
)

// O que o lembrete precisa. Só isto.
type Mensageiro interface {
	Mandar(para, texto string) error
}

type Lembrete struct {
	msg   Mensageiro
	agora func() time.Time // o relógio também é uma dependência
}

func NovoLembrete(m Mensageiro, agora func() time.Time) *Lembrete {
	return &Lembrete{msg: m, agora: agora}
}

var ErrTarde = errors.New("fora do horário")

func (l *Lembrete) Enviar(cliente string) error {
	if h := l.agora().Hour(); h < 8 || h >= 20 {
		return ErrTarde
	}
	return l.msg.Mandar(cliente, "Seu pedido saiu")
}

// Uma das versões de verdade.
type Console struct{}

func (Console) Mandar(para, texto string) error {
	_, err := fmt.Printf("para %s: %s\n", para, texto)
	return err
}
```

## O eletricista

```go main.go
package main

import (
	"fmt"
	"time"
)

func main() {
	meioDia := func() time.Time { return time.Date(2026, 3, 10, 12, 0, 0, 0, time.UTC) }

	lembrete := NovoLembrete(Console{}, meioDia) // em produção: time.Now
	fmt.Println(lembrete.Enviar("ana"))
}
```

```bash
go run .
```

```text
para ana: Seu pedido saiu
<nil>
```

Toda a montagem está num lugar só, em ordem, e o **compilador confere** se falta alguma peça.

## E o teste ficou curto

```go lembrete_test.go
package main

import (
	"errors"
	"testing"
	"time"
)

type gravador struct{ envios []string }

func (g *gravador) Mandar(para, _ string) error {
	g.envios = append(g.envios, para)
	return nil
}

func as(hora int) func() time.Time {
	return func() time.Time { return time.Date(2026, 3, 10, hora, 0, 0, 0, time.UTC) }
}

func TestNaoEnviaDeMadrugada(t *testing.T) {
	g := &gravador{}
	err := NovoLembrete(g, as(3)).Enviar("ana")
	if !errors.Is(err, ErrTarde) || len(g.envios) != 0 {
		t.Fatalf("err=%v envios=%v", err, g.envios)
	}
}
```

```bash
go test -v
```

```text
=== RUN   TestNaoEnviaDeMadrugada
--- PASS: TestNaoEnviaDeMadrugada (0.00s)
PASS
ok      exemplo    0.002s
```

## O que injetar

| Injete | Não precisa |
| --- | --- |
| Banco, fila, cliente HTTP | Funções puras: `strings`, contas |
| Relógio e sorteio | Structs só de dados |
| [Logger](/conceitos/slog-no-go) e configuração | O que nunca muda |

> [!sim] Aceite interface, devolva struct
>
> O construtor **recebe** a interface pequena e **devolve** o tipo concreto. Quem usa decide que pedaço dele interessa.

> [!nao] Variável global para o banco
>
> `var DB *sql.DB` parece prático. Só que qualquer canto pode usar, ninguém sabe quem usa, e dois testes não rodam ao mesmo tempo.

> [!atencao] E as ferramentas de injeção?
>
> Existem algumas para Go, que montam o grafo por você. Com dez ou vinte peças, trinta linhas no `main` são mais claras e aparecem no editor. Considere só quando essa montagem doer.
