> [!definicao]
>
> O **caderno** é a memória do aplicativo: guarda as páginas no disco e a horta pronta na memória. Ele tem uma promessa a cumprir. Se a tela mostrou “regado”, a rega **sobrevive** a tudo: à falta de bateria, à queda do aplicativo e ao iOS, que encerra quem está em segundo plano quando precisa de memória.

> [!analogia] A ata do condomínio
>
> Na reunião do prédio, só o **secretário** escreve na ata. As linhas são numeradas, a caneta é tinta, e ninguém arranca folha. Quer saber quanto há no caixa? Ninguém relê dez anos de ata: no fim de cada ano, o secretário escreve o **saldo**, e basta somar o que veio depois. O saldo é um atalho. Quem vale é a ata.

```animacao
ata-do-condominio-sw
```

## Um só escreve

```swift Sources/Aplicacao/Caderno.swift
import Dominio
import Foundation

/// O único que escreve. Uma página por vez, e só vale depois do disco.
public actor Caderno {
    public nonisolated let eu: Autor
    public private(set) var horta: Horta
    public private(set) var cursor: Int
    public nonisolated let quadroGuardado: Data?                          // o da última vez que o aplicativo abriu
    private var enviadas: Int
    private var limites: [Autor: Int] = [:]
    private var espera: [Autor: [Int: Anotacao]] = [:]      // páginas que chegaram antes da vez
    private var desdeORetrato: Int
    private let estante: any Estante
    private let hoje: @Sendable () -> Int
    private var ouvintes: [UUID: AsyncStream<Set<String>>.Continuation] = [:]
    private let paginasPorRetrato: Int

    public init(eu: Autor, estante: any Estante, paginasPorRetrato: Int = 500, hoje: @escaping @Sendable () -> Int) throws {
        let guardado = try estante.abrir()
        (self.eu, self.estante, self.paginasPorRetrato, self.hoje) = (eu, estante, paginasPorRetrato, hoje)
        (cursor, enviadas, quadroGuardado) = (guardado.cursor, guardado.enviadas, guardado.quadro)
        var horta = guardado.retrato
        _ = Self.encaixar(guardado.depois, em: &horta, espera: &espera)
        self.horta = horta
        desdeORetrato = guardado.depois.count
    }

    /// Não há `await` aqui dentro, de propósito: entre escolher o número e gravar, ninguém entra.
    @discardableResult
    public func anotar(_ pedido: Pedido) throws -> Anotacao {
        var nova = horta
        let pagina = try nova.escrever(pedido, autor: eu, hoje: hoje(), novoVaso: UUID().uuidString)
        var g = Gravacao()
        g.novas = [pagina]
        try gravar(&g, nova)
        avisar([pagina.acao.vaso])
        return pagina
    }

    /// O que veio do correio. As páginas e o cursor entram juntos, ou nenhum dos dois.
    public func receber(_ chegadas: [Anotacao], cursor novo: Int) throws {
        var neste: Set<String> = []                           // a mesma carta pode vir duas vezes no malote
        let validas = chegadas.filter {
            $0.numero > horta.vistas[$0.autor] && $0.numero <= limites[$0.autor] ?? .max
                && espera[$0.autor]?[$0.numero] == nil && neste.insert($0.id).inserted
        }
        var nova = horta, sala = espera
        let mexidos = Self.encaixar(validas, em: &nova, espera: &sala)
        var g = Gravacao()
        (g.novas, g.cursor) = (validas, novo)
        try gravar(&g, nova)
        (espera, cursor) = (sala, novo)
        avisar(mexidos)
    }

    /// Alguém saiu da vila. O que ele escreveu depois do limite deixa de valer em todos os aparelhos.
    public func adotar(_ quadro: Quadro, dados: Data) throws {
        var g = Gravacao()
        (g.quadro, g.limites) = (dados, quadro.limites)
        guard quadro.limites.contains(where: { horta.vistas[$0.key] > $0.value || espera[$0.key] != nil }) else {
            try estante.gravar(g)
            limites = quadro.limites
            return
        }
        g.retrato = Horta()                                   // o retrato antigo tem páginas que não valem mais
        try estante.gravar(g)
        let guardado = try estante.abrir()
        var refeita = guardado.retrato
        espera = [:]
        _ = Self.encaixar(guardado.depois, em: &refeita, espera: &espera)
        let antes = Set(horta.vasos.keys)
        (horta, limites, desdeORetrato) = (refeita, quadro.limites, guardado.depois.count)
        avisar(antes)
    }

    public func porEnviar(limite: Int) throws -> Lote? {
        guard limites[eu] == nil else { return nil }           // quem saiu não escreve mais para a vila
        let paginas = try estante.paginas(de: eu, depoisDe: enviadas, limite: limite)
        return paginas.isEmpty ? nil : Lote(paginas: paginas)
    }

    public func enviado(_ lote: Lote) throws {
        guard let ultima = lote.paginas.last?.numero else { return }
        var g = Gravacao()
        g.enviadas = ultima
        try estante.gravar(g)
        enviadas = ultima
    }

    public func diario(do vaso: String) throws -> [Anotacao] { try estante.diario(do: vaso, limite: 100) }
    public var faltando: Int { espera.values.reduce(0) { $0 + $1.count } }

    /// Os vasos que mudaram, a cada mudança.
    public func mudancas() -> AsyncStream<Set<String>> {
        let (fluxo, saida) = AsyncStream.makeStream(of: Set<String>.self)
        let id = UUID()
        ouvintes[id] = saida
        saida.onTermination = { [weak self] _ in Task { await self?.esquecer(id) } }
        return fluxo
    }

    private func esquecer(_ id: UUID) { ouvintes[id] = nil }
    private func avisar(_ vasos: Set<String>) {
        if !vasos.isEmpty { for ouvinte in ouvintes.values { ouvinte.yield(vasos) } }
    }

    private func gravar(_ g: inout Gravacao, _ nova: Horta) throws {
        let total = desdeORetrato + g.novas.count
        if total >= paginasPorRetrato { g.retrato = nova }
        try estante.gravar(g)                                 // falhou? `horta` continua como estava
        horta = nova
        desdeORetrato = total >= paginasPorRetrato ? 0 : total
    }

    /// Aplica tudo o que já tem vez e devolve os vasos mexidos. O resto fica na sala de espera.
    private static func encaixar(_ paginas: [Anotacao], em horta: inout Horta,
                                 espera: inout [Autor: [Int: Anotacao]]) -> Set<String> {
        var mexidos: Set<String> = []
        for p in paginas {
            espera[p.autor, default: [:]][p.numero] = p
            while let vez = espera[p.autor]?.removeValue(forKey: horta.vistas[p.autor] + 1) {
                horta.aplicar(vez)
                mexidos.insert(vez.acao.vaso)
            }
            if espera[p.autor]?.isEmpty == true { espera[p.autor] = nil }
        }
        return mexidos
    }
}
```

