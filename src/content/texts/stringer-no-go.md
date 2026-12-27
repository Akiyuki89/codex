> [!definicao]
>
> **`fmt.Stringer`** é a interface de um método só: **`String() string`**. Se o seu tipo tem esse método, o pacote [`fmt`](/conceitos/fmt-no-go) o usa em vez de mostrar os campos crus.

> [!analogia] O crachá do evento
>
> Sem crachá, quem olha para você vê altura, roupa e cabelo. Com crachá, lê: “**Ana, organização**”. Você escolheu o que está escrito ali, e deixou de fora o seu CPF.

```animacao
cracha-do-evento-go
```

## Antes e depois

```go
type Dinheiro int64 // em centavos

func (d Dinheiro) String() string {
	return fmt.Sprintf("R$ %d,%02d", int64(d)/100, int64(d)%100)
}

func main() {
	preco := Dinheiro(1290)

	fmt.Println(preco)
	fmt.Printf("total: %v, por dentro: %d\n", preco, preco)
	fmt.Println([]Dinheiro{500, 75}) // dentro de uma lista também
}
```

```text
R$ 12,90
total: R$ 12,90, por dentro: 1290
[R$ 5,00 R$ 0,75]
```

Você não avisou ninguém. O `Println` pergunta a cada valor: “você tem `String`?”. O `%v` e o `%s` também perguntam. O `%d` pede um número, e recebe o número.

## Nomes para as constantes

Um tipo feito com [`iota`](/conceitos/constantes-e-iota) mostra `0`, `1`, `2`. Com `String`, mostra o que significa:

```go
type Status int

const (
	Aberto Status = iota
	Pago
	Enviado
)

func (s Status) String() string {
	nomes := [...]string{"aberto", "pago", "enviado"}
	if s < 0 || int(s) >= len(nomes) {
		return fmt.Sprintf("Status(%d)", int(s)) // valor inesperado não some
	}
	return nomes[s]
}
```

```go
fmt.Println(Pago, Status(9))
```

```text
pago Status(9)
```

Para listas longas, a ferramenta `stringer` escreve esse método por você. Veja [go generate](/conceitos/go-generate-e-go-tool).

## No JSON, é outro método

O `encoding/json` **não** olha para o `String`. Ele procura o **`MarshalText`**:

```go
type Nivel int

func (n Nivel) MarshalText() ([]byte, error) {
	if n == 1 {
		return []byte("alto"), nil
	}
	return []byte("baixo"), nil
}

func main() {
	b, err := json.Marshal(map[string]any{
		"status": Pago,     // só tem String
		"nivel":  Nivel(1), // tem MarshalText
	})
	fmt.Println(string(b), err)
}
```

```text
{"nivel":"alto","status":1} <nil>
```

O `status` saiu como `1`. Quem lê o JSON não saberia o que é. Para ler de volta, existe o par, `UnmarshalText`.

| Quem mostra | Procura |
| --- | --- |
| `fmt` com `%v`, `%s`, `Println` | `Error()`, e depois `String()` |
| `fmt` com `%#v` | `GoString()` |
| JSON, chaves de map no JSON, XML, `flag` | `MarshalText()` |
| [`slog`](/conceitos/slog-no-go) | `LogValue()` |

## Esconder um segredo

```go
type Senha string

func (Senha) String() string   { return "****" }
func (Senha) GoString() string { return "****" }

type Config struct {
	Usuario string
	Senha   Senha
}

func main() {
	c := Config{"ana", "cola-123"}
	fmt.Printf("%v\n%+v\n%#v\n", c, c, c)
}
```

```text
{ana ****}
{Usuario:ana Senha:****}
main.Config{Usuario:"ana", Senha:****}
```

Os três jeitos de imprimir a struct respeitam o campo. Se o campo começasse com letra minúscula, o `fmt` **não poderia** chamar o método, e a senha apareceria inteira.

> [!nao] Imprimir a si mesmo
>
> Dentro do `String`, `fmt.Sprintf("%v", d)` chama `String` de novo, que chama de novo, até a memória da pilha acabar. Converta antes para o tipo de baixo, como em `int64(d)`. O `go vet` avisa sobre esse caso.

> [!atencao] String por ponteiro some às vezes
>
> Se o método é `func (d *Dinheiro) String()`, só o **ponteiro** cumpre a interface. `fmt.Println(preco)` mostraria o número cru, sem erro nenhum. Para tipos pequenos, use receptor por valor.
