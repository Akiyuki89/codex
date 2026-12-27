> [!definicao]
>
> ***Embedding*** é pôr um tipo dentro de uma [struct](/conceitos/structs-no-go) **sem nome de campo**. Os campos e métodos dele passam a ser alcançados direto pela struct de fora. É assim que o Go reaproveita código, porque não tem herança.

> [!analogia] O canivete
>
> O canivete não é **filho** da tesoura. Ele **tem** uma tesoura encaixada, e você corta papel com o canivete sem desmontar nada. A tesoura, lá dentro, nem sabe que mora num canivete.

```animacao
canivete-com-tesoura-go
```

## Encaixar

```go
type Motor struct{ Ligado bool }

func (m *Motor) Ligar() { m.Ligado = true }

type Carro struct {
	Motor // sem nome: embutido
	Placa string
}

func main() {
	c := Carro{Placa: "ABC1D23"}
	c.Ligar() // o método é do Motor
	fmt.Println(c.Ligado, c.Motor.Ligado, c.Placa)
}
```

```text
true true ABC1D23
```

O `Ligar` foi **promovido**: aparece no `Carro` como se fosse dele. O caminho completo, `c.Motor.Ligar()`, continua valendo.

## Trocar um botão

Se a struct de fora tem um método com o mesmo nome, vale o de fora. Ele ainda pode chamar o de dentro:

```go
type Motor struct{}

func (Motor) Som() string { return "vrum" }

type Caminhao struct{ Motor }

func (c Caminhao) Som() string {
	return "biii, " + c.Motor.Som()
}

func main() {
	fmt.Println(Caminhao{}.Som())
}
```

```text
biii, vrum
```

## Não é herança

Esta é a diferença que pega quem vem de Java ou C#. A peça de dentro **não sabe** da peça de fora:

```go
type Animal struct{}

func (Animal) Nome() string         { return "animal" }
func (a Animal) Apresentar() string { return "sou um " + a.Nome() }

type Gato struct{ Animal }

func (Gato) Nome() string { return "gato" }

func main() {
	fmt.Println(Gato{}.Nome())
	fmt.Println(Gato{}.Apresentar())
}
```

```text
gato
sou um animal
```

`Apresentar` é do `Animal` e chama o `Nome` **do Animal**. Numa linguagem com herança, sairia “sou um gato”. Em Go, para trocar comportamento, use [interfaces](/conceitos/interfaces-no-go).

E um `Gato` não pode ser passado onde se pede um `Animal`. São dois tipos.

## Encaixe ou campo com nome

| Quero | Escrevo |
| --- | --- |
| Oferecer todos os botões da peça | `Motor` (embutido) |
| Só usar a peça por dentro | `motor Motor` (campo comum) |

> [!nao] Embutir um Mutex num tipo público
>
> Com `sync.Mutex` embutido, `Lock` e `Unlock` viram métodos do seu tipo, e qualquer pessoa pode travar você por fora. Use um campo: `mu sync.Mutex`.

> [!atencao] Interfaces também se encaixam
>
> `io.ReadWriter` é só `io.Reader` e `io.Writer` embutidos numa interface. E embutir uma interface numa **struct** permite trocar um método só e deixar o resto passar direto: é um truque comum em middlewares e em testes.
