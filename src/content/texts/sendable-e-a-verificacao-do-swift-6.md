> [!definicao]
>
> **`Sendable`** (que pode ser enviado) é um [protocolo](/conceitos/protocolos-em-swift) sem nenhum método. Ele é um **selo**: diz que o valor pode ser usado por **várias tarefas ao mesmo tempo** sem corrida de dados. No modo Swift 6, o compilador confere o selo em toda travessia.

> [!analogia] O frasco no embarque
>
> Na segurança do aeroporto, o frasco **lacrado** passa. Ninguém mexe no que está dentro. O frasco **aberto**, do qual duas pessoas ainda estão bebendo, fica retido. O fiscal não acha que você é mau: ele só não tem como garantir. Você pode **deixar o frasco com ele** e ir embora sem olhar para trás. E há quem cole um lacre falso. Aí, se vazar, a culpa é de quem colou.

```animacao
frasco-no-embarque-sw
```

## Quem passa

| Tipo | Passa? | Por quê |
| --- | --- | --- |
| `Int`, `String`, `Date` | Sim | Cada lado recebe a sua cópia |
| Struct ou enum só com partes `Sendable` | Sim, sozinha | Idem |
| `Array` e `Dictionary` de `Sendable` | Sim | Idem |
| [`actor`](/conceitos/actors-em-swift) | Sim | Atende um por vez |
| Classe `@MainActor` | Sim | Só a tela mexe |
| `final class` só com `let` | Sim, se você declarar | Nada muda |
| Classe com `var` | **Não** | Duas tarefas, o mesmo objeto |

O selo automático tem uma exceção: tipos **`public`** de um pacote precisam escrever `: Sendable`. É uma promessa a quem usa o pacote, e o Swift não a faz por você.

## O fiscal trabalhando

```swift main.swift
final class Planta { var regas = 0 }

func regar() {
    let planta = Planta()
    Task { planta.regas += 1 }
    print(planta.regas)
}
```

```text
main.swift:5:5: error: sending value of non-Sendable type '() async -> ()' risks causing data races [#RegionIsolation::SendingRisksDataRace]
3 | func regar() {
4 |     let planta = Planta()
5 |     Task { planta.regas += 1 }
  |     |- error: sending value of non-Sendable type '() async -> ()' risks causing data races [#RegionIsolation::SendingRisksDataRace]
  |     `- note: Passing value of non-Sendable type '() async -> ()' as a 'sending' argument to initializer 'init(name:priority:operation:)' risks causing races in between local and caller code
6 |     print(planta.regas)
  |                  `- note: access can happen concurrently
7 | }
8 |

[#RegionIsolation]: <https://docs.swift.org/compiler/documentation/diagnostics/region-isolation>
[#SendingRisksDataRace]: <https://docs.swift.org/compiler/documentation/diagnostics/sending-risks-data-race>
```

Leia por partes. `Planta` é uma classe com `var`. A `Task` leva o objeto, e a linha de baixo **ainda o usa**. Os dois lados podem mexer ao mesmo tempo.

## Entregar e não olhar para trás

Agora, apague a última linha:

```swift main.swift
final class Planta { var regas = 0 }

func regar() -> Task<Int, Never> {
    let planta = Planta()
    return Task {
        planta.regas += 1
        return planta.regas
    }
}

print(await regar().value)
```

```text
1
```

O tipo é o mesmo, e compilou. O compilador **acompanhou o objeto** e viu que ninguém mais o usa depois da entrega. O nome técnico é isolamento por região. A palavra **`sending`** em um parâmetro exige isso de quem chama: “me dê o objeto e largue-o”.

## Consertar, do melhor ao pior

**1. Vire valor.** Se é dado, use struct:

```swift main.swift
struct Planta { var nome: String; var regas = 0 }

actor Horta {
    private var plantas: [Planta] = []
    func guardar(_ planta: Planta) -> Int { plantas.append(planta); return plantas.count }
}

let horta = Horta()
let salsa = Planta(nome: "Salsa")
print(await horta.guardar(salsa), salsa.nome)
```

```text
1 Salsa
```

**2. Dê um dono.** Se é estado da tela, `@MainActor`. Se é dividido entre tarefas, `actor`.

**3. Congele.** `final class` com tudo em `let` pode declarar `Sendable`.

**4. Proteja à mão.** Uma classe com um [`Mutex`](/conceitos/mutex-e-atomics-em-swift) dentro ganha o selo de verdade, conferido.

**5. Prometa.** `@unchecked Sendable` diz “confie em mim”:

```swift main.swift
import Foundation

final class Diario: @unchecked Sendable {
    private let trava = NSLock()
    private var linhas: [String] = []

    func anotar(_ linha: String) { trava.withLock { linhas.append(linha) } }
    var total: Int { trava.withLock { linhas.count } }
}

let diario = Diario()
DispatchQueue.concurrentPerform(iterations: 500) { diario.anotar("rega \($0)") }
print(diario.total)
```

```text
500
```

Aqui a promessa é verdadeira, porque **todo** acesso passa pela trava. Se amanhã alguém escrever um método sem ela, o compilador não avisa.

## E os blocos?

Uma [closure](/conceitos/closures-em-swift) também atravessa. Quando o parâmetro pede `@Sendable`, tudo o que o bloco leva precisa ter o selo. Uma `var` local não pode ir:

```swift main.swift
func contar() {
    var total = 0
    let somar: @Sendable () -> Void = { total += 1 }
    somar()
    print(total)
}
```

```text
main.swift:3:41: error: mutation of captured var 'total' in concurrently-executing code [#SendableClosureCaptures]
1 | func contar() {
2 |     var total = 0
3 |     let somar: @Sendable () -> Void = { total += 1 }
  |                                         `- error: mutation of captured var 'total' in concurrently-executing code [#SendableClosureCaptures]
4 |     somar()
5 |     print(total)

[#SendableClosureCaptures]: <https://docs.swift.org/compiler/documentation/diagnostics/sendable-closure-captures>
```

Se o bloco só precisa **ler**, copie o valor na lista de captura: `{ [total] in … }`.

> [!sim] Leia o erro como uma pergunta
>
> “Quem mais pode mexer nisto agora?” Se a resposta for “ninguém”, mostre ao compilador, tirando o uso de depois. Se for “alguém”, você acabou de achar um defeito.

> [!nao] Não cole @unchecked para o erro sumir
>
> O erro some, e a corrida fica. É uma [exclamação](/conceitos/o-perigo-da-exclamacao-em-swift) em forma de selo. Só use com uma trava em **todos** os acessos e um comentário dizendo qual.

> [!atencao] O contrário também se escreve
>
> A partir do Swift 6.4, `class Sessao: ~Sendable` declara que o tipo **não** pode atravessar, de propósito. Fica registrado que alguém pensou no assunto, e ninguém acrescenta o selo por engano.
