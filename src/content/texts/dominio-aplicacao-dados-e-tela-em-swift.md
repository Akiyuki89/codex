> [!definicao]
>
> Nesta trilha, o aplicativo tem quatro camadas. O **domínio** guarda as regras do assunto. A **aplicação** guarda as tarefas que a pessoa pode fazer. Os **dados** falam com a rede, o banco e os arquivos. A **tela** mostra e recebe toques. Uma pequena parte extra, a **raiz de composição**, cria tudo e liga uma peça na outra.

> [!analogia] A redação de um jornal
>
> O **manual de redação** diz o que é verdade no jornal: nome se escreve completo, número se confere. Ele não muda com a manchete. O **editor** coordena cada matéria: pede, confere, publica. Os **repórteres** vão à rua buscar a informação e sabem onde ela está. A **diagramação** põe tudo bonito na página. O diagramador não liga para a fonte, e o repórter não escolhe a letra. E, na primeira semana, alguém **contratou** essa gente toda e apresentou uns aos outros.

```animacao
redacao-do-jornal-sw
```

## O mapa

```arvore
MinhaHorta
├── Dominio                       # regras do assunto
│   ├── Planta.swift
│   └── RepositorioDePlantas.swift
├── Aplicacao                     # tarefas da pessoa
│   └── RegarPlanta.swift
├── Dados                         # rede, banco e arquivos
│   └── PlantasEmArquivo.swift
├── Tela                          # SwiftUI
│   ├── HojeViewModel.swift
│   └── TelaDeHoje.swift
└── App                           # raiz de composição
    └── MinhaHortaApp.swift
```

| Camada | Pergunta que responde | Pode importar |
| --- | --- | --- |
| Domínio | O que é verdade? | Só `Foundation` |
| Aplicação | O que a pessoa quer fazer? | Domínio |
| Dados | De onde vem, onde fica? | Domínio, rede, banco |
| Tela | O que aparece? | Aplicação, domínio, SwiftUI |
| App | Quem é quem? | Todas |

Vamos acompanhar **um** pedido, “reguei a hortelã”, por todas elas. O código abaixo é um programa só, dividido em arquivos.

## Domínio

```swift Dominio/Planta.swift
import Foundation

struct Planta: Identifiable, Equatable, Sendable {
    let id: Int
    var nome: String
    var intervaloEmDias: Int
    private(set) var ultimaRega: Date?

    init(id: Int, nome: String, intervaloEmDias: Int, ultimaRega: Date? = nil) {
        self.id = id
        self.nome = nome
        self.intervaloEmDias = intervaloEmDias
        self.ultimaRega = ultimaRega
    }

    func precisaDeAgua(em agora: Date, calendario: Calendar) -> Bool {
        guard let ultimaRega else { return true }
        let inicio = calendario.startOfDay(for: ultimaRega)
        let fim = calendario.startOfDay(for: agora)
        return (calendario.dateComponents([.day], from: inicio, to: fim).day ?? 0) >= intervaloEmDias
    }

    mutating func regar(em momento: Date) { ultimaRega = momento }
}
```

Nada aqui sabe o que é iPhone, JSON ou botão. Se a horta virasse um caderno de papel, estas regras continuariam valendo.

O domínio também diz **do que precisa**, sem dizer como:

```swift Dominio/RepositorioDePlantas.swift
protocol RepositorioDePlantas: Sendable {
    func todas() async throws -> [Planta]
    func guardar(_ planta: Planta) async throws
}
```

Um **repositório** é um lugar de onde saem e para onde voltam objetos do domínio. Este [protocolo](/conceitos/protocolos-como-portas-em-swift) é o pedido. Quem atende mora na camada de dados.

## Aplicação

```swift Aplicacao/RegarPlanta.swift
enum ErroDeRega: Error, Equatable { case plantaNaoEncontrada }

struct RegarPlanta: Sendable {
    let plantas: any RepositorioDePlantas
    let agora: @Sendable () -> Date

    func callAsFunction(id: Int) async throws -> Planta {
        guard var planta = try await plantas.todas().first(where: { $0.id == id }) else {
            throw ErroDeRega.plantaNaoEncontrada
        }
        planta.regar(em: agora())
        try await plantas.guardar(planta)
        return planta
    }
}
```

Isto é um [caso de uso](/conceitos/entidades-e-casos-de-uso-em-swift): achar, aplicar a regra, guardar. Ele lê como uma receita. `callAsFunction` é um nome especial do Swift, que permite usar o objeto como função: `regar(id: 7)`.

## Dados

```swift Dados/PlantasEmArquivo.swift
private struct Registro: Codable {
    let id: Int
    let nome: String
    let dias: Int
    let rega: Date?
}

actor PlantasEmArquivo: RepositorioDePlantas {
    private let arquivo: URL

    init(arquivo: URL) { self.arquivo = arquivo }

    func todas() throws -> [Planta] {
        guard let dados = try? Data(contentsOf: arquivo) else { return [] }
        return try JSONDecoder().decode([Registro].self, from: dados).map {
            Planta(id: $0.id, nome: $0.nome, intervaloEmDias: $0.dias, ultimaRega: $0.rega)
        }
    }

    func guardar(_ planta: Planta) throws {
        var lista = try todas().filter { $0.id != planta.id }
        lista.append(planta)
        let registros = lista.sorted { $0.id < $1.id }.map {
            Registro(id: $0.id, nome: $0.nome, dias: $0.intervaloEmDias, rega: $0.ultimaRega)
        }
        try JSONEncoder().encode(registros).write(to: arquivo, options: .atomic)
    }
}
```

O formato do arquivo, com `dias` e `rega`, é um `Registro` **privado**. Ninguém de fora sabe que ele existe. No dia em que o arquivo virar [SQLite](/conceitos/sqlite-com-grdb-em-swift), só esta pasta muda.

