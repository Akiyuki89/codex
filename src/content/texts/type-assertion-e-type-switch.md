> [!definicao]
>
> ***Type assertion*** é perguntar a uma interface “você é um `string`?” e receber o valor de volta com o tipo certo. O ***type switch*** faz a mesma pergunta para vários tipos.

> [!analogia] O embrulho de presente
>
> O pacote está fechado. Você sabe que é um presente, e não sabe **o que é**. Dá para balançar e perguntar: “é um livro?”. Se for, você lê. Se não for e você **insistir** em abrir como livro, rasga o que estava dentro.

```animacao
embrulho-de-presente-go
```

## any: a caixa que aceita tudo

```go
var caixa any

caixa = 42
fmt.Printf("%v %T\n", caixa, caixa)
caixa = "martelo"
fmt.Printf("%v %T\n", caixa, caixa)
```

```text
42 int
martelo string
```

O `any` é um apelido de `interface{}`, uma interface sem nenhum método. Como ela não exige nada, tudo serve. Em troca, você **não pode fazer nada** com o valor sem descobrir o tipo antes.

## Abrir com cuidado

```go
var caixa any = "martelo"

texto, ok := caixa.(string)
fmt.Println(texto, ok)

numero, ok := caixa.(int)
fmt.Println(numero, ok)
```

```text
martelo true
0 false
```

O tipo desejado vai entre parênteses, depois do ponto. O **`ok`** diz se acertou. Se errou, vem o valor zero, e nada quebra.

Sem o `ok`, errar derruba o programa:

```go
var caixa any = "martelo"
fmt.Println(caixa.(int))
```

```text
panic: interface conversion: interface {} is string, not int
…
```

## Vários tipos: type switch

```go
func descrever(v any) string {
	switch x := v.(type) {
	case nil:
		return "nada"
	case int:
		return fmt.Sprint("inteiro, o dobro é ", x*2)
	case string:
		return fmt.Sprint("texto de ", len(x), " bytes")
	case []string:
		return fmt.Sprint("lista com ", len(x))
	default:
		return fmt.Sprintf("não sei lidar com %T", x)
	}
}

func main() {
	fmt.Println(descrever(21))
	fmt.Println(descrever("cola"))
	fmt.Println(descrever([]string{"a", "b"}))
	fmt.Println(descrever(3.5))
	fmt.Println(descrever(nil))
}
```

```text
inteiro, o dobro é 42
texto de 4 bytes
lista com 2
não sei lidar com float64
nada
```

Dentro de cada caso, `x` **já tem o tipo certo**. Por isso `x*2` funciona no caso do `int`.

## Perguntar por uma habilidade

O alvo também pode ser outra interface. É como perguntar “você sabe se fechar?”:

```go
func encerrar(v any) {
	if f, ok := v.(io.Closer); ok {
		fmt.Println("fechando, erro:", f.Close())
		return
	}
	fmt.Println("não precisa fechar")
}

func main() {
	arquivo, _ := os.Open("/etc/hostname")
	encerrar(arquivo)
	encerrar("um texto")
}
```

```text
fechando, erro: <nil>
não precisa fechar
```

A biblioteca padrão usa muito esse truque para aproveitar recursos extras quando eles existem.

## Quando usar any

| Situação | Melhor escolha |
| --- | --- |
| A mesma função para vários tipos | [Generics](/conceitos/funcoes-genericas-no-go) |
| Vários tipos com o mesmo comportamento | [Interface](/conceitos/interfaces-no-go) com métodos |
| Dados de formato desconhecido, como um JSON qualquer | `any` |
| Função como o `Println`, que aceita de tudo | `any` |

> [!nao] any para não pensar no tipo
>
> Cada `any` é uma pergunta que alguém vai ter de responder depois, com o programa rodando. O compilador deixa de ajudar.

> [!atencao] Erros têm um caminho próprio
>
> Para descobrir o tipo de um erro, não use type assertion direto. Erros podem estar embrulhados uns nos outros. Use [errors.Is e errors.AsType](/conceitos/errors-is-as-e-astype), que olham dentro de todas as camadas.
