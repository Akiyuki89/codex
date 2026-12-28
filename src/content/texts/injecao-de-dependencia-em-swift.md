> [!definicao]
>
> Uma **dependência** é tudo que o seu código usa e não é dele: a rede, o banco, o relógio, um gerador de números. **Injetar** é **receber** essas coisas prontas, em geral pelo `init`, em vez de criar ou buscar lá dentro. Quem usa não escolhe de onde vem. Quem monta escolhe.

> [!analogia] O cirurgião que recebe os instrumentos
>
> O cirurgião estende a mão e diz “pinça”. Ele não sai da sala para **comprar** uma pinça, nem sabe de qual armário ela veio. Quem montou a mesa foi a instrumentadora, **antes** de começar. No treino, a mesa tem um boneco e instrumentos de plástico, e o cirurgião faz **os mesmos gestos**. Se ele tivesse uma pinça costurada na manga, só daria para treinar em gente.

```animacao
mesa-de-instrumentos-sw
```

## A dependência escondida

Quantas coisas este código usa?

```swift Lembrete.swift
struct AgendarLembrete {
    func callAsFunction(planta: Planta) async throws {
        let amanha = Calendar.current.date(byAdding: .day, value: planta.dias, to: .now)!
        let aviso = Aviso(id: UUID(), texto: "Regar \(planta.nome)", quando: amanha)
        for tentativa in 1...3 {
            do { return try await API.shared.enviar(aviso) }
            catch where tentativa < 3 { try await Task.sleep(for: .seconds(tentativa * 2)) }
        }
    }
}
```

O `init` não pede nada, e mesmo assim há **cinco**: o calendário do aparelho, a hora, o gerador de identificadores, a rede e a espera. O teste não controla nenhuma. Ele depende da internet, do dia de hoje e leva seis segundos quando a rede falha.

## A versão que pede

```swift AgendarLembrete.swift
import Foundation

struct Planta: Sendable { let nome: String; let dias: Int }
struct Aviso: Equatable, Sendable { let id: UUID; let texto: String; let quando: Date }

struct SemData: Error {}

protocol EnviaAviso: Sendable { func enviar(_ aviso: Aviso) async throws }

struct AgendarLembrete: Sendable {
    let avisos: any EnviaAviso
    let calendario: Calendar
    let agora: @Sendable () -> Date
    let novoId: @Sendable () -> UUID
    let esperar: @Sendable (Duration) async throws -> Void

    func callAsFunction(planta: Planta) async throws -> Aviso {
        guard let quando = calendario.date(byAdding: .day, value: planta.dias, to: agora()) else {
            throw SemData()
        }
        let aviso = Aviso(id: novoId(), texto: "Regar \(planta.nome)", quando: quando)
        var tentativa = 1
        while true {
            do {
                try await avisos.enviar(aviso)
                return aviso
            } catch where tentativa < 3 {
                try await esperar(.seconds(tentativa * 2))
                tentativa += 1
            }
        }
    }
}
```

Agora a lista de compras está na porta. E nem tudo precisou de um protocolo: para **uma** função só, como a hora ou a espera, uma [closure](/conceitos/closures-em-swift) basta.

## O teste que não espera

```swift main.swift
struct Caiu: Error {}

actor AvisosDeMentira: EnviaAviso {
    private var falhas: Int
    private(set) var enviados: [Aviso] = []
    init(falhas: Int) { self.falhas = falhas }

    func enviar(_ aviso: Aviso) throws {
        if falhas > 0 { falhas -= 1; throw Caiu() }
        enviados.append(aviso)
    }
}

actor Relogio {
    private(set) var esperas: [Duration] = []
    func esperar(_ tempo: Duration) { esperas.append(tempo) }     // anota, e não dorme
}

var calendario = Calendar(identifier: .gregorian)
calendario.timeZone = .gmt
let avisos = AvisosDeMentira(falhas: 2)
let relogio = Relogio()

let agendar = AgendarLembrete(
    avisos: avisos,
    calendario: calendario,
    agora: { Date(timeIntervalSince1970: 1_798_416_000) },
    novoId: { UUID(uuidString: "00000000-0000-0000-0000-000000000007")! },
    esperar: { await relogio.esperar($0) }
)

let medido = try await ContinuousClock().measure {
    let aviso = try await agendar(planta: Planta(nome: "Hortelã", dias: 2))
    print(aviso.texto, "em", aviso.quando.formatted(.iso8601))
}
print("esperas pedidas:", await relogio.esperas)
print("menos de um segundo de verdade?", medido < .seconds(1))
```

```text
Regar Hortelã em 2026-12-30T00:00:00Z
esperas pedidas: [2.0 seconds, 4.0 seconds]
menos de um segundo de verdade? true
```

