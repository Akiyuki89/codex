> [!definicao]
>
> O **carteiro** leva as páginas novas da pessoa e traz as dos outros. Ele trabalha no pior lugar do sistema: a rede do celular, que cai no meio, demora e às vezes entrega sem avisar. A regra dele é uma só: **na dúvida, repita**. Para isso ser seguro, repetir não pode estragar nada.

> [!analogia] Os pombos-correio
>
> O general manda um pombo com a mensagem **número 12**. O pombo volta sem resposta. Chegou? Ninguém sabe. Então ele manda **outro pombo** com a mesma mensagem 12. Do outro lado, quem já tem a 12 joga a segunda fora. E quem recebe a 14 sem ter visto a 13 sabe **exatamente** o que falta. O número faz todo o trabalho, e o pombo pode ser distraído.

```animacao
pombos-numerados-sw
```

## A viagem

```swift Sources/Aplicacao/Carteiro.swift
import Dominio
import Foundation

public struct Passada: Equatable, Sendable {
    public var enviadas = 0
    public var recebidas = 0
    public var recusadas = 0
    public init() {}
}

/// Leva e traz. Pode ser chamado a qualquer hora, por qualquer motivo.
public actor Carteiro {
    private let caderno: Caderno
    private let correio: any Correio
    private let cofre: any Cofre
    private var emCurso: Task<Passada, any Error>?

    public init(caderno: Caderno, correio: any Correio, cofre: any Cofre) {
        (self.caderno, self.correio, self.cofre) = (caderno, correio, cofre)
    }

    /// Dois chamados ao mesmo tempo dividem a mesma viagem.
    public func passar() async throws -> Passada {
        if let emCurso { return try await emCurso.value }
        let viagem = Task { try await viajar() }
        emCurso = viagem
        defer { emCurso = nil }
        return try await viagem.value
    }

    private func viajar() async throws -> Passada {
        var passada = Passada()
        try await olharQuadro()
        guard cofre.pronto else { return passada }            // sem chave, ler agora seria pular cartas para sempre
        while let lote = try await caderno.porEnviar(limite: 100) {
            try await correio.enviar(try cofre.fechar(lote))
            try await caderno.enviado(lote)                   // se cair antes disto, a carta vai de novo: não faz mal
            passada.enviadas += lote.paginas.count
        }
        while true {
            let malote = try await correio.cartas(depoisDe: await caderno.cursor, limite: 200)
            guard let ultima = malote.last else { return passada }
            var abertas = await abrir(malote)
            if abertas.contains(where: { $0 == .failure(.quadroNovo) }) {   // alguém entrou ou saiu agora há pouco
                try await olharQuadro()
                abertas = await abrir(malote)
            }
            let paginas = abertas.flatMap { (try? $0.get())?.paginas ?? [] }
            passada.recebidas += paginas.count
            passada.recusadas += abertas.count { (try? $0.get()) == nil }
            try await caderno.receber(paginas, cursor: ultima.posicao)
        }
    }

    /// Um quadro que a zeladora não assinou é ignorado: a vila continua com o que tem.
    private func olharQuadro() async throws {
        if let dados = try await correio.quadro(), let quadro = try? cofre.trocar(quadro: dados) {
            try await caderno.adotar(quadro, dados: dados)
        }
    }

    /// Conferir assinatura é conta de processador: reparte em fatias, e devolve na mesma ordem.
    private func abrir(_ malote: [Entregue]) async -> [Result<Lote, FalhaDaCarta>] {
        let cofre = cofre, fatia = 25
        return await withTaskGroup(of: (Int, [Result<Lote, FalhaDaCarta>]).self) { grupo in
            for inicio in stride(from: 0, to: malote.count, by: fatia) {
                let cartas = malote[inicio..<min(inicio + fatia, malote.count)]
                grupo.addTask {
                    (inicio, cartas.map { e in Result { () throws(FalhaDaCarta) in try cofre.abrir(e.carta) } })
                }
            }
            var fatias: [Int: [Result<Lote, FalhaDaCarta>]] = [:]
            for await (inicio, abertas) in grupo { fatias[inicio] = abertas }
            return fatias.keys.sorted().flatMap { fatias[$0]! }
        }
    }
}
```

O que olhar:

