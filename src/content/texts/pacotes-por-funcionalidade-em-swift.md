> [!definicao]
>
> Dividir por **funcionalidade** é dar a cada parte que a pessoa reconhece, como “Hoje” ou “Ajustes”, o seu próprio **módulo**, com telas, view models e testes juntos. No meio fica um módulo pequeno, o **centro**, com as regras e as portas que todos usam. O aplicativo só junta as peças.

> [!analogia] Apartamentos do mesmo prédio
>
> Cada apartamento tem a sua cozinha, o seu quarto e a sua porta. Reformar o 32 não tira o 41 de casa. Todos usam a **estrutura do prédio**: coluna, água, luz. Ninguém abre uma porta na parede do vizinho para pegar sal, e quem sabe quem mora onde é a **portaria**. Um prédio dividido por tipo teria um andar só de cozinhas e outro só de quartos, e cada família viveria no elevador.

```animacao
apartamentos-do-predio-sw
```

## Por tipo ou por assunto

| Por tipo de arquivo | Por funcionalidade |
| --- | --- |
| `Views`, `ViewModels`, `Models`, `Services` | `FeatureHoje`, `FeaturePlantas`, `FeatureAjustes` |
| Mudar “Hoje” mexe em quatro pastas | Mexe em uma |
| Apagar uma parte do aplicativo é uma caça | É apagar uma pasta |
| Tudo enxerga tudo | Só o que é `public` atravessa |

## O desenho

```arvore
MinhaHorta
├── MinhaHorta.xcodeproj           # o aplicativo, quase vazio
├── App
│   └── MinhaHortaApp.swift        # monta e navega
└── Horta                          # um pacote, vários alvos
    ├── Package.swift
    ├── Sources
    │   ├── HortaCore              # regras e portas
    │   ├── HortaDados             # rede e banco
    │   ├── FeatureHoje
    │   └── FeatureAjustes
    └── Tests
        └── FeatureHojeTests
```

```swift Package.swift
// swift-tools-version: 6.4
import PackageDescription

let package = Package(
    name: "Horta",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: [
        .library(name: "HortaApp", targets: ["FeatureHoje", "FeatureAjustes", "HortaDados"])
    ],
    targets: [
        // Centro: regras e portas. Não depende de ninguém.
        .target(name: "HortaCore"),

        // Bordas: cumprem as portas do centro.
        .target(name: "HortaDados", dependencies: ["HortaCore"]),

        // Funcionalidades: uma não conhece a outra.
        .target(name: "FeatureHoje", dependencies: ["HortaCore"]),
        .target(name: "FeatureAjustes", dependencies: ["HortaCore"]),

        // Um programa de terminal no papel do aplicativo.
        .executableTarget(name: "horta", dependencies: ["FeatureHoje", "FeatureAjustes", "HortaDados"]),

        .testTarget(name: "FeatureHojeTests", dependencies: ["FeatureHoje"]),
        .testTarget(name: "ArquiteturaTests")
    ]
)
```

É **um** pacote com vários alvos, e não vários pacotes. Um `Package.swift` só, um lugar para ver quem depende de quem. O alvo `ArquiteturaTests` vigia essas setas, e o [próximo artigo](/conceitos/regras-de-dependencia-entre-pacotes-em-swift) conta como.

## O centro

```swift Sources/HortaCore/Planta.swift
import Foundation

public struct Planta: Identifiable, Equatable, Sendable {
    public let id: Int
    public let nome: String
    public let intervaloEmDias: Int
    public var ultimaRega: Date?

    public init(id: Int, nome: String, intervaloEmDias: Int, ultimaRega: Date? = nil) {
        self.id = id
        self.nome = nome
        self.intervaloEmDias = intervaloEmDias
        self.ultimaRega = ultimaRega
    }

    public func precisaDeAgua(em agora: Date, calendario: Calendar) -> Bool {
        guard let ultimaRega else { return true }
        let inicio = calendario.startOfDay(for: ultimaRega)
        let fim = calendario.startOfDay(for: agora)
        return (calendario.dateComponents([.day], from: inicio, to: fim).day ?? 0) >= intervaloEmDias
    }
}

public protocol RepositorioDePlantas: Sendable {
    func todas() async throws -> [Planta]
}
```