O código pediu para esperar 2 e depois 4 segundos, e o teste terminou na hora. Sabemos também **a data exata** e o identificador, coisas que mudariam a cada execução.

## De que jeito entregar

| Jeito | Como | Quando |
| --- | --- | --- |
| **Pelo `init`** | `RegarPlanta(plantas: repositorio)` | Quase sempre |
| **Valor padrão no `init`** | `agora: @Sendable () -> Date = { .now }` | Relógio, UUID |
| **Pelo ambiente do SwiftUI** | `.environment(\.horta, horta)` | Coisas que muitas telas usam |
| **Singleton** | `API.shared` | Evite na regra |

O valor padrão é prático e tem um risco: esquecer de trocar no teste passa despercebido. Use só para o que é inofensivo. Rede, nunca.

## Montar tudo num lugar

A montagem cabe numa `struct` comum, com uma versão para cada situação:

```swift Dependencias.swift
import Foundation

protocol RepositorioDePlantas: Sendable { func nomes() async throws -> [String] }

struct NoServidor: RepositorioDePlantas {
    let endereco: URL
    func nomes() async throws -> [String] { ["buscaria em \(endereco.host() ?? "")"] }
}
struct DeExemplo: RepositorioDePlantas {
    func nomes() async throws -> [String] { ["Hortelã", "Tomate"] }
}

struct Dependencias: Sendable {
    let plantas: any RepositorioDePlantas
    let agora: @Sendable () -> Date

    static func doAplicativo(api: URL) -> Dependencias {
        Dependencias(plantas: NoServidor(endereco: api), agora: { .now })
    }

    static let deExemplo = Dependencias(
        plantas: DeExemplo(),
        agora: { Date(timeIntervalSince1970: 1_798_416_000) }
    )
}
```

```swift main.swift
for (nome, montagem) in [
    ("aplicativo", Dependencias.doAplicativo(api: URL(string: "https://api.minhahorta.example")!)),
    ("preview", Dependencias.deExemplo)
] {
    print(nome, "->", try await montagem.plantas.nomes())
}
```

```text
aplicativo -> ["buscaria em api.minhahorta.example"]
preview -> ["Hortelã", "Tomate"]
```

Na abertura, o `App` escolhe a montagem e a entrega. Para as telas de baixo, o [ambiente](/conceitos/observable-e-environment-em-swift) serve bem:

```swift MinhaHortaApp.swift
import SwiftUI

extension EnvironmentValues {
    @Entry var dependencias = Dependencias.deExemplo
}

@main
struct MinhaHortaApp: App {
    private let dependencias = Dependencias.doAplicativo(api: URL(string: "https://api.minhahorta.example")!)

    var body: some Scene {
        WindowGroup {
            TelaPrincipal()
                .environment(\.dependencias, dependencias)
        }
    }
}

#Preview {
    TelaPrincipal()      // usa o valor padrão, de exemplo
}
```

O valor padrão do `@Entry` é o **de exemplo**, e não o real. Assim, um [preview](/conceitos/previews-em-swift) esquecido mostra a hortelã de mentira, e não chama o servidor.

## Quanto tempo cada coisa vive

| Vive durante | Exemplo | Quem guarda |
| --- | --- | --- |
| O aplicativo inteiro | Banco, cliente da rede | O `App` |
| A conta logada | Repositório com o token da pessoa | Um objeto criado na entrada e **descartado** na saída |
| Uma tela | View model | O `@State` da tela |

A linha do meio é a que mais dá defeito. Se o repositório da Ana vive o aplicativo inteiro, o Beto entra depois dela e vê as plantas dela.

## E as bibliotecas?

Existem várias, como a `swift-dependencies` e a `Factory`. Elas ajudam quando a lista de dependências passa por dez telas até chegar em quem usa. Comece sem: um `init` é conferido pelo **compilador**, e um registro que resolve em execução pode falhar com o aplicativo aberto.

> [!sim] Leia o init como um rótulo
>
> Se ele pede oito coisas, o tipo faz oito coisas. A injeção não cria o problema: ela **mostra** um que já existia. Divida o tipo.

> [!nao] O singleton volta disfarçado
>
> `Container.shared.resolve(API.self)` no meio da regra é o `API.shared` com outro nome. A dependência continua escondida, e agora o erro só aparece em execução.

> [!atencao] O dia de hoje é uma dependência
>
> Um teste que passa em dezembro e falha em fevereiro tem um `Date.now` lá dentro. Procure por `.now`, `Date()`, `UUID()` e `.random` no domínio: cada um é uma entrada que deveria vir de fora.
