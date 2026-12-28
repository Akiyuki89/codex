> [!definicao]
>
> Um **widget** é uma vista do seu aplicativo na Tela de Início, na tela bloqueada ou no relógio. Uma **Live Activity** (Atividade ao Vivo) acompanha algo que está acontecendo agora, na tela bloqueada e na Dynamic Island. Os dois são feitos em SwiftUI, com o **WidgetKit**, e nenhum dos dois é um aplicativo pequeno rodando.

> [!analogia] A folhinha de parede de destacar
>
> A folhinha chega **impressa** no começo do ano. Cada dia já tem a sua folha: a lua, o santo, o recado. Ninguém da gráfica fica ao lado da parede esperando a meia-noite. É só destacar. Se algo muda no meio do ano, a gráfica manda um **bloco novo**. O widget trabalha assim: ele imprime as próximas horas de uma vez, e o sistema destaca.

```animacao
folhinha-de-destacar-sw
```

## Um widget é uma linha do tempo

| Peça | Papel |
| --- | --- |
| **Entrada** (`TimelineEntry`) | Uma folha: a hora e os dados daquela hora |
| **Provedor** (`TimelineProvider`) | A gráfica: monta as folhas quando o sistema pede |
| **Vista** | O desenho da folha |
| **Política** | Quando pedir o próximo bloco |

A parte que decide as folhas é lógica pura. Para a Minha Horta, queremos uma folha agora e uma em cada rega que vence hoje:

```swift main.swift
import Foundation

struct Rega { let planta: String; let hora: Date }
struct Folha: Equatable { let date: Date; let atrasadas: [String]; let proxima: String? }

func folhas(agora: Date, regas: [Rega]) -> [Folha] {
    let ordem = regas.sorted { $0.hora < $1.hora }
    let momentos = [agora] + ordem.map(\.hora).filter { $0 > agora }
    return momentos.map { momento in
        Folha(
            date: momento,
            atrasadas: ordem.filter { $0.hora <= momento }.map(\.planta),
            proxima: ordem.first { $0.hora > momento }?.planta
        )
    }
}

let sete = Date(timeIntervalSince1970: 1_798_441_200)   // 7h em UTC
let hora: TimeInterval = 3600
let regas = [
    Rega(planta: "Hortelã", hora: sete + 11 * hora),
    Rega(planta: "Manjericão", hora: sete + hora),
    Rega(planta: "Tomate", hora: sete - hora)
]
var utc = Date.FormatStyle.dateTime.hour().minute()
utc.timeZone = .gmt
utc.locale = Locale(identifier: "pt_BR")

for folha in folhas(agora: sete, regas: regas) {
    print(folha.date.formatted(utc), folha.atrasadas, "próxima:", folha.proxima ?? "nenhuma")
}
```

```text
07:00 ["Tomate"] próxima: Manjericão
08:00 ["Tomate", "Manjericão"] próxima: Hortelã
18:00 ["Tomate", "Manjericão", "Hortelã"] próxima: nenhuma
```

Três folhas cobrem o dia inteiro, e o aplicativo não precisa acordar nenhuma vez.

## Montar o widget

No Xcode, crie um alvo **Widget Extension**. Ele é um programa separado, que vai junto com o aplicativo.

```swift WidgetDaHorta.swift
import SwiftUI
import WidgetKit

struct EntradaDaHorta: TimelineEntry {
    let date: Date
    let atrasadas: [String]
}

struct ProvedorDaHorta: TimelineProvider {
    func placeholder(in context: Context) -> EntradaDaHorta {
        EntradaDaHorta(date: .now, atrasadas: ["Manjericão"])
    }

    func getSnapshot(in context: Context, completion: @escaping (EntradaDaHorta) -> Void) {
        completion(EntradaDaHorta(date: .now, atrasadas: lerAtrasadas()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<EntradaDaHorta>) -> Void) {
        let entradas = [EntradaDaHorta(date: .now, atrasadas: lerAtrasadas())]
        let amanha = Calendar.current.startOfDay(for: .now).addingTimeInterval(24 * 3600)
        completion(Timeline(entries: entradas, policy: .after(amanha)))
    }

    private func lerAtrasadas() -> [String] {
        UserDefaults(suiteName: "group.br.minhahorta")?.stringArray(forKey: "atrasadas") ?? []
    }
}

struct WidgetDaHorta: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "horta", provider: ProvedorDaHorta()) { entrada in
            VStack(alignment: .leading) {
                Label("\(entrada.atrasadas.count) para regar", systemImage: "drop.fill")
                    .font(.headline)
                ForEach(entrada.atrasadas.prefix(2), id: \.self) { Text($0).font(.caption) }
            }
            .containerBackground(.background, for: .widget)
            .widgetURL(URL(string: "https://minhahorta.example/hoje"))
        }
        .configurationDisplayName("Regas de hoje")
        .description("O que está com sede agora.")
        .supportedFamilies([.systemSmall, .accessoryRectangular])
    }
}
```

- **`placeholder`** é o desenho sem dados, enquanto o sistema prepara. Não busque nada nele.
- **`getSnapshot`** é a foto da galeria de widgets. Responda rápido, com dados reais ou de exemplo.
- **`getTimeline`** entrega as folhas. No código de verdade, elas vêm da função que fizemos acima.
- **`containerBackground`** deixa o sistema trocar o fundo onde precisa, como na tela bloqueada.
- **`widgetURL`** diz que tela abrir no toque. É um [link universal](/conceitos/links-universais-em-swift) comum.