O centro deve ser **pequeno e parado**. Tudo que entra nele é visto por todos, e cada mudança na parte pública obriga todos a compilar de novo.

## Uma funcionalidade

Ela recebe o que precisa pelo `init` e **conta** o que aconteceu. Não sabe para onde a pessoa vai depois:

```swift Sources/FeatureHoje/HojeViewModel.swift
import Foundation
import HortaCore
import Observation

/// O que esta funcionalidade conta para quem a usa.
public enum FatoDeHoje: Equatable, Sendable { case tocouNaPlanta(Int) }

@MainActor
@Observable
public final class HojeViewModel {
    public private(set) var comSede: [Planta] = []

    @ObservationIgnored private let plantas: any RepositorioDePlantas
    @ObservationIgnored private let agora: @Sendable () -> Date
    @ObservationIgnored private let aoAcontecer: (FatoDeHoje) -> Void

    public init(plantas: any RepositorioDePlantas,
                agora: @escaping @Sendable () -> Date = { .now },
                aoAcontecer: @escaping (FatoDeHoje) -> Void) {
        self.plantas = plantas
        self.agora = agora
        self.aoAcontecer = aoAcontecer
    }

    public func carregar() async throws {
        comSede = try await plantas.todas().filter { $0.precisaDeAgua(em: agora(), calendario: .current) }
    }

    public func tocar(_ planta: Planta) { aoAcontecer(.tocouNaPlanta(planta.id)) }
}
```

As outras duas peças, pequenas:

```swift Sources/HortaDados/PlantasNaMemoria.swift
import HortaCore

public actor PlantasNaMemoria: RepositorioDePlantas {
    private let plantas: [Planta]
    public init(_ plantas: [Planta]) { self.plantas = plantas }
    public func todas() -> [Planta] { plantas }
}
```

```swift Sources/FeatureAjustes/Ajustes.swift
import HortaCore

public struct Ajustes: Sendable {
    public var lembrarAs = 8
    public init() {}
}
```

## Quem junta

No projeto de verdade, é o `App` que faz isto. No ensaio, um programa de terminal:

```swift Sources/horta/main.swift
import FeatureAjustes
import FeatureHoje
import Foundation
import HortaCore
import HortaDados

let plantas = PlantasNaMemoria([
    Planta(id: 7, nome: "Hortelã", intervaloEmDias: 1, ultimaRega: .now - 2 * 86_400),
    Planta(id: 9, nome: "Cacto", intervaloEmDias: 15, ultimaRega: .now)
])
let hoje = HojeViewModel(plantas: plantas) { fato in
    switch fato {
    case .tocouNaPlanta(let id): print("o aplicativo abre a planta", id)
    }
}
try await hoje.carregar()
print("com sede:", hoje.comSede.map(\.nome), "| lembrar às", Ajustes().lembrarAs)
hoje.tocar(hoje.comSede[0])
```

A saída de `swift run horta`:

```text
com sede: ["Hortelã"] | lembrar às 8
o aplicativo abre a planta 7
```

“Hoje” quer abrir a planta, e a tela da planta mora em outro módulo. Em vez de importar o vizinho, ela conta um **fato**, e o aplicativo decide o destino. É a mesma ideia da [navegação fora das views](/conceitos/navegacao-fora-das-views-em-swift).

E o teste só compila o que precisa: `FeatureHoje` e o centro, sem dados e sem aplicativo.

