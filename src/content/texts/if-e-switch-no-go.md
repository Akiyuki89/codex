> [!definicao]
>
> O **`if`** executa um trecho só quando uma condição é verdadeira. O **`switch`** compara um valor com vários casos e executa o primeiro que combinar.

> [!analogia] O porteiro e o painel do elevador
>
> O `if` é o **porteiro**: “tem convite? entra; não tem? volta”. Uma pergunta, dois caminhos. O `switch` é o **painel do elevador**: você aperta um botão, e ele para **só naquele andar**. Ninguém passa em todos os andares perguntando.

```animacao
porteiro-e-elevador-go
```

## if

```go
estoque := 3

if estoque == 0 {
	fmt.Println("acabou")
} else if estoque < 5 {
	fmt.Println("últimas peças")
} else {
	fmt.Println("tem bastante")
}
```

```text
últimas peças
```

Sem parênteses em volta da condição. E as chaves são sempre obrigatórias, até para uma linha.

| Sinal | Quer dizer |
| --- | --- |
| `==` e `!=` | Igual e diferente |
| `<`, `<=`, `>`, `>=` | Comparações |
| `&&` | E: os dois precisam valer |
| `\|\|` | Ou: basta um |
| `!` | Não: inverte |

## A variável que nasce no if

Antes do ponto e vírgula, você cria algo que **só existe ali**:

```go
if n, err := strconv.Atoi("12"); err != nil {
	fmt.Println("isso não é número")
} else {
	fmt.Println("o dobro é", n*2)
}
```

```text
o dobro é 24
```

Depois da última chave, `n` e `err` deixam de existir. A bancada fica limpa.

## switch

```go
dia := "sábado"

switch dia {
case "sábado", "domingo":
	fmt.Println("fechado")
case "sexta":
	fmt.Println("até as 16h")
default:
	fmt.Println("até as 18h")
}
```

```text
fechado
```

Um caso aceita vários valores, separados por vírgula. O `default` pega o que sobrou. Não existe `break` no fim de cada caso: o Go **para sozinho**.

## switch sem valor

É uma fila de `else if` mais arrumada. Vale o primeiro caso verdadeiro:

```go
nota := 7.5

switch {
case nota >= 9:
	fmt.Println("ótimo")
case nota >= 7:
	fmt.Println("bom")
default:
	fmt.Println("recuperação")
}
```

```text
bom
```

## Sair cedo em vez de aninhar

```go
func podeVender(estoque, pedido int) string {
	if pedido <= 0 {
		return "pedido inválido"
	}
	if pedido > estoque {
		return "não há peças"
	}
	return "vendido"
}

func main() {
	fmt.Println(podeVender(10, 3))
	fmt.Println(podeVender(10, 30))
}
```

```text
vendido
não há peças
```

Resolva os casos ruins primeiro e saia com `return`. O caminho feliz fica encostado na esquerda, sem escada de chaves. Quase todo código Go segue esse desenho.

> [!nao] Procurar o ternário
>
> Go não tem `condicao ? a : b`. Escreva o `if` em linhas. Foi uma escolha: a forma curta costuma virar um nó.

> [!atencao] fallthrough existe, e quase nunca ajuda
>
> A palavra `fallthrough` no fim de um caso faz o próximo rodar também, **sem conferir** a condição dele. Se a intenção é “sábado ou domingo”, use a vírgula.
