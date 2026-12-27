> [!definicao]
>
> **CSV** (*comma-separated values*) é uma tabela em texto puro: uma linha por registro, com os campos separados por vírgula. O pacote **`encoding/csv`** lê e grava esse formato.

> [!analogia] O trem de vagões
>
> Cada linha é um trem, e a vírgula é o **engate** entre os vagões. Mas, e se a carga de um vagão for… um engate? Então ele viaja **fechado com lona**. As aspas são a lona: o que está dentro é carga, mesmo que pareça engate.

```animacao
trem-de-vagoes-go
```

## Por que não basta o Split

```go
linha := `7,"Cola, 500 ml",12.90`

fmt.Println(len(strings.Split(linha, ","))) // cortou a cola ao meio

campos, err := csv.NewReader(strings.NewReader(linha)).Read()
fmt.Println(len(campos), campos[1], err)
```

```text
4
3 Cola, 500 ml <nil>
```

O formato tem mais casos: aspas dentro das aspas, campo com quebra de linha. O pacote já trata todos.

## Ler um arquivo de verdade

Um arquivo exportado de uma planilha em português costuma vir com **ponto e vírgula**:

```go
type Produto struct {
	Nome  string
	Preco float64
}

func lerProdutos(r io.Reader) ([]Produto, error) {
	leitor := csv.NewReader(r)
	leitor.Comma = ';'
	leitor.ReuseRecord = true // menos memória: a linha é reaproveitada

	if _, err := leitor.Read(); err != nil { // cabeçalho
		return nil, fmt.Errorf("cabeçalho: %w", err)
	}

	var lista []Produto
	for {
		campos, err := leitor.Read()
		if err == io.EOF {
			return lista, nil // acabou bem
		}
		if err != nil {
			return nil, err
		}
		preco, err := strconv.ParseFloat(strings.Replace(campos[1], ",", ".", 1), 64)
		if err != nil {
			linha, coluna := leitor.FieldPos(1)
			return nil, fmt.Errorf("linha %d, coluna %d: %w", linha, coluna, err)
		}
		lista = append(lista, Produto{campos[0], preco})
	}
}
```

```go
bom := "nome;preco\ncola;12,90\nfita;8\n"
fmt.Println(lerProdutos(strings.NewReader(bom)))

ruim := "nome;preco\ncola;12,90\nfita;oito\n"
_, err := lerProdutos(strings.NewReader(ruim))
fmt.Println(err)
```

```text
[{cola 12.9} {fita 8}] <nil>
linha 3, coluna 6: strconv.ParseFloat: parsing "oito": invalid syntax
```

- A função recebe um [`io.Reader`](/conceitos/io-reader-e-io-writer): serve para arquivo, rede e teste.
- Uma linha por vez na memória. Um arquivo de 5 GB passa sem problema, desde que você não guarde tudo.
- O **`FieldPos`** conta onde estava o campo. Quem mandou a planilha agradece.

## Linhas tortas

Se uma linha tem campos a mais ou a menos que a primeira, o `Read` recusa:

```go
r := csv.NewReader(strings.NewReader("a,b\n1,2,3\n"))
r.Read()
_, err := r.Read()
fmt.Println(err)
fmt.Println(errors.Is(err, csv.ErrFieldCount))
```

```text
record on line 2: wrong number of fields
true
```

Isso é bom: melhor parar do que ler o preço no lugar do nome. Para aceitar tamanhos variados, ponha `FieldsPerRecord = -1` e confira `len(campos)` você mesmo.

## Gravar

```go
w := csv.NewWriter(os.Stdout)
w.Write([]string{"nome", "obs"})
w.Write([]string{"cola", `disse "forte", e é`}) // as aspas saem certas
w.Flush()
if err := w.Error(); err != nil {
	fmt.Println("não gravou:", err)
}
```

```text
nome,obs
cola,"disse ""forte"", e é"
```

O `Write` guarda num rascunho, como todo [`bufio`](/conceitos/io-e-bufio). Sem o **`Flush`**, o fim do arquivo não sai. Sem o **`Error`**, um disco cheio passa despercebido.

| Ajuste | Para |
| --- | --- |
| `Comma = ';'` | Planilhas em português |
| `Comma = '\t'` | Arquivos TSV |
| `Comment = '#'` | Pular linhas de comentário |
| `LazyQuotes = true` | Aceitar aspas fora do lugar, em arquivo malfeito |

> [!sim] Ache a coluna pelo nome
>
> Leia o cabeçalho e guarde num map `nome → posição`. Se alguém acrescentar uma coluna no meio da planilha, o seu programa continua certo.

> [!nao] Guardar campos com ReuseRecord ligado
>
> Com ele, a próxima leitura escreve por cima do **mesmo** slice. Guardar o texto `campos[0]` é seguro. Guardar `campos` inteiro, não: use `slices.Clone`.

> [!atencao] Dois sustos do Excel
>
> O arquivo pode começar com três bytes invisíveis, o **BOM**, e a primeira coluna vira `"\ufeffnome"`. Tire com `strings.TrimPrefix`. E, se um campo começa com `=`, o Excel o trata como **fórmula**. Ao exportar texto digitado por usuários, ponha um apóstrofo na frente.
