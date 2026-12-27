> [!definicao]
>
> **`io.Reader`** é tudo aquilo de onde dá para **ler** bytes. **`io.Writer`** é tudo aquilo onde dá para **escrever** bytes. Cada uma tem um método só, e quase tudo em Go fala essa língua.

> [!analogia] O cano e a rosca padrão
>
> Torneira, filtro, mangueira e chuveiro têm a **mesma rosca**. Por isso você liga qualquer um em qualquer outro. Ninguém precisa de um chuveiro especial para aquela torneira. Reader é a ponta por onde a água sai, e Writer, a ponta por onde ela entra.

```animacao
rosca-padrao-go
```

## As duas

```go
type Reader interface {
	Read(p []byte) (n int, err error)
}

type Writer interface {
	Write(p []byte) (n int, err error)
}
```

`Read` funciona assim: você entrega um **balde** (`p`), e ele enche com o que tiver. Devolve quantos bytes pôs e se houve erro. Você chama de novo até acabar.

## Ligar um no outro

```go
origem := strings.NewReader("água pelo cano\n") // um texto que se lê
n, err := io.Copy(os.Stdout, origem)            // para a tela
fmt.Println(n, err)
```

```text
água pelo cano
16 <nil>
```

O `io.Copy` não sabe que a origem é um texto e o destino é o terminal. Ele só conhece as roscas. O mesmo `io.Copy` copia um arquivo para a rede.

| São Reader | São Writer |
| --- | --- |
| Arquivo aberto | Arquivo criado |
| Corpo de uma resposta HTTP | Resposta do servidor HTTP |
| `strings.NewReader` | `strings.Builder` |
| `bytes.Buffer` | `bytes.Buffer` |
| `os.Stdin` | `os.Stdout`, `os.Stderr` |

## Encaixar peças no caminho

Um Reader pode embrulhar outro. Aqui, o texto passa por um limite e por uma conta de verificação:

```go
fonte := strings.NewReader("mensagem muito longa")
limitada := io.LimitReader(fonte, 8) // só 8 bytes passam

soma := sha256.New()                  // também é um Writer
copia := io.TeeReader(limitada, soma) // o que passa por aqui vai para os dois
texto, _ := io.ReadAll(copia)

fmt.Printf("%s\n%x\n", texto, soma.Sum(nil)[:4])
```

```text
mensagem
d38813dc
```

O pacote `gzip` funciona igual: `gzip.NewReader(arquivo)` é um Reader que descompacta enquanto você lê.

## Escrever o seu

```go
// Gritador passa tudo para maiúsculas antes de repassar.
type Gritador struct{ destino io.Writer }

func (g Gritador) Write(p []byte) (int, error) {
	_, err := g.destino.Write(bytes.ToUpper(p))
	return len(p), err
}

func main() {
	fmt.Fprintln(Gritador{os.Stdout}, "cuidado com o degrau")
}
```

```text
CUIDADO COM O DEGRAU
```

Com um método só, a sua peça já funciona com `fmt.Fprintln`, `io.Copy`, `json.NewEncoder` e tudo o mais.

## O fim do cano

```go
r := strings.NewReader("abc")
balde := make([]byte, 2)

for {
	n, err := r.Read(balde)
	fmt.Printf("%d %q %v\n", n, balde[:n], err)
	if err != nil {
		break
	}
}
```

```text
2 "ab" <nil>
1 "c" <nil>
0 "" EOF
```

O **`io.EOF`** (*end of file*, fim do arquivo) quer dizer “acabou”. Não é defeito. Na segunda leitura veio 1 byte só: use sempre `balde[:n]`, porque o resto do balde é sobra da vez anterior.

> [!nao] ReadAll em tudo
>
> `io.ReadAll` põe **tudo** na memória. Para um arquivo pequeno, tudo bem. Para um envio de usuário, alguém pode mandar 10 GB. Use `io.Copy` ou um limite.

> [!atencao] Aceite um Reader, e não um nome de arquivo
>
> Uma função `Processar(r io.Reader)` funciona com arquivo, rede e, nos testes, com um `strings.NewReader("...")`. Uma função `Processar(caminho string)` só funciona com arquivo no disco.