É o arquivo mais importante do projeto. Vamos por partes.

### Sem `await` no meio

O [ator](/conceitos/actors-em-swift) garante que duas tarefas não mexam no caderno no mesmo instante. Só que, a cada `await`, a porta dele [se abre](/conceitos/reentrancia-em-actors-em-swift) para outra tarefa. Imagine `anotar` esperando entre escolher o número e gravar:

| | Toque 1 | Toque 2 |
| --- | --- | --- |
| 1 | Última página é a 7: a minha é a 8 | |
| 2 | Espera o disco | Última página é a 7: a minha é a 8 |
| 3 | Grava a 8 | Tenta gravar outra 8 |

Por isso `anotar` não tem `await`, e `gravar`, na porta, é uma função comum. O disco é esperado **de propósito**, com a porta fechada. São frações de milissegundo, e fora da thread da tela.

### Primeiro o disco, depois a memória

A horta nova é calculada em uma cópia, `nova`. Só depois que `estante.gravar` volta sem erro é que ela vira a horta de verdade. Disco cheio? A tela continua mostrando o que está guardado, e o erro chega a quem tocou. Copiar parece caro, mas os dicionários do Swift [só copiam quando mudam](/conceitos/copia-so-quando-muda-em-swift).

### A sala de espera

O Caio mandou as páginas 1, 2 e 3. A carta com a 1 atrasou. As páginas 2 e 3 vão para `espera` **e também para o disco**. Quando a 1 chega, as três entram em ordem. Se fossem só para a memória, fechar o aplicativo as perderia para sempre, porque o cursor do correio já passou por elas.