- **`emCurso`** guarda a viagem em andamento. A pessoa puxou a lista para atualizar enquanto uma rega disparava outra viagem? As duas esperam a mesma. Sem isso, cada carta sairia duas vezes.
- **Enviar, e depois marcar como enviado.** Se o aplicativo morrer entre as duas linhas, a carta vai de novo, e o número da página a descarta do outro lado. Na ordem contrária, ela **nunca** iria.
- **Cem páginas por carta.** Quem ficou uma semana sem sinal manda poucas cartas. O tamanho saiu de uma [medição](/conceitos/horta-da-vila-com-swift-desempenho-e-entrega).
- **Fatias de 25** repartem a conferência das assinaturas entre os núcleos do processador, com um [TaskGroup](/conceitos/async-let-e-taskgroup-em-swift). Os grupos terminam fora de ordem, e por isso cada fatia leva o seu número de início.
- **Carta inválida não para a fila.** É contada em `recusadas`, e a viagem segue. Senão, uma carta estragada travaria a vila inteira.

## A rede

```swift Sources/Infra/CorreioHTTP.swift
import Aplicacao
import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

public struct RecusaDoServidor: Error, Equatable { public let codigo: Int }

public struct CorreioHTTP: Correio {
    private let convite: Convite
    private let sessao: URLSession

    public init(convite: Convite) {
        let config = URLSessionConfiguration.ephemeral         // nada de cache nem cookie no disco
        config.timeoutIntervalForRequest = 15
        config.timeoutIntervalForResource = 60
        (self.convite, sessao) = (convite, URLSession(configuration: config))
    }

    public func quadro() async throws -> Data? {
        do { return try await pedir("GET", "quadro") } catch let r as RecusaDoServidor where r.codigo == 404 { return nil }
    }
    public func publicar(quadro: Data) async throws { _ = try await pedir("PUT", "quadro", corpo: quadro) }
    public func enviar(_ carta: Data) async throws { _ = try await pedir("POST", "cartas", corpo: carta) }
    public func cartas(depoisDe posicao: Int, limite: Int) async throws -> [Entregue] {
        try JSONDecoder().decode([Entregue].self, from: await pedir("GET", "cartas?depois=\(posicao)&limite=\(limite)"))
    }

    private func pedir(_ metodo: String, _ caminho: String, corpo: Data? = nil) async throws -> Data {
        var pedido = URLRequest(url: URL(string: "\(convite.endereco.absoluteString)/vilas/\(convite.vila)/\(caminho)")!)
        pedido.httpMethod = metodo
        pedido.httpBody = corpo
        pedido.setValue("Bearer \(convite.senha)", forHTTPHeaderField: "Authorization")
        let (dados, resposta) = try await sessao.data(for: pedido)
        let codigo = (resposta as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(codigo) else { throw RecusaDoServidor(codigo: codigo) }
        return dados
    }
}
```

`ephemeral` não guarda [cache nem cookie](/conceitos/cache-http-e-de-imagens-em-swift) no disco. O 404 do quadro não é falha: quer dizer que a vila ainda não foi fundada.

Repare no que **não** há aqui: nova tentativa automática. Quem repete é a próxima viagem. A pessoa abre o aplicativo, rega, puxa a lista, e qualquer um desses gestos chama o carteiro.

## A caixa postal

O servidor também é Swift. Ele não importa nenhum módulo do aplicativo, e por isso nem teria como ler uma carta:

