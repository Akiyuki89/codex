> [!definicao]
>
> Um **método** é uma função ligada a um tipo. O **receptor** (*receiver*) é o valor à esquerda do ponto, e aparece entre parênteses **antes** do nome do método.

> [!analogia] O controle remoto e a foto da TV
>
> Com o **controle remoto**, apertar o volume muda a TV da sala. Com uma **foto** da TV, você pode riscar o volume à vontade, e a TV não muda. Receptor por ponteiro é o controle. Receptor por valor é a foto.

```animacao
controle-ou-foto-go
```

## Um método

```go
type Retangulo struct {
	Largura, Altura float64
}

func (r Retangulo) Area() float64 {
	return r.Largura * r.Altura
}

func main() {
	porta := Retangulo{Largura: 0.8, Altura: 2}
	fmt.Println(porta.Area())
}
```

```text
1.6
```

O `(r Retangulo)` diz: “este método é do `Retangulo`, e aqui dentro ele se chama `r`”. É o `this` ou o `self` de outras linguagens, com o nome que você quiser. O costume é uma ou duas letras.

## Por valor ou por ponteiro

```go
type Volume struct{ Nivel int }

func (v Volume) AumentarNaFoto() { v.Nivel++ }
func (v *Volume) Aumentar()      { v.Nivel++ }

func main() {
	tv := Volume{Nivel: 10}

	tv.AumentarNaFoto()
	fmt.Println(tv.Nivel)

	tv.Aumentar()
	fmt.Println(tv.Nivel)
}
```

```text
10
11
```

O primeiro método aumentou a cópia e a jogou fora. É um dos enganos mais comuns de quem começa, porque nada reclama.

Você não precisou escrever `(&tv).Aumentar()`. O Go põe o `&` sozinho quando o valor está numa variável.

## Como escolher

| Situação | Receptor |
| --- | --- |
| O método altera o valor | `*T` |
| A struct é grande | `*T` |
| Há um `sync.Mutex` ou algo que não pode ser copiado | `*T` |
| Tipo pequeno que só é lido, como uma data ou um ponto | `T` |
| Na dúvida | `*T` |

> [!sim] Não misture
>
> Se **um** método do tipo precisa de ponteiro, use ponteiro em todos. Quem lê não precisa adivinhar qual altera, e o tipo se comporta igual com [interfaces](/conceitos/interfaces-no-go).

## Métodos em outros tipos

Não precisa ser struct. Qualquer tipo **seu**, declarado no mesmo pacote, pode ter métodos:

```go
type Centavos int64

func (c Centavos) String() string {
	return fmt.Sprintf("R$ %d,%02d", c/100, c%100)
}

func main() {
	fmt.Println(Centavos(1990))
}
```

```text
R$ 19,90
```

O método `String` é especial para o `fmt`: se existe, ele é usado na hora de imprimir. Já num `int` puro você não pode pôr métodos, porque o tipo não é seu.

## Chamar em nil

```go
type Lista struct{ itens []string }

func (l *Lista) Tamanho() int {
	if l == nil {
		return 0
	}
	return len(l.itens)
}

func main() {
	var l *Lista
	fmt.Println(l.Tamanho())
}
```

```text
0
```

O método foi chamado num ponteiro `nil`, e não quebrou, porque ele confere antes de usar os campos. O receptor é um parâmetro como outro qualquer.

> [!atencao] O método também é um valor
>
> `aumentar := tv.Aumentar` guarda a função **já presa** àquela TV. Você pode passá-la adiante, por exemplo como tratador de uma rota HTTP: `mux.HandleFunc("/subir", servidor.subir)`. Veja [métodos como valores](/conceitos/metodos-como-valores-no-go).
