> [!definicao]
>
> ***Timeout*** é o prazo máximo para cada etapa de um pedido. ***Graceful shutdown***, o **encerramento gracioso**, é parar de aceitar pedidos novos e **terminar os que já entraram** antes de sair.

> [!analogia] A hora de fechar o restaurante
>
> Às onze, o dono **tranca a porta da rua**. Quem está comendo termina, paga e sai. Ninguém arranca o prato da mesa. Mas há um limite: à meia-noite, apaga a luz de qualquer jeito. E quem senta e não pede nada por uma hora também precisa liberar a mesa.

```animacao
fechar-o-restaurante-go
```

## Um servidor pronto para a rua

```go main.go
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	if err := rodar(); err != nil {
		log.Fatal(err)
	}
}

func rodar() error {
	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()

	mux := http.NewServeMux()
	mux.HandleFunc("GET /relatorio", func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(time.Second) // trabalho demorado
		fmt.Fprintln(w, "relatório pronto")
	})

	srv := &http.Server{
		Addr:              "localhost:8080",
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       time.Minute,
	}

	erros := make(chan error, 1)
	go func() { erros <- srv.ListenAndServe() }()
	log.Println("no ar")

	select {
	case err := <-erros: // nem conseguiu subir
		return err
	case <-ctx.Done(): // pediram para parar
	}

	log.Println("fechando a porta…")
	prazo, cancelar := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelar()

	if err := srv.Shutdown(prazo); err != nil {
		return fmt.Errorf("encerrar: %w", err)
	}
	if err := <-erros; !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	log.Println("todos saíram")
	return nil
}
```

Vamos pedir o relatório e, no meio dele, mandar o servidor parar:

```bash
go build -o loja .
./loja 2> registro.txt &
sleep 0.5
curl -s localhost:8080/relatorio &
sleep 0.3
kill -TERM %1
wait
cut -d' ' -f2- registro.txt
```

```text
relatório pronto
06:01:45 no ar
06:01:46 fechando a porta…
06:01:47 todos saíram
```

A ordem de parar chegou com o relatório pela metade. O cliente recebeu a resposta inteira mesmo assim.

## Os quatro prazos

| Prazo | Conta |
| --- | --- |
| `ReadHeaderTimeout` | Até o cliente terminar de mandar os cabeçalhos |
| `ReadTimeout` | Até terminar de mandar tudo, com o corpo |
| `WriteTimeout` | Até você terminar de responder |
| `IdleTimeout` | Quanto a conexão fica aberta sem pedido novo |

Sem o primeiro, alguém pode abrir milhares de conexões e mandar **uma letra por minuto** em cada. O servidor fica cheio de gente que nunca pede nada. O ataque se chama *Slowloris*.

O `WriteTimeout` corta respostas longas. Se uma rota baixa um arquivo grande ou transmite aos poucos, dê a ela um prazo próprio com `http.NewResponseController(w).SetWriteDeadline(...)`.

## O que acontece ao parar

**Da ordem ao fim**

```fluxo
O sistema manda o sinal SIGTERM
NotifyContext cancela o ctx
Shutdown fecha a porta e espera os pedidos
Fechar banco e filas
O programa termina
```

O Docker e o Kubernetes mandam **SIGTERM**, esperam (10 e 30 segundos, por padrão) e depois matam à força. O seu prazo precisa caber dentro do deles. Os outros avisos do sistema estão em [sinais](/conceitos/sinais-no-go).

> [!nao] log.Fatal no meio
>
> O `log.Fatal` chama `os.Exit`, que **não roda os `defer`**. Conexões ficam abertas e arquivos, pela metade. Deixe a `main` com três linhas e ponha tudo numa função que devolve erro, como a `rodar`.

> [!atencao] O Shutdown não conhece os seus ajudantes
>
> Ele espera os **handlers**. Se um deles disparou uma goroutine para mandar um e-mail, ela morre com o programa. Guarde essas tarefas num [WaitGroup](/conceitos/waitgroup-no-go) e espere por ele depois do `Shutdown`, com prazo.