```swift Sources/servidor/Caixa.swift
#if canImport(CryptoKit)
import CryptoKit
#else
import Crypto
#endif
import Foundation
import GRDB

struct Entregue: Encodable, Sendable { let posicao: Int; let carta: Data }

/// Guarda bytes e devolve bytes. Não sabe o que é uma planta.
struct Caixa: Sendable {
    private let banco: DatabaseQueue

    init(arquivo: String) throws {
        banco = try DatabaseQueue(path: arquivo)
        try banco.write { try $0.execute(sql: """
            CREATE TABLE IF NOT EXISTS vila (id TEXT PRIMARY KEY, resumo BLOB NOT NULL, quadro BLOB NOT NULL);
            CREATE TABLE IF NOT EXISTS carta (
                posicao INTEGER PRIMARY KEY AUTOINCREMENT, vila TEXT NOT NULL, dados BLOB NOT NULL
            );
            CREATE INDEX IF NOT EXISTS cartaPorVila ON carta (vila, posicao);
            """) }
    }

    /// Só o resumo da senha fica guardado. `nil` quer dizer que a vila ainda não existe.
    func confere(_ vila: String, senha: String) throws -> Bool? {
        let resumo = try banco.read { try Data.fetchOne($0, sql: "SELECT resumo FROM vila WHERE id = ?", arguments: [vila]) }
        return resumo.map { SHA256.hash(data: Data(senha.utf8)) == $0 }        // compara em tempo constante
    }
    func publicar(_ quadro: Data, vila: String, senha: String) throws {
        try banco.write { try $0.execute(sql: """
            INSERT INTO vila VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET quadro = excluded.quadro
            """, arguments: [vila, Data(SHA256.hash(data: Data(senha.utf8))), quadro]) }
    }
    func quadro(_ vila: String) throws -> Data? {
        try banco.read { try Data.fetchOne($0, sql: "SELECT quadro FROM vila WHERE id = ?", arguments: [vila]) }
    }
    func guardar(_ carta: Data, vila: String) throws {
        try banco.write { try $0.execute(sql: "INSERT INTO carta (vila, dados) VALUES (?, ?)", arguments: [vila, carta]) }
    }
    func cartas(_ vila: String, depois: Int, limite: Int) throws -> [Entregue] {
        try banco.read { db in
            try Row.fetchAll(db, sql: """
                SELECT posicao, dados FROM carta WHERE vila = ? AND posicao > ? ORDER BY posicao LIMIT ?
                """, arguments: [vila, depois, min(max(limite, 1), 200)])
                .map { Entregue(posicao: $0[0], carta: $0[1]) }
        }
    }
}
```

`AUTOINCREMENT` garante que a posição só cresce, mesmo depois de apagar. O cursor dos celulares depende disso.