## Os dados moram em outra casa

O widget é **outro processo**. Ele não enxerga as variáveis do aplicativo nem os arquivos dele. Os dois se encontram num **App Group**, uma pasta em comum, com nome começado em `group.`. O aplicativo grava ali e avisa:

```swift AvisarOWidget.swift
import WidgetKit

func publicar(atrasadas: [String]) {
    UserDefaults(suiteName: "group.br.minhahorta")?.set(atrasadas, forKey: "atrasadas")
    WidgetCenter.shared.reloadTimelines(ofKind: "horta")
}
```

“Meu widget não atualiza” quase sempre é um destes dois: falta o App Group num dos alvos, ou ninguém chamou `reloadTimelines`.

## O orçamento do dia

O sistema limita os pedidos de bloco novo, para poupar bateria. Num widget que a pessoa olha bastante, a Apple fala em **40 a 70** atualizações por dia. Deixe pelo menos uns **cinco minutos** entre uma folha e outra. Não gastam o orçamento os pedidos feitos com o aplicativo aberto na frente e os que vêm de um botão do próprio widget.

Para um cronômetro, não peça folha nenhuma: `Text(data, style: .timer)` conta sozinho.

## Um botão de verdade

```swift BotaoReguei.swift
import AppIntents
import SwiftUI

struct RegarPlanta: AppIntent {
    static let title: LocalizedStringResource = "Marcar rega"
    @Parameter(title: "Planta") var planta: String

    init() { }
    init(planta: String) { self.planta = planta }

    func perform() async throws -> some IntentResult {
        let caixa = UserDefaults(suiteName: "group.br.minhahorta")
        let restantes = (caixa?.stringArray(forKey: "atrasadas") ?? []).filter { $0 != planta }
        caixa?.set(restantes, forKey: "atrasadas")
        return .result()
    }
}

struct LinhaComBotao: View {
    let planta: String

    var body: some View {
        HStack {
            Text(planta)
            Spacer()
            Button(intent: RegarPlanta(planta: planta)) { Image(systemName: "checkmark") }
                .accessibilityLabel("Reguei \(planta)")
        }
    }
}
```

O toque roda o [App Intent](/conceitos/app-intents-e-siri-em-swift), sem abrir o aplicativo, e o sistema pede uma folha nova em seguida.

## Algo que está acontecendo agora

O mutirão de sábado vai regar doze vasos. Isso começa, avança e termina: é uma **Live Activity**.

```swift Mutirao.swift
import ActivityKit

struct Mutirao: ActivityAttributes {
    struct ContentState: Codable, Hashable { var regados: Int }
    let total: Int
}

@MainActor
func comecarMutirao(total: Int) throws -> Activity<Mutirao>? {
    guard ActivityAuthorizationInfo().areActivitiesEnabled else { return nil }
    let conteudo = ActivityContent(state: Mutirao.ContentState(regados: 0), staleDate: .now + 3600)
    return try Activity.request(attributes: Mutirao(total: total), content: conteudo)
}

@MainActor
func avancar(_ atividade: Activity<Mutirao>, regados: Int) async {
    let conteudo = ActivityContent(state: Mutirao.ContentState(regados: regados), staleDate: .now + 3600)
    if regados < atividade.attributes.total {
        await atividade.update(conteudo)
    } else {
        await atividade.end(conteudo, dismissalPolicy: .default)
    }
}
```

O que **não muda** fica em `ActivityAttributes`. O que muda, no `ContentState`. O desenho mora no alvo do widget:

```swift VistaDoMutirao.swift
import ActivityKit
import SwiftUI
import WidgetKit

struct AtividadeDoMutirao: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: Mutirao.self) { contexto in
            ProgressView(value: Double(contexto.state.regados), total: Double(contexto.attributes.total)) {
                Text("Mutirão: \(contexto.state.regados) de \(contexto.attributes.total) vasos")
            }
            .padding()
        } dynamicIsland: { contexto in
            DynamicIsland {
                DynamicIslandExpandedRegion(.center) {
                    Text("\(contexto.state.regados) de \(contexto.attributes.total) vasos")
                }
            } compactLeading: {
                Image(systemName: "drop.fill")
            } compactTrailing: {
                Text("\(contexto.state.regados)/\(contexto.attributes.total)")
            } minimal: {
                Image(systemName: "drop.fill")
            }
        }
    }
}
```

| Limite | Valor |
| --- | --- |
| Tempo ativa | Até 8 horas. Depois o sistema encerra |
| Na tela bloqueada, depois de encerrar | Até mais 4 horas |
| Dados, fixos e variáveis somados | 4 KB |
| Rede dentro da vista | Não tem. Quem atualiza é o aplicativo ou um [push](/conceitos/notificacoes-push-em-swift) |

Ligue também `NSSupportsLiveActivities` no `Info.plist`.

> [!sim] Um widget, uma pergunta
>
> “O que está com sede?” cabe num quadradinho. Uma lista com foto, nome, local e histórico, não. Quem quer mais toca e abre o aplicativo.

> [!nao] O widget aparece com o aparelho na mesa
>
> Qualquer pessoa ao redor vê. Marque o que é particular com `.privacySensitive()`, e o sistema esconde quando o aparelho está bloqueado.

> [!atencao] Controles na Central de Controle
>
> Desde o iOS 18, o mesmo alvo pode oferecer um botão na Central de Controle, na tela bloqueada e no botão de Ação. É um `ControlWidget`, e usa o mesmo App Intent do widget.
