> [!definicao]
>
> Vamos construir uma **sala de conversa** no navegador: o que um escreve, todos recebem na hora. O desafio não é mandar a mensagem. É mandar para **muitos** sem que uma pessoa com internet ruim **trave** as outras.

> [!analogia] As caixas de correio do prédio
>
> O porteiro tem um aviso para os quarenta apartamentos. Ele **não** toca em cada porta e espera atender: põe uma cópia em cada **caixa** e segue. Cada morador esvazia a sua quando pode. E a caixa entupida, de quem sumiu? O porteiro não fica parado na frente dela. Ele a fecha, e a vida do prédio continua.

```animacao
caixas-do-predio-go
```

## O plano

**O caminho de uma mensagem**

```fluxo
Ana escreve -> laço que lê a conexão da Ana
laço que lê a conexão da Ana -> Sala.Falar
Sala.Falar -> fila da Ana
Sala.Falar -> fila do Beto
fila do Beto -> goroutine que escreve para o Beto
```

## 1. A sala

Ela não sabe nada de rede. Só conhece pessoas com filas:

```go sala.go
package main

import "sync"

type Mensagem struct {
	Tipo  string `json:"tipo"` // "texto" ou "aviso"
	De    string `json:"de,omitzero"`
	Texto string `json:"texto"`
}

type Pessoa struct {
	Nome   string
	fila   chan Mensagem
	fechar func(motivo string) // encerra a conexão; não pode demorar
}

const (
	tamanhoDaFila = 32
	guardadas     = 20 // cabem na fila de quem acaba de entrar
	despedida     = "o servidor vai reiniciar"
)

type Sala struct {
	mu        sync.Mutex
	pessoas   map[*Pessoa]bool
	ultimas   []Mensagem
	encerrada bool

	conexoes sync.WaitGroup // para esperar as despedidas
}

func NovaSala() *Sala { return &Sala{pessoas: map[*Pessoa]bool{}} }

func (s *Sala) Entrar(nome string, fechar func(string)) *Pessoa {
	p := &Pessoa{nome, make(chan Mensagem, tamanhoDaFila), fechar}
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.encerrada {
		p.fechar(despedida)
		return p
	}
	for _, m := range s.ultimas {
		p.fila <- m // nunca espera: a fila é maior
	}
	s.pessoas[p] = true
	return p
}

func (s *Sala) Sair(p *Pessoa) {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.pessoas, p)
}

func (s *Sala) Falar(m Mensagem) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if m.Tipo == "texto" {
		s.ultimas = append(s.ultimas, m)
		if len(s.ultimas) > guardadas {
			s.ultimas = s.ultimas[1:]
		}
	}
	for p := range s.pessoas {
		select {
		case p.fila <- m:
		default: // caixa entupida
			delete(s.pessoas, p)
			p.fechar("lento demais")
		}
	}
}

// Encerrar se despede de todos e espera as conexões terminarem.
func (s *Sala) Encerrar() {
	s.mu.Lock()
	s.encerrada = true
	for p := range s.pessoas {
		delete(s.pessoas, p)
		p.fechar(despedida)
	}
	s.mu.Unlock()
	s.conexoes.Wait()
}
```

O coração é o `select` com `default`: ou a mensagem cabe **agora**, ou a pessoa sai. Por isso segurar a trava durante o `for` é seguro. Nada ali dentro espera.

E por que uma [trava](/conceitos/mutex-e-rwmutex), e não um channel? Porque a sala é uma **lista compartilhada**, e não um trabalho que passa de mão em mão.

## 2. A conexão

