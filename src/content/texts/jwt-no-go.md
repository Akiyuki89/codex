> [!definicao]
>
> Um **JWT** (*JSON Web Token*) é um texto **assinado** que diz quem é a pessoa e até quando aquilo vale. Quem recebe confere a **assinatura**, sem consultar banco nenhum.

> [!analogia] O crachá do congresso
>
> No crachá está escrito: “Ana, sala azul, vale hoje”, com um **selo** difícil de copiar. O segurança de cada sala olha o selo e a data, e deixa passar. Não telefona para ninguém. O outro lado disso: se a Ana for expulsa às 10h, o crachá dela **continua abrindo** as portas até o fim do dia.

```animacao
cracha-do-congresso-go
```

## O que há dentro

São três pedaços, separados por pontos: `cabeçalho.dados.assinatura`. Os dois primeiros são só JSON em base64:

```go
token := "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmEiLCJleHAiOjE3OTgzNzI4MDB9.assinatura"

partes := strings.Split(token, ".")
for _, p := range partes[:2] {
	b, _ := base64.RawURLEncoding.DecodeString(p)
	fmt.Println(string(b))
}
```

```text
{"alg":"HS256","typ":"JWT"}
{"sub":"ana","exp":1798372800}
```

Nenhuma chave foi usada para ler. **Assinado não é escondido**: nada de senha, documento ou segredo ali.

## Emitir e conferir

Usamos a biblioteca `golang-jwt`, a mais comum em Go:

```go token.go
package main

import (
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// Dados é o que viaja no token.
type Dados struct {
	Papel string `json:"papel"`
	jwt.RegisteredClaims
}

type Emissor struct {
	chave []byte           // 32 bytes sorteados, vindos de um cofre de segredos
	agora func() time.Time // trocável no teste
}

func (e Emissor) Emitir(usuario, papel string) (string, error) {
	agora := e.agora()
	return jwt.NewWithClaims(jwt.SigningMethodHS256, Dados{
		Papel: papel,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   usuario,
			Issuer:    "oficina",
			Audience:  jwt.ClaimStrings{"api"},
			IssuedAt:  jwt.NewNumericDate(agora),
			ExpiresAt: jwt.NewNumericDate(agora.Add(15 * time.Minute)),
		},
	}).SignedString(e.chave)
}

func (e Emissor) Conferir(texto string) (Dados, error) {
	var d Dados
	_, err := jwt.ParseWithClaims(texto, &d,
		func(*jwt.Token) (any, error) { return e.chave, nil },
		jwt.WithValidMethods([]string{"HS256"}), // só este algoritmo
		jwt.WithIssuer("oficina"),
		jwt.WithAudience("api"),
		jwt.WithExpirationRequired(),
		jwt.WithTimeFunc(e.agora),
	)
	if err != nil {
		return Dados{}, fmt.Errorf("token: %w", err)
	}
	return d, nil
}
```

```go main.go
package main

import (
	"errors"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

func main() {
	hora := time.Date(2026, 12, 27, 9, 0, 0, 0, time.UTC)
	e := Emissor{chave: []byte("troque-por-32-bytes-sorteados-ok"), agora: func() time.Time { return hora }}

	token, err := e.Emitir("ana", "gerente")
	if err != nil {
		fmt.Println(err)
		return
	}
	d, err := e.Conferir(token)
	fmt.Println(d.Subject, d.Papel, err)

	outro := Emissor{chave: []byte("a-chave-de-um-falsificador-aqui!"), agora: e.agora}
	falso, _ := outro.Emitir("ana", "dona")
	_, err = e.Conferir(falso)
	fmt.Println(errors.Is(err, jwt.ErrTokenSignatureInvalid))

	hora = hora.Add(20 * time.Minute) // o tempo passou
	_, err = e.Conferir(token)
	fmt.Println(errors.Is(err, jwt.ErrTokenExpired))
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
ana gerente <nil>
true
true
```

## As opções não são enfeite

| Opção | Sem ela |
| --- | --- |
| `WithValidMethods` | O próprio token escolhe o algoritmo, e já houve ataques assim |
| `WithExpirationRequired` | Um token sem prazo valeria para sempre |
| `WithIssuer`, `WithAudience` | Um token feito para outro sistema, com a mesma chave, entraria aqui |

O token chega no cabeçalho `Authorization: Bearer <token>`. Leia com `strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")`, e ponha o usuário no [context](/conceitos/valores-no-context-go).

## JWT ou sessão?

| | [Sessão](/conceitos/cookies-e-sessoes-no-go) | JWT |
| --- | --- | --- |
| Conferir | Consulta o banco ou o Redis | Uma conta, sem consulta |
| Expulsar alguém agora | Apaga a linha, e pronto | Não dá: espera vencer |
| Vários serviços, times diferentes | Todos precisam da mesma tabela | Basta a chave que confere |
| Um site com o seu próprio login | **Ótimo** | Complica sem trazer ganho |

Para um site comum, comece pela sessão. O JWT brilha **entre serviços**, ou quando outra empresa cuida do login.

## Prazo curto, renovação à parte

A saída para o “não dá para tomar de volta” é um par:

- um token de **acesso**, que vale uns 15 minutos;
- um token de **renovação**, longo, guardado no banco como uma sessão. Ele só serve para pedir outro de acesso.

Expulsou a Ana? Apague a renovação. Em 15 minutos, ela está fora.

> [!sim] Chave pública entre serviços
>
> Com `HS256`, quem confere tem a mesma chave de quem emite, e poderia forjar. Entre times, prefira `EdDSA` ou `ES256`: a chave que [assina](/conceitos/criptografia-no-go) fica num lugar só.

> [!nao] Guardar o token no localStorage
>
> Qualquer script da página lê. No navegador, prefira um cookie `HttpOnly`.

> [!atencao] Papel dentro do token envelhece
>
> A Ana deixou de ser gerente às 9h05, e o token das 9h00 ainda diz “gerente”. Para ações sérias, como apagar ou pagar, confira a permissão **no banco**, mesmo com o token em dia.
