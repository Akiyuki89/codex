> [!definicao]
>
> Um **ponteiro** é uma variável que guarda **o endereço** de outro valor. Com ele, uma função alcança o valor original, em vez de receber uma cópia.

> [!analogia] O endereço no papel
>
> Você quer que o pintor pinte a sua casa. Não dá para entregar **uma cópia** da casa: ele pintaria a cópia. Você entrega um **papel com o endereço**. Ele vai até lá e pinta a casa de verdade. O papel é pequeno, e a casa pode ser enorme.

```animacao
endereco-no-papel-go
```

## Dois sinais

```go
casa := "branca"
papel := &casa // & pega o endereço

fmt.Println(*papel) // * vai até o endereço e lê
*papel = "azul"     // * também serve para escrever lá
fmt.Println(casa)
```

```text
branca
azul
```

| Escrito | Leia como |
| --- | --- |
| `&casa` | “O endereço de `casa`” |
| `*papel` | “O que está no endereço de `papel`” |
| `*string` (num tipo) | “Ponteiro para um texto” |

Não existe conta com ponteiros, como em C. Você não anda pela memória. Só segue o endereço.

## Para que serve: alterar o original

```go
type Conta struct{ Saldo int }

func depositarErrado(c Conta, valor int) { c.Saldo += valor }
func depositar(c *Conta, valor int)      { c.Saldo += valor }

func main() {
	ana := Conta{Saldo: 100}

	depositarErrado(ana, 50)
	fmt.Println(ana.Saldo)

	depositar(&ana, 50)
	fmt.Println(ana.Saldo)
}
```

```text
100
150
```

Com structs, você escreve `c.Saldo`, sem asterisco. O Go segue o endereço sozinho.

## nil: o papel em branco

```go
type Conta struct{ Saldo int }

func main() {
	var c *Conta // nil: não aponta para nada
	fmt.Println(c == nil)
	fmt.Println(c.Saldo)
}
```

```text
true
panic: runtime error: invalid memory address or nil pointer dereference
[signal SIGSEGV: segmentation violation code=0x1 addr=0x0 pc=0x499e91]
…
```

Essa mensagem você vai ver muitas vezes na vida. Ela diz: “tentei ir a um endereço que não existe”. Procure o ponteiro que ninguém preencheu. Se ele pode vir vazio, confira antes: `if c != nil`.

## Quando usar

| Situação | Ponteiro? |
| --- | --- |
| A função precisa **alterar** o valor | Sim |
| Struct grande, passada muitas vezes | Sim |
| Struct com um `sync.Mutex` dentro | Sim, sempre |
| “Pode não ter valor”, como um campo opcional | Sim: `nil` diz “não informado” |
| Número, texto, bool, struct pequena | Não |
| Slice, map, channel | Quase nunca: eles já carregam um endereço por dentro |

> [!nao] Ponteiro para ser mais rápido
>
> Copiar uma struct pequena custa quase nada. Já um ponteiro pode mandar o valor para uma área da memória que [dá mais trabalho](/conceitos/escape-analysis-no-go) de limpar. Use ponteiro pelo **significado**, e meça antes de usar por velocidade.

> [!atencao] Devolver o endereço de uma variável local é seguro
>
> Em C, isso é um defeito grave. Em Go, `return &conta` funciona: o compilador percebe que alguém ainda vai usar e guarda o valor num lugar que sobrevive à função.