## Tela

O **view model** é a parte da tela que se testa: ele guarda o que mostrar e traduz toques em pedidos.

```swift Tela/HojeViewModel.swift
import Observation

@MainActor
@Observable
final class HojeViewModel {
    private(set) var comSede: [Planta] = []
    private(set) var aviso: String?

    private let plantas: any RepositorioDePlantas
    private let regarPlanta: RegarPlanta
    private let agora: @Sendable () -> Date

    init(plantas: any RepositorioDePlantas, regar: RegarPlanta, agora: @escaping @Sendable () -> Date) {
        self.plantas = plantas
        self.regarPlanta = regar
        self.agora = agora
    }

    func carregar() async {
        do {
            comSede = try await plantas.todas().filter { $0.precisaDeAgua(em: agora(), calendario: .current) }
            aviso = nil
        } catch {
            aviso = "Não deu para abrir a sua horta."
        }
    }

    func regar(_ id: Int) async {
        do {
            _ = try await regarPlanta(id: id)
            await carregar()
        } catch {
            aviso = "A rega não foi guardada. Tente de novo."
        }
    }
}
```

```swift Tela/TelaDeHoje.swift
import SwiftUI

struct TelaDeHoje: View {
    let modelo: HojeViewModel

    var body: some View {
        List(modelo.comSede) { planta in
            Button(planta.nome, systemImage: "drop") { Task { await modelo.regar(planta.id) } }
        }
        .overlay {
            if modelo.comSede.isEmpty { ContentUnavailableView("Tudo regado", systemImage: "leaf") }
        }
        .safeAreaInset(edge: .bottom) { if let aviso = modelo.aviso { Text(aviso).padding() } }
        .task { await modelo.carregar() }
    }
}
```

## Juntar as peças

A **raiz de composição** é o único lugar que conhece todo mundo. No aplicativo, ela fica no `App`. Aqui, um programa de terminal faz o mesmo papel, e por isso conseguimos rodar as quatro camadas, menos o desenho:

```swift main.swift
let arquivo = URL.temporaryDirectory.appending(path: "horta-\(UUID()).json")
let repositorio = PlantasEmArquivo(arquivo: arquivo)
let agora: @Sendable () -> Date = { Date(timeIntervalSince1970: 1_798_455_600) }   // 28/12/2026, 8h

let modelo = HojeViewModel(
    plantas: repositorio,
    regar: RegarPlanta(plantas: repositorio, agora: agora),
    agora: agora
)

let anteontem = agora() - 2 * 86_400
try await repositorio.guardar(Planta(id: 7, nome: "Hortelã", intervaloEmDias: 1, ultimaRega: anteontem))
try await repositorio.guardar(Planta(id: 9, nome: "Cacto", intervaloEmDias: 15, ultimaRega: anteontem))
try await repositorio.guardar(Planta(id: 12, nome: "Tomate", intervaloEmDias: 1))

await modelo.carregar()
print("com sede:", modelo.comSede.map(\.nome))
await modelo.regar(7)
print("depois de regar:", modelo.comSede.map(\.nome))
await modelo.regar(99)
print("aviso:", modelo.aviso ?? "nenhum")

let outraAbertura = PlantasEmArquivo(arquivo: arquivo)
print("no arquivo:", try await outraAbertura.todas().filter { $0.ultimaRega == agora() }.map(\.nome))
```

```text
com sede: ["Hortelã", "Tomate"]
depois de regar: ["Tomate"]
aviso: A rega não foi guardada. Tente de novo.
no arquivo: ["Hortelã"]
```

O cacto não aparece porque só pede água a cada 15 dias. A planta 99 não existe, e o erro virou uma frase. E a última linha abre o arquivo de novo, como faria uma segunda abertura do aplicativo: a rega está lá.

No aplicativo de verdade, a mesma montagem fica assim:

```swift App/MinhaHortaApp.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    @State private var modelo: HojeViewModel

    init() {
        let repositorio = PlantasEmArquivo(arquivo: .documentsDirectory.appending(path: "horta.json"))
        _modelo = State(initialValue: HojeViewModel(
            plantas: repositorio,
            regar: RegarPlanta(plantas: repositorio, agora: { .now }),
            agora: { .now }
        ))
    }

    var body: some Scene {
        WindowGroup { TelaDeHoje(modelo: modelo) }
    }
}
```

## Onde ponho isto?

| Dúvida | Camada | Por quê |
| --- | --- | --- |
| “Regar duas vezes no mesmo dia conta uma” | Domínio | É verdade sem aplicativo |
| “Depois de regar, agendar o lembrete” | Aplicação | É uma sequência de passos |
| “Tentar de novo se a rede cair” | Dados | É detalhe de como buscar |
| “Mostrar ‘há 2 dias’ em vez da data” | Tela | É jeito de mostrar |
| “A chave da API” | App | É configuração |

> [!sim] Escreva a frase sem falar de tecnologia
>
> Se a regra cabe numa conversa com a sua avó, como “planta sem rega anotada está com sede”, ela é do domínio. Se a frase precisa de “JSON”, “banco” ou “botão”, não é.

> [!nao] Quatro camadas não são quatro projetos
>
> Pastas bastam para começar. Os [pacotes](/conceitos/pacotes-por-funcionalidade-em-swift) entram quando o tempo de compilar ou o tamanho da equipe pedir.

> [!atencao] Quando o caso de uso não faz nada
>
> Um tipo que só repassa `repositorio.todas()` é um corredor vazio. Deixe a tela pedir direto ao repositório, como fez o `carregar()` acima, e crie o caso de uso quando houver um segundo passo.
