> [!definicao]
>
> **Validar** é conferir se os dados fazem **sentido** antes de usá-los: o nome veio, a quantidade é positiva, o e-mail tem cara de e-mail. Acontece logo depois de ler o JSON e antes de qualquer regra ou banco.

> [!analogia] A mala no balcão do aeroporto
>
> A atendente confere **antes** do embarque: peso, tamanho, líquido, bateria. Ela não deixa para descobrir no ar. E, se há três problemas, conta **os três** de uma vez. Ninguém merece reabrir a mala três vezes, uma por problema.

```animacao
mala-no-balcao-go
```

## Na própria struct

```go
type NovoPedido struct {
	Email string `json:"email"`
	Peca  string `json:"peca"`
	Qtd   int    `json:"qtd"`
}

// Validar devolve um problema por campo. Map vazio é tudo certo.
func (p NovoPedido) Validar() map[string]string {
	problemas := map[string]string{}

	if _, err := mail.ParseAddress(p.Email); err != nil {
		problemas["email"] = "não parece um e-mail"
	}
	if strings.TrimSpace(p.Peca) == "" {
		problemas["peca"] = "é obrigatória"
	}
	if p.Qtd < 1 || p.Qtd > 100 {
		problemas["qtd"] = "precisa ficar entre 1 e 100"
	}
	return problemas
}
```

```go
ruim := NovoPedido{Email: "ana.loja.com", Qtd: 500}
dados, _ := json.Marshal(ruim.Validar())
fmt.Println(string(dados))

bom := NovoPedido{Email: "ana@loja.com", Peca: "cola", Qtd: 2}
fmt.Println(len(bom.Validar()))
```

```text
{"email":"não parece um e-mail","peca":"é obrigatória","qtd":"precisa ficar entre 1 e 100"}
0
```

O campo é a **chave**. Assim, a tela consegue pôr cada mensagem embaixo do campo certo.

## No handler

```go
func criar(w http.ResponseWriter, r *http.Request) {
	var p NovoPedido
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		http.Error(w, `{"erro":"JSON malformado"}`, http.StatusBadRequest) // 400
		return
	}
	if problemas := p.Validar(); len(problemas) > 0 {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusUnprocessableEntity) // 422
		json.NewEncoder(w).Encode(map[string]any{"problemas": problemas})
		return
	}
	w.WriteHeader(http.StatusCreated)
}

func main() {
	for _, corpo := range []string{`{`, `{"email":"ana@loja.com"}`, `{"email":"ana@loja.com","peca":"cola","qtd":1}`} {
		w := httptest.NewRecorder()
		criar(w, httptest.NewRequest("POST", "/pedidos", strings.NewReader(corpo)))
		fmt.Println(w.Code, strings.TrimSpace(w.Body.String()))
	}
}
```

```text
400 {"erro":"JSON malformado"}
422 {"problemas":{"peca":"é obrigatória","qtd":"precisa ficar entre 1 e 100"}}
201
```

São duas perguntas, com duas respostas: “**consigo ler?**” (400) e “**faz sentido?**” (422).

## Três camadas de conferência

| Camada | Confere | Exemplo |
| --- | --- | --- |
| Formato | É JSON, com os tipos certos | `qtd` é número |
| Valores | Cada campo, sozinho | `qtd` entre 1 e 100 |
| Regra | O conjunto e o mundo | Há estoque? A cliente está ativa? |

As duas primeiras ficam na entrada. A terceira é do serviço e volta como [erro próprio](/conceitos/erros-proprios-no-go).

## Quando usar uma biblioteca

Com dezenas de structs, escrever cada `if` cansa. O **validator** lê [tags](/conceitos/tags-de-struct):

```go main.go
package main

import (
	"errors"
	"fmt"

	"github.com/go-playground/validator/v10"
)

type NovoPedido struct {
	Email string `validate:"required,email"`
	Peca  string `validate:"required,max=80"`
	Qtd   int    `validate:"min=1,max=100"`
}

func main() {
	v := validator.New(validator.WithRequiredStructEnabled())
	err := v.Struct(NovoPedido{Email: "ana", Qtd: 500})

	if erros, ok := errors.AsType[validator.ValidationErrors](err); ok {
		for _, e := range erros {
			fmt.Println(e.Field(), "falhou em", e.Tag())
		}
	}
}
```

```text
Email falhou em email
Peca falhou em required
Qtd falhou em max
```

Você ganha linhas e perde clareza: a regra vira texto dentro de uma tag, e o compilador não confere a grafia.

## O que sempre conferir

- [ ] Tamanho **máximo** de todo texto e de toda lista.
- [ ] Mínimo e máximo de todo número.
- [ ] Valores de uma lista fechada, como `status`.
- [ ] Datas no passado ou no futuro que não fazem sentido.
- [ ] Limite do corpo inteiro, com `http.MaxBytesReader`.

> [!nao] Validar e-mail com uma expressão gigante
>
> O formato só diz que **parece** um e-mail. Se ele existe, só um e-mail de confirmação prova.

> [!atencao] Validar no navegador não conta
>
> A conferência na tela ajuda a pessoa e não protege nada: qualquer um chama a API direto. Confira **sempre** no servidor. A da tela é gentileza.
