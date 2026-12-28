> [!definicao]
>
> O framework **App Intents** é um jeito de contar ao sistema **o que o seu aplicativo sabe fazer**. Você descreve ações, como “marcar rega”, e coisas, como “planta”. Com isso, a Siri, o aplicativo Atalhos, o Spotlight, os widgets e o botão de Ação conseguem pedir essas ações, mesmo com o aplicativo fechado.

> [!analogia] A lista de serviços no quarto do hotel
>
> Na mesa do quarto há uma lista: “café da manhã, ramal 5; toalhas, ramal 7”. O hóspede não conhece a cozinha, e a cozinha não vai até o quarto. A **lista** é o acordo: diz o que existe, como se chama e o que é preciso informar, como o número do quarto. Pode pedir por telefone, pela recepção ou pelo tablet: a **mesma cozinha** atende. Serviço que não está na lista ninguém pede, porque ninguém sabe que existe.

```animacao
lista-no-quarto-sw
```

## Um verbo

```swift MarcarRega.swift
import AppIntents

struct MarcarRega: AppIntent {
    static let title: LocalizedStringResource = "Marcar rega"
    static let description = IntentDescription("Anota que você regou uma planta agora.")

    @Parameter(title: "Planta") var planta: PlantaEntity
    @Dependency private var horta: Horta

    static var parameterSummary: some ParameterSummary { Summary("Regar \(\.$planta)") }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        try await horta.regar(id: planta.id)
        return .result(dialog: "Pronto. \(planta.nome) regada.")
    }
}
```

- **`title`** e **`description`** aparecem no aplicativo Atalhos. Escreva para gente.
- **`@Parameter`** é o que falta saber. Se a pessoa não disse, o sistema **pergunta**.
- **`parameterSummary`** é a frase que resume a ação na tela dos Atalhos.
- **`perform`** faz o trabalho. Repare que ele só **chama** a `Horta`: a regra é a mesma do botão da tela.
- **`dialog`** é o que a Siri fala no fim.
- **`@Dependency`** recebe o objeto que o aplicativo registrou na abertura, com `AppDependencyManager.shared.add(dependency: horta)`.

## Um substantivo

Para a Siri entender “o manjericão da varanda”, o sistema precisa saber **o que é uma planta** e **como procurar** uma:

```swift PlantaEntity.swift
import AppIntents

struct PlantaEntity: AppEntity {
    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Planta"
    static let defaultQuery = BuscaDePlantas()

    let id: Int
    @Property(title: "Nome") var nome: String
    @Property(title: "Local") var local: String

    init(id: Int, nome: String, local: String) {
        self.id = id
        self.nome = nome
        self.local = local
    }

    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(nome)", subtitle: "\(local)")
    }
}

struct BuscaDePlantas: EntityStringQuery {
    @Dependency private var horta: Horta

    func entities(for identifiers: [Int]) async throws -> [PlantaEntity] {
        try await horta.plantas(ids: identifiers).map(PlantaEntity.init)
    }

    func entities(matching string: String) async throws -> [PlantaEntity] {
        try await horta.procurar(string).map(PlantaEntity.init)
    }

    func suggestedEntities() async throws -> [PlantaEntity] {
        try await horta.comSede().map(PlantaEntity.init)
    }
}
```

`PlantaEntity` **não** é o seu modelo do banco. É a etiqueta que o sistema vê: um identificador, um nome, um lugar. O `PlantaEntity.init` do `map` é um construtor que recebe a `Planta` do aplicativo e copia os três campos.

## Procurar como gente fala

Quem fala não respeita acento nem maiúscula, e troca a ordem das palavras. A busca é lógica pura, e merece capricho:

```swift main.swift
import Foundation

struct Planta { let id: Int; let nome: String; let local: String }

let vasos = [
    Planta(id: 1, nome: "Manjericão", local: "Varanda"),
    Planta(id: 2, nome: "Manjericão roxo", local: "Cozinha"),
    Planta(id: 3, nome: "Hortelã", local: "Varanda")
]

func simples(_ texto: String) -> [String] {
    texto.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "pt_BR"))
        .split { !$0.isLetter }
        .map(String.init)
        .filter { $0.count > 2 }
}

func procurar(_ dito: String, em vasos: [Planta]) -> [Planta] {
    let pedidas = Set(simples(dito))
    let notas = vasos.map { planta in
        (planta, pedidas.intersection(simples(planta.nome + " " + planta.local)).count)
    }
    let melhor = notas.map(\.1).max() ?? 0
    return melhor == 0 ? [] : notas.filter { $0.1 == melhor }.map(\.0)
}

for dito in ["manjericao da varanda", "MANJERICÃO", "a hortela", "cacto"] {
    print(dito, "->", procurar(dito, em: vasos).map(\.id))
}
```

```text
manjericao da varanda -> [1]
MANJERICÃO -> [1, 2]
a hortela -> [3]
cacto -> []
```

O segundo caso devolve **dois** resultados, e está certo assim: o sistema mostra os dois e pergunta qual. Escolher por conta própria molharia o vaso errado.

## Sem configurar nada

Os **App Shortcuts** já vêm prontos quando o aplicativo é instalado:

```swift AtalhosDaHorta.swift
import AppIntents

struct AtalhosDaHorta: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: MarcarRega(),
            phrases: [
                "Marcar rega na \(.applicationName)",
                "Reguei \(\.$planta) na \(.applicationName)"
            ],
            shortTitle: "Marcar rega",
            systemImageName: "drop"
        )
    }
}
```

Toda frase leva `\(.applicationName)`. Escreva variações que uma pessoa diria, e não o nome da função.

Se os nomes das plantas mudarem, chame `AtalhosDaHorta.updateAppShortcutParameters()`. Sem isso, a Siri não aprende o vaso novo.

## Na frente ou por trás

| Quero | `supportedModes`, do iOS 26 em diante |
| --- | --- |
| Fazer sem abrir | `.background` |
| Abrir antes de fazer | `.foreground(.immediate)` |
| Começar sem abrir e abrir no fim | `[.background, .foreground(.deferred)]` |

A propriedade antiga, `openAppWhenRun`, ficou obsoleta no iOS 26. Se o aplicativo ainda atende o 18, mantenha as duas.

Para uma ação que só abre uma tela, use o protocolo `OpenIntent`: ele tem um `target`, a planta, e o aplicativo leva até ela pelo mesmo caminho de [navegação](/conceitos/navegacao-com-tipos-em-swift) do resto.

## A Siri que entende o contexto

A Siri nova, que a Apple chama de **Siri AI**, usa os mesmos intents e entidades. Há dois caminhos:

| Caminho | Situação em dezembro de 2026 |
| --- | --- |
| **Domínios prontos** (`@AppIntent(schema:)`): notas, lembretes, fotos, calendário e outros | Disponível para aplicativos na loja |
| **Ações próprias**, como “regar planta” | Prévia para desenvolvedores: iOS 27.3 ou posterior, só em aparelho de desenvolvimento ou no TestFlight interno |

Uma nota da horta combina com o domínio de **notas**. “Regar”, não: ela continua disponível nos Atalhos, nos widgets e nas frases que você escreveu. Forçar uma ação num domínio que não é o dela faz a Siri entender errado.

> [!sim] Comece pelos três verbos do dia
>
> Marcar rega, ver o que está com sede, abrir uma planta. Uma lista com quarenta ações some no meio das outras.

> [!nao] Confirme o que não tem volta
>
> “Apagar a horta” por voz, com a televisão ligada, dá errado. Chame `requestConfirmation` antes, ou nem ofereça essa ação.

> [!atencao] O intent pode rodar sem tela nenhuma
>
> Ele pode ser chamado com o aplicativo fechado, no meio da noite, por uma automação. Não conte com uma tela aberta nem com um valor que só a tela carrega. Se faltar algo, lance um erro com um texto que a Siri possa ler em voz alta.