O `neste` foi um defeito de verdade. A mesma carta pode vir **duas vezes no mesmo malote**, quando a resposta de um envio se perde. A segunda cópia passava pela conferência, porque a primeira ainda não tinha sido aplicada, e ficava na sala de espera para sempre. Quem achou foi o [teste de caos](/conceitos/horta-da-vila-com-swift-desempenho-e-entrega).

### O retrato

A cada 500 páginas, a mesma gravação leva um **retrato** da horta inteira. Na abertura, lê-se o retrato e somam-se só as páginas de depois. Ele é um atalho, como o saldo da ata: se um dia a regra mudar, joga-se o retrato fora e relê-se o caderno.

## O disco

```swift Sources/Infra/EstanteSQLite.swift
import Aplicacao
import Dominio
import Foundation
import GRDB

public struct EstanteSQLite: Estante {
    let banco: DatabaseQueue

    public init(arquivo: URL) throws {
        var config = Configuration()
        config.journalMode = .wal
        banco = try DatabaseQueue(path: arquivo.path, configuration: config)
        // Depois de abrir, e não em `prepareDatabase`: ao ligar o WAL, o GRDB volta esta opção para NORMAL.
        try banco.inDatabase { try $0.execute(sql: "PRAGMA synchronous = FULL; PRAGMA fullfsync = ON") }

        var migracoes = DatabaseMigrator()
        migracoes.registerMigration("v1") { db in
            try db.execute(sql: """
                CREATE TABLE pagina (
                    autor TEXT NOT NULL, numero INTEGER NOT NULL, relogio INTEGER NOT NULL,
                    dia INTEGER NOT NULL, vaso TEXT NOT NULL, acao BLOB NOT NULL,
                    PRIMARY KEY (autor, numero)
                ) WITHOUT ROWID;
                CREATE INDEX paginaPorVaso ON pagina (vaso, relogio);
                CREATE TABLE guardado (nome TEXT PRIMARY KEY, valor BLOB NOT NULL) WITHOUT ROWID;
                """)
        }
        try migracoes.migrate(banco)
    }

    public func gravar(_ g: Gravacao) throws {
        let json = JSONEncoder()
        try banco.write { db in                               // uma transação: tudo ou nada
            for (autor, limite) in g.limites {
                try db.execute(sql: "DELETE FROM pagina WHERE autor = ? AND numero > ?", arguments: [autor.rawValue, limite])
            }
            let inserir = try db.cachedStatement(sql: "INSERT INTO pagina VALUES (?, ?, ?, ?, ?, ?)")
            for p in g.novas {
                try inserir.execute(arguments: [p.autor.rawValue, p.numero, p.relogio, p.dia, p.acao.vaso,
                                                try json.encode(p.acao)])
            }
            func guardar(_ nome: String, _ valor: (any DatabaseValueConvertible)?) throws {
                guard let valor else { return }
                try db.execute(sql: "INSERT OR REPLACE INTO guardado VALUES (?, ?)", arguments: [nome, valor])
            }
            try guardar("retrato", try g.retrato.map { try json.encode($0) })
            try guardar("cursor", g.cursor)
            try guardar("enviadas", g.enviadas)
            try guardar("quadro", g.quadro)
        }
    }

    public func abrir() throws -> Guardado {
        try banco.read { db in
            func ler<V: DatabaseValueConvertible>(_ nome: String, _: V.Type) throws -> V? {
                try V.fetchOne(db, sql: "SELECT valor FROM guardado WHERE nome = ?", arguments: [nome])
            }
            var g = Guardado()
            if let retrato = try ler("retrato", Data.self) {
                g.retrato = try JSONDecoder().decode(Horta.self, from: retrato)
            }
            g.cursor = try ler("cursor", Int.self) ?? 0
            g.enviadas = try ler("enviadas", Int.self) ?? 0
            g.quadro = try ler("quadro", Data.self)
            // Um pulo no índice por autor. `SELECT DISTINCT autor` leria a tabela inteira para achar doze nomes.
            var ultimo = ""
            while let autor = try String.fetchOne(db, sql: "SELECT MIN(autor) FROM pagina WHERE autor > ?",
                                                  arguments: [ultimo]) {
                g.depois += try Self.paginas(db, Autor(rawValue: autor), g.retrato.vistas[Autor(rawValue: autor)], -1)
                ultimo = autor
            }
            return g
        }
    }

    public func paginas(de autor: Autor, depoisDe numero: Int, limite: Int) throws -> [Anotacao] {
        try banco.read { try Self.paginas($0, autor, numero, limite) }
    }

    public func diario(do vaso: String, limite: Int) throws -> [Anotacao] {
        try banco.read { db in
            try Self.montar(Row.fetchCursor(
                db, sql: "SELECT * FROM pagina WHERE vaso = ? ORDER BY relogio DESC, autor LIMIT ?",
                arguments: [vaso, limite]))
        }
    }

    private static func paginas(_ db: Database, _ autor: Autor, _ depoisDe: Int, _ limite: Int) throws -> [Anotacao] {
        try montar(Row.fetchCursor(db, sql: "SELECT * FROM pagina WHERE autor = ? AND numero > ? ORDER BY numero LIMIT ?",
                                   arguments: [autor.rawValue, depoisDe, limite]))
    }

    private static func montar(_ linhas: RowCursor) throws -> [Anotacao] {
        let json = JSONDecoder()
        return try Array(linhas.map { linha in
            Anotacao(autor: Autor(rawValue: linha[0]), numero: linha[1], relogio: linha[2], dia: linha[3],
                     acao: try json.decode(Acao.self, from: linha[5]))
        })
    }
}
```