```swift Tests/FeatureHojeTests/HojeTests.swift
import FeatureHoje
import Foundation
import HortaCore
import Testing

private struct Fixas: RepositorioDePlantas {
    let lista: [Planta]
    func todas() async throws -> [Planta] { lista }
}

@MainActor
struct HojeTests {
    @Test func mostraSoQuemEstaComSede() async throws {
        let agora = Date(timeIntervalSince1970: 1_798_455_600)
        let modelo = HojeViewModel(
            plantas: Fixas(lista: [
                Planta(id: 1, nome: "Hortelã", intervaloEmDias: 1, ultimaRega: agora - 86_400),
                Planta(id: 2, nome: "Cacto", intervaloEmDias: 15, ultimaRega: agora - 86_400)
            ]),
            agora: { agora },
            aoAcontecer: { _ in }
        )
        try await modelo.carregar()
        #expect(modelo.comSede.map(\.nome) == ["Hortelã"])
    }

    @Test func contaOFatoSemDecidirODestino() {
        var fatos: [FatoDeHoje] = []
        let modelo = HojeViewModel(plantas: Fixas(lista: []), aoAcontecer: { fatos.append($0) })
        modelo.tocar(Planta(id: 7, nome: "Tomate", intervaloEmDias: 1))
        #expect(fatos == [.tocouNaPlanta(7)])
    }
}
```

## O que compila de novo

Mudamos uma coisa por vez nesse pacote e olhamos quais módulos o compilador refez:

| Mudança | Refeitos |
| --- | --- |
| Nada | Nenhum |
| O **corpo** de um método do `HojeViewModel` | Só `FeatureHoje` |
| O corpo de um método da `Planta`, no centro | Só `HortaCore` |
| Um campo **público** novo na `Planta` | **Todos** |

A última linha é a lição. Dividir em módulos não ajuda se todo dia alguém mexe na parte pública do centro.

## Quanto tempo se ganha

Para medir, geramos um projeto de 320 arquivos e 12 mil linhas de duas formas: tudo num alvo, e dividido em um centro com oito módulos de 40 arquivos.

| Mudança | Um alvo só | Nove módulos |
| --- | --- | --- |
| Corpo de um método numa tela | 3,3 s | **1,3 s** |
| Função pública nova numa tela | 3,8 s | **1,4 s** |
| Função pública nova no centro | **8,0 s** | 10,0 s |
| Campo novo no tipo que todos usam | **11,0 s** | 12,2 s |
| Tudo, do zero | 13 s | 13 s |
| Só uma funcionalidade, do zero | Não dá para separar | 3,8 s |

São medianas de cinco rodadas nas quatro primeiras linhas e de três nas outras, com `swift build -j 4`, no nosso Linux. O Xcode, num Mac, dará outros números.

Leia com cuidado, porque o resultado não é só elogio:

- **No dia a dia, o módulo ganha.** Mexer numa tela e compilar ficou mais de duas vezes mais rápido.
- **Mexer no centro ficou pior.** Cada módulo tem um custo fixo para começar, e todos recomeçam. É o preço da divisão, e a razão para o centro mudar pouco.
- **Do zero, deu empate.** Quem espera que dividir acelere a primeira compilação se decepciona.
- **O maior ganho é compilar menos.** Para um preview ou um teste de uma funcionalidade só, os 13 segundos viram menos de 4.

## Quando dividir

| Sinal | Faça |
| --- | --- |
| Até umas dez telas, uma ou duas pessoas | Pastas num alvo só |
| As regras são usadas pelo [widget](/conceitos/widgets-e-live-activities-em-swift) ou pelo relógio | Separe o **centro** primeiro |
| Preview e teste demoram porque compilam tudo | Separe a funcionalidade em que você mais mexe |
| Várias equipes se atropelando | Um módulo por equipe, com a parte pública combinada |

> [!sim] Comece pelo centro
>
> Tire do aplicativo só as regras e as portas. Já dá testes rápidos, sem simulador, e obriga o domínio a ficar limpo. As funcionalidades saem depois, uma por vez.

> [!nao] Cuidado com o módulo Comum
>
> `Common`, `Utils`, `Shared`. Todo mundo põe algo ali, todo mundo depende dele, e qualquer mudança na parte pública recompila o prédio inteiro. Dê nomes de assunto: `HortaCore`, `Botoes`, `Rede`.

> [!atencao] Um aplicativo pequeno por funcionalidade
>
> Com o módulo separado, dá para criar um alvo de aplicativo que abre **só** a tela “Hoje”, com dados de mentira. Ele compila rápido, e quem desenha a tela não precisa fazer login a cada tentativa.
