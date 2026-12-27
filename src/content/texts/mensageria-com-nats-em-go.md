> [!definicao]
>
> Na **mensageria**, um programa entrega recados a um **servidor**, e outros programas os pegam quando podem. O **NATS** é um desses servidores, pequeno e escrito em Go. A camada **JetStream** acrescenta a memória.

> [!analogia] A carta simples e a registrada
>
> A **carta simples** vai por baixo da porta. Se a casa estava vazia e choveu, sumiu. Na **registrada**, o carteiro quer uma **assinatura**. Ninguém atendeu? Ele leva de volta e tenta amanhã. Pode até tentar duas vezes no mesmo dia, se perdeu o papel assinado.

```animacao
carta-registrada-go
```

## Ligar um servidor

O servidor do NATS é um programa Go, então o exemplo o liga **dentro do próprio programa**. Em produção ele roda à parte, e você só troca o endereço:

```go servidor.go
package main

import (
	"errors"
	"time"

	"github.com/nats-io/nats-server/v2/server"
)

func ligar(pasta string) (*server.Server, error) {
	s, err := server.NewServer(&server.Options{Host: "127.0.0.1", Port: -1, JetStream: true, StoreDir: pasta, NoSigs: true})
	if err != nil {
		return nil, err
	}
	go s.Start()
	if !s.ReadyForConnections(5 * time.Second) {
		return nil, errors.New("servidor não ligou")
	}
	return s, nil
}
```

## A carta simples

```go simples.go
package main

import (
	"fmt"
	"sync"

	"github.com/nats-io/nats.go"
)

func cartaSimples(nc *nats.Conn) error {
	nc.Publish("pedidos.pago", []byte("70")) // ninguém ouvindo: perdeu-se

	var g sync.WaitGroup
	g.Add(3)
	for range 2 { // dois trabalhadores, no mesmo grupo
		_, err := nc.QueueSubscribe("pedidos.*", "estoque", func(m *nats.Msg) { g.Done() })
		if err != nil {
			return err
		}
	}
	for _, id := range []string{"71", "72", "73"} {
		if err := nc.Publish("pedidos.pago", []byte(id)); err != nil {
			return err
		}
	}
	g.Wait()
	fmt.Println("três recados, cada um para um só do grupo; o 70 sumiu")
	return nc.Flush()
}
```

O endereço de um recado é um **assunto**, com partes separadas por ponto. O `*` vale por uma parte, e o `>` pelo resto todo. Quem se inscreve no mesmo **grupo** divide o trabalho: cada recado vai para **um** deles.

## A carta registrada

```go registrada.go
package main

import (
	"context"
	"fmt"
	"time"

	"github.com/nats-io/nats.go"
	"github.com/nats-io/nats.go/jetstream"
)

func cartaRegistrada(ctx context.Context, nc *nats.Conn) error {
	js, err := jetstream.New(nc)
	if err != nil {
		return err
	}
	// o arquivo onde os recados ficam guardados
	if _, err := js.CreateOrUpdateStream(ctx, jetstream.StreamConfig{
		Name: "LOJA", Subjects: []string{"loja.>"}, MaxAge: 24 * time.Hour,
	}); err != nil {
		return err
	}
	// publicados antes de existir quem leia; o id evita recado repetido na entrada
	for _, id := range []string{"80", "81", "81"} {
		if _, err := js.Publish(ctx, "loja.pago", []byte(id), jetstream.WithMsgID("pago-"+id)); err != nil {
			return err
		}
	}

	leitor, err := js.CreateOrUpdateConsumer(ctx, "LOJA", jetstream.ConsumerConfig{
		Durable:    "estoque", // o servidor lembra onde este parou
		AckPolicy:  jetstream.AckExplicitPolicy,
		AckWait:    30 * time.Second, // sem confirmação até aqui, entrega de novo
		MaxDeliver: 5,
	})
	if err != nil {
		return err
	}

	fim := make(chan struct{})
	feitos := 0
	c, err := leitor.Consume(func(m jetstream.Msg) {
		dados, _ := m.Metadata()
		if string(m.Data()) == "80" && dados.NumDelivered == 1 {
			fmt.Println("80: falhou, tente depois")
			m.NakWithDelay(50 * time.Millisecond)
			return
		}
		fmt.Printf("%s: feito na entrega %d\n", m.Data(), dados.NumDelivered)
		m.Ack() // só depois de terminar
		if feitos++; feitos == 2 {
			close(fim)
		}
	})
	if err != nil {
		return err
	}
	defer c.Stop()
	select {
	case <-fim:
	case <-ctx.Done():
		return ctx.Err()
	}
	return nil
}
```