```go conexao.go
package main

import (
	"context"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

const prazo = 5 * time.Second

func (s *Sala) Conectar(w http.ResponseWriter, r *http.Request) {
	s.conexoes.Add(1)
	defer s.conexoes.Done()

	nome := strings.TrimSpace(r.FormValue("nome"))
	if n := utf8.RuneCountInString(nome); n == 0 || n > 30 {
		http.Error(w, "o nome tem de 1 a 30 letras", http.StatusBadRequest)
		return
	}
	c, err := websocket.Accept(w, r, nil) // só aceita páginas deste mesmo endereço
	if err != nil {
		return
	}
	defer c.CloseNow()
	c.SetReadLimit(4 << 10)

	ctx, cancelar := context.WithCancel(r.Context())
	defer cancelar() // termina a goroutine que escreve

	p := s.Entrar(nome, func(motivo string) {
		go c.Close(websocket.StatusGoingAway, motivo) // a despedida pode demorar
	})
	go func() {
		defer cancelar() // não consegue escrever? para de ler também
		p.entregar(ctx, c)
	}()

	s.Falar(Mensagem{Tipo: "aviso", Texto: nome + " entrou"})
	defer func() {
		s.Sair(p)
		s.Falar(Mensagem{Tipo: "aviso", Texto: nome + " saiu"})
	}()

	for {
		var m Mensagem
		if err := wsjson.Read(ctx, c, &m); err != nil {
			return
		}
		if texto := strings.TrimSpace(m.Texto); texto != "" {
			// o nome vem da conexão, nunca da mensagem
			s.Falar(Mensagem{Tipo: "texto", De: nome, Texto: texto})
		}
	}
}

// entregar esvazia a fila da pessoa, até a conexão acabar.
func (p *Pessoa) entregar(ctx context.Context, c *websocket.Conn) {
	sinal := time.NewTicker(30 * time.Second) // “está aí?”
	defer sinal.Stop()
	for {
		var err error
		select {
		case m := <-p.fila:
			err = comPrazo(ctx, func(ctx context.Context) error { return wsjson.Write(ctx, c, m) })
		case <-sinal.C:
			err = comPrazo(ctx, c.Ping)
		case <-ctx.Done():
			return
		}
		if err != nil {
			return
		}
	}
}

func comPrazo(ctx context.Context, f func(context.Context) error) error {
	ctx, cancelar := context.WithTimeout(ctx, prazo)
	defer cancelar()
	return f(ctx)
}
```

São **duas** goroutines por pessoa: a do handler lê, e a outra escreve. Quando uma termina, o `cancelar` termina a outra. É assim que se evita o [vazamento](/conceitos/vazamento-de-goroutines).

## 3. A página

```html pagina.html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Sala</title>
<ul id="mensagens"></ul>
<form><input name="texto" autocomplete="off" placeholder="Escreva aqui" aria-label="Mensagem"></form>
<script>
  const nome = prompt("Seu nome:") || "visita";
  const lista = document.querySelector("#mensagens");
  const form = document.querySelector("form");

  function mostrar(texto) {
    const item = document.createElement("li");
    item.textContent = texto; // nunca innerHTML: alguém escreveria um script
    lista.append(item);
  }

  let ws;
  function conectar() {
    const base = location.href.replace(/^http/, "ws");
    ws = new WebSocket(new URL("/ws?nome=" + encodeURIComponent(nome), base));
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      mostrar(m.tipo === "aviso" ? "· " + m.texto : m.de + ": " + m.texto);
    };
    ws.onclose = (e) => {
      mostrar("· sem conexão " + e.reason);
      setTimeout(conectar, 1000 + Math.random() * 4000); // não voltam todos juntos
    };
  }
  conectar();

  form.onsubmit = (e) => {
    e.preventDefault();
    if (ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ texto: form.texto.value }));
    form.reset();
  };
</script>
</html>
```

## 4. Ligar

```go main.go
package main

import (
	"context"
	_ "embed"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

//go:embed pagina.html
var pagina []byte

func NovoServidor(s *Sala) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(pagina)
	})
	mux.HandleFunc("GET /ws", s.Conectar)
	return mux
}

func main() {
	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()

	sala := NovaSala()
	srv := &http.Server{
		Addr:              "127.0.0.1:8080",
		Handler:           NovoServidor(sala),
		ReadHeaderTimeout: 5 * time.Second,
	}
	falhou := make(chan error, 1)
	go func() { falhou <- srv.ListenAndServe() }()
	fmt.Println("abra http://localhost:8080 em duas abas")

	select {
	case err := <-falhou: // porta em uso, por exemplo
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	case <-ctx.Done():
	}
	fim, cancelar := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancelar()
	srv.Shutdown(fim) // ninguém novo entra
	sala.Encerrar()   // o Shutdown não cuida de WebSocket
}
```

## 5. Testar

