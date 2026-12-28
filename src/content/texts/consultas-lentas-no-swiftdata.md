> [!definicao]
>
> Uma **consulta lenta** quase sempre é uma consulta que lê **muito mais** do que devolve. O SwiftData guarda os dados num banco **SQLite** e transforma o seu `@Query` em SQL, a língua dos bancos. Descobrir o motivo é olhar esse SQL e perguntar ao banco **como** ele pretende responder.

> [!analogia] O índice no fim do livro
>
> Você quer as páginas que falam de **manjericão** num livro de 800. Sem índice, folheia uma por uma até o fim, porque a última pode ter. Com o índice, vai na letra M, lê “página 41, 212 e 530”, e pronto. O índice ocupa algumas páginas, e a editora precisa refazê-lo a cada edição. Por isso ninguém faz índice de **toda** palavra do livro.

```animacao
indice-do-livro-sw
```

## Ver o SQL

No Xcode, em Edit Scheme > Run > Arguments, acrescente aos argumentos de lançamento:

```text Arguments Passed On Launch
-com.apple.CoreData.SQLDebug 1
```

O SwiftData é construído sobre a mesma base do Core Data, e por isso o nome. Cada consulta passa a aparecer no console, com o tempo. Abra a tela suspeita e **conte** as consultas. Uma tela que faz uma ou duas está saudável. Se passam 81 na sua frente, você já achou um dos defeitos abaixo.

## Os quatro defeitos, com o banco de verdade

O SwiftData não roda fora dos sistemas da Apple. O SQLite roda em qualquer lugar, e é nele que a lentidão acontece. Vamos usá-lo direto, com o [GRDB](/conceitos/sqlite-com-grdb-em-swift), em 100 mil regas de 80 plantas.

```swift Banco.swift
import Foundation
import GRDB

func criarBanco() throws -> DatabaseQueue {
    let banco = try DatabaseQueue()
    try banco.write { db in
        try db.execute(sql: """
            CREATE TABLE planta (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
            CREATE TABLE rega (id INTEGER PRIMARY KEY, plantaId INTEGER NOT NULL, dia INTEGER NOT NULL, ml INTEGER NOT NULL, nota TEXT NOT NULL);
            WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 79)
            INSERT INTO planta SELECT i, 'Planta ' || i FROM n;
            WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 99999)
            INSERT INTO rega SELECT i, i % 80, (i * 7919) % 1500, 100 + i % 300, 'nota comprida da rega número ' || i FROM n;
            """)
    }
    return banco
}

func ms(_ nome: String, _ trabalho: () throws -> Int) rethrows {
    var linhas = 0
    let tempos = try (0..<9).map { _ in try ContinuousClock().measure { linhas = try trabalho() } }.sorted()
    print(nome, (tempos[4] / .milliseconds(1)).formatted(.number.precision(.fractionLength(2))), "ms |", linhas)
}

func plano(_ db: Database, _ sql: String) throws -> String {
    try Row.fetchAll(db, sql: "EXPLAIN QUERY PLAN " + sql).map { $0["detail"] as String }.joined(separator: "; ")
}
```

**1. Falta o índice.** As vinte regas mais novas de uma planta:

```swift main.swift
let banco = try criarBanco()
let sql = "SELECT * FROM rega WHERE plantaId = 7 ORDER BY dia DESC LIMIT 20"

try banco.read { db in
    print(try plano(db, sql))
    try ms("sem índice:", { try Row.fetchAll(db, sql: sql).count })
}
try banco.write { try $0.execute(sql: "CREATE INDEX rega_planta_dia ON rega(plantaId, dia)") }
try banco.read { db in
    print(try plano(db, sql))
    try ms("com índice:", { try Row.fetchAll(db, sql: sql).count })
}
```

```text
SCAN rega; USE TEMP B-TREE FOR ORDER BY
sem índice: 2.03 ms | 20
SEARCH rega USING INDEX rega_planta_dia (plantaId=?)
com índice: 0.06 ms | 20
```

O **`EXPLAIN QUERY PLAN`** pede ao SQLite que conte o plano, sem executar. **`SCAN`** é folhear o livro inteiro. **`SEARCH … USING INDEX`** é ir direto. E o `USE TEMP B-TREE FOR ORDER BY`, que some na segunda, era o trabalho extra de pôr em ordem depois de achar.

No SwiftData, o índice é uma linha no modelo, a partir do iOS 18:

```swift Rega.swift
import SwiftData

@Model
final class Rega {
    #Index<Rega>([\.dia], [\.especie, \.dia])

    var dia: Date
    var especie: String
    var ml: Int
    var planta: Planta?

    init(dia: Date, especie: String, ml: Int) {
        self.dia = dia
        self.especie = especie
        self.ml = ml
    }
}
```

A ordem importa. Em `[\.especie, \.dia]`, o banco acha a espécie e já encontra os dias em ordem. Serve para “especie” e para “especie e dia”. Para “só dia”, não serve: daí o primeiro.

