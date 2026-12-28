> [!definicao]
>
> **SwiftData** é a biblioteca da Apple para guardar os dados do aplicativo em um **banco no aparelho**. Você marca uma [classe](/conceitos/classes-em-swift) com `@Model` e a usa como qualquer outra. Ela existe desde o iOS 17.

> [!analogia] A arquivista que anota tudo sozinha
>
> Você trabalha com as fichas em cima da mesa: escreve, risca, joga uma fora. A arquivista **observa**. De tempos em tempos, sem você pedir, ela leva ao armário tudo o que mudou. Quando você diz “quero as fichas de sol, em ordem alfabética”, ela traz. E, se chega uma ficha nova que combina, ela a **põe na pilha** sem ninguém chamar.

```animacao
arquivista-na-mesa-sw
```

## A ficha

```swift Planta.swift
import Foundation
import SwiftData

@Model
final class Planta {
    var nome: String
    var regasPorSemana: Int
    var plantadaEm: Date
    @Attribute(.externalStorage) var foto: Data?

    init(nome: String, regasPorSemana: Int = 3, plantadaEm: Date = .now) {
        self.nome = nome
        self.regasPorSemana = regasPorSemana
        self.plantadaEm = plantadaEm
    }
}
```

`@Model` é uma [macro](/conceitos/macros-em-swift): ela escreve o código que lê, grava e avisa. A classe também vira [observável](/conceitos/observable-e-environment-em-swift), e a tela que mostra `nome` se redesenha quando ele muda.

- São aceitos textos, números, datas, `Data`, e enums e structs que sigam [`Codable`](/conceitos/codable-em-swift).
- **`.externalStorage`** guarda a foto em um arquivo **ao lado** do banco. Dentro dele, ela deixaria cada busca mais pesada.
- **`@Transient`** marca o que não deve ser gravado.

## O armário e a mesa

```swift HortaApp.swift
import SwiftUI
import SwiftData

@main
struct HortaApp: App {
    var body: some Scene {
        WindowGroup { TelaDaHorta() }
            .modelContainer(for: Planta.self)
    }
}
```

| Peça | É | Quantos |
| --- | --- | --- |
| `ModelContainer` | O **armário**: o arquivo e o desenho das fichas | Um, em geral |
| `ModelContext` | A **mesa**: o que está aberto e mudou | Um principal, e outros para trabalhos à parte |

Uma linha cria o armário e põe uma mesa no ambiente de todas as telas.

## Ver, criar, mudar e apagar

```swift TelaDaHorta.swift
struct TelaDaHorta: View {
    @Environment(\.modelContext) private var contexto
    @Query(sort: \Planta.nome) private var plantas: [Planta]

    var body: some View {
        List {
            ForEach(plantas) { planta in
                LinhaDaPlanta(planta: planta)
            }
            .onDelete { posicoes in
                for posicao in posicoes { contexto.delete(plantas[posicao]) }
            }
        }
        .toolbar {
            Button("Nova", systemImage: "plus") {
                contexto.insert(Planta(nome: "Salsa"))
            }
        }
    }
}

struct LinhaDaPlanta: View {
    @Bindable var planta: Planta
    var body: some View {
        Stepper("\(planta.nome): \(planta.regasPorSemana) por semana",
                value: $planta.regasPorSemana, in: 1...14)
    }
}
```

Não há função “atualizar a lista”. O **`@Query`** acompanha o banco: inseriu, a linha aparece. O `Stepper` muda a propriedade do objeto, e isso **já é** a alteração. Não há um “salvar esta planta”.

## Quando é gravado

O contexto principal tem o **salvamento automático** ligado. Ele grava em certos momentos, como na mudança de fase do aplicativo, e não a cada tecla. Para uma operação que precisa estar no disco **agora**, diga:

```swift Importar.swift
try contexto.transaction {
    for linha in linhas {
        contexto.insert(Planta(nome: linha.nome, regasPorSemana: linha.regas))
    }
}
```

`transaction` roda o bloco e grava no fim. Fora dela, `try contexto.save()` faz o mesmo com o que estiver pendente.

## Fora da tela principal

Importar 5.000 plantas na [thread principal](/conceitos/mainactor-em-swift) congela a tela. Um **`@ModelActor`** é um [`actor`](/conceitos/actors-em-swift) com a **sua própria mesa**:

```swift Importador.swift
@ModelActor
actor Importador {
    func importar(_ linhas: [LinhaDoArquivo]) throws -> Int {
        for linha in linhas {
            modelContext.insert(Planta(nome: linha.nome, regasPorSemana: linha.regas))
        }
        try modelContext.save()
        return linhas.count
    }

    func arquivar(_ id: PersistentIdentifier) throws {
        guard let planta = self[id, as: Planta.self] else { return }
        planta.regasPorSemana = 1
        try modelContext.save()
    }
}
```

```swift Uso.swift
let importador = Importador(modelContainer: contexto.container)
let quantas = try await importador.importar(linhas)
try await importador.arquivar(planta.persistentModelID)
```

Repare no `arquivar`. A planta **não atravessa** de uma mesa para a outra: um `@Model` não é [`Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6), e o compilador recusa. O que viaja é o **`persistentModelID`**, o número da ficha. Do outro lado, o ator pega a ficha na mesa dele.

## Previews e testes sem sujar nada

```swift Preview.swift
#Preview {
    let ajustes = ModelConfiguration(isStoredInMemoryOnly: true)
    let armario = try! ModelContainer(for: Planta.self, configurations: ajustes)
    armario.mainContext.insert(Planta(nome: "Alecrim", regasPorSemana: 2))
    return TelaDaHorta().modelContainer(armario)
}
```

O armário fica só na memória e some no fim. Nos testes, use o mesmo arranjo: cada um com o seu.

## SwiftData ou outro?

| Se você | Considere |
| --- | --- |
| Começa um aplicativo em SwiftUI | SwiftData |
| Tem um projeto antigo em Core Data | [Os dois juntos](/conceitos/core-data-em-swift) |
| Quer escrever SQL e controlar cada consulta | [GRDB](/conceitos/sqlite-com-grdb-em-swift) |
| Guarda três ajustes | [`UserDefaults`](/conceitos/userdefaults-em-swift) |

> [!sim] Dê um valor padrão a cada campo novo
>
> Um campo opcional ou com valor padrão entra no banco antigo sem susto. Sem nenhum dos dois, o aplicativo atualizado pode não conseguir abrir os dados. Veja [Migrações](/conceitos/migracoes-do-swiftdata).

> [!nao] Não espalhe @Query por toda parte
>
> Ele só funciona dentro de views, e amarra a tela ao banco. Em telas simples, é ótimo. Quando há regra de negócio no meio, busque em um [repositório](/conceitos/repositorios-rede-banco-e-cache-em-swift). No iOS 27, o `ResultsObserver` faz o papel do `@Query` **fora** das views.

> [!atencao] Apagar um objeto que a tela ainda mostra
>
> Depois de `delete` e `save`, ler uma propriedade do objeto apagado pode derrubar o aplicativo. Feche a tela de detalhe **antes** de apagar, ou volte à lista e apague de lá.
