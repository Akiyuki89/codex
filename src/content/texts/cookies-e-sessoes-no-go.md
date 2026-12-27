> [!definicao]
>
> Uma **sessão** é a memória que o servidor guarda sobre quem entrou. Um **cookie** é um bilhete que o navegador guarda e devolve **sozinho** a cada pedido. O bilhete só leva o **número** da sessão.

> [!analogia] O guarda-roupa do teatro
>
> Você entrega o casaco e recebe uma **ficha: 143**. Na ficha não está escrito que casaco é, nem de quem. Só o guarda-roupa sabe. Se alguém achar uma ficha velha, já devolvida, o número não abre nada. E ninguém adivinha o próximo, se os números são sorteados.

```animacao
guarda-roupa-do-teatro-go
```

## A memória do servidor

```go sessoes.go
package main

import (
	"crypto/rand"
	"crypto/sha256"
	"sync"
	"time"
)

type sessao struct {
	usuario string
	vence   time.Time
}

// Sessoes guarda quem está dentro. Em produção, troque o map por um banco.
type Sessoes struct {
	mu    sync.Mutex
	ativa map[[32]byte]sessao // a chave é o resumo do token
}

func NovasSessoes() *Sessoes { return &Sessoes{ativa: map[[32]byte]sessao{}} }

func (s *Sessoes) Abrir(usuario string, dura time.Duration) string {
	token := rand.Text() // sorteio seguro, impossível de adivinhar
	s.mu.Lock()
	defer s.mu.Unlock()
	s.ativa[sha256.Sum256([]byte(token))] = sessao{usuario, time.Now().Add(dura)}
	return token
}

func (s *Sessoes) Quem(token string) (string, bool) {
	chave := sha256.Sum256([]byte(token))
	s.mu.Lock()
	defer s.mu.Unlock()
	a, ok := s.ativa[chave]
	if !ok || time.Now().After(a.vence) {
		delete(s.ativa, chave)
		return "", false
	}
	return a.usuario, true
}

func (s *Sessoes) Fechar(token string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.ativa, sha256.Sum256([]byte(token)))
}
```

Guardar o **resumo** do token, em vez dele, é um cuidado barato: quem ler a tabela de sessões não consegue entrar no lugar de ninguém.

## Entrar, usar, sair

```go main.go
package main

import (
	"fmt"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"time"
)

const nomeCookie = "__Host-sessao"

func biscoito(token string, dura int) *http.Cookie {
	return &http.Cookie{
		Name: nomeCookie, Value: token,
		Path:     "/",
		MaxAge:   dura,                 // em segundos; negativo apaga
		HttpOnly: true,                 // o JavaScript da página não lê
		Secure:   true,                 // só viaja em HTTPS
		SameSite: http.SameSiteLaxMode, // não vai em POST vindo de outro site
	}
}

func rotas(s *Sessoes) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /entrar", func(w http.ResponseWriter, r *http.Request) {
		// aqui entra a conferência da senha, com bcrypt
		token := s.Abrir(r.FormValue("nome"), 8*time.Hour)
		http.SetCookie(w, biscoito(token, 8*60*60))
	})
	mux.HandleFunc("GET /eu", func(w http.ResponseWriter, r *http.Request) {
		c, err := r.Cookie(nomeCookie)
		if err != nil {
			http.Error(w, "entre primeiro", http.StatusUnauthorized)
			return
		}
		nome, ok := s.Quem(c.Value)
		if !ok {
			http.Error(w, "sessão vencida", http.StatusUnauthorized)
			return
		}
		fmt.Fprintln(w, "oi,", nome)
	})
	mux.HandleFunc("POST /sair", func(w http.ResponseWriter, r *http.Request) {
		if c, err := r.Cookie(nomeCookie); err == nil {
			s.Fechar(c.Value) // o que vale: some do servidor
		}
		http.SetCookie(w, biscoito("", -1))
	})
	return http.NewCrossOriginProtection().Handler(mux)
}

func main() {
	srv := httptest.NewTLSServer(rotas(NovasSessoes()))
	defer srv.Close()

	navegador := srv.Client()
	navegador.Jar, _ = cookiejar.New(nil) // guarda e devolve cookies, como um navegador

	mostrar := func(metodo, caminho string) {
		r, _ := http.NewRequest(metodo, srv.URL+caminho, nil)
		resp, err := navegador.Do(r)
		if err != nil {
			fmt.Println(err)
			return
		}
		defer resp.Body.Close()
		fmt.Println(metodo, caminho, resp.StatusCode)
	}
	mostrar("GET", "/eu")
	mostrar("POST", "/entrar?nome=Ana")
	mostrar("GET", "/eu")
	mostrar("POST", "/sair")
	mostrar("GET", "/eu")
}
```

```bash
go run .
```

```text
GET /eu 401
POST /entrar?nome=Ana 200
GET /eu 200
POST /sair 200
GET /eu 401
```

## Os atributos

| Atributo | Protege de |
| --- | --- |
| `HttpOnly` | Um script malicioso na página roubar o cookie |
| `Secure` | Alguém na mesma rede sem fio ler o cookie |
| `SameSite=Lax` | Outro site mandar um `POST` em nome da Ana |
| `Path`, `MaxAge` | Cookie que vai aonde não precisa, ou que nunca vence |
| Nome com `__Host-` | Um subdomínio plantar um cookie falso. O navegador exige `Secure`, `Path=/` e nenhum `Domain` |

O `CrossOriginProtection`, por fora de tudo, é a segunda tranca contra pedidos vindos de outro site. Ele está explicado em [segurança de API](/conceitos/seguranca-de-api-em-go).

## Onde guardar as sessões

| Lugar | Bom para | Cuidado |
| --- | --- | --- |
| Map na memória | Estudo, uma cópia só | Reiniciou, todos saem |
| Tabela no banco | A maioria dos projetos | Uma tarefa que apaga as vencidas |
| [Redis](/conceitos/redis-no-go) | Muitas leituras; ele apaga as vencidas sozinho | Mais uma peça para cuidar |

A biblioteca `scs`, de Alex Edwards, traz isso pronto para vários bancos.

Depois de descobrir quem é, ponha o nome no [context](/conceitos/valores-no-context-go), num middleware. Assim, cada handler não repete a leitura do cookie.

> [!sim] Prazo que se renova, com teto
>
> Renove a sessão enquanto a pessoa usa, e encerre de vez depois de alguns dias. Um token roubado não vale para sempre.

> [!nao] Pôr dados no cookie
>
> `usuario=ana; admin=false` pode ser trocado por quem tem o navegador na mão. No cookie vai só o número. O que ele significa, só o servidor sabe.

> [!atencao] Sorteie outro número ao entrar
>
> Se o servidor reaproveita um token que já existia antes do login, alguém pode plantar um conhecido no navegador da vítima e esperar que ela entre. Token novo a cada login, e outra vez ao trocar a senha.