```go sala_test.go
package main

import (
	"context"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

func entrar(t *testing.T, url, nome string) *websocket.Conn {
	t.Helper()
	c, _, err := websocket.Dial(t.Context(), url+"/ws?nome="+nome, nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { c.CloseNow() })
	return c
}

func espera(t *testing.T, c *websocket.Conn, quer Mensagem) {
	t.Helper()
	ctx, cancelar := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancelar()
	var veio Mensagem
	if err := wsjson.Read(ctx, c, &veio); err != nil {
		t.Fatal(err)
	}
	if veio != quer {
		t.Fatalf("veio %+v, quero %+v", veio, quer)
	}
}

func TestTodosOuvem(t *testing.T) {
	srv := httptest.NewServer(NovoServidor(NovaSala()))
	defer srv.Close()

	ana := entrar(t, srv.URL, "ana")
	espera(t, ana, Mensagem{Tipo: "aviso", Texto: "ana entrou"})
	// tenta se passar por outra pessoa
	wsjson.Write(t.Context(), ana, Mensagem{De: "beto", Texto: "oi"})
	espera(t, ana, Mensagem{Tipo: "texto", De: "ana", Texto: "oi"})

	beto := entrar(t, srv.URL, "beto")
	espera(t, beto, Mensagem{Tipo: "texto", De: "ana", Texto: "oi"}) // o que perdeu
	espera(t, beto, Mensagem{Tipo: "aviso", Texto: "beto entrou"})
	espera(t, ana, Mensagem{Tipo: "aviso", Texto: "beto entrou"})

	ana.Close(websocket.StatusNormalClosure, "")
	espera(t, beto, Mensagem{Tipo: "aviso", Texto: "ana saiu"})
}

func TestUmLentoNaoTravaASala(t *testing.T) {
	s := NovaSala()
	motivo := ""
	s.Entrar("lento", func(m string) { motivo = m }) // ninguém esvazia a fila
	atento := s.Entrar("atento", func(string) { t.Error("fechou o atento") })

	for range tamanhoDaFila + 1 {
		s.Falar(Mensagem{Tipo: "texto", De: "ana", Texto: "oi"})
		<-atento.fila
	}
	if motivo != "lento demais" || len(s.pessoas) != 1 {
		t.Errorf("motivo=%q pessoas=%d", motivo, len(s.pessoas))
	}
}

func TestDespedida(t *testing.T) {
	s := NovaSala()
	srv := httptest.NewServer(NovoServidor(s))
	defer srv.Close()
	ana := entrar(t, srv.URL, "ana")
	espera(t, ana, Mensagem{Tipo: "aviso", Texto: "ana entrou"})

	terminou := make(chan bool)
	go func() { s.Encerrar(); close(terminou) }()
	_, _, err := ana.Read(t.Context())
	if websocket.CloseStatus(err) != websocket.StatusGoingAway {
		t.Errorf("veio %v", err)
	}
	<-terminou // ninguém ficou para trás
}
```

```bash
go mod tidy 2> /dev/null
go test -race -v | grep -v RUN
```

```text
--- PASS: TestTodosOuvem (0.01s)
--- PASS: TestUmLentoNaoTravaASala (0.00s)
--- PASS: TestDespedida (0.00s)
PASS
ok      exemplo    1.018s
```

## Antes de ir para produção

- [ ] **Quem é a pessoa?** Aqui, qualquer um escolhe o nome. Troque o parâmetro pela [sessão](/conceitos/cookies-e-sessoes-no-go).
- [ ] **Quantas mensagens por segundo?** Ponha um [limite por pessoa](/conceitos/rate-limiting-no-go).
- [ ] **E a história?** As vinte últimas moram na memória. Para guardar, grave no banco antes de chamar o `Falar`.
- [ ] **Duas cópias do servidor?** Quem está numa não ouve quem está na outra. Publique cada mensagem no [NATS](/conceitos/mensageria-com-nats-em-go), e cada cópia repassa à sua sala.

## Desafios

1. Várias salas: um `map[string]*Sala`, e a rota `GET /ws/{sala}`. Quando apagar uma sala vazia?
2. “Beto está digitando…”: uma mensagem de outro `tipo`, que não entra nas últimas.
3. Mostre quem está na sala. Envie a lista na entrada, e depois só as mudanças.

> [!nao] Confiar no nome que vem na mensagem
>
> O teste manda uma mensagem da Ana dizendo ser do Beto. Se o servidor copiasse o campo, qualquer um falaria por qualquer um. Identidade vem **da conexão**.

> [!atencao] Por que fechar o lento, em vez de pular a mensagem dele?
>
> Pular deixaria um buraco na conversa, e ele nem saberia. Fechando, a página dele reconecta sozinha e recebe as últimas mensagens. O remédio do erro é o mesmo caminho da entrada.
