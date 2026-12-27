> [!definicao]
>
> **`panic`** interrompe tudo: a função para, os `defer` rodam, e o programa **termina** com uma mensagem. **`recover`**, chamado dentro de um `defer`, segura a queda.

> [!analogia] O disjuntor da casa
>
> Uma lâmpada queimada é um problema comum: você troca. Isso é um [erro](/conceitos/o-tipo-error). Um **curto-circuito** é outra coisa: o disjuntor derruba a luz da casa, porque continuar seria pior. Ninguém usa o disjuntor para apagar a luz do quarto.

```animacao
disjuntor-da-casa-go
```

## Quem causa um panic

Quase sempre, um defeito no código:

```go main.go
package main

import "fmt"

func ultimo(xs []int) int {
	return xs[len(xs)-1]
}

func main() {
	fmt.Println(ultimo([]int{1, 2, 3}))
	fmt.Println(ultimo(nil))
}
```

```bash
go build -o loja . && ./loja
```

```text
3
panic: runtime error: index out of range [-1]

goroutine 1 [running]:
main.ultimo(...)
    /home/ana/panic-e-recover/main.go:6
main.main()
    /home/ana/panic-e-recover/main.go:11 +0x5b
```

## Como ler essa parede de texto

1. **A primeira linha** diz o motivo: índice `-1` numa lista vazia.
2. **As linhas em pares** dizem onde, da mais funda para a mais externa: nome da função, depois arquivo e linha.
3. Procure a **primeira linha que é sua**. Aqui, `main.go:6`.

Os culpados mais comuns: índice fora da lista, ponteiro `nil`, escrita em [map nil](/conceitos/maps-no-go) e divisão de inteiro por zero.

## Quando chamar panic você mesmo

| Situação | Use |
| --- | --- |
| Arquivo não existe, rede caiu, dado inválido | `error` |
| “Isto nunca poderia acontecer” | `panic` |
| Erro na partida, sem o qual nada funciona | `log.Fatal` ou `error` na `main` |

Funções com nome `Must` seguem essa ideia: `regexp.MustCompile` faz panic se a expressão estiver errada, porque ela foi escrita por você, e não por um usuário.

## recover: a rede

```go
func seguro(tarefa func()) (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("a tarefa quebrou: %v", r)
		}
	}()
	tarefa()
	return nil
}

func main() {
	err := seguro(func() {
		var m map[string]int
		m["x"] = 1
	})
	fmt.Println(err)
	fmt.Println("o programa continua")
}
```

```text
a tarefa quebrou: assignment to entry in nil map
o programa continua
```

O `recover` só vale **dentro da função adiada**. Chamado em outro lugar, devolve `nil` e não segura nada. O retorno com nome, `err`, permite trocar o resultado depois da queda.

Um servidor HTTP usa isso: um pedido com defeito não pode derrubar os outros mil. O pacote `net/http` já segura o panic de cada pedido, e você pode pôr um [middleware](/conceitos/middlewares-no-go) para registrar melhor.

> [!nao] panic como exceção
>
> Fazer `panic` num lugar e `recover` em outro, só para pular funções, imita o `try/catch`. Quem lê não vê o caminho. Devolva um `error`.

> [!atencao] Cada goroutine precisa da sua rede
>
> O `recover` da `main` **não** segura um panic que aconteceu em outra [goroutine](/conceitos/goroutines). E um panic solto em qualquer uma derruba o programa inteiro. Se você dispara ajudantes que podem quebrar, o `defer` com `recover` vai dentro deles.
