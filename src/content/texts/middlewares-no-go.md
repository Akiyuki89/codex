> [!definicao]
>
> Um **middleware** é uma função que recebe um [handler](/conceitos/handlers-no-go) e devolve outro, que faz algo **antes** ou **depois** dele. Serve para o que é igual em todas as rotas: registro, senha, limite.

> [!analogia] As camadas da portaria do show
>
> Antes do palco, você passa pela **revista**, depois pelo **ingresso**, depois pela **pulseira**. O artista não confere ingresso de ninguém. Cada camada cuida de uma coisa, e qualquer uma pode dizer “daqui não passa”.

```animacao
camadas-do-show-go
```

## A forma

```go
func registrar(proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("→", r.Method, r.URL.Path) // antes
		proximo.ServeHTTP(w, r)
		fmt.Println("← respondido") // depois
	})
}
```

É uma [closure](/conceitos/closures-no-go): a função de dentro lembra quem é o `proximo`. O `http.HandlerFunc(...)` só transforma uma função comum em handler.

```go
ola := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	fmt.Println("  handler trabalhando")
})

servidor := registrar(ola)
servidor.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/ola", nil))
```

```text
→ GET /ola
  handler trabalhando
← respondido
```

## Barrar na porta

Este só deixa passar quem traz a chave. Se não traz, responde e **não chama** o próximo:

```go
type chaveUsuario struct{} // tipo só nosso: evita conflito de nomes

func exigirLogin(proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nome, ok := usuarioDaChave(r.Header.Get("Authorization"))
		if !ok {
			http.Error(w, "faça login", http.StatusUnauthorized)
			return
		}
		ctx := context.WithValue(r.Context(), chaveUsuario{}, nome)
		proximo.ServeHTTP(w, r.WithContext(ctx))
	})
}

func usuarioDaChave(cabecalho string) (string, bool) {
	if cabecalho == "Bearer chave-da-ana" {
		return "Ana", true
	}
	return "", false
}
```

```go
perfil := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	nome, _ := r.Context().Value(chaveUsuario{}).(string)
	fmt.Fprint(w, "perfil de ", nome)
})
h := exigirLogin(perfil)

for _, chave := range []string{"", "Bearer chave-da-ana"} {
	r := httptest.NewRequest("GET", "/perfil", nil)
	r.Header.Set("Authorization", chave)
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	fmt.Println(w.Code, strings.TrimSpace(w.Body.String()))
}
```

```text
401 faça login
200 perfil de Ana
```

O nome da usuária viajou pelo [context](/conceitos/context-no-go) do pedido até o handler.

## Segurar um panic

```go
func recuperar(proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if p := recover(); p != nil {
				fmt.Println("defeito em", r.URL.Path+":", p)
				http.Error(w, "erro interno", http.StatusInternalServerError)
			}
		}()
		proximo.ServeHTTP(w, r)
	})
}

func main() {
	quebrado := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var m map[string]int
		m["x"] = 1
	})
	w := httptest.NewRecorder()
	recuperar(quebrado).ServeHTTP(w, httptest.NewRequest("GET", "/x", nil))
	fmt.Println(w.Code)
}
```

```text
defeito em /x: assignment to entry in nil map
500
```

## Empilhar

```go
var h http.Handler = mux
h = exigirLogin(h) // mais perto do handler
h = recuperar(h)
h = registrar(h) // o mais de fora: roda primeiro
```

Leia **de baixo para cima**: o último embrulho é o primeiro a receber o pedido.

| De fora para dentro | Por quê |
| --- | --- |
| Registro | Vê tudo, até o que foi barrado |
| Recuperação | Segura defeito das camadas de dentro |
| Limite de pedidos | Barra o excesso antes de gastar com senha |
| Login | Só quem interessa chega ao handler |

Para proteger só algumas rotas, embrulhe só elas: `mux.Handle("GET /perfil", exigirLogin(perfil))`.

> [!nao] Regra de negócio no middleware
>
> “Cliente sem saldo não compra” é assunto do serviço, e não da portaria. Middleware cuida do que vale para **qualquer** pedido.

> [!atencao] Descobrir o status que saiu
>
> O `ResponseWriter` não conta qual status foi enviado. Para registrar, embrulhe-o num tipo seu que guarda o número no `WriteHeader`. Dê a esse tipo um método `Unwrap() http.ResponseWriter`, e o `http.NewResponseController` continua funcionando através dele.