**2 e 3. Trazer tudo para contar, e uma consulta por volta.** A tela mostra as 80 plantas e quantas regas cada uma teve:

```swift main.swift
let banco = try criarBanco()
try banco.write { try $0.execute(sql: "CREATE INDEX rega_planta_dia ON rega(plantaId, dia)") }

try banco.read { db in
    try ms("trazer e contar, uma por planta (81 consultas):") {
        let plantas = try Int.fetchAll(db, sql: "SELECT id FROM planta")
        return try plantas.map { try Row.fetchAll(db, sql: "SELECT * FROM rega WHERE plantaId = ?", arguments: [$0]).count }.reduce(0, +)
    }
    try ms("contar no banco, uma por planta (81 consultas):") {
        let plantas = try Int.fetchAll(db, sql: "SELECT id FROM planta")
        return try plantas.map { try Int.fetchOne(db, sql: "SELECT count(*) FROM rega WHERE plantaId = ?", arguments: [$0])! }.reduce(0, +)
    }
    try ms("contar todas juntas (1 consulta):             ") {
        try Row.fetchAll(db, sql: "SELECT plantaId, count(*) AS n FROM rega GROUP BY plantaId").map { $0["n"] as Int }.reduce(0, +)
    }
}
```

```text
trazer e contar, uma por planta (81 consultas): 237.58 ms | 100000
contar no banco, uma por planta (81 consultas): 2.78 ms | 100000
contar todas juntas (1 consulta):              2.82 ms | 100000
```

Medido no Linux (x86_64), com o banco na memória. No telefone, com o banco no disco, a distância tende a ser maior.

A primeira linha é o que `planta.regas.count` faz quando a relação ainda não foi carregada: traz as fichas inteiras para depois jogar fora. Dentro de um laço, vira **uma consulta por planta**. É o defeito conhecido como **N+1**: uma consulta para a lista, e mais uma para cada um dos N itens.

Repare que as duas últimas linhas empataram. Aqui, o que pesava era **trazer** as fichas. Com o banco dentro do próprio programa, 80 viagens curtas custam pouco. Num servidor, do outro lado da rede, a mesma coisa seria um desastre. Meça antes de escolher o que consertar.

| Em SwiftData | Efeito |
| --- | --- |
| `contexto.fetchCount(descritor)` | Conta no banco, sem trazer nada |
| `relationshipKeyPathsForPrefetching = [\.regas]` | Traz as relações junto, em bloco |
| Guardar `totalDeRegas` na planta e somar 1 ao regar | A lista nem pergunta |

O terceiro parece trapaça, e costuma ser o melhor para uma tela aberta toda hora. O preço é lembrar de atualizar o número no **mesmo lugar** que grava a rega.

**4. Trazer o que a tela não mostra.** Limite linhas e campos:

```swift Consulta.swift
import SwiftData

func ultimasRegas(_ contexto: ModelContext, desde: Date) throws -> [Rega] {
    var pedido = FetchDescriptor<Rega>(
        predicate: #Predicate { $0.dia >= desde },
        sortBy: [SortDescriptor(\.dia, order: .reverse)]
    )
    pedido.fetchLimit = 50
    pedido.propertiesToFetch = [\.dia, \.ml]
    return try contexto.fetch(pedido)
}
```

Fotos e textos longos ficam fora do caminho com `@Attribute(.externalStorage)`, que os grava num arquivo ao lado.

## E a thread?

O `@Query` trabalha com o contexto principal, na [thread principal](/conceitos/trabalho-pesado-fora-da-thread-principal-em-swift). Para a lista da tela, com índice e limite, está certo. Para um relatório de dois anos ou uma importação, use um `ModelActor`, e devolva **valores**, e não os modelos:

```swift Relatorio.swift
@ModelActor
actor Relatorios {
    func mlPorMes(desde: Date) throws -> [Int: Int] {
        var soma: [Int: Int] = [:]
        let pedido = FetchDescriptor<Rega>(predicate: #Predicate { $0.dia >= desde })
        try modelContext.enumerate(pedido, batchSize: 1_000) { rega in
            soma[Calendar.current.component(.month, from: rega.dia), default: 0] += rega.ml
        }
        return soma
    }
}
```

O `enumerate` percorre aos lotes, sem pôr as 100 mil fichas na memória de uma vez.

> [!sim] Um índice para cada pergunta frequente
>
> Olhe os filtros e as ordens das telas mais abertas, e crie só esses. Dois ou três costumam bastar.

> [!nao] Índice não é de graça
>
> Cada gravação passa a atualizar também os índices, e eles ocupam espaço. Um índice que nenhuma consulta usa só atrapalha.

> [!atencao] “Contém” não usa índice
>
> Um filtro como `nome.contains("manj")` procura no meio do texto, e o índice é ordenado pelo **começo**. O banco volta a folhear tudo. Com milhares de linhas, limite antes por outro campo, ou use uma busca de texto própria, como o FTS5 do SQLite.
