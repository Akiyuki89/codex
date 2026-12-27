> [!definicao]
>
> O **`defer`** agenda uma chamada de função para o momento em que a função atual **terminar**, seja qual for o motivo.

> [!analogia] O post-it na porta
>
> Você acende o forno e, **na mesma hora**, cola na porta: “apagar o forno antes de sair”. Pode sair pela porta da frente, correndo ou por causa do alarme: o bilhete está lá. E se colou vários, você lê primeiro o de cima, que foi o **último** colado.

```animacao
post-it-na-porta-go
```

## Na prática

```go
func assar() {
	fmt.Println("acende o forno")
	defer fmt.Println("apaga o forno")

	fmt.Println("assa o bolo")
}

func main() {
	assar()
}
```

```text
acende o forno
assa o bolo
apaga o forno
```

O valor aparece quando há várias saídas:

```go
func ler(nome string) (string, error) {
	f, err := os.Open(nome)
	if err != nil {
		return "", err // nada a fechar
	}
	defer f.Close() // daqui em diante, está garantido

	linha, err := bufio.NewReader(f).ReadString('\n')
	if err != nil {
		return "", err // fecha
	}
	return linha, nil // fecha também
}

func main() {
	linha, err := ler("/etc/hostname")
	fmt.Println(linha != "", err)
	_, err = ler("/nao/existe")
	fmt.Println(err)
}
```

```text
true <nil>
open /nao/existe: no such file or directory
```

Abrir e fechar ficam **lado a lado** no código. Quem lê confere num olhar.

## O que costuma ganhar um defer

| Abriu | Combine |
| --- | --- |
| Arquivo | `defer f.Close()` |
| [Trava](/conceitos/mutex-e-rwmutex) | `defer mu.Unlock()` |
| Resposta HTTP | `defer resp.Body.Close()` |
| [Transação](/conceitos/transacoes-no-go) | `defer tx.Rollback()` |
| [Contexto](/conceitos/context-no-go) | `defer cancelar()` |

## A ordem é de pilha

```go
defer fmt.Println("1º a ser colado")
defer fmt.Println("2º a ser colado")
defer fmt.Println("3º a ser colado")
```

```text
3º a ser colado
2º a ser colado
1º a ser colado
```

Faz sentido: o que você montou por último costuma depender do que veio antes, e precisa ser desmontado primeiro.

## Os argumentos são lidos já

```go
n := 1
defer fmt.Println("com argumento:", n)
defer func() { fmt.Println("com função:", n) }()
n = 99
```

```text
com função: 99
com argumento: 1
```

No primeiro, o `n` foi copiado para o bilhete na hora, quando valia 1. No segundo, a função só olha o `n` quando roda.

> [!nao] defer dentro de laço
>
> O bilhete só é lido quando a **função** acaba, e não a cada volta. Abrir mil arquivos num laço com `defer f.Close()` deixa os mil abertos. Ponha o corpo do laço numa função própria.

> [!atencao] Medir o tempo com uma linha
>
> `defer func(t time.Time) { fmt.Println(time.Since(t)) }(time.Now())` no começo de uma função mostra quanto ela demorou. O `time.Now()` é argumento, então é lido na entrada. O resto roda na saída.
