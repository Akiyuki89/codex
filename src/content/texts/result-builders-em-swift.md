> [!definicao]
>
> Um **result builder** é um tipo que ensina o compilador a **juntar as linhas soltas** de um bloco em um resultado. Dentro dele, cada linha é um item, sem vírgula e sem `return`. O mais famoso é o do SwiftUI: **`@ViewBuilder`**, que no Xcode 27 ganhou também o nome **`@ContentBuilder`**.

> [!analogia] A esteira do caixa
>
> Você joga as compras na **esteira**, uma depois da outra: arroz, sabão, banana. Não escreve “lista: abre colchete, arroz, vírgula”. A pessoa do caixa pega cada item, na ordem, e no fim entrega **uma sacola só**. Se um item tem cupom, ela sabe o que fazer. O builder é essa pessoa.

```animacao
esteira-do-caixa-sw
```

## O que ele permite

Você já viu, ou vai ver, este formato:

```swift TelaDaHorta.swift
var body: some View {
    VStack {
        Text("Minha Horta")
        Image(systemName: "leaf")
        if temSede { Text("Regar hoje") }
    }
}
```

Três coisas soltas dentro das chaves. Em Swift comum, isso daria erro ou aviso de valor sem uso. Aqui, o `VStack` recebe **uma** tela composta das três.

## Um builder pequeno

Vamos montar o texto de um cartão do mesmo jeito:

```swift Montador.swift
@resultBuilder
enum Montador {
    static func buildBlock(_ partes: [String]...) -> [String] { partes.flatMap { $0 } }
    static func buildExpression(_ linha: String) -> [String] { [linha] }
    static func buildOptional(_ partes: [String]?) -> [String] { partes ?? [] }
    static func buildEither(first partes: [String]) -> [String] { partes }
    static func buildEither(second partes: [String]) -> [String] { partes }
    static func buildArray(_ partes: [[String]]) -> [String] { partes.flatMap { $0 } }
}

func cartao(@Montador _ conteudo: () -> [String]) -> String {
    conteudo().map { "| " + $0 }.joined(separator: "\n")
}
```

```swift main.swift
let regas = [150, 200]
let seco = true

print(cartao {
    "Alecrim"
    if seco { "Regar hoje" }
    for ml in regas {
        "rega de \(ml) ml"
    }
    if regas.count > 5 { "bem cuidado" } else { "novato" }
})
```

```text
| Alecrim
| Regar hoje
| rega de 150 ml
| rega de 200 ml
| novato
```

Textos soltos, um `if`, um `for`, e nenhuma vírgula.

## Como funciona

O compilador **reescreve** o bloco. Cada forma chama um método do builder:

| Você escreve | Vira |
| --- | --- |
| Uma linha com um valor | `buildExpression(valor)` |
| Várias linhas | `buildBlock(a, b, c)` |
| `if` sem `else` | `buildOptional(…)` |
| `if` com `else`, `switch` | `buildEither(first:)` ou `buildEither(second:)` |
| `for in` | `buildArray(…)` |

Um builder sem `buildArray` não aceita `for`. É o caso do `@ViewBuilder`: para repetir numa tela, usa-se `ForEach`, e não `for`.

## O que muda no SwiftUI

Saber disso explica três sustos de quem começa:

**O erro longe do lugar.** Uma linha errada muda o tipo do bloco todo, e o compilador às vezes reclama do `VStack`, e não da linha. Comente metade do bloco até achar.

**Contas no meio.** Dentro do bloco, `let dias = 3` pode. `print("oi")` não pode, porque aquilo devolve `Void`, e `Void` não é tela. Para depurar, escreva `let _ = print("oi")`.

**Uma função que devolve partes.** Se um método seu tem `if` com telas de tipos diferentes, ele precisa da marca:

```swift Selo.swift
@ContentBuilder
func selo(para planta: Planta) -> some View {
    if planta.estaSeca {
        Image(systemName: "drop")
    } else {
        Text("Tudo certo")
    }
}
```

Sem ela, o [`some`](/conceitos/some-e-any-em-swift) reclamaria dos dois tipos. O `body` não precisa dela porque já vem marcado pela Apple.

`ContentBuilder` é um **apelido** de `ViewBuilder`, e a documentação do Xcode 27 passou a recomendá-lo: o mesmo nome serve para telas, barras de ferramentas e menus. Em projeto que ainda usa o Xcode 26, e em quase todo exemplo da internet, você verá `@ViewBuilder`.

> [!sim] Aceite blocos nos seus componentes
>
> Um `Cartao { … }` seu fica natural quando o construtor recebe `@ContentBuilder conteudo: () -> Conteudo`. É o uso mais comum da marca, e você o verá de novo nos [modificadores próprios](/conceitos/modificadores-proprios-em-swift).

> [!nao] Não invente uma língua para cada coisa
>
> Um builder próprio obriga quem lê a aprender as regras dele. Para uma lista de seis itens, os colchetes de sempre resolvem. Vale quando há **estrutura** com condições dentro, como telas, HTML ou uma [expressão regular](/conceitos/expressoes-regulares-em-swift).

> [!atencao] O if daqui não é aquele if
>
> Dentro de um builder, `if` sem `else` funciona, e cada caminho pode ter várias linhas. No [`if` como expressão](/conceitos/if-e-switch-como-expressoes-em-swift), o `else` é obrigatório e cada caminho tem uma linha só. O texto é igual, e quem traduz é outro.
