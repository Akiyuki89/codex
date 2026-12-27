> [!definicao]
>
> Um **WebSocket** é uma conexão que **fica aberta** e leva mensagens nas **duas direções**. Ela nasce de um pedido HTTP comum, que é [promovido](/conceitos/handshake-do-websocket). A biblioteca padrão não traz um servidor; aqui usamos a **`coder/websocket`**.

> [!analogia] O interfone que fica ligado
>
> O interfone comum toca, você atende, fala e desliga. Imagine um que **fica ligado**: a cozinha e o salão falam quando precisam, sem discar. Fica mais rápido. E pede educação: um limite para frases longas, um “está aí?” de vez em quando, e um “tchau” antes de desligar.

```animacao
interfone-ligado-go
```

## O servidor

```go servidor.go
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

type Mensagem struct {
	De    string `json:"de"`
	Texto string `json:"texto"`
}

func conversar(w http.ResponseWriter, r *http.Request) {
	c, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		OriginPatterns: []string{"loja.com"}, // além do próprio endereço
	})
	if err != nil {
		return // o Accept já respondeu
	}
	defer c.CloseNow()      // rede de segurança
	c.SetReadLimit(4 << 10) // 4 KB por mensagem

	for {
		var m Mensagem
		if err := wsjson.Read(r.Context(), c, &m); err != nil {
			if _, normal := errors.AsType[websocket.CloseError](err); !normal {
				log.Println("caiu:", err)
			}
			return
		}
		if err := escrever(r.Context(), c, Mensagem{"servidor", "ouvi: " + m.Texto}); err != nil {
			return
		}
	}
}

func escrever(ctx context.Context, c *websocket.Conn, m Mensagem) error {
	ctx, cancelar := context.WithTimeout(ctx, 5*time.Second) // cliente lento não segura
	defer cancelar()
	return wsjson.Write(ctx, c, m)
}
```

O handler **não termina** enquanto a conversa dura. Há uma goroutine por conexão, que passa a vida lendo. Mil pessoas, mil goroutines paradas, e isso o Go aguenta bem.

## O cliente

O mesmo pacote serve para os dois lados, o que facilita testar:

```go main.go
package main

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

func main() {
	srv := httptest.NewServer(http.HandlerFunc(conversar))
	defer srv.Close()
	ctx, cancelar := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancelar()

	c, _, err := websocket.Dial(ctx, srv.URL, nil)
	if err != nil {
		fmt.Println(err)
		return
	}
	defer c.CloseNow()

	for _, t := range []string{"bom dia", "tem cola?"} {
		wsjson.Write(ctx, c, Mensagem{"ana", t})
		var volta Mensagem
		if err := wsjson.Read(ctx, c, &volta); err != nil {
			fmt.Println(err)
			return
		}
		fmt.Println(volta.De, "->", volta.Texto)
	}

	// frase longa demais: o servidor encerra e diz por quê
	wsjson.Write(ctx, c, Mensagem{"ana", strings.Repeat("a", 5000)})
	_, _, err = c.Read(ctx)
	fmt.Println(websocket.CloseStatus(err))
}
```

```bash
go mod tidy 2> /dev/null
go run . 2> /dev/null
```

```text
servidor -> ouvi: bom dia
servidor -> ouvi: tem cola?
StatusMessageTooBig
```

Toda despedida leva um **código**. `StatusNormalClosure` é um tchau comum. `StatusMessageTooBig` é o que a Ana recebeu.

## As regras da linha

| Regra | Por quê |
| --- | --- |
| Uma goroutine lê, sempre | Só uma por vez pode ler, e é na leitura que os sinais de controle são tratados |
| Escrever com prazo | Um celular sem sinal faria a escrita esperar por minutos |
| Limite de tamanho | O padrão desta biblioteca é 32 KB; escolha o seu |
| Conferir a origem | O navegador **não** aplica [CORS](/conceitos/cors-no-go) aqui. Quem barra é o `Accept` |
| Um `Ping` de tempos em tempos | Descobre quem sumiu sem se despedir |

## Falar com todos

Para avisar todas as conexões, cada uma ganha uma **fila** pequena, e uma goroutine só para escrever o que entra nela. Quem fala com todos põe a mensagem em cada fila e **não espera**: se a de alguém está cheia, aquela conexão é encerrada. Assim, um lento não atrasa os outros. O código completo está no [projeto de chat](/conceitos/projeto-chat-em-go).

## Precisa mesmo?

| Situação | Melhor |
| --- | --- |
| A página só ouve | [SSE](/conceitos/sse-no-go) |
| Dois serviços conversando | [gRPC](/conceitos/grpc-em-go), com fluxo |
| Os dois lados falam, várias vezes por segundo | WebSocket |
| Atualizar um número a cada minuto | Um `GET` a cada minuto |

> [!sim] Combine o formato desde o começo
>
> Ponha um campo `tipo` em toda mensagem: `{"tipo":"texto", …}`. No dia em que surgir a segunda espécie de mensagem, quem já está no ar continua entendendo.

> [!nao] Encerrar o servidor sem avisar as conexões
>
> O `Shutdown` do `http.Server` não espera nem fecha WebSockets: para ele, essas conexões já saíram de casa. Guarde a lista e mande `StatusGoingAway` a cada uma.

> [!atencao] E a gorilla/websocket?
>
> É a mais antiga e a que mais aparece em tutoriais. Funciona bem. Nela, só **uma** goroutine pode escrever por vez, e o cuidado é seu. A `coder/websocket` usa context em tudo e cuida disso por dentro. Em projeto novo, prefira a segunda. Em um que já usa a primeira, não há pressa.