O que olhar:

- **Uma chamada, uma transação.** `banco.write` grava páginas, retrato e cursor, ou não grava nada.
- **`PRIMARY KEY (autor, numero)`** é a última defesa. Mesmo que o código erre, o banco não aceita duas páginas 8 da Bia.
- **`WITHOUT ROWID`** guarda as linhas já na ordem de autor e número, que é como lemos.
- **`MIN(autor)`** acha cada autor com um pulo no índice. Escrevemos primeiro um `SELECT DISTINCT`, que lia as 60 mil linhas para encontrar doze nomes.

### A opção que não pegou

`synchronous = FULL` faz o SQLite esperar o disco **a cada gravação**. No modo WAL, o normal é esperar só de vez em quando, e uma queda de energia pode levar as últimas gravações. Em um diário comum, seria aceitável. Aqui, não. Se a página 8 já foi enviada e some do disco, a próxima rega também será a **página 8**, e a vila teria duas.

Pusemos a opção em `prepareDatabase`, que parece o lugar certo. O número do cronômetro ficou bom **demais**: 0,03 milissegundo por gravação. Fomos ler o código do GRDB. Ao ligar o WAL, ele roda `PRAGMA synchronous = NORMAL`, e isso acontece **depois** do `prepareDatabase`. A nossa opção era desfeita em silêncio. Mudamos a linha de lugar, a gravação passou a levar 0,3 ms, e um teste agora pergunta ao banco:

```swift Tests/HortaTests/CadernoTests.swift
@Test("cada gravação espera o disco de verdade") func sincrono() throws {
    let estante = try EstanteSQLite(arquivo: arquivoNovo())
    #expect(try estante.banco.read { try Int.fetchOne($0, sql: "PRAGMA synchronous") } == 2)      // 2 é FULL
}
```

`fullfsync` é só para os aparelhos da Apple. Neles, a espera comum entrega os dados ao disco, que ainda pode segurá-los na memória dele. A opção pede para gravar de verdade. No Linux, não faz diferença.

## Matar de verdade

Um programa rega sem parar e só diz o número da página **depois** que `anotar` volta. Outro o mata com `kill -9`, que o sistema executa na hora, sem aviso:

