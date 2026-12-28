> [!definicao]
>
> Uma **expressão** é um pedaço de código que **vale alguma coisa**: `2 + 2`, `nome.count`. Desde o Swift 5.9, `if` e `switch` também podem ser expressões. O caminho escolhido **entrega o valor**.

> [!analogia] A roupa pela janela
>
> De manhã, você olha pela janela. Chuva: capa. Sol: camiseta. Frio: casaco. Você não pega três roupas para decidir depois. A pergunta **já sai com a resposta na mão**, e é uma só. O `if` como expressão é essa olhada: entra o tempo, sai a roupa.

```animacao
roupa-pela-janela-sw
```

## Antes e depois

Do jeito antigo, um nome vazio espera ser preenchido:

```swift Antes.swift
let graus = 31
let conselho: String

if graus > 30 {
    conselho = "Regue de manhã cedo"
} else {
    conselho = "Qualquer hora serve"
}
```

Como expressão:

```swift main.swift
let graus = 31

let conselho = if graus > 30 {
    "Regue de manhã cedo"
} else {
    "Qualquer hora serve"
}
print(conselho)
```

```text
Regue de manhã cedo
```

O nome aparece **uma vez**, e não há como esquecer de preenchê-lo.

Com `switch`:

```swift main.swift
enum Luz { case sol, meiaSombra, sombra }
let luz = Luz.meiaSombra

let horasDeSol = switch luz {
case .sol: 6
case .meiaSombra: 3
case .sombra: 0
}
print(horasDeSol)
```

```text
3
```

## Como retorno

Se a função é só isso, nem `return` precisa:

```swift main.swift
func ml(para altura: Int) -> Int {
    if altura < 10 {
        80
    } else if altura < 40 {
        200
    } else {
        350
    }
}
print(ml(para: 8), ml(para: 25), ml(para: 90))
```

```text
80 200 350
```

## As regras

**Uma expressão por caminho.** Duas linhas já não servem:

```swift main.swift
let graus = 31
let conselho = if graus > 30 {
    print("calor!")
    "Regue cedo"
} else {
    "Tanto faz"
}
```

```text
main.swift:5:1: error: non-expression branch of 'if' expression may only end with a 'throw'
3 |     print("calor!")
4 |     "Regue cedo"
5 | } else {
  | `- error: non-expression branch of 'if' expression may only end with a 'throw'
6 |     "Tanto faz"
7 | }

main.swift:4:5: warning: string literal is unused [#NoUsage]
2 | let conselho = if graus > 30 {
3 |     print("calor!")
4 |     "Regue cedo"
  |     `- warning: string literal is unused [#NoUsage]
5 | } else {
6 |     "Tanto faz"

[#NoUsage]: <https://docs.swift.org/compiler/documentation/diagnostics/no-usage>
```

Quando o caminho precisa de preparo, chame uma função ou volte para o jeito antigo.

**Todos os caminhos dão o mesmo tipo**, e cada um é conferido sozinho. `Int` de um lado e `Double` do outro não compila:

```swift main.swift
let seco = true
let quantidade = if seco { 200 } else { 0.5 }
```

```text
main.swift:2:28: error: branches have mismatching types 'Int' and 'Double'
1 | let seco = true
2 | let quantidade = if seco { 200 } else { 0.5 }
  |                            `- error: branches have mismatching types 'Int' and 'Double'
3 |
```

Escreva o tipo, `let quantidade: Double = …`, e os dois números se adaptam.

**Sair também vale.** Um caminho pode terminar em `throw` ou `fatalError()`, porque por ali não sai valor nenhum.

## O ternário

Para uma escolha curta existe `pergunta ? sim : não`:

```swift main.swift
let vasos = 1
print("\(vasos) \(vasos == 1 ? "vaso" : "vasos")")
```

```text
1 vaso
```

| Situação | Use |
| --- | --- |
| Duas respostas curtas, na mesma linha | Ternário |
| Respostas longas, ou `else if` | `if` como expressão |
| Um valor com vários casos | `switch` como expressão |
| Cada caminho faz várias coisas | `if` comum |

> [!nao] Não encadeie ternários
>
> `a ? b : c ? d : e` compila, e ninguém acerta de primeira. Passou de uma pergunta, é `if` ou `switch`.

> [!atencao] Só em alguns lugares
>
> A expressão vale do lado direito de um `=`, em um `return` ou como único conteúdo de uma função ou closure. Dentro de uma conta ou de um argumento, como `print(if seco { 1 } else { 2 })`, não compila. Dê um nome ao valor antes. No SwiftUI, o `if` dentro de uma tela é **outra coisa**: ali quem trabalha é o [result builder](/conceitos/result-builders-em-swift).
