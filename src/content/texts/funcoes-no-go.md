> [!definicao]
>
> Uma **função** é um pedaço de trabalho com nome. Ela recebe **parâmetros**, faz algo e pode **devolver** um ou mais valores.

> [!analogia] O balcão de conserto de sapatos
>
> Você entrega o sapato e diz a cor da graxa. Recebe de volta **duas coisas**: o sapato pronto e um papel dizendo se deu algum problema. Toda função em Go pode funcionar assim: entrega de um lado, resultado **e** aviso do outro.

```animacao
conserto-de-sapatos-go
```

## A forma

```go
func area(largura, altura float64) float64 {
	return largura * altura
}

func main() {
	fmt.Println(area(2, 3.5))
}
```

```text
7
```

Leia da esquerda para a direita: “função `area`, recebe largura e altura, ambas `float64`, e devolve um `float64`”. Parâmetros seguidos do mesmo tipo dividem o nome do tipo.

## Mais de um retorno

```go
func dividir(total, pessoas int) (cada, sobra int, err error) {
	if pessoas == 0 {
		return 0, 0, errors.New("ninguém para dividir")
	}
	return total / pessoas, total % pessoas, nil
}

func main() {
	cada, sobra, err := dividir(17, 5)
	fmt.Println(cada, sobra, err)

	_, _, err = dividir(17, 0)
	fmt.Println(err)
}
```

```text
3 2 <nil>
ninguém para dividir
```

O erro vem **por último**. É um costume de toda a linguagem, e o capítulo de [erros](/conceitos/o-tipo-error) mostra o porquê.

Repare que os retornos têm nome: `cada`, `sobra`, `err`. O nome serve de documentação. Quando dois retornos têm o mesmo tipo, ele evita que alguém os troque.

## Quantos argumentos quiser

As **reticências** transformam o último parâmetro numa lista. A função passa a se chamar *variádica*:

```go
func somar(numeros ...int) int {
	total := 0
	for _, n := range numeros {
		total += n
	}
	return total
}

func main() {
	fmt.Println(somar(), somar(4), somar(4, 5, 6))

	caixa := []int{10, 20, 30}
	fmt.Println(somar(caixa...)) // abre a lista
}
```

```text
0 4 15
60
```

O `fmt.Println` é uma dessas. Por isso aceita um valor ou dez.

| Onde | O que os três pontos fazem |
| --- | --- |
| Na **declaração**, `...int` | Juntam os argumentos numa lista |
| Na **chamada**, `caixa...` | Espalham a lista em argumentos |

## A função recebe cópias

```go
func dobrar(n int) { n = n * 2 }

func main() {
	valor := 21
	dobrar(valor)
	fmt.Println(valor)
}
```

```text
21
```

O `dobrar` mexeu na cópia dele. Para mudar o de fora, devolva o resultado ou passe um [ponteiro](/conceitos/ponteiros-no-go).

## Função também é valor

Dá para guardar numa variável e passar adiante:

```go
func aplicar(textos []string, f func(string) string) {
	for _, t := range textos {
		fmt.Print(f(t), " ")
	}
}

func main() {
	aplicar([]string{"cola", "fita"}, strings.ToUpper)
}
```

```text
COLA FITA
```

> [!nao] Retorno vazio com nomes
>
> Com retornos nomeados, um `return` sozinho devolve o que estiver nas variáveis. Em função de três linhas, passa. Nas maiores, quem lê precisa caçar os valores. Escreva o que está devolvendo.

> [!atencao] Não há valor padrão nem sobrecarga
>
> Go não deixa duas funções com o mesmo nome nem parâmetro opcional. Para “muitas opções, quase todas com padrão”, existe um desenho próprio: as [opções funcionais](/conceitos/opcoes-funcionais-no-go).
