> [!definicao]
>
> A **exclamação** depois de um optional, `valor!`, abre a caixa **sem olhar**. Se houver algo, você recebe. Se não houver, **o programa é encerrado** naquele ponto. O nome em inglês é *force unwrap*.

> [!analogia] O degrau no escuro
>
> Descer a escada de casa no escuro dá certo quase sempre. Você conhece os degraus. Até o dia em que alguém deixou uma caixa no terceiro. Acender a luz leva um segundo. A exclamação é descer dizendo “**eu sei** que o degrau está ali”. Ela não confere nada: só transfere a culpa para você.

```animacao
degrau-no-escuro-sw
```

## A queda

```swift main.swift
let digitado = "duzentos"
let ml = Int(digitado)!
print("Regando com \(ml) ml")
```

```text
main/main.swift:2: Fatal error: Unexpectedly found nil while unwrapping an Optional value
```

Traduzindo: “encontrei `nil`, sem esperar, ao abrir um optional”. A linha 2 é o lugar. No iPhone, a pessoa vê o aplicativo **sumir**. Não há aviso, nem chance de salvar.

E a mensagem não diz o motivo. Alguém digitou letras? O campo veio vazio? O relatório de falhas só terá essa frase.

## Os três disfarces

| Escrito | Promete | Alternativa |
| --- | --- | --- |
| `valor!` | Isto não é `nil` | `if let`, `guard let`, `??` |
| `try!` | Isto não vai dar erro | `do` e `catch`, ou `try?` |
| `objeto as! Tipo` | Isto é desse tipo | `as?` com `if let` |

```swift main.swift
let gaveta: Any = "Alecrim"
let numero = gaveta as! Int
print(numero)
```

```text
Could not cast value of type 'Swift.String' (0x796e3d1e6080) to 'Swift.Int' (0x796e3d1e86b0).
```

## O tipo com exclamação

`String!`, no lugar de um tipo, é um optional que **se abre sozinho** quando você usa. Chama-se *implicitly unwrapped optional*. Dá a mesma queda, só que sem o sinal na linha onde ela acontece.

Ele existe por dois motivos: código que veio do [Objective-C](/conceitos/swift-e-objective-c) sem dizer se pode faltar, e os `@IBOutlet` das telas antigas, que são preenchidos logo depois de o objeto nascer. Em código novo, você quase não precisa dele.

## Trocar por algo melhor

```swift main.swift
enum ErroDeRega: Error {
    case quantidadeInvalida(String)
}

func lerQuantidade(_ digitado: String) throws -> Int {
    guard let ml = Int(digitado) else {
        throw ErroDeRega.quantidadeInvalida(digitado)
    }
    return ml
}

do {
    print(try lerQuantidade("duzentos"))
} catch {
    print("Peça de novo:", error)
}
```

```text
Peça de novo: quantidadeInvalida("duzentos")
```

Uma linha a mais, e a falha agora tem nome e carrega o que a pessoa digitou.

## Quando ela é aceitável

Quando a falta seria um **erro seu**, e não da vida:

```swift main.swift
import Foundation

let site = URL(string: "https://exemplo.com/plantas")!
print(site.host() ?? "")
```

```text
exemplo.com
```

O endereço está escrito no código. Ou ele é sempre válido, ou é sempre inválido, e você descobre na primeira execução. Também é comum em **testes**, embora lá exista coisa melhor, o `try #require(…)`.

Para o resto, se você tem certeza, escreva **por quê**. A mensagem sai no relatório:

```swift main.swift
let lugares = ["varanda", "sala"]

guard let primeiro = lugares.first(where: { $0.hasPrefix("q") }) else {
    fatalError("A lista de lugares vem do aplicativo e deveria ter o quintal")
}
print(primeiro)
```

```text
main/main.swift:4: Fatal error: A lista de lugares vem do aplicativo e deveria ter o quintal
```

> [!sim] Troque uma por dia
>
> Num projeto cheio de exclamações, procure por `!` nas telas que mais aparecem no [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-swift). Comece pelas que tratam dado de fora: servidor, arquivo, digitação.

> [!nao] Não troque ! por ?? "" no automático
>
> O aplicativo para de cair e começa a **mentir**. Um campo vazio na tela, sem erro nenhum, é mais difícil de achar do que a queda.

> [!atencao] Dá para proibir
>
> O SwiftLint, um programa que confere o estilo do código, tem a regra `force_unwrapping`, que vem desligada. Ligue-a em projeto novo e abra exceção por escrito onde fizer sentido. Veja [SwiftLint e formatação](/conceitos/swiftlint-e-formatacao-em-swift).
