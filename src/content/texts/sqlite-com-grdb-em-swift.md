> [!definicao]
>
> **SQLite** é um banco de dados em **um arquivo**, sem servidor, que já vem no iPhone. **GRDB** é uma biblioteca de código aberto, criada por Gwendal Roué, para usá-lo em Swift. Você escreve as consultas, em Swift ou em **SQL**, a língua dos bancos.

> [!analogia] O câmbio manual do carro
>
> No automático, você acelera e pronto: é ótimo no trânsito. No **manual**, há um pedal a mais e uma alavanca, e **você** escolhe a marcha. Na serra, isso faz diferença: dá para saber o que o motor está fazendo e pedir exatamente o que se quer. Mas quem esquece a embreagem deixa o carro morrer.

```animacao
cambio-manual-sw
```

## GRDB ou SwiftData?

| | [SwiftData](/conceitos/swiftdata) | GRDB |
| --- | --- | --- |
| A ficha é | Uma classe viva, presa a um contexto | Uma struct, que é só uma cópia |
| Passa entre tarefas | Não, só o identificador | Sim, é [`Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6) |
| Consulta | `#Predicate` | Swift ou SQL completo |
| Sincronizar com iCloud | Pronto | Por sua conta |
| Funciona no Linux | Não | Sim |

A última linha tem um efeito agradável: **todo o código deste artigo foi compilado e executado**, com o GRDB 7.12.1. Ele entra no projeto pelo [Swift Package Manager](/conceitos/swift-package-manager), no endereço `https://github.com/groue/GRDB.swift`.

## A ficha e a tabela

```swift Modelos.swift
import Foundation
import GRDB

struct Planta: Codable, Identifiable, Sendable, FetchableRecord, MutablePersistableRecord {
    var id: Int64?
    var nome: String
    var local: String

    enum Columns {
        static let nome = Column(CodingKeys.nome)
        static let local = Column(CodingKeys.local)
    }
    static let regas = hasMany(Rega.self)
    mutating func didInsert(_ inserido: InsertionSuccess) { id = inserido.rowID }
}

struct Rega: Codable, Sendable, FetchableRecord, PersistableRecord {
    var plantaId: Int64
    var dia: String
    var ml: Int
}
```

São structs com [`Codable`](/conceitos/codable-em-swift). **`FetchableRecord`** sabe ler uma linha, e **`PersistableRecord`** sabe gravá-la. `Columns` dá nome às colunas, para as consultas escritas em Swift.

```swift Migracoes.swift
var migrador = DatabaseMigrator()

migrador.registerMigration("v1: plantas e regas") { db in
    try db.create(table: "planta") { t in
        t.autoIncrementedPrimaryKey("id")
        t.column("nome", .text).notNull()
        t.column("local", .text).notNull()
    }
    try db.create(table: "rega") { t in
        t.belongsTo("planta", onDelete: .cascade).notNull()
        t.column("dia", .text).notNull()
        t.column("ml", .integer).notNull().check { $0 > 0 }
    }
}

migrador.registerMigration("v2: achar regas pelo dia") { db in
    try db.create(index: "regaPorDia", on: "rega", columns: ["dia"])
}
```

O migrador anota quais já rodaram e aplica só as que faltam. Uma migração publicada **nunca se edita**: quem já a rodou não vai rodar de novo. Errou? Escreva a `v3`.

O `check` põe a regra **dentro do banco**. Nem um código com defeito consegue gravar uma rega de zero ml.

## Gravar e ler

```swift Horta.swift
let banco = try DatabaseQueue()
try migrador.migrate(banco)

try banco.write { db in
    var salsa = Planta(nome: "Salsa", local: "varanda")
    var alecrim = Planta(nome: "Alecrim", local: "varanda")
    var menta = Planta(nome: "Menta", local: "cozinha")
    try salsa.insert(db)
    try alecrim.insert(db)
    try menta.insert(db)

    try Rega(plantaId: salsa.id!, dia: "2026-12-01", ml: 200).insert(db)
    try Rega(plantaId: salsa.id!, dia: "2026-12-03", ml: 150).insert(db)
    try Rega(plantaId: menta.id!, dia: "2026-12-02", ml: 100).insert(db)
}
```

```swift main.swift
let varanda = try banco.read { db in
    try Planta.filter { $0.local == "varanda" }.order(\.nome).fetchAll(db)
}
print(varanda.map(\.nome))

do {
    try banco.write { db in
        try Rega(plantaId: 1, dia: "2026-12-04", ml: 300).insert(db)
        try Rega(plantaId: 1, dia: "2026-12-05", ml: 0).insert(db)
    }
} catch {
    print(error)
}
print("regas depois da falha:", try banco.read { try Rega.fetchCount($0) })
```

```text
["Alecrim", "Salsa"]
SQLite error 19: CHECK constraint failed: ml - while executing `INSERT INTO "rega" ("plantaId", "dia", "ml") VALUES (?,?,?)`
regas depois da falha: 3
```

`DatabaseQueue()` sem endereço vive na memória, ótimo para testes. No aplicativo, passe um caminho dentro de `URL.applicationSupportDirectory`.

Cada `write` é uma **transação**: ou tudo entra, ou nada. A segunda rega era inválida, e a primeira, de 300 ml, foi **desfeita** junto. Continuam três.

## Quando o SQL diz melhor

“Quanto cada planta recebeu, incluindo as que nunca foram regadas, da mais seca para a mais molhada”:

```swift main.swift
struct Resumo: Decodable, FetchableRecord {
    let nome: String
    let regas: Int
    let total: Int
}

let resumos = try banco.read { db in
    try Resumo.fetchAll(db, sql: """
        SELECT planta.nome, COUNT(rega.dia) AS regas, COALESCE(SUM(rega.ml), 0) AS total
        FROM planta LEFT JOIN rega ON rega.plantaId = planta.id
        GROUP BY planta.id
        ORDER BY total
        """)
}
for r in resumos { print(r.nome, r.regas, "regas,", r.total, "ml") }

let busca = "Sal' OR 1=1 --"
let achadas = try banco.read { try Planta.fetchAll($0, sql: "SELECT * FROM planta WHERE nome = ?", arguments: [busca]) }
print("texto maldoso achou:", achadas.count)
```

```text
Alecrim 0 regas, 0 ml
Menta 1 regas, 100 ml
Salsa 2 regas, 350 ml
texto maldoso achou: 0
```

O **`?`** manda o valor **separado** da pergunta. Se o texto da pessoa fosse colado no SQL, ela poderia escrever um pedaço de comando ali. Isso se chama *injeção de SQL*.

## Está usando o índice?

O banco conta como vai procurar. `EXPLAIN QUERY PLAN` mostra o plano sem executar a consulta:

```swift main.swift
func plano(_ sql: String) throws -> String {
    try banco.read { db in
        try Row.fetchAll(db, sql: "EXPLAIN QUERY PLAN " + sql)
            .map { $0["detail"] as String }.joined(separator: "; ")
    }
}

print(try plano("SELECT * FROM rega WHERE dia = '2026-12-02'"))
print(try plano("SELECT * FROM rega WHERE ml = 100"))
```

```text
SEARCH rega USING INDEX regaPorDia (dia=?)
SCAN rega
```

**SEARCH** com índice vai direto ao ponto. **SCAN** lê a tabela inteira, linha por linha. Com três regas, tanto faz. Com trinta mil, a pessoa percebe.

## A tela que se atualiza

```swift main.swift
let observacao = ValueObservation.tracking { try Planta.fetchCount($0) }

func acompanhar() async throws {
    var vistos = 0
    for try await quantas in observacao.values(in: banco) {
        print("plantas agora:", quantas)
        vistos += 1
        if vistos == 1 {
            try await banco.write { db in
                var nova = Planta(nome: "Coentro", local: "cozinha")
                try nova.insert(db)
            }
        }
        if vistos == 2 { return }
    }
}

try await acompanhar()
```

```text
plantas agora: 3
plantas agora: 4
```

A observação sabe **quais tabelas** a consulta leu, e roda de novo quando elas mudam. Em SwiftUI, esse laço fica no [`.task`](/conceitos/task-onappear-e-onchange-em-swift) de um modelo observável.

> [!sim] Uma conexão para o aplicativo todo
>
> Abra o banco uma vez e passe-o adiante. `DatabaseQueue` faz tudo em fila. `DatabasePool` deixa ler **enquanto** alguém grava, e serve melhor a telas cheias. Trocar uma pela outra quase não muda o resto do código.

> [!nao] Não chame write dentro de write
>
> A escrita espera a fila, e a fila espera você: o GRDB derruba o programa com um aviso. Passe o `db` adiante para as funções auxiliares, como em `insert(db)`.

> [!atencao] A struct é uma foto
>
> Mudar `planta.nome` não muda o banco. É preciso `try planta.update(db)`. Quem vem do SwiftData estranha no começo. Em troca, nada muda pelas suas costas.