```go main.go
package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/nats-io/nats.go"
)

func main() {
	pasta, err := os.MkdirTemp("", "nats")
	if err != nil {
		log.Fatal(err)
	}
	defer os.RemoveAll(pasta)
	s, err := ligar(pasta)
	if err != nil {
		log.Fatal(err)
	}
	defer s.Shutdown()

	nc, err := nats.Connect(s.ClientURL())
	if err != nil {
		log.Fatal(err)
	}
	defer nc.Close()

	ctx, cancelar := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelar()
	fmt.Println(cartaSimples(nc))
	fmt.Println(cartaRegistrada(ctx, nc))
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
três recados, cada um para um só do grupo; o 70 sumiu
<nil>
80: falhou, tente depois
81: feito na entrega 1
80: feito na entrega 2
<nil>
```

Repare: os recados foram publicados **antes** de existir quem lesse, e chegaram. O `81` repetido foi descartado na entrada, pelo id. E o `80`, que falhou, voltou.

## As respostas possíveis

| Resposta | Diz ao servidor |
| --- | --- |
| `Ack()` | Terminei, pode esquecer |
| `NakWithDelay(d)` | Não deu agora, tente daqui a pouco |
| `InProgress()` | Ainda estou nisso, não mande para outro |
| `Term()` | Este nunca vai dar certo, não insista |

Um recado malformado merece `Term`, com um registro. Com `Nak`, ele voltaria até esgotar as tentativas.

## Vai chegar duas vezes

Você terminou o trabalho e caiu **antes** do `Ack`. O servidor, sem notícia, entrega de novo. Por isso o tratamento precisa dar o mesmo resultado na segunda vez:

- `status = 'pago'` pode rodar dez vezes. `saldo = saldo + 10`, não.
- Para o segundo caso, grave o número do recado numa tabela com chave única, na **mesma transação** do trabalho. Já está lá? Confirme e siga.

## NATS, RabbitMQ ou Kafka?

| | Ponto forte | Em Go |
| --- | --- | --- |
| **NATS** | Leve, um executável só, recado rápido, e JetStream quando precisa guardar | `nats-io/nats.go` |
| **[RabbitMQ](/conceitos/o-que-e-rabbitmq)** | Regras de encaminhamento, muito usado em empresas | `rabbitmq/amqp091-go` |
| **[Kafka](/conceitos/rabbitmq-ou-kafka)** | Guarda tudo em ordem, para reler dias depois, em volume enorme | `twmb/franz-go` |

As ideias desta página, confirmação, grupo e repetição, valem para os três.

> [!sim] Encerre sem largar trabalho
>
> Ao receber o [sinal](/conceitos/sinais-no-go) de parar, chame `nc.Drain()`: ele para de receber, termina o que está na mão e só então desconecta.

> [!nao] Fila para o que precisa de resposta agora
>
> “Este cartão passou?” é uma pergunta com a pessoa esperando. Use [HTTP](/conceitos/cliente-http-no-go) ou [gRPC](/conceitos/grpc-em-go). Fila é para o que pode terminar **depois**.

> [!atencao] O assunto é um contrato
>
> Outros programas dependem do formato de `loja.pago`. Acrescentar um campo é seguro. Mudar ou tirar um quebra quem você nem sabe que existe. Para mudar de verdade, publique em `loja.pago.v2` e mantenha os dois por um tempo.
