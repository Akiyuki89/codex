> [!definicao]
>
> O **modo Swift 6** é uma opção do compilador que transforma **corridas de dados em erro de compilação**. O compilador 6 compila código nos modos 5 e 6. Migrar é passar um projeto de um para o outro, **em etapas**.

> [!analogia] A reforma com a família morando
>
> Ninguém derruba a casa inteira com a família dentro. Primeiro, um técnico anda pela casa e **põe um adesivo** em cada coisa que precisa de conserto. Nada muda ainda. Depois, reforma-se **um cômodo por vez**: a cozinha fica pronta, e só então se mexe no banheiro. Toda noite, dá para dormir em casa.

```animacao
reforma-em-etapas-sw
```

## O mesmo código, três respostas

Este trecho tem dois problemas escondidos. No modo 5, ele compila calado:

```swift Horta.swift
final class Planta { var regas = 0 }

struct Configuracao {
    static var mlPadrao = 200
}

func regar(_ planta: Planta) {
    Task { planta.regas += 1 }
    planta.regas += 1
}
```

Ainda no modo 5, com a conferência completa ligada, aparecem os **adesivos**:

```swift Horta.swift
final class Planta { var regas = 0 }

struct Configuracao {
    static var mlPadrao = 200
}

func regar(_ planta: Planta) {
    Task { planta.regas += 1 }
    planta.regas += 1
}
```

```text
Horta.swift:4:16: warning: static property 'mlPadrao' is not concurrency-safe because it is nonisolated global shared mutable state; this is an error in the Swift 6 language mode [#MutableGlobalVariable]
 2 |
 3 | struct Configuracao {
 4 |     static var mlPadrao = 200
   |                |- warning: static property 'mlPadrao' is not concurrency-safe because it is nonisolated global shared mutable state; this is an error in the Swift 6 language mode [#MutableGlobalVariable]
   |                |- note: convert 'mlPadrao' to a 'let' constant to make 'Sendable' shared state immutable
   |                |- note: add '@MainActor' to make static property 'mlPadrao' part of global actor 'MainActor'
   |                `- note: disable concurrency-safety checks if accesses are protected by an external synchronization mechanism
 5 | }
 6 |

Horta.swift:8:5: warning: passing closure as a 'sending' parameter risks causing data races between code in the current isolation context and concurrent execution of the closure; this is an error in the Swift 6 language mode [#RegionIsolation::SendingClosureRisksDataRace]
 6 |
 7 | func regar(_ planta: Planta) {
 8 |     Task { planta.regas += 1 }
   |     |      `- note: closure captures 'planta' which is accessible to code in the current isolation context
   |     `- warning: passing closure as a 'sending' parameter risks causing data races between code in the current isolation context and concurrent execution of the closure; this is an error in the Swift 6 language mode [#RegionIsolation::SendingClosureRisksDataRace]
 9 |     planta.regas += 1
10 | }

[#MutableGlobalVariable]: <https://docs.swift.org/compiler/documentation/diagnostics/mutable-global-variable>
[#RegionIsolation]: <https://docs.swift.org/compiler/documentation/diagnostics/region-isolation>
[#SendingClosureRisksDataRace]: <https://docs.swift.org/compiler/documentation/diagnostics/sending-closure-risks-data-race>
```

No modo 6, esses avisos passam a ser **erros**. É a mesma lista. Quem limpa os avisos antes não leva susto depois.

## O caminho

**Uma etapa por vez**

```fluxo
Atualize o Xcode e continue no modo 5
Ligue Strict Concurrency Checking: Complete em um módulo
Conserte os avisos desse módulo e publique
Troque Swift Language Version para 6 nele
Vá para o próximo módulo
```

Comece pelo módulo de fora, o do aplicativo. Ninguém depende dele, então o que você mexe ali não quebra os outros. Se os avisos forem centenas, feche a opção, publique o que consertou e volte amanhã. **Isso é permitido.**

Num [pacote](/conceitos/swift-package-manager), a escolha é por alvo:

```swift Package.swift
// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "MinhaHorta",
    targets: [
        .target(name: "Dominio", swiftSettings: [.swiftLanguageMode(.v6)]),
        .target(name: "Tela", swiftSettings: [
            .swiftLanguageMode(.v5),
            .enableExperimentalFeature("StrictConcurrency"),
            .defaultIsolation(MainActor.self),
        ]),
    ]
)
```

## Os consertos que resolvem quase tudo

**A variável global que muda.** Pergunte se ela precisa mudar:

```swift Consertos.swift
struct Configuracao {
    static let mlPadrao = 200
    @MainActor static var tema = "claro"
}
```

Se não precisa, `let`. Se precisa e é da tela, `@MainActor`.

**A classe que atravessa.** Vire [struct](/conceitos/struct-ou-classe-em-swift), se for dado. Vire `@MainActor`, se for estado de tela. Os cinco caminhos estão em [Sendable](/conceitos/sendable-e-a-verificacao-do-swift-6).

**O aplicativo inteiro é tela.** Ligue `Default Actor Isolation: MainActor` no módulo do aplicativo. Muitos avisos somem de uma vez, porque dizem respeito a código que [nunca saiu da tela](/conceitos/mainactor-em-swift).

**O protocolo que não sabe do ator.** Um tipo de tela precisa cumprir um protocolo comum. Prenda **a conformidade** ao ator:

```swift main.swift
protocol OuvinteDoSensor { func chegou(_ valor: Int) }

@MainActor final class Tela: @MainActor OuvinteDoSensor {
    private(set) var texto = ""
    func chegou(_ valor: Int) { texto = "\(valor)%" }
}

let tela = Tela()
tela.chegou(48)
print(tela.texto)
```

```text
48%
```

## As saídas de emergência

| Saída | Diz ao compilador | Risco |
| --- | --- | --- |
| `@preconcurrency import Sensores` | “Esta biblioteca é antiga; alivie os avisos sobre ela” | Baixo. Tire quando ela se atualizar |
| `MainActor.assumeIsolated { }` | “Garanto que já estou na thread principal” | O programa **cai** se for mentira |
| `nonisolated(unsafe) var` | “Eu protejo esta variável” | Corrida silenciosa |
| `@unchecked Sendable` | “Eu protejo este tipo” | Corrida silenciosa |

Prefira a que **cai** à que fica quieta. Um relatório de queda aponta a linha; uma corrida silenciosa aponta para qualquer lugar.

> [!sim] Escreva o que é verdade hoje
>
> Durante a migração, só **declare** como o código já funciona: “isto roda na tela”, “isto não muda”. Redesenhar e migrar juntos torna impossível saber qual dos dois quebrou algo.

> [!nao] Não ligue tudo na sexta-feira
>
> Trezentos erros de uma vez levam a trezentos `@unchecked`. O projeto compila, o selo do modo 6 está lá, e as corridas também.

> [!atencao] O modo 6 também confere rodando
>
> Ao chamar código antigo, o Swift 6 confere em alguns pontos se o bloco está mesmo no ator prometido, e **derruba** o programa se não estiver. Depois de trocar o modo, abra as telas que usam câmera, localização e outras bibliotecas com *callback*. É ali que isso aparece.
