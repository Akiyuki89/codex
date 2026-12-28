> [!definicao]
>
> Uma **variável** é um nome que guarda um valor. Com **`let`**, o nome recebe um valor **e fica com ele**. Com **`var`**, ele pode receber outro depois. O nome técnico do `let` é **constante**.

> [!analogia] A caneta e o lápis
>
> No caderno da horta, a data do plantio vai **de caneta**. Aconteceu, e não muda. A altura da planta vai **a lápis**, porque toda semana você apaga e escreve outra. Se escrever tudo a lápis, qualquer cotovelo apaga a data. Escreva de caneta o que não precisa mudar.

```animacao
caneta-e-lapis-sw
```

## Os dois lado a lado

```swift main.swift
let nome = "Alecrim"
var altura = 12

altura = 15
altura += 2

print("\(nome) está com \(altura) cm")
```

```text
Alecrim está com 17 cm
```

`altura += 2` é o jeito curto de `altura = altura + 2`.

Tentar passar por cima da caneta não compila:

```swift main.swift
let nome = "Alecrim"
nome = "Sálvia"
```

```text
main.swift:2:1: error: cannot assign to value: 'nome' is a 'let' constant
1 | let nome = "Alecrim"
  | `- note: change 'let' to 'var' to make it mutable
2 | nome = "Sálvia"
  | `- error: cannot assign to value: 'nome' is a 'let' constant
3 |
```

## Por que `let` primeiro

Ao ler `let`, você pode **parar de se preocupar**: aquele nome vale a mesma coisa até o fim. Com `var`, é preciso procurar todos os lugares que mexem nele para saber quanto vale na linha 80.

| Situação | Use |
| --- | --- |
| Nome da planta, resultado de uma conta | `let` |
| Contador, texto que a pessoa está digitando | `var` |
| Está em dúvida | `let`. Se não der, o compilador avisa |

O contrário também é vigiado. Um `var` que nunca muda gera aviso:

```swift main.swift
func resumo() -> String {
    var nome = "Alecrim"
    return "Planta: \(nome)"
}

print(resumo())
```

```text
main.swift:2:9: warning: variable 'nome' was never mutated; consider changing to 'let' constant [#VariableNeverMutated]
1 | func resumo() -> String {
2 |     var nome = "Alecrim"
  |         `- warning: variable 'nome' was never mutated; consider changing to 'let' constant [#VariableNeverMutated]
3 |     return "Planta: \(nome)"
4 | }

[#VariableNeverMutated]: <https://docs.swift.org/compiler/documentation/diagnostics/variable-never-mutated>
```

## Dar o valor depois

Um `let` pode nascer vazio, desde que receba **exatamente um** valor antes de ser usado. Nesse caso, você precisa dizer o tipo:

```swift main.swift
let diasSemChuva = 5
let aviso: String

if diasSemChuva > 3 {
    aviso = "Regue hoje"
} else {
    aviso = "Pode esperar"
}

print(aviso)
```

```text
Regue hoje
```

O compilador acompanha os dois caminhos e confere que nenhum ficou sem valor.

## O que o `let` trava

Aqui o Swift é mais rígido do que muitas linguagens. Uma lista em `let` **não aceita** item novo:

```swift main.swift
let horta = ["Salsa", "Hortelã"]
horta.append("Coentro")
```

```text
main.swift:2:7: error: cannot use mutating member on immutable value: 'horta' is a 'let' constant
1 | let horta = ["Salsa", "Hortelã"]
  | `- note: change 'let' to 'var' to make it mutable
2 | horta.append("Coentro")
  |       `- error: cannot use mutating member on immutable value: 'horta' is a 'let' constant
3 |
```

O mesmo vale para as [structs](/conceitos/structs-em-swift), as fichas de dados. Com `let`, nada dentro delas muda.

Com [classes](/conceitos/classes-em-swift) é diferente. O nome guarda o **endereço** do objeto. O `let` trava o endereço, e a casa por dentro continua podendo ser reformada:

```swift main.swift
class Vaso {
    var litros = 5
}

let vaso = Vaso()
vaso.litros = 8
print(vaso.litros)
```

```text
8
```

> [!sim] Prefira nomes que dizem o que é
>
> `diasEntreRegas` conta uma história. `d` obriga a procurar. No Swift, nomes começam com minúscula e juntam as palavras com maiúsculas.

> [!atencao] let também ajuda várias tarefas
>
> Quando partes do aplicativo trabalham ao mesmo tempo, o perigo é uma mudar o que a outra está lendo. Um valor em `let` não muda, então pode ser lido por todas sem combinação nenhuma. É um dos motivos de o Swift insistir tanto nele. Veja [Sendable](/conceitos/sendable-e-a-verificacao-do-swift-6).
