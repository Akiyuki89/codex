> [!definicao]
>
> Um **erro de compilação** é a recusa do compilador em traduzir o programa. Ele aponta o lugar exato e o motivo. Nada foi executado ainda.

> [!analogia] O revisor de texto
>
> Você entrega a redação, e o revisor devolve com marcas: “**página 2, linha 5, palavra 3**: falta um acento”. Ele não está brigando. Está poupando você de publicar com erro. Leia a marca, vá direto ao ponto e corrija.

```animacao
revisor-de-texto-go
```

## A anatomia da mensagem

```go
package main

import "fmt"

func main() {
	pregos := 40
	fmt.Println("abrindo a oficina")
}
```

```text
./main.go:6:2: declared and not used: pregos
```

| Pedaço | Significa |
| --- | --- |
| `./main.go` | O arquivo |
| `6` | A linha |
| `2` | A coluna, contada do começo da linha |
| `declared and not used: pregos` | O motivo: você criou `pregos` e nunca usou |

No editor, clicar nessa linha leva ao lugar certo.

## Os que você mais vai encontrar

**O nome não existe.** Quase sempre é letra trocada. Go diferencia maiúsculas de minúsculas:

```go
package main

import "fmt"

func main() {
	fmt.println("oi")
}
```

```text
./main.go:6:6: undefined: fmt.println (but have Println)
```

A função certa é `Println`, com P maiúsculo. A [letra maiúscula](/conceitos/pacotes-no-go) tem significado em Go.

**Os tipos não combinam.** O Go não converte sozinho:

```go
package main

import "fmt"

func main() {
	var caixas int = "três"
	fmt.Println(caixas)
}
```

```text
./main.go:6:19: cannot use "três" (untyped string constant) as int value in variable declaration
```

Leia assim: “não posso usar um texto onde pediram um `int`”.

**Faltou devolver.** A função prometeu um resultado, e um dos caminhos não entrega nada:

```go
package main

func desconto(vip bool) int {
	if vip {
		return 10
	}
}

func main() { desconto(true) }
```

```text
./main.go:7:1: missing return
```

E se `vip` for falso? O compilador percebeu antes do cliente.

## Um roteiro para sair do lugar

**Quando aparece uma parede de erros**

```fluxo
Leia só a primeira mensagem
Vá até o arquivo e a linha indicados
Se a linha parece certa, olhe a linha de cima
Corrija e compile de novo
```

A linha de cima importa porque uma chave ou um parêntese esquecido só é notado **depois**.

> [!nao] Calar o compilador à força
>
> Ao ver `declared and not used`, muita gente escreve `_ = pregos` para o erro sumir. Isso serve por um minuto, enquanto você testa. No código final, apague a variável que ninguém usa.

> [!atencao] Compilou não quer dizer certo
>
> O compilador garante que as peças **encaixam**. Ele não sabe se a conta está correta. Para isso existem os [testes](/conceitos/testes-em-go). E erro que acontece com o programa **rodando** tem outra cara: começa com `panic`, e você o conhece em [panic e recover](/conceitos/panic-e-recover).
