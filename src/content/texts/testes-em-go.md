> [!definicao]
>
> Um **teste** é uma função que chama o seu código e confere o resultado. Em Go, tudo vem pronto: o pacote **`testing`** e o comando **`go test`**.

> [!analogia] Provar a sopa
>
> Antes de servir vinte pessoas, a cozinheira **prova uma colher**. Se está sem sal, ela sabe antes dos convidados. E prova de novo **sempre que mexe** na panela, porque o que estava bom há dez minutos pode ter mudado. O teste é essa colher, e ela não se cansa.

```animacao
provar-a-sopa-go
```

## O código e o teste

```go desconto.go
package loja

// Desconto aplica 10% a partir de 100 reais. Valores em centavos.
func Desconto(total int) int {
	if total > 10_000 {
		return total - total/10
	}
	return total
}
```

```go desconto_test.go
package loja

import "testing"

func TestDescontoExatamenteCem(t *testing.T) {
	obtido := Desconto(10_000)
	esperado := 9_000
	if obtido != esperado {
		t.Errorf("Desconto(10000) = %d, esperado %d", obtido, esperado)
	}
}
```

```bash
go test
```

```text
--- FAIL: TestDescontoExatamenteCem (0.00s)
    desconto_test.go:9: Desconto(10000) = 10000, esperado 9000
FAIL
exit status 1
FAIL    exemplo    0.002s
```

O teste pegou um defeito de verdade. “A partir de 100” inclui o 100, e o código usa `>`. Com `>=`, passa:

```bash
go test -v
```

```text
=== RUN   TestDescontoExatamenteCem
--- PASS: TestDescontoExatamenteCem (0.00s)
PASS
ok      exemplo    0.002s
```

Os defeitos moram nas **beiradas**: o zero, o limite exato, a lista vazia, o último item. Teste ali primeiro.

## As regras de nome

| Coisa | Regra |
| --- | --- |
| Arquivo | Termina em `_test.go`, na mesma pasta |
| Função | `Test` + maiúscula: `TestDesconto` |
| Parâmetro | `t *testing.T` |

Arquivos `_test.go` ficam de fora do executável. Pode pôr à vontade.

## Sem assert

Go não traz `assertEqual`. Você usa um `if` e escreve a mensagem. A boa mensagem diz **o que chamou, o que veio e o que esperava**. Quem lê a falha às três da manhã não abre o código para entender.

| Método | Faz |
| --- | --- |
| `t.Errorf` | Marca a falha e **continua** |
| `t.Fatalf` | Marca e **para** este teste |
| `t.Log` | Anota: aparece se falhar ou com `-v` |
| `t.Skip` | Pula, com o motivo |

Use `Fatalf` quando o resto não faz sentido, como um erro ao abrir o arquivo de exemplo.

## Comandos do dia a dia

| Comando | Para |
| --- | --- |
| `go test ./...` | O projeto inteiro |
| `go test -run Desconto` | Só os que têm esse nome |
| `go test -race ./...` | Procurar [corridas](/conceitos/data-race-no-go) |
| `go test -count=1 ./...` | Ignorar o resultado guardado |
| `go test -shuffle=on ./...` | Embaralhar a ordem, para achar teste que depende de outro |

> [!sim] Teste o que se vê de fora
>
> Confira **o que** a função devolve, e não **como** ela faz. Assim, dá para reescrever por dentro, e os testes continuam valendo.

> [!atencao] Dentro ou fora do pacote
>
> `package loja_test`, no mesmo diretório, enxerga só o que é público, como um cliente de verdade. É a melhor escolha para testar a porta de entrada. Use `package loja` quando precisar alcançar algo de dentro.
