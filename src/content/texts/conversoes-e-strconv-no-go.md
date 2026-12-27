> [!definicao]
>
> **Converter** é passar um valor de um tipo para outro. Entre números, você escreve o tipo como se fosse uma função: `float64(n)`. Entre **texto e número**, quem faz é o pacote **`strconv`** (*string conversion*).

> [!analogia] A máquina de refrigerante
>
> Você põe uma nota, e a máquina **confere** antes de aceitar. Nota amassada volta para a sua mão, com a luz vermelha acesa. Ela não adivinha: não troca uma nota rasgada por zero e segue em frente.

```animacao
maquina-de-refrigerante-go
```

## De texto para número

```go
n, err := strconv.Atoi("42")
fmt.Println(n+1, err)

n, err = strconv.Atoi("quarenta")
fmt.Println(n, err)

n, err = strconv.Atoi(" 42") // o espaço também reprova
fmt.Println(n, err)
```

```text
43 <nil>
0 strconv.Atoi: parsing "quarenta": invalid syntax
0 strconv.Atoi: parsing " 42": invalid syntax
```

Todo texto vem de fora: do teclado, de um arquivo, da internet. Então o `err` não é enfeite. Para tolerar espaços, limpe antes com `strings.TrimSpace`.

## A família toda

```go
preco, _ := strconv.ParseFloat("12.90", 64)
ativo, _ := strconv.ParseBool("true")
cor, _ := strconv.ParseInt("ff", 16, 64) // base 16

fmt.Println(preco, ativo, cor)

fmt.Println(strconv.Itoa(42) + "!")
fmt.Println(strconv.FormatInt(255, 2)) // em binário
fmt.Println(strconv.FormatFloat(12.9, 'f', 2, 64))
fmt.Println(strconv.Quote("linha\nnova"))
```

```text
12.9 true 255
42!
11111111
12.90
"linha\nnova"
```

(Os `_` são só para o exemplo caber na tela. No seu programa, confira cada erro.)

| Quero | Use |
| --- | --- |
| Texto → `int` | `strconv.Atoi(s)` |
| Texto → número de outro tamanho ou base | `strconv.ParseInt(s, base, bits)` |
| Texto → número com casas | `strconv.ParseFloat(s, 64)` |
| `int` → texto | `strconv.Itoa(n)` |
| Número dentro de uma frase | [`fmt.Sprintf`](/conceitos/fmt-no-go) |

## Que erro foi?

O erro guarda o texto recebido e o motivo. Há dois motivos:

```go
_, err := strconv.ParseInt("300", 10, 8) // int8 vai até 127
fmt.Println(err)
fmt.Println(errors.Is(err, strconv.ErrRange))  // cabe no formato, não no tamanho
fmt.Println(errors.Is(err, strconv.ErrSyntax)) // não é um número
```

```text
strconv.ParseInt: parsing "300": value out of range
true
false
```

Serve para responder direito: “isto não é um número” e “esse número é grande demais” pedem mensagens diferentes.

## Entre números: ninguém avisa

```go
quilos := 3.99
fmt.Println(int(quilos)) // corta, não arredonda

grande := 300
fmt.Println(uint8(grande)) // só vai até 255: dá a volta

fmt.Println(int(math.Round(quilos)))
```

```text
3
44
4
```

A conversão entre números **não devolve erro**. Se o destino é menor, confira antes:

```go
func paraUint8(n int) (uint8, error) {
	if n < 0 || n > math.MaxUint8 {
		return 0, fmt.Errorf("%d não cabe em uint8", n)
	}
	return uint8(n), nil
}

func main() {
	fmt.Println(paraUint8(200))
	fmt.Println(paraUint8(300))
}
```

```text
200 <nil>
0 300 não cabe em uint8
```

## O engano da letra

```go
n := 65
fmt.Println(string(rune(n))) // a letra de código 65
fmt.Println(strconv.Itoa(n)) // o número, escrito
```

```text
A
65
```

`string(n)` direto, com um `int`, faz a primeira coisa, e o [`go vet`](/conceitos/go-vet-e-go-fix) reclama, porque quase sempre a pessoa queria a segunda.

> [!sim] Converta na borda
>
> Transforme o texto em número assim que ele entra no programa, e trate o erro ali. Do meio para dentro, todo mundo já recebe um `int` de verdade.

> [!nao] Ignorar o erro do Atoi
>
> `idade, _ := strconv.Atoi(texto)` transforma “abc” em `0`. Zero parece uma resposta. O defeito só vai aparecer três telas depois.

> [!atencao] Vírgula brasileira
>
> `ParseFloat("12,90", 64)` falha: o Go só aceita ponto. Troque com `strings.Replace` depois de decidir o que fazer com “1.234,56”. Para dinheiro, guarde centavos num `int64`.
