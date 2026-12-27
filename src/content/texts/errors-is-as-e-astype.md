> [!definicao]
>
> Um erro pode ter outros dentro dele, como camadas. **`errors.Is`** procura um erro **conhecido** em todas elas. **`errors.AsType`** procura um **tipo**. **`errors.Join`** junta vários erros em um.

> [!analogia] A boneca russa
>
> Você quer saber se a bonequinha **vermelha** está lá. Olhar só a de fora não responde. É preciso abrir uma, depois outra, depois outra. `errors.Is` abre todas por você e diz se encontrou.

```animacao
boneca-russa-go
```

## errors.Is: é este erro?

```go
_, err := os.Open("/loja/caixa.txt")
err = fmt.Errorf("abrir o caixa: %w", err)

fmt.Println(err == os.ErrNotExist)
fmt.Println(errors.Is(err, os.ErrNotExist))
```

```text
false
true
```

O `==` olhou só a boneca de fora. O `Is` abriu as camadas e achou.

## errors.AsType: me dê os dados

```go
_, err := os.Open("/loja/caixa.txt")
err = fmt.Errorf("abrir o caixa: %w", err)

if e, ok := errors.AsType[*os.PathError](err); ok {
	fmt.Println("operação:", e.Op)
	fmt.Println("arquivo: ", e.Path)
}
```

```text
operação: open
arquivo:  /loja/caixa.txt
```

Entre colchetes vai o **tipo** que você procura. Volta o valor, pronto para usar, e um `ok`. É do **Go 1.26**.

Em código anterior, você verá a forma antiga, `errors.As`, que pede uma variável criada antes:

```go
_, err := os.Open("/loja/caixa.txt")

var e *os.PathError
if errors.As(err, &e) {
	fmt.Println(e.Path)
}
```

```text
/loja/caixa.txt
```

As duas funcionam. A nova é mais curta, e o compilador confere o tipo.

## errors.Join: vários de uma vez

Num formulário, ninguém quer descobrir um erro por vez:

```go
func validar(nome, email string) error {
	var erros []error
	if nome == "" {
		erros = append(erros, errors.New("nome é obrigatório"))
	}
	if !strings.Contains(email, "@") {
		erros = append(erros, errors.New("e-mail sem arroba"))
	}
	return errors.Join(erros...)
}

func main() {
	fmt.Println(validar("", "ana.loja.com"))
	fmt.Println(validar("Ana", "ana@loja.com") == nil)
}
```

```text
nome é obrigatório
e-mail sem arroba
true
```

O `Join` ignora os `nil`. Se todos forem `nil`, devolve `nil`. E o `errors.Is` também procura dentro de cada um.

Outro uso comum é não perder o erro ao fechar um arquivo: `return errors.Join(err, f.Close())`.

## Qual usar

| Pergunta | Função |
| --- | --- |
| É **este** erro, como `io.EOF`? | `errors.Is` |
| É **deste tipo**, e quero os campos? | `errors.AsType` |
| Deu erro, qualquer um? | `err != nil` |
| Tenho vários para devolver | `errors.Join` |

> [!nao] switch com ==
>
> `switch err { case sql.ErrNoRows: }` compara com `==` e falha quando alguém embrulha o erro. Use `switch { case errors.Is(err, sql.ErrNoRows): }`.

> [!atencao] A busca segue os dois formatos
>
> `Is` e `AsType` andam por dentro usando o método `Unwrap`. O `%w` já o cria para você. No seu próprio tipo de erro, é você quem escreve. Esqueceu? A busca para ali e responde que não achou.
