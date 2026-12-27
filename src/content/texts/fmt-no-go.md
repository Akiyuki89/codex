> [!definicao]
>
> O pacote **`fmt`** (de *format*) escreve texto formatado. O **`Printf`** recebe um molde com buracos, chamados **verbos**, e encaixa os valores neles, na ordem.

> [!analogia] O convite com linhas em branco
>
> A gráfica imprime “Querido(a) ______, esperamos você às ______ horas”. Você só preenche. O molde é fixo, e cada linha em branco diz **que tipo de coisa** entra ali. O `%s` é a linha do nome. O `%d` é a linha do número.

```animacao
convite-com-linhas-go
```

## Os três do dia a dia

```go
nome, idade := "Bia", 29

fmt.Println("Oi,", nome, "de", idade, "anos")
fmt.Printf("Oi, %s! Você tem %d anos.\n", nome, idade)

frase := fmt.Sprintf("%s-%03d", nome, 7)
fmt.Println(frase)
```

```text
Oi, Bia de 29 anos
Oi, Bia! Você tem 29 anos.
Bia-007
```

- **`Println`** põe os espaços e pula a linha.
- **`Printf`** não pula a linha: quem pula é o `\n` no fim do molde.
- **`Sprintf`** não mostra nada. Ele **devolve** o texto, para você guardar.

## Os verbos que resolvem quase tudo

```go
type Peca struct {
	Nome  string
	Preco float64
}

func main() {
	p := Peca{"martelo", 39.9}

	fmt.Printf("%v\n", p)      // o valor
	fmt.Printf("%+v\n", p)     // com os nomes dos campos
	fmt.Printf("%#v\n", p)     // como se escreve em Go
	fmt.Printf("%T\n", p)      // o tipo
	fmt.Printf("%q\n", p.Nome) // texto entre aspas
}
```

```text
{martelo 39.9}
{Nome:martelo Preco:39.9}
main.Peca{Nome:"martelo", Preco:39.9}
main.Peca
"martelo"
```

| Verbo | Para |
| --- | --- |
| `%v` | Qualquer coisa |
| `%s` | Texto |
| `%d` | Inteiro |
| `%f` | Número com casas decimais |
| `%t` | Verdadeiro ou falso |
| `%q` | Texto entre aspas: mostra espaços escondidos |
| `%x` | Em hexadecimal |
| `%p` | Endereço na memória |
| `%%` | O próprio sinal de porcentagem |

## Largura e casas decimais

```go
fmt.Printf("|%8.2f|\n", 3.14159) // 8 de largura, 2 casas
fmt.Printf("|%-8s|\n", "cola")   // encosta à esquerda
fmt.Printf("|%8s|\n", "cola")    // encosta à direita
fmt.Printf("|%05d|\n", 42)       // completa com zeros
```

```text
|    3.14|
|cola    |
|    cola|
|00042|
```

Isso monta uma tabela no terminal sem biblioteca nenhuma.

## Escrever em outro lugar

A família `Fprint` recebe o **destino** primeiro. O mais comum é a saída de erros:

```go
fmt.Fprintln(os.Stderr, "arquivo não encontrado")
```

```text
arquivo não encontrado
```

Mensagem de erro vai para `os.Stderr`, e resultado vai para a saída comum. Assim, quem usa o seu programa separa um do outro.

> [!nao] Verbo que não combina
>
> `fmt.Printf("%d", "dez")` compila e imprime `%!d(string=dez)`. Se você viu algo com `%!` na tela, foi isso. O `go vet` acusa antes.

> [!atencao] Println e Printf são para gente
>
> Para registrar o que um servidor está fazendo, use o [slog](/conceitos/slog-no-go): ele põe a hora, o nível e os dados em campos que outro programa consegue ler.
