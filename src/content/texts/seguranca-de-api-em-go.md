> [!definicao]
>
> Proteger uma API é pôr **várias trancas** em sequência: limites, identificação, permissão e cuidado com o que se guarda. Nenhuma basta sozinha.

> [!analogia] A casa com várias trancas
>
> Portão, porta, cadeado do cofre. O ladrão que passa do portão ainda encontra a porta. E dentro do cofre não há dinheiro: há um papel que **só serve para conferir**, e não para gastar. É assim que se guarda senha.

```animacao
casa-com-trancas-go
```

## Senha: guarde um resumo lento

Nunca guarde a senha. Guarde o resultado de uma função **de mão única**, feita para ser **lenta**, com um **sal** (um sorteio diferente por pessoa):

```go main.go
package main

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

func main() {
	resumo, err := bcrypt.GenerateFromPassword([]byte("cola-de-sapateiro"), bcrypt.DefaultCost)
	fmt.Println(string(resumo[:7]), len(resumo), err)

	fmt.Println(bcrypt.CompareHashAndPassword(resumo, []byte("cola-de-sapateiro")))
	fmt.Println(bcrypt.CompareHashAndPassword(resumo, []byte("123456")))
}
```

```text
$2a$10$ 60 <nil>
<nil>
crypto/bcrypt: hashedPassword is not the hash of the given password
```

O sal vai junto no texto, e por isso duas pessoas com a mesma senha têm resumos diferentes. `sha256` sozinho **não** serve: é rápido demais, e quem rouba a tabela testa bilhões por segundo.

## Token: sorteie e compare direito

```go
package main

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"fmt"
)

func main() {
	token := rand.Text()                     // isto vai para o cliente
	guardado := sha256.Sum256([]byte(token)) // isto vai para o banco

	recebido := sha256.Sum256([]byte(token))
	fmt.Println(subtle.ConstantTimeCompare(guardado[:], recebido[:]) == 1)
}
```

```text
true
```

- Guarde o **resumo** do token. Se o banco vazar, os tokens não vazam juntos.
- Aqui o `sha256` serve, porque o token já é longo e sorteado. Não há o que adivinhar. Para um token que carrega os dados dentro, veja [JWT](/conceitos/jwt-no-go).
- O `==` para na primeira letra diferente, e o tempo de resposta conta quantas letras acertaram. O **`ConstantTimeCompare`** demora sempre o mesmo.

## Pedidos que vêm de outro site

Se a sua API usa **cookies**, uma página maliciosa pode fazer o navegador da Ana mandar um pedido em nome dela. É o ataque *CSRF*. (Liberar a leitura para outro site é outro assunto: o [CORS](/conceitos/cors-no-go).) Desde o Go 1.25, a proteção vem pronta:

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func main() {
	transferir := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, "transferido")
	})
	protegido := http.NewCrossOriginProtection().Handler(transferir)

	for _, origem := range []string{"same-origin", "cross-site"} {
		r := httptest.NewRequest("POST", "/transferir", nil)
		r.Header.Set("Sec-Fetch-Site", origem) // o navegador manda sozinho
		w := httptest.NewRecorder()
		protegido.ServeHTTP(w, r)
		fmt.Println(origem, w.Code)
	}
}
```

```text
same-origin 200
cross-site 403
```

## Limite por cliente

```go main.go
package main

import (
	"fmt"
	"sync"

	"golang.org/x/time/rate"
)

type Limites struct {
	mu   sync.Mutex
	dono map[string]*rate.Limiter
}

// Pode dá a cada cliente 2 pedidos por segundo, com folga de 3.
func (l *Limites) Pode(cliente string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	lim, ok := l.dono[cliente]
	if !ok {
		lim = rate.NewLimiter(2, 3)
		l.dono[cliente] = lim
	}
	return lim.Allow()
}

func main() {
	l := &Limites{dono: map[string]*rate.Limiter{}}
	for range 5 {
		fmt.Print(l.Pode("ana"), " ")
	}
	fmt.Println(l.Pode("bia"))
}
```

```text
true true true false false true
```

Barrado, responda **429**. Em produção, limpe de vez em quando os clientes sumidos, ou o map cresce sem fim. Com vários servidores, a conta precisa morar num lugar comum, como o Redis: veja [Redis em Go](/conceitos/redis-no-go).

## Lista de conferência

- [ ] HTTPS na frente de tudo.
- [ ] [Prazos](/conceitos/timeouts-e-encerramento-gracioso) no servidor e limite no tamanho do corpo.
- [ ] Consultas com [parâmetros](/conceitos/consultas-no-go), nunca texto colado.
- [ ] Cookie com `HttpOnly`, `Secure` e `SameSite`, como em [cookies e sessões](/conceitos/cookies-e-sessoes-no-go).
- [ ] Nome de arquivo vindo de fora passa pelo [os.Root](/conceitos/arquivos-no-go).
- [ ] Segredos fora do código e dos registros.
- [ ] [govulncheck](/conceitos/linters-e-govulncheck) na integração contínua.

> [!nao] Inventar a sua criptografia
>
> Nem combinar funções por conta própria. Use `bcrypt` ou `argon2` para senha, `crypto/rand` para sorteio e TLS para a rede.

> [!atencao] Quem é não diz o que pode
>
> Autenticar é descobrir que é a Ana. **Autorizar** é conferir se o pedido 77 é **dela**. A falha mais comum em APIs é esquecer a segunda parte: trocar `/pedidos/77` por `/pedidos/78` e ver a compra de outra pessoa.