A porta de entrada usa o [SwiftNIO](https://github.com/apple/swift-nio), a biblioteca de rede da Apple para servidores:

```swift Sources/servidor/main.swift
import Foundation
import NIOCore
import NIOHTTP1
import NIOPosix

typealias Canal = NIOAsyncChannel<HTTPServerRequestPart, HTTPServerResponsePart>
struct Resposta { var codigo: HTTPResponseStatus; var corpo = Data() }

let maiorCorpo = 2 * 1024 * 1024                              // cem recados do maior tamanho cabem com folga
let caixa = try Caixa(arquivo: ProcessInfo.processInfo.environment["CAIXA"] ?? "caixa.sqlite")
let porta = Int(ProcessInfo.processInfo.environment["PORTA"] ?? "") ?? 30_610

@Sendable func atender(_ pedido: HTTPRequestHead, _ corpo: Data) -> Resposta {
    let partes = URLComponents(string: pedido.uri)
    let caminho = (partes?.path ?? "").split(separator: "/").map(String.init)
    guard caminho.count == 3, caminho[0] == "vilas", (8...64).contains(caminho[1].count),
          let senha = pedido.headers.first(name: "authorization")?.split(separator: " ").last.map(String.init),
          senha.count >= 32
    else { return Resposta(codigo: .badRequest) }
    let vila = caminho[1]
    func numero(_ nome: String) -> Int { partes?.queryItems?.first { $0.name == nome }?.value.flatMap { Int($0) } ?? 0 }

    do {
        let confere = try caixa.confere(vila, senha: senha)
        switch (pedido.method, caminho[2], confere) {
        case (_, _, false?): return Resposta(codigo: .unauthorized)
        case (.PUT, "quadro", _): try caixa.publicar(corpo, vila: vila, senha: senha); return Resposta(codigo: .noContent)
        case (_, _, nil): return Resposta(codigo: .notFound)
        case (.GET, "quadro", _): return Resposta(codigo: .ok, corpo: try caixa.quadro(vila) ?? Data())
        case (.POST, "cartas", _): try caixa.guardar(corpo, vila: vila); return Resposta(codigo: .noContent)
        case (.GET, "cartas", _):
            let malote = try caixa.cartas(vila, depois: numero("depois"), limite: numero("limite"))
            return Resposta(codigo: .ok, corpo: try JSONEncoder().encode(malote))
        default: return Resposta(codigo: .notFound)
        }
    } catch {
        print("falha:", error)                                 // sem vila, sem senha, sem corpo
        return Resposta(codigo: .internalServerError)
    }
}

@Sendable func conversar(_ canal: Canal) async throws {
    try await canal.executeThenClose { entrada, saida in
        var cabeca: HTTPRequestHead?
        var corpo = ByteBuffer()
        for try await parte in entrada {
            switch parte {
            case .head(let h): (cabeca, corpo) = (h, ByteBuffer())
            case .body(var pedaco):
                corpo.writeBuffer(&pedaco)
                if corpo.readableBytes > maiorCorpo { return }  // corta a conversa: não guarda o que não cabe
            case .end:
                guard let h = cabeca else { return }
                let r = atender(h, Data(corpo.readableBytesView))
                let cabecalho: HTTPHeaders = ["content-length": "\(r.corpo.count)",
                                              "content-type": "application/octet-stream"]
                try await saida.write(.head(HTTPResponseHead(version: h.version, status: r.codigo, headers: cabecalho)))
                try await saida.write(.body(.byteBuffer(ByteBuffer(bytes: r.corpo))))
                try await saida.write(.end(nil))
                if !h.isKeepAlive { return }
            }
        }
    }
}

let servidor = try await ServerBootstrap(group: MultiThreadedEventLoopGroup.singleton)
    .serverChannelOption(.socketOption(.so_reuseaddr), value: 1)
    .bind(host: "127.0.0.1", port: porta) { canal in
        canal.eventLoop.makeCompletedFuture {
            try canal.pipeline.syncOperations.configureHTTPServerPipeline()
            return try Canal(wrappingChannelSynchronously: canal)
        }
    }
print("caixa postal em http://127.0.0.1:\(porta)")
try await withThrowingDiscardingTaskGroup { grupo in
    try await servidor.executeThenClose { clientes in
        for try await cliente in clientes {
            grupo.addTask { try? await conversar(cliente) }     // a queda de um não derruba os outros
        }
    }
}
```

O que olhar:

- **Uma tarefa por conversa.** O `DiscardingTaskGroup` solta cada uma quando termina, sem acumular resultado.
- **`maiorCorpo`** corta quem manda demais, antes de guardar. Para que nenhuma página honesta bata nele, as regras limitam o recado a 2.000 **bytes**. Contar letras não serviria: uma letra só, como o emoji de uma família, pode ter 25 bytes.
- **`print("falha:")`** não diz a vila nem a senha. Um [registro](/conceitos/registro-de-logs-com-oslog-em-swift) é lido por muita gente.
- **`127.0.0.1`**: o servidor só atende a própria máquina. Na internet, ponha na frente dele um [proxy](/conceitos/nginx-como-proxy-reverso) que cuide do HTTPS e do limite de pedidos.

## O correio de mentira era gentil

Os testes usam um `CorreioNaMemoria`, e todos passavam. Ligamos o servidor de verdade e rodamos os dois testes de rede. Este é um deles:

```swift Tests/HortaTests/RedeTests.swift
@Test("dois celulares conversam pelo servidor") func ida() async throws {
    let convite = try convite()
    let daZelia = try await Vila(arquivo: arquivoNovo(), eu: zelia, convite: convite)
    let daBia = try await Vila(arquivo: arquivoNovo(), eu: bia, convite: convite)
    try await daZelia.fundar()
    try await daZelia.receberVizinho(bia.cracha)

    let vaso = try await daZelia.caderno.anotar(.plantar(nome: "Hortelã", cada: 3)).acao.vaso
    _ = try await daZelia.carteiro.passar()
    #expect(try await daBia.carteiro.passar().recebidas == 1)
    try await daBia.caderno.anotar(.regar(vaso))
    _ = try await daBia.carteiro.passar()
    _ = try await daZelia.carteiro.passar()
    #expect(await daZelia.caderno.horta == daBia.caderno.horta)
    #expect(await daZelia.caderno.horta.vistas[bia.cracha.autor] == 1)
}
```

Os dois caíram:

```text swift test --filter Rede
✘ Test "dois celulares conversam pelo servidor" recorded an issue
at RedeTests.swift:16:6: Caught error: RecusaDoServidor(codigo: 404)
```

Antes de fundar a vila, o carteiro perguntava pelas cartas. O dublê devolvia uma lista sem nada. O servidor respondia 404. Um [dublê](/conceitos/dubles-com-protocolos-em-swift) mais educado que a realidade esconde defeito.

A primeira cura foi tratar o 404 como lista vazia, e os testes passaram. Só que a pergunta certa era outra: **por que** ele busca cartas que não consegue abrir? Dali saiu o defeito do convite lido cedo demais, contado no [artigo do cofre](/conceitos/horta-da-vila-com-swift-cofre). Com `pronto`, os dois problemas sumiram, e o remendo do 404 foi embora.

## Quando chamar o carteiro

```swift App/HortaApp.swift
import BackgroundTasks
import SwiftUI

@main
struct HortaApp: App {
    @Environment(\.scenePhase) private var fase
    @State private var portaria = Portaria.unica
    static let atualizar = "br.com.exemplo.horta.atualizar"

    var body: some Scene {
        WindowGroup {
            Group {
                switch portaria.estado {
                case .abrindo: ProgressView()
                case .fora: EntradaView(portaria: portaria)
                case .dentro(let casa): PainelView(casa: casa)
                case .falhou:
                    ContentUnavailableView("A horta não abriu", systemImage: "lock",
                                           description: Text("Desbloqueie o iPhone e abra o aplicativo de novo."))
                }
            }
            .task(id: fase) {
                guard fase == .active else { return }
                await portaria.abrir()
                await portaria.casa?.painel.conferirTudo()     // o dia pode ter virado
                await portaria.casa?.painel.sincronizar()
            }
        }
        .onChange(of: fase) { _, nova in
            if nova == .background { Task { await Self.agendar() } }
        }
        .backgroundTask(.appRefresh(Self.atualizar)) {
            await Self.agendar()
            await Portaria.unica.abrir()
            await Portaria.unica.casa?.painel.sincronizar()
        }
    }

    /// É um pedido, e não um despertador: o sistema escolhe a hora, ou não chama.
    static func agendar() async {
        let pedido = BGAppRefreshTaskRequest(identifier: atualizar)
        pedido.earliestBeginDate = .now.addingTimeInterval(4 * 3600)
        if #available(iOS 27, *) {
            try? await BGTaskScheduler.shared.submitTaskRequest(pedido)
        } else {
            try? BGTaskScheduler.shared.submit(pedido)
        }
    }
}
```

São três momentos: ao **abrir**, depois de cada **toque** e quando o iOS deixa, com a tela apagada. A [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) é um pedido. O sistema escolhe a hora conforme o uso e a bateria, e pode não chamar nunca. Por isso nada depende dela: ela só faz a horta já estar em dia quando a pessoa abre.

O identificador e o endereço vão no `Info.plist`:

```xml App/Info.plist (trecho)
<key>BGTaskSchedulerPermittedIdentifiers</key>
<array><string>br.com.exemplo.horta.atualizar</string></array>
<key>UIBackgroundModes</key>
<array><string>fetch</string></array>
<key>NSCameraUsageDescription</key>
<string>Para ler o convite e o crachá dos vizinhos.</string>
<key>EnderecoDaCaixa</key>
<string>https://horta.exemplo.com.br</string>
```

Para testar com o servidor na sua máquina, sem HTTPS, o endereço seria `http://127.0.0.1:30610`, e desde o iOS 17 o sistema [recusa endereços de IP](/conceitos/app-transport-security-em-swift). A chave `NSAllowsLocalNetworking` libera, e deve ficar só na configuração de desenvolvimento. O `HortaApp.swift` não rodou: passou pela conferência de sintaxe e de nomes.

> [!nao] Um `isSyncing` para tudo
>
> A saída comum é `guard !sincronizando else { return }`. Quem chama por último recebe um “pronto” **antes** de as páginas dele saírem. Dividir a mesma `Task` faz o segundo esperar o fim de verdade.

> [!atencao] O que um servidor assim aguenta
>
> Um processo, um arquivo SQLite e uma fila de gravação servem uma vila, ou várias. Não medimos quantas. Ele nunca apaga carta: em produção, seria preciso uma cópia de segurança e uma regra para as cartas antigas. E quem saiu da vila ainda sabe a senha da caixa. Ele não abre mais nada, mas pode atrapalhar: encher a caixa ou pôr um quadro falso no lugar do certo. Os celulares recusam o falso e seguem com o que têm, e só quem está entrando fica esperando. Trocar também essa senha fica como melhoria.
