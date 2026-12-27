> [!definicao]
>
> O pacote **`bufio`** põe uma **área de espera** (*buffer*) entre o seu programa e o arquivo ou a rede. Você lê e escreve em pedaços pequenos, e ele faz poucas viagens grandes.

> [!analogia] O carrinho de mão
>
> Levar cem tijolos **um por um** são cem idas ao quintal. Com um **carrinho**, são duas. O `bufio` é o carrinho. Só não esqueça a última viagem: se sobraram sete tijolos nele quando você foi embora, o muro fica com sete a menos.

```animacao
carrinho-de-tijolos-go
```

## Ler linha por linha

```go
func contarErros(r io.Reader) (int, error) {
	total := 0
	linhas := bufio.NewScanner(r)
	for linhas.Scan() {
		if strings.Contains(linhas.Text(), "ERRO") {
			total++
		}
	}
	return total, linhas.Err()
}

func main() {
	registro := `10:01 entrou Ana
10:02 ERRO sem estoque
10:07 ERRO cartão recusado`

	fmt.Println(contarErros(strings.NewReader(registro)))
}
```

```text
2 <nil>
```

A função recebe um [io.Reader](/conceitos/io-reader-e-io-writer). No teste, é um texto. No programa, é um arquivo de 10 GB. Na memória, fica **uma linha por vez**.

`Scan` devolve `false` quando acaba **ou** quando dá erro. Por isso o `linhas.Err()` no fim é obrigatório: ele separa os dois.

## Por palavras

```go
palavras := bufio.NewScanner(strings.NewReader("o rato roeu a roupa"))
palavras.Split(bufio.ScanWords)

n := 0
for palavras.Scan() {
	n++
}
fmt.Println(n, "palavras")
```

```text
5 palavras
```

## Linha comprida demais

O `Scanner` aceita linhas de até 64 KB. Uma maior para a leitura com um erro:

```go
gigante := strings.Repeat("x", 70_000)

s := bufio.NewScanner(strings.NewReader(gigante))
fmt.Println(s.Scan(), s.Err())

s = bufio.NewScanner(strings.NewReader(gigante))
s.Buffer(nil, 1<<20) // aceita até 1 MB
fmt.Println(s.Scan(), s.Err())
```

```text
false bufio.Scanner: token too long
true <nil>
```

Quem esquece de olhar o `Err` acha que o arquivo acabou ali.

## Escrever

```go
var destino strings.Builder // faz o papel do arquivo

w := bufio.NewWriter(&destino)
for i := range 3 {
	fmt.Fprintf(w, "linha %d\n", i)
}
fmt.Println("antes do Flush:", destino.Len())

w.Flush() // a última viagem
fmt.Println("depois do Flush:", destino.Len())
```

```text
antes do Flush: 0
depois do Flush: 24
```

Antes do `Flush`, nada tinha chegado. Se o programa termina sem ele, o fim do arquivo some, sem erro nenhum.

## Funções prontas do io

| Preciso | Função |
| --- | --- |
| Copiar de um para outro | `io.Copy(destino, origem)` |
| Ler tudo (algo pequeno) | `io.ReadAll(r)` |
| Ler no máximo N bytes | `io.LimitReader(r, n)` |
| Escrever em dois lugares | `io.MultiWriter(a, b)` |
| Jogar fora | `io.Discard` |
| Juntar várias fontes numa só | `io.MultiReader(a, b)` |

> [!sim] Só use bufio com escritas pequenas
>
> Um `os.WriteFile` ou um `io.Copy` já trabalham em blocos grandes. O carrinho ajuda quando você escreve muitas vezes, pouco de cada vez.

> [!atencao] O Flush também devolve erro
>
> Se o disco encheu, é no `Flush` que você descobre, e não no `Fprintf`. Devolva o erro dele: `return w.Flush()`. Um `defer w.Flush()` funciona, mas engole o problema.
