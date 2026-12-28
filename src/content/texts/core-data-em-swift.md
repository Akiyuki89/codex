> [!definicao]
>
> **Core Data** é a biblioteca que a Apple usa há muitos anos para guardar objetos e as ligações entre eles. No iPhone, existe desde o iOS 3, de 2009. O [SwiftData](/conceitos/swiftdata) foi construído **sobre** ela. Você a encontra em quase todo projeto com mais de alguns anos.

> [!analogia] O prédio antigo de fachada nova
>
> A fachada foi reformada: porta de vidro, elevador novo, botões claros. Por dentro, o **encanamento é o mesmo** de sempre, e funciona. Quem mora ali há vinte anos entra pela porta dos fundos, com a chave de metal, e chega aos **mesmos apartamentos**. Ninguém precisa demolir nada para usar a entrada nova.

```animacao
predio-de-fachada-nova-sw
```

## As mesmas peças, com outros nomes

| Papel | Core Data | SwiftData |
| --- | --- | --- |
| O desenho das fichas | Um arquivo `.xcdatamodeld`, desenhado no Xcode | As classes `@Model` |
| A ficha | `NSManagedObject` | A própria classe |
| O armário | `NSPersistentContainer` | `ModelContainer` |
| A mesa | `NSManagedObjectContext` | `ModelContext` |
| A pergunta | `NSFetchRequest` e `NSPredicate` | `FetchDescriptor` e `#Predicate` |
| Na tela | `@FetchRequest` | `@Query` |
| O número da ficha | `NSManagedObjectID` | `PersistentIdentifier` |

## Abrir o armário

```swift Pilha.swift
import CoreData

final class Armario {
    let container: NSPersistentContainer

    init() {
        container = NSPersistentContainer(name: "Horta")
        container.loadPersistentStores { _, erro in
            if let erro { fatalError("não abriu o banco: \(erro)") }
        }
        container.viewContext.automaticallyMergesChangesFromParent = true
    }
}
```

`"Horta"` é o nome do arquivo de modelo. **`viewContext`** é a mesa da tela, presa à [thread principal](/conceitos/mainactor-em-swift). A última linha faz a tela receber o que outros contextos gravarem.

## Buscar e gravar

```swift Regas.swift
func sedentas(em contexto: NSManagedObjectContext) throws -> [Planta] {
    let pedido = Planta.fetchRequest()
    pedido.predicate = NSPredicate(format: "regasPorSemana >= %d", 4)
    pedido.sortDescriptors = [NSSortDescriptor(key: "nome", ascending: true)]
    pedido.fetchLimit = 20
    return try contexto.fetch(pedido)
}

func criar(_ nome: String, em contexto: NSManagedObjectContext) throws {
    let planta = Planta(context: contexto)
    planta.nome = nome
    planta.regasPorSemana = 3
    if contexto.hasChanges { try contexto.save() }
}
```

Compare com o [`#Predicate`](/conceitos/relacoes-e-consultas-no-swiftdata). Aqui, a pergunta é um **texto**: `"regasPorSemama >= %d"`, com um erro de digitação, compila e só derruba o aplicativo ao rodar. E não há salvamento automático: sem `save()`, nada vai para o disco.

A classe `Planta` é gerada pelo Xcode a partir do desenho. Se ela não aparece, veja **Codegen** no editor do modelo.

## A regra das filas

É a causa mais comum de quedas em projetos com Core Data:

**Um objeto só pode ser tocado na fila do contexto que o trouxe.**

Para trabalho pesado, peça outro contexto e use `perform`, que roda o bloco na fila certa:

```swift Importar.swift
func importar(_ nomes: [String], com container: NSPersistentContainer) async throws {
    let contexto = container.newBackgroundContext()
    try await contexto.perform {
        for nome in nomes {
            let planta = Planta(context: contexto)
            planta.nome = nome
        }
        try contexto.save()
    }
}

func renomear(_ id: NSManagedObjectID, para nome: String,
              com container: NSPersistentContainer) async throws {
    let contexto = container.newBackgroundContext()
    try await contexto.perform {
        guard let planta = try contexto.existingObject(with: id) as? Planta else { return }
        planta.nome = nome
        try contexto.save()
    }
}
```

