> [!definicao]
>
> Um **operador** é um sinal que combina valores: `+`, `==`, `&&`. Além dos conhecidos, o Go tem os operadores **bit a bit**, que mexem em cada `0` e `1` de que o número é feito.

> [!analogia] O painel de interruptores
>
> Atrás da porta há uma fileira de **interruptores**. Um acende a sala, outro o quintal, outro a garagem. Uma foto do painel conta o estado da casa inteira. Você mexe em **um** sem tocar nos outros. Um número inteiro também é uma fileira dessas.

```animacao
painel-de-interruptores-go
```

## Contas

```go
fmt.Println(7/2, 7%2)        // inteiros: parte inteira e resto
fmt.Println(7.0 / 2)         // com casas
fmt.Println(-7/2, -7%2)      // corta em direção ao zero
fmt.Println(math.Pow(2, 10)) // não há sinal de potência
```

```text
3 1
3.5
-3 -1
1024
```

O resto é mais útil do que parece: `n%2 == 0` diz se é par, e `i%3` faz um contador dar a volta em 0, 1, 2.

Dividir um inteiro por zero causa um [panic](/conceitos/panic-e-recover). Confira antes.

## Comparar e combinar

```go
idade, convite := 16, true

fmt.Println(idade >= 18 || convite) // ou
fmt.Println(idade >= 18 && convite) // e
fmt.Println(!convite)               // não

var nomes []string
fmt.Println(len(nomes) > 0 && nomes[0] == "Ana") // seguro
```

```text
true
false
false
false
```

Na última linha, a lista está vazia, e `nomes[0]` quebraria. Como a primeira parte já é falsa, o Go **nem olha** a segunda. A ordem importa: a pergunta que protege vem antes.

## Quem vem primeiro

| Força | Operadores |
| --- | --- |
| 5, a maior | `*` `/` `%` `<<` `>>` `&` `&^` |
| 4 | `+` `-` `\|` `^` |
| 3 | `==` `!=` `<` `<=` `>` `>=` |
| 2 | `&&` |
| 1, a menor | `\|\|` |

Não decore. Na dúvida, ponha parênteses: quem lê também agradece.

## Bit a bit

Cada permissão ocupa uma casa. O [`iota`](/conceitos/constantes-e-iota) numera as casas:

```go main.go
package main

import "fmt"

type Permissao uint8

const (
	Ler      Permissao = 1 << iota // 001
	Escrever                       // 010
	Apagar                         // 100
)

func main() {
	p := Ler | Escrever // liga os dois
	fmt.Printf("%03b\n", p)

	fmt.Println(p&Escrever != 0) // está ligado?
	fmt.Println(p&Apagar != 0)

	p &^= Escrever // desliga só este
	fmt.Printf("%03b\n", p)

	p ^= Apagar // troca o estado
	fmt.Printf("%03b\n", p)
}
```

```text
011
true
false
001
101
```

| Sinal | Nome | Faz |
| --- | --- | --- |
| `a \| b` | ou | Liga o que está ligado em qualquer um |
| `a & b` | e | Deixa só o que está ligado nos dois |
| `a ^ b` | ou exclusivo | Liga onde os dois são diferentes |
| `a &^ b` | limpar | Desliga em `a` o que está ligado em `b` |
| `a << n` | desloca | Empurra `n` casas: multiplica por 2, `n` vezes |

Você já usa isso sem notar: `os.O_CREATE|os.O_APPEND` liga duas opções ao abrir um arquivo.

## O que o Go não tem

- **Ternário** (`x ? a : b`): escreva um `if`. Para escolher o maior ou o menor, há `max` e `min`.
- **`++` dentro de uma expressão**: `n++` é um comando sozinho na linha. `x = n++` não compila.
- **Operadores próprios**: não dá para ensinar `+` ao seu tipo. Crie um [método](/conceitos/metodos-no-go), como o `Add` do `time.Time`.

> [!sim] Struct de bool vem primeiro
>
> Três permissões num formulário ficam mais claras com três campos `bool`. Use bits quando há muitas opções combinadas, quando o formato é definido por fora ou quando milhões de registros ocupam memória.

> [!nao] Comparar números com casas usando ==
>
> `0.1+0.2 == 0.3` pode dar falso com variáveis, por causa do arredondamento. Compare a **diferença** com um limite pequeno, ou trabalhe com inteiros.

> [!atencao] O & tem duas vidas
>
> Entre dois números, `a & b` combina bits. Sozinho antes de um nome, `&a` pega o [endereço](/conceitos/ponteiros-no-go). O `*` também: multiplica ou segue um ponteiro. O lugar em que ele aparece diz qual é.
