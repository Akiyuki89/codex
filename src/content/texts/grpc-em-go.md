> [!definicao]
>
> No **[gRPC](/conceitos/o-que-e-grpc)**, você descreve o serviço num arquivo **`.proto`**, e uma ferramenta **gera** o código Go dos dois lados. Chamar o outro servidor fica com cara de chamar uma função.

> [!analogia] O formulário carbonado
>
> A empresa imprime um formulário em **duas vias**. Quem pede preenche a de cima, e quem atende recebe a de baixo, com os mesmos campos nos mesmos lugares. Ninguém pergunta “o que você quis dizer aqui?”. O `.proto` é o molde da gráfica.

```animacao
formulario-carbonado-go
```

## O contrato

```proto estoque.proto
syntax = "proto3";
package estoque.v1;
option go_package = "exemplo/estoquepb";

service Estoque {
  rpc Consultar(ConsultarPedido) returns (ConsultarResposta);
}

message ConsultarPedido { string peca = 1; }
message ConsultarResposta { int32 quantidade = 1; }
```

## Gerar o código

Instale os dois geradores uma vez. O `protoc` é um programa à parte, que você instala pelo sistema:

```bash
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
```

```bash
protoc --go_out=. --go_opt=module=exemplo \
       --go-grpc_out=. --go-grpc_opt=module=exemplo estoque.proto
ls estoquepb
```

```text
estoque.pb.go
estoque_grpc.pb.go
```

Um arquivo tem as mensagens. O outro tem o cliente e a interface do servidor. **Não edite** nenhum dos dois: mude o `.proto` e gere de novo.

## Os dois lados

Num sistema real, são dois programas. Aqui, os dois ficam no mesmo arquivo, para você ver a conversa inteira:

```go main.go
package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/status"

	pb "exemplo/estoquepb"
)

type servidor struct {
	pb.UnimplementedEstoqueServer // garante que métodos novos não quebrem a compilação
	pecas                         map[string]int32
}

func (s *servidor) Consultar(ctx context.Context, p *pb.ConsultarPedido) (*pb.ConsultarResposta, error) {
	qtd, ok := s.pecas[p.GetPeca()]
	if !ok {
		return nil, status.Errorf(codes.NotFound, "peça %q não existe", p.GetPeca())
	}
	return &pb.ConsultarResposta{Quantidade: qtd}, nil
}

func main() {
	// Servidor
	porta, err := net.Listen("tcp", "localhost:50051")
	if err != nil {
		log.Fatal(err)
	}
	g := grpc.NewServer()
	pb.RegisterEstoqueServer(g, &servidor{pecas: map[string]int32{"cola": 5}})
	go g.Serve(porta)
	defer g.GracefulStop()

	// Cliente
	conexao, err := grpc.NewClient("localhost:50051",
		grpc.WithTransportCredentials(insecure.NewCredentials())) // só no exemplo: use TLS
	if err != nil {
		log.Fatal(err)
	}
	defer conexao.Close()
	estoque := pb.NewEstoqueClient(conexao)

	ctx, cancelar := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancelar()

	r, err := estoque.Consultar(ctx, &pb.ConsultarPedido{Peca: "cola"})
	fmt.Println(r.GetQuantidade(), err)

	_, err = estoque.Consultar(ctx, &pb.ConsultarPedido{Peca: "serrote"})
	fmt.Println(status.Code(err), "-", status.Convert(err).Message())
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
5 <nil>
NotFound - peça "serrote" não existe
```

- O servidor é uma struct com os métodos do contrato.
- O [context](/conceitos/context-no-go) atravessa a rede: o prazo do cliente chega ao servidor.
- O erro sai com um **código**. O cliente reage ao código, e não ao texto.

## Dicas para Go

- Crie **uma** conexão por destino e reaproveite. Ela aguenta várias goroutines.
- Leia os campos com `GetPeca()`, que não quebra se a mensagem vier `nil`.
- Interceptadores são os middlewares daqui.
- Para testar sem porta, existe o pacote `bufconn`, que faz a rede de mentira.

> [!sim] Combina com
>
> Conversa entre os seus serviços, contratos firmes, várias linguagens, fluxo contínuo de dados.

> [!nao] Pense em REST
>
> API pública e páginas web. O navegador não fala gRPC direto. Compare em [gRPC ou REST](/conceitos/grpc-ou-rest).

> [!atencao] Há uma trilha inteira
>
> Aqui você viu o caminho em Go. Prazos, repetição, autenticação, fluxo e versionamento do contrato estão na trilha de [gRPC](/tecnologias/grpc). E, se o `protoc` incomodar, conheça o **buf**, que confere o contrato e gera o código com um arquivo de configuração.