Entre filas viaja o **`objectID`**, nunca o objeto. É a mesma ideia do `persistentModelID`. A diferença é que aqui o compilador quase não ajuda. Para pegar o erro cedo, ligue no scheme o argumento **`-com.apple.CoreData.ConcurrencyDebug 1`**: o aplicativo para no lugar exato da violação.

## Uma ficha só abre quando é lida

Um `fetch` de mil plantas não traz mil plantas completas. Cada objeto pode vir como um **fault**, uma ficha fechada, com o nome do lado de fora. Ao ler `planta.nome`, ela se abre. O modelo abaixo mostra a ideia em Swift comum:

```swift main.swift
final class Banco {
    private(set) var idas = 0
    let linhas = [1: "Salsa", 2: "Alecrim", 3: "Menta"]
    func ler(_ ids: [Int]) -> [Int: String] {
        idas += 1
        return linhas.filter { ids.contains($0.key) }
    }
}

final class Ficha {
    let id: Int
    private let banco: Banco
    private var conteudo: String?
    init(id: Int, banco: Banco, conteudo: String? = nil) {
        (self.id, self.banco, self.conteudo) = (id, banco, conteudo)
    }
    var nome: String {
        if conteudo == nil { conteudo = banco.ler([id])[id] }
        return conteudo ?? ""
    }
}

let umaPorVez = Banco()
let fechadas = [1, 2, 3].map { Ficha(id: $0, banco: umaPorVez) }
print(fechadas.map(\.nome), "->", umaPorVez.idas, "idas ao banco")

let deUmaVez = Banco()
let lidas = deUmaVez.ler([1, 2, 3])
let abertas = [1, 2, 3].map { Ficha(id: $0, banco: deUmaVez, conteudo: lidas[$0]) }
print(abertas.map(\.nome), "->", deUmaVez.idas, "ida ao banco")
```

```text
["Salsa", "Alecrim", "Menta"] -> 3 idas ao banco
["Salsa", "Alecrim", "Menta"] -> 1 ida ao banco
```

Com mil linhas e uma relação lida em cada uma, são mil idas. No Core Data, `relationshipKeyPathsForPrefetching` traz as relações de uma vez.

## Os dois no mesmo aplicativo

A Apple mostra, em um projeto de exemplo, o caminho da **convivência**: o aplicativo continua em Core Data, e uma parte nova, como um widget, usa SwiftData sobre o **mesmo arquivo**. Para isso:

- As classes `@Model` têm **os mesmos nomes** de entidades, campos e relações.
- Os dois lados apontam para o mesmo endereço, em um App Group se forem programas diferentes.
- O Core Data liga o histórico persistente, para um lado enxergar o que o outro gravou.

| Situação | Caminho |
| --- | --- |
| Aplicativo novo, iOS 17 ou mais | SwiftData |
| Projeto antigo que funciona | Fique no Core Data |
| Projeto antigo, tela nova em SwiftUI | Core Data com `@FetchRequest`, ou convivência |
| Precisa de um recurso que só o Core Data tem | Core Data |

> [!sim] Esconda atrás de um repositório
>
> Se as telas recebem uma struct `Planta`, e não o `NSManagedObject`, trocar o banco vira trabalho de **um arquivo**. É o melhor preparo para uma [migração aos poucos](/conceitos/migrar-um-projeto-antigo-aos-poucos-em-swift).

> [!nao] Não migre por moda
>
> O Core Data não está obsoleto. Reescrever a gravação de dados de um aplicativo que funciona traz risco para quem já o usa. Migre quando houver um ganho que você saiba dizer qual é.

> [!atencao] O fatalError da abertura
>
> Os modelos do Xcode trazem um `fatalError` quando o banco não abre. No desenvolvimento, serve. Em produção, disco cheio ou uma migração que falhou viram um aplicativo que **nunca mais abre**. Troque por uma tela que explique e ofereça ajuda.