```swift Sources/provas/Matar.swift
import Aplicacao
import Dominio
import Foundation
import Infra

private let bia = Autor(rawValue: "bia")

/// O filho: rega sem parar e só conta em voz alta a página que `anotar` garantiu.
func escreverSemParar(em arquivo: URL) async throws {
    let caderno = try Caderno(eu: bia, estante: EstanteSQLite(arquivo: arquivo), hoje: Vila.hoje)
    let vaso = try await caderno.anotar(.plantar(nome: "Alecrim", cada: 3)).acao.vaso
    while true {
        let numero = try await caderno.anotar(.regar(vaso)).numero
        FileHandle.standardOutput.write(Data("\(numero)\n".utf8))
    }
}

/// O pai: deixa correr um pouco e mata sem aviso, como o sistema faz.
func matar(vezes: Int) async throws {
    let arquivo = pasta.appending(path: "morte-\(UUID().uuidString).sqlite")
    defer { for fim in ["", "-wal", "-shm"] { try? FileManager.default.removeItem(at: URL(filePath: arquivo.path + fim)) } }
    for vez in 1...vezes {
        let filho = Process(), saida = Pipe()
        filho.executableURL = URL(filePath: CommandLine.arguments[0])
        filho.arguments = ["escrever", arquivo.path]
        filho.standardOutput = saida
        try filho.run()
        try await Task.sleep(for: .milliseconds(150 + 70 * vez))
        kill(filho.processIdentifier, SIGKILL)
        filho.waitUntilExit()
        let texto = String(decoding: saida.fileHandleForReading.readDataToEndOfFile(), as: UTF8.self)
        let ditas = texto.split(separator: "\n").compactMap { Int($0) }
        let noDisco = try EstanteSQLite(arquivo: arquivo).paginas(de: bia, depoisDe: 0, limite: -1).map(\.numero)
        let perdidas = Set(ditas).subtracting(noDisco).count
        print("morte \(vez): garantiu até \(ditas.last ?? 0), no disco \(noDisco.count), perdidas \(perdidas), "
              + (noDisco == Array(1...noDisco.count) ? "sem buraco" : "COM BURACO"))
    }
}
```

```swift Sources/provas/main.swift
import Foundation

let pasta = URL(filePath: ProcessInfo.processInfo.environment["PASTA"] ?? FileManager.default.currentDirectoryPath)
switch CommandLine.arguments.dropFirst().first {
case "escrever": try await escreverSemParar(em: URL(filePath: CommandLine.arguments[2]))
case "matar": try await matar(vezes: 10)
case "medir": try await medir()
default: print("use: provas matar | medir")
}
```

```text swift run -c release provas matar
morte 1: garantiu até 239, no disco 240, perdidas 0, sem buraco
morte 2: garantiu até 576, no disco 577, perdidas 0, sem buraco
morte 3: garantiu até 1175, no disco 1176, perdidas 0, sem buraco
morte 4: garantiu até 1910, no disco 1911, perdidas 0, sem buraco
morte 5: garantiu até 3481, no disco 3482, perdidas 0, sem buraco
morte 6: garantiu até 5219, no disco 5220, perdidas 0, sem buraco
morte 7: garantiu até 7035, no disco 7036, perdidas 0, sem buraco
morte 8: garantiu até 8784, no disco 8785, perdidas 0, sem buraco
morte 9: garantiu até 9990, no disco 9991, perdidas 0, sem buraco
morte 10: garantiu até 10262, no disco 10263, perdidas 0, sem buraco
```

O `medir` vem no [último artigo](/conceitos/horta-da-vila-com-swift-desempenho-e-entrega). “Garantiu” é o que a pessoa viu na tela. “No disco” pode ter uma página a mais: ela foi gravada, e o programa morreu antes de contar. É o lado certo para errar.

O `kill -9` mata o programa, e não a máquina. Queda de energia **não testamos**.

> [!nao] Atualizar a tela antes, para parecer rápido
>
> Mostrar “regado” e gravar depois dá a mesma sensação de velocidade, já que a gravação leva menos de um milissegundo. A diferença aparece na vez em que o disco falha: a pessoa vai embora achando que regou, e o vaso diz que não.

> [!atencao] Um caderno por arquivo
>
> A promessa toda depende de haver **um** escritor. Um [widget](/conceitos/widgets-e-live-activities-em-swift) ou uma extensão é outro processo, com outro ator. Eles podem ler o banco, e não devem escrever nele. Se algum dia precisarem, o caminho é dar a eles um autor próprio.
