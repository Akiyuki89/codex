> [!definicao]
>
> Uma **restrição avançada** exige uma **relação**, e não uma lista de tipos: “um tipo que sabe se comparar **com outro igual a ele**” ou “um tipo cujo **ponteiro** tem este método”.

> [!analogia] A regra do campeonato
>
> No judô, a regra não diz “lute com alguém”. Diz: lute com alguém **da sua categoria**. A regra fala de **você** para dizer quem é o adversário. Leve com leve, pesado com pesado. Ninguém sai dela com uma luta torta.

```animacao
regra-do-campeonato-go
```

## O problema

Uma interface comum aceita misturar:

```go
type Comparavel interface{ Vem(antes Comparavel) bool }

type Fruta struct{ Peso int }

func (f Fruta) Vem(outro Comparavel) bool {
	return f.Peso < outro.(Fruta).Peso // e se não for fruta? panic
}

func main() {
	fmt.Println(Fruta{2}.Vem(Fruta{5}))
}
```

```text
true
```

O parâmetro é qualquer `Comparavel`. Cada método precisa desembrulhar e torcer.

## Um tipo que se compara consigo

Com um parâmetro na restrição, ela fala do próprio tipo:

```go
type Ordenavel[T any] interface{ VemAntes(T) bool }

func Primeiro[T Ordenavel[T]](itens []T) T { // T se compara com T
	p := itens[0]
	for _, it := range itens[1:] {
		if it.VemAntes(p) {
			p = it
		}
	}
	return p
}
```

```go
type Tarefa struct {
	Nome  string
	Prazo int
}

func (t Tarefa) VemAntes(o Tarefa) bool { return t.Prazo < o.Prazo } // Tarefa, sem desembrulhar

func main() {
	fmt.Println(Primeiro([]Tarefa{{"pintar", 5}, {"lixar", 2}}))
}
```

```text
{lixar 2}
```

Leia `T Ordenavel[T]` assim: “`T` é um tipo que sabe se comparar com outro `T`”.

É a forma do `time.Time`, que tem `Compare(time.Time) int`. Uma função que aceita `T` com `Compare(T) int` serve para datas e para os seus tipos.

## O tipo que cita a si mesmo

Até o Go 1.25, um tipo genérico **não podia** aparecer nos próprios colchetes. Desde o 1.26, pode. A regra sai da função e vai para a interface:

```go
type Somavel[T Somavel[T]] interface{ Mais(T) T } // cita a si mesmo

type Vetor struct{ X, Y int }

func (v Vetor) Mais(o Vetor) Vetor { return Vetor{v.X + o.X, v.Y + o.Y} }

func Total[T Somavel[T]](itens ...T) T {
	var soma T
	for _, it := range itens {
		soma = soma.Mais(it)
	}
	return soma
}

func main() {
	fmt.Println(Total(Vetor{1, 2}, Vetor{3, 4}))
}
```

```text
{4 6}
```

Agora é impossível escrever `Somavel[int]`: o `int` não tem `Mais`, e a própria interface recusa.

## Quando o método está no ponteiro

Você quer criar um `T` vazio e chamar um método que o **preenche**. O método é por ponteiro, e aí o caminho óbvio falha:

```go
type Lente interface{ Ler(string) }

type Preco struct{ Centavos int }

func (p *Preco) Ler(s string) { p.Centavos, _ = strconv.Atoi(s) }

func Carregar[T Lente](texto string) T {
	var v T
	v.Ler(texto)
	return v
}

func main() {
	fmt.Println(Carregar[Preco]("1290"))
}
```

```text
./main.go:33:23: Preco does not satisfy Lente (method Ler has pointer receiver)
```

Quem tem o método é `*Preco`, e não `Preco`. A saída são **dois** parâmetros, amarrados um ao outro:

```go
type Preco struct{ Centavos int }

func (p *Preco) Ler(s string) { p.Centavos, _ = strconv.Atoi(s) }

func Carregar[T any, PT interface {
	*T // PT é exatamente o ponteiro de T
	Ler(string)
}](texto string) T {
	var v T
	PT(&v).Ler(texto)
	return v
}

func main() {
	fmt.Println(Carregar[Preco]("1290")) // PT o Go descobre
}
```

```text
{1290}
```

`*T` na restrição diz que `PT` é o ponteiro de `T`. A linha seguinte exige o método. Quem chama só escreve `Preco`: a [inferência](/conceitos/inferencia-de-tipos-no-go) completa o resto.

## O que não dá para pedir

| Desejo | Situação |
| --- | --- |
| “Um tipo que tenha o **campo** `Nome`” | Não existe. Peça um método `Nome()` |
| “Faça diferente se for `int`” | Não há versão especial por tipo. Escreva outra função |
| Interface com método genérico | Não pode, nem no Go 1.27, que trouxe [métodos genéricos](/conceitos/tipos-e-metodos-genericos-no-go) em tipos |

> [!sim] Comece pela interface simples
>
> `func Salvar(l Lente)` resolve quando você **já tem** o valor pronto. A versão com `PT` só se paga quando a função precisa **criar** o valor.

> [!nao] Mostrar a restrição difícil para todo mundo
>
> Se quem usa o seu pacote precisa entender `PT interface{ *T; … }`, a conta saiu cara. Esconda atrás de uma função com nome claro.

> [!atencao] Uma alternativa sem mágica
>
> Receba uma função que cria: `Carregar(texto, func() Lente { return new(Preco) })`. São alguns caracteres a mais na chamada, e qualquer pessoa entende na primeira leitura.
