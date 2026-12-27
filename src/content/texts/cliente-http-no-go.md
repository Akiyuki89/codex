> [!definicao]
>
> O **`http.Client`** faz pedidos a outros servidores. Ele guarda as conexões abertas para reaproveitar, segue redirecionamentos e respeita prazos, se você pedir.

> [!analogia] O telefonema para o fornecedor
>
> Você liga para saber o preço. Se ninguém atende em **dez segundos**, desliga e tenta depois. Se atendem e dizem “não temos”, a ligação **funcionou**, e a resposta é que é ruim. E, ao terminar, **desligue**: a linha é uma só.

```animacao
ligar-para-o-fornecedor-go
```

## Uma função bem-educada

```go
type Preco struct {
	Peca  string `json:"peca"`
	Valor int    `json:"valor"`
}

// Um cliente só, para o programa todo.
var cliente = &http.Client{Timeout: 10 * time.Second}

func buscarPreco(ctx context.Context, base, peca string) (Preco, error) {
	endereco := base + "/precos?peca=" + url.QueryEscape(peca)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endereco, nil)
	if err != nil {
		return Preco{}, err
	}
	req.Header.Set("Accept", "application/json")

	resp, err := cliente.Do(req)
	if err != nil {
		return Preco{}, fmt.Errorf("buscar preço: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return Preco{}, fmt.Errorf("buscar preço de %q: status %d", peca, resp.StatusCode)
	}

	var p Preco
	err = json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&p)
	return p, err
}
```

Para testar sem depender da internet, subimos um fornecedor de mentira com o [httptest](/conceitos/httptest-no-go):

```go
fornecedor := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	if r.URL.Query().Get("peca") != "cola quente" {
		http.NotFound(w, r)
		return
	}
	fmt.Fprint(w, `{"peca":"cola quente","valor":25}`)
}))
defer fornecedor.Close()

ctx := context.Background()
fmt.Println(buscarPreco(ctx, fornecedor.URL, "cola quente"))
_, err := buscarPreco(ctx, fornecedor.URL, "serrote")
fmt.Println(err)
```

```text
{cola quente 25} <nil>
buscar preço de "serrote": status 404
```

## Os quatro cuidados

| Cuidado | Sem ele |
| --- | --- |
| `Timeout` no cliente | O programa espera para sempre um servidor que não responde |
| `defer resp.Body.Close()` | As conexões ficam presas, até acabarem |
| Conferir o `StatusCode` | Você tenta ler JSON numa página de erro |
| `url.QueryEscape` | Um espaço ou um `&` no nome quebra o endereço |

O `err` do `Do` só fala de **rede**: não conectou, o prazo estourou. Um 500 chega com `err == nil`.

## Enviar JSON

```go
servidor := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	corpo, _ := io.ReadAll(r.Body)
	fmt.Println("recebi", r.Method, r.Header.Get("Content-Type"), string(corpo))
	w.WriteHeader(http.StatusCreated)
}))
defer servidor.Close()

dados, _ := json.Marshal(map[string]int{"qtd": 3})
resp, err := http.Post(servidor.URL, "application/json", bytes.NewReader(dados))
if err != nil {
	fmt.Println(err)
	return
}
defer resp.Body.Close()
fmt.Println(resp.Status)
```

```text
recebi POST application/json {"qtd":3}
201 Created
```

## Tentar de novo

Rede falha à toa. Tentar de novo ajuda, com três regras: **poucas** vezes, com espera que **cresce** e um pouco de **sorteio**, para mil clientes não voltarem juntos.

```go
func comRetentativa(ctx context.Context, vezes int, f func() error) error {
	espera := 10 * time.Millisecond
	var err error
	for i := range vezes {
		if err = f(); err == nil {
			return nil
		}
		if i == vezes-1 {
			break // não espera depois da última
		}
		select {
		case <-time.After(espera + rand.N(espera)):
			espera *= 2
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	return fmt.Errorf("desisti depois de %d vezes: %w", vezes, err)
}

func main() {
	n := 0
	err := comRetentativa(context.Background(), 4, func() error {
		n++
		if n < 3 {
			return errors.New("503")
		}
		return nil
	})
	fmt.Println("tentativas:", n, "erro:", err)
}
```

```text
tentativas: 3 erro: <nil>
```

> [!nao] Repetir qualquer coisa
>
> Repita **leituras** e erros passageiros (429, 503, falha de rede). Repetir um `POST /pagamentos` pode cobrar duas vezes, a menos que a API aceite uma chave de [idempotência](/conceitos/idempotencia). E um 400 vai dar 400 de novo.

> [!atencao] Um cliente por pedido é um desperdício
>
> `&http.Client{}` com um `Transport` novo a cada chamada não reaproveita conexão nenhuma, e cada pedido refaz toda a negociação de HTTPS. Crie um na partida e passe adiante. Ele aguenta várias goroutines ao mesmo tempo.
