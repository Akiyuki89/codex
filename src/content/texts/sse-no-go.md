> [!definicao]
>
> **SSE** (*Server-Sent Events*) é uma resposta HTTP que **fica aberta**. O servidor escreve um aviso quando algo acontece, e a página recebe na hora, sem ficar perguntando.

> [!analogia] O rádio do jogo
>
> Você liga o rádio e deixa ligado. O narrador fala quando há algo: “falta!”, “gol!”. Você não telefona a cada minuto para saber o placar. E não dá para responder: o rádio só **fala**. Se o sinal cai, você sintoniza de novo e pergunta a alguém o que perdeu.

```animacao
radio-do-jogo-go
```

## O formato

É texto. Cada aviso termina com uma **linha em branco**:

```text
id: 7
event: placar
data: {"casa":1,"fora":0}
```

| Linha | Para |
| --- | --- |
| `data:` | O conteúdo |
| `event:` | O tipo, para a página escolher quem trata |
| `id:` | O número, que volta em caso de reconexão |
| `retry:` | Quantos milissegundos esperar antes de reconectar |
| `: qualquer coisa` | Comentário. Serve de sinal de vida |

## O handler

```go main.go
package main

import (
	"bufio"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"time"
)

func placar(avisos <-chan string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/event-stream")
		w.Header().Set("Cache-Control", "no-cache")
		rc := http.NewResponseController(w)
		rc.SetWriteDeadline(time.Time{}) // esta rota não tem prazo para terminar

		vivo := time.NewTicker(20 * time.Second)
		defer vivo.Stop()

		for id := 1; ; id++ {
			select {
			case <-r.Context().Done():
				return // a página fechou
			case <-vivo.C:
				fmt.Fprint(w, ": vivo\n\n") // proxies derrubam conexão muda
			case a, ok := <-avisos:
				if !ok {
					return
				}
				fmt.Fprintf(w, "id: %d\nevent: placar\ndata: %s\n\n", id, a)
			}
			if err := rc.Flush(); err != nil { // manda agora
				return
			}
		}
	}
}

func main() {
	avisos := make(chan string)
	srv := httptest.NewServer(placar(avisos))
	defer srv.Close()

	go func() {
		avisos <- `{"casa":1,"fora":0}`
		avisos <- `{"casa":1,"fora":1}`
		close(avisos)
	}()

	resp, err := http.Get(srv.URL)
	if err != nil {
		fmt.Println(err)
		return
	}
	defer resp.Body.Close()

	linhas := bufio.NewScanner(resp.Body)
	for linhas.Scan() {
		if dado, ok := strings.CutPrefix(linhas.Text(), "data: "); ok {
			fmt.Println("chegou", dado)
		}
	}
}
```

```bash
go run .
```

```text
chegou {"casa":1,"fora":0}
chegou {"casa":1,"fora":1}
```

Quatro cuidados em poucas linhas:

- **`Flush`**: sem ele, o Go junta os avisos num rascunho e manda tudo depois.
- **`r.Context()`**: é ele que diz que a pessoa fechou a aba. Sem escutar, cada visita deixa uma [goroutine presa](/conceitos/vazamento-de-goroutines).
- **`SetWriteDeadline`** zerado: o `WriteTimeout` do [servidor](/conceitos/timeouts-e-encerramento-gracioso) cortaria a conexão no meio.
- **O sinal de vida**: proxies costumam derrubar o que fica muito tempo calado.

## Na página

```js
const fonte = new EventSource("/placar");

fonte.addEventListener("placar", (aviso) => {
  const { casa, fora } = JSON.parse(aviso.data);
  document.querySelector("#placar").textContent = `${casa} x ${fora}`;
});
```

É do próprio navegador, sem biblioteca. Caiu a conexão, ele **reconecta sozinho** e manda o cabeçalho `Last-Event-ID` com o último número. O seu handler pode ler `r.Header.Get("Last-Event-ID")` e repetir o que faltou.

## Muita gente ouvindo

O exemplo tem um channel só, e cada aviso iria para **uma** das páginas. Para todas receberem, cada conexão ganha o seu channel, e um distribuidor copia o aviso para cada um. Esse distribuidor está no [projeto de chat](/conceitos/projeto-chat-em-go).

## SSE ou WebSocket?

| | SSE | [WebSocket](/conceitos/websocket-no-go) |
| --- | --- | --- |
| Direção | Servidor → página | As duas |
| Por baixo | HTTP comum: login, cookies e proxies funcionam | Um protocolo próprio |
| Reconexão | Pronta no navegador | Você escreve |
| Conteúdo | Só texto | Texto e bytes |
| Bom para | Notificação, progresso, placar, resposta de IA aos poucos | Chat, jogo, edição a várias mãos |

Se a página só precisa **ouvir**, comece pelo SSE. Quando ela tem algo a dizer, um `POST` comum resolve.

> [!nao] Aviso com quebra de linha no meio
>
> Uma linha em branco dentro do `data` termina o aviso antes da hora. Mande JSON numa linha só, que o problema some.

> [!sim] Use HTTP/2 em produção
>
> No HTTP/1.1, o navegador abre no máximo seis conexões por domínio. Seis abas com SSE, e a sétima fica esperando. No HTTP/2, elas dividem uma conexão. Com HTTPS, o Go já o liga sozinho.

> [!atencao] O proxy também tem rascunho
>
> Se em casa os avisos chegam na hora, e em produção vêm aos montes, há um proxy guardando a resposta. No nginx, o cabeçalho `X-Accel-Buffering: no` na sua resposta desliga isso só para esta rota.
