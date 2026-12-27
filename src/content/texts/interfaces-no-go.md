> [!definicao]
>
> Uma **interface** é uma lista de métodos. Todo tipo que **tem** esses métodos serve para ela, **sem declarar nada**. Quem recebe a interface só sabe o que pode pedir, e não quem vai fazer.

> [!analogia] A tomada da parede
>
> A tomada não pergunta a marca do aparelho. Ela só exige **três pinos** naquele formato. Abajur, batedeira, carregador: quem tem o plugue certo, funciona. O abajur nunca assinou um contrato com a sua parede.

```animacao
tomada-da-parede-go
```

## Encaixe automático

```go
type Notificador interface {
	Avisar(texto string)
}

type Email struct{ Para string }

func (e Email) Avisar(texto string) {
	fmt.Println("e-mail para", e.Para+":", texto)
}

type SMS struct{ Numero string }

func (s SMS) Avisar(texto string) {
	fmt.Println("SMS para", s.Numero+":", texto)
}

func pedidoEnviado(n Notificador) {
	n.Avisar("seu pedido saiu")
}

func main() {
	pedidoEnviado(Email{Para: "ana@loja.com"})
	pedidoEnviado(SMS{Numero: "9999-1111"})
}
```

```text
e-mail para ana@loja.com: seu pedido saiu
SMS para 9999-1111: seu pedido saiu
```

Em nenhum lugar está escrito “`Email` implementa `Notificador`”. Ele tem o método `Avisar`, com o mesmo formato, e isso basta.

A função `pedidoEnviado` não muda quando surgir um terceiro jeito de avisar. Esse é o ganho.

## Quando o plugue não encaixa

```go
package main

type Notificador interface {
	Avisar(texto string)
}

type Pombo struct{}

func (p Pombo) Voar() {}

func main() {
	var n Notificador = Pombo{}
	n.Avisar("oi")
}
```

```text
./main.go:12:22: cannot use Pombo{} (value of struct type Pombo) as Notificador value in variable declaration: Pombo does not implement Notificador (missing method Avisar)
```

A mensagem diz o que falta: o método `Avisar`.

## O tropeço do ponteiro

Se o método tem receptor por ponteiro, quem serve é o **ponteiro**, e não o valor:

```go
package main

type Notificador interface{ Avisar(texto string) }

type Fila struct{ avisos []string }

func (f *Fila) Avisar(texto string) { f.avisos = append(f.avisos, texto) }

func main() {
	var n Notificador = Fila{} // faltou o &
	n.Avisar("oi")
}
```

```text
./main.go:10:22: cannot use Fila{} (value of struct type Fila) as Notificador value in variable declaration: Fila does not implement Notificador (method Avisar has pointer receiver)
```

Conserte com `&Fila{}`. O motivo: o Go não pode entregar só uma cópia a um método que quer alterar o original.

## Lista de coisas diferentes

```go
type Forma interface{ Area() float64 }

type Quadrado struct{ Lado float64 }
type Circulo struct{ Raio float64 }

func (q Quadrado) Area() float64 { return q.Lado * q.Lado }
func (c Circulo) Area() float64  { return math.Pi * c.Raio * c.Raio }

func main() {
	for _, f := range []Forma{Quadrado{2}, Circulo{1}} {
		fmt.Printf("%T %.2f\n", f, f.Area())
	}
}
```

```text
main.Quadrado 4.00
main.Circulo 3.14
```

## Interfaces que você já usa

| Interface | Método | Quem usa |
| --- | --- | --- |
| `error` | `Error() string` | Todo [erro](/conceitos/o-tipo-error) |
| `fmt.Stringer` | `String() string` | O `fmt`, ao imprimir |
| `io.Reader` | `Read([]byte) (int, error)` | [Arquivos, rede, textos](/conceitos/io-reader-e-io-writer) |
| `http.Handler` | `ServeHTTP(...)` | [Servidores](/conceitos/handlers-no-go) |

> [!atencao] Pedir a conferência
>
> Quer que o compilador garanta, desde já, que `Email` serve? Escreva fora das funções: `var _ Notificador = Email{}`. Não cria nada em uso. Se alguém apagar um método, o erro aparece **ali**, e não longe.
