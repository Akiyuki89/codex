> [!definicao]
>
> Uma **expressão regular** (*regex*) descreve um **formato**: “três letras, um traço, quatro números”. O pacote **`regexp`** acha, extrai e troca os trechos que têm essa forma.

> [!analogia] O cartaz de procurado
>
> O cartaz não traz o nome da pessoa. Diz: “**alto, boné azul, mochila**”. O guarda olha a multidão e aponta quem combina, seja quem for. Descrição frouxa, ele para gente demais. Descrição apertada, o procurado passa.

```animacao
cartaz-de-procurado-go
```

## Combina ou não

```go
var placa = regexp.MustCompile(`^[A-Z]{3}-\d{4}$`)

func main() {
	for _, p := range []string{"KGB-1234", "kgb-1234", "KGB-12345"} {
		fmt.Println(p, placa.MatchString(p))
	}
}
```

```text
KGB-1234 true
kgb-1234 false
KGB-12345 false
```

Escreva o padrão entre **crases**: ali, a barra `\d` chega inteira. O `MustCompile` monta o padrão na partida do programa e dá panic se ele estiver errado, o que é o certo para um [valor fixo](/conceitos/menos-if-err-no-go).

| Símbolo | Combina com |
| --- | --- |
| `\d` `\w` `\s` | Um número; letra sem acento, número ou `_`; um espaço |
| `\p{L}` | Uma letra de qualquer língua, com acento |
| `.` | Qualquer caractere, menos quebra de linha |
| `[a-f]` `[^a-f]` | Um da lista; um **fora** da lista |
| `+` `*` `?` `{3}` | Um ou mais; zero ou mais; zero ou um; exatos três |
| `^` `$` | O começo e o fim do texto |
| `(...)` | Um grupo para extrair |
| `(?i)` | Dali em diante, sem ligar para maiúsculas |

## Extrair pedaços

```go
linha := "2026-12-27 ERRO caixa 7 travou"

re := regexp.MustCompile(`^(\S+) (?P<nivel>[A-Z]+) (.*)$`)
m := re.FindStringSubmatch(linha)
if m == nil { // não combinou
	fmt.Println("linha estranha")
	return
}
fmt.Println(len(m), m[1], m[3])
fmt.Println(m[re.SubexpIndex("nivel")])
```

```text
4 2026-12-27 caixa 7 travou
ERRO
```

A posição `0` é o trecho inteiro. As outras seguem a ordem dos parênteses. Um grupo com nome, `(?P<nivel>…)`, não muda de lugar quando alguém acrescenta outro antes.

Para achar todos, há `FindAllString`. O segundo número é o máximo, e `-1` quer dizer “sem limite”:

```go
re := regexp.MustCompile(`#\p{L}+`)
fmt.Println(re.FindAllString("bom dia #oficina #promoção", -1))
```

```text
[#oficina #promoção]
```

## Trocar

```go
data := regexp.MustCompile(`(\d{4})-(\d{2})-(\d{2})`)
fmt.Println(data.ReplaceAllString("vence em 2026-12-27", "$3/$2/$1"))

cartao := regexp.MustCompile(`\d{12}(\d{4})`)
fmt.Println(cartao.ReplaceAllString("pago com 4111111111111111", "****$1"))

fmt.Println(cartao.ReplaceAllString("4111111111111111", "$1_ok"))   // grupo "1_ok"? não existe
fmt.Println(cartao.ReplaceAllString("4111111111111111", "${1}_ok")) // com chaves, certo
```

```text
vence em 27/12/2026
pago com ****1111

1111_ok
```

A terceira linha saiu **vazia**: o Go leu `$1_ok` como um nome só. Na dúvida, use sempre `${1}`.

## O que este regexp não faz

Se você colar um padrão de outra linguagem, ele pode ser recusado:

```go
_, err := regexp.Compile(`senha(?=\d)`)
fmt.Println(err)
```

```text
error parsing regexp: invalid or unsupported Perl syntax: `(?=`
```

Não há *lookahead*, *lookbehind* nem referência a um grupo anterior. É uma troca: sem eles, o pacote **garante** que o tempo cresce em linha reta com o tamanho do texto. Em outras linguagens, um padrão descuidado e um texto malvado prendem o servidor por minutos.

## Precisa mesmo de regex?

| Quero | Melhor |
| --- | --- |
| Saber se contém uma palavra | `strings.Contains` |
| Cortar num separador | `strings.Cut`, `strings.Split` |
| Conferir um e-mail | `mail.ParseAddress`, do `net/mail` |
| Conferir uma URL | `url.Parse` |
| Um formato: placa, código, linha de registro | `regexp` |
| HTML, JSON | O pacote de cada um |

As funções de [`strings`](/conceitos/pacote-strings-no-go) são mais rápidas e se explicam sozinhas.

> [!sim] Teste o padrão com uma tabela
>
> Dez casos que devem passar e dez que não devem, num [teste em tabela](/conceitos/testes-em-tabela-no-go). O padrão vai mudar, e a tabela lembra o que já funcionava.

> [!nao] Compilar dentro da função
>
> `regexp.MustCompile` a cada chamada refaz o trabalho todo. Num laço, aparece no perfil. Compile uma vez, no pacote. O valor pronto pode ser usado por várias goroutines.

> [!atencao] Esqueceu o ^ e o $
>
> Sem eles, `[A-Z]{3}-\d{4}` acha a placa **dentro** de “xxKGB-1234567”, e a sua validação aprova lixo. Para validar, ancore nas duas pontas. Para procurar no meio de um texto, deixe solto.
