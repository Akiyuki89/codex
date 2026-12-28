> [!definicao]
>
> Uma **relação** liga uma ficha a outras: uma planta tem muitas regas. Uma **consulta** é a pergunta ao banco: quais fichas, em que ordem, quantas. No [SwiftData](/conceitos/swiftdata), a relação é uma propriedade, e a pergunta é escrita em Swift.

> [!analogia] A árvore genealógica na parede
>
> Cada pessoa tem o seu quadrinho, e as **linhas** ligam pais e filhos. A linha vale para os dois lados: do pai se chega aos filhos, e do filho ao pai. Se um ramo sai da parede, é preciso combinar antes: os netos **saem juntos** ou ficam **soltos**, sem linha? E, para achar “os primos nascidos em julho”, você passa o dedo e pula os que não servem.

```animacao
arvore-genealogica-sw
```

## Um para muitos

```swift Modelos.swift
import Foundation
import SwiftData

@Model
final class Planta {
    #Index<Planta>([\.nome], [\.plantadaEm])

    var nome: String
    var plantadaEm: Date
    @Relationship(deleteRule: .cascade, inverse: \Rega.planta)
    var regas: [Rega] = []

    init(nome: String, plantadaEm: Date = .now) {
        self.nome = nome
        self.plantadaEm = plantadaEm
    }
}

@Model
final class Rega {
    var dia: Date
    var ml: Int
    var planta: Planta?

    init(dia: Date = .now, ml: Int) {
        self.dia = dia
        self.ml = ml
    }
}
```

`regas: [Rega]` de um lado, `planta: Planta?` do outro. O **`inverse`** diz que são as duas pontas da **mesma linha**. Escreva em uma, e a outra acompanha:

```swift Regar.swift
planta.regas.append(Rega(ml: 200))
```

A rega nova já sabe quem é a sua planta.

## O que acontece ao apagar

| `deleteRule` | Ao apagar a planta | Bom para |
| --- | --- | --- |
| `.nullify` (padrão) | As regas ficam, com `planta = nil` | O que tem vida própria |
| `.cascade` | As regas **vão junto** | O que não faz sentido sozinho |
| `.deny` | Não deixa apagar enquanto houver regas | Proteger algo em uso |
| `.noAction` | Nada muda, e você arruma as pontas | Casos raros |

O padrão surpreende. Quem não escreve a regra acaba com milhares de regas **órfãs**, que ninguém vê e que ocupam espaço.

## Filtrar com #Predicate

Um **predicado** é uma pergunta de sim ou não feita a cada ficha. A macro confere os nomes e os tipos na compilação, e o SwiftData o traduz para o banco:

```swift Consultas.swift
@Query(filter: #Predicate<Planta> { $0.regas.isEmpty },
       sort: [SortDescriptor(\Planta.plantadaEm, order: .reverse), SortDescriptor(\Planta.nome)])
private var nuncaRegadas: [Planta]
```

O `#Predicate` vem da Foundation. Por isso, dá para experimentar a lógica com structs comuns, sem banco:

```swift main.swift
import Foundation

struct Planta { let nome: String; let regas: Int; let local: String? }

let horta = [
    Planta(nome: "Salsa", regas: 4, local: "varanda"),
    Planta(nome: "Alecrim", regas: 2, local: nil),
    Planta(nome: "Menta", regas: 5, local: "cozinha"),
    Planta(nome: "Salsão", regas: 5, local: "varanda"),
]

let minimo = 4
let sedentas = #Predicate<Planta> { $0.regas >= minimo && $0.local != nil }
let comSal = #Predicate<Planta> { $0.nome.contains("Sal") }

let ordem = [SortDescriptor(\Planta.regas, order: .reverse), SortDescriptor(\Planta.nome)]

print("sedentas:", try horta.filter(sedentas).sorted(using: ordem).map(\.nome))
print("com Sal: ", try horta.filter(comSal).map(\.nome))
```

```text
sedentas: ["Menta", "Salsão", "Salsa"]
com Sal:  ["Salsa", "Salsão"]
```

A ordem tem dois critérios: mais regas primeiro, e o nome para desempatar. Para buscar o que a **pessoa** digita, prefira `localizedStandardContains`, que ignora maiúsculas e acentos. (Ele não existe no Linux, onde rodamos o ensaio.)

Nem todo código cabe em um predicado. Uma função sua, por exemplo, o banco não sabe executar:

```swift Nao.swift
import Foundation

struct Planta { let nome: String }
func ehTempero(_ nome: String) -> Bool { nome == "Salsa" }

let temperos = #Predicate<Planta> { ehTempero($0.nome) }
```

```text
Nao.swift:6:37: error: Global functions are not supported in this predicate (from macro 'Predicate')
4 | func ehTempero(_ nome: String) -> Bool { nome == "Salsa" }
5 |
...
```

A saída é guardar a resposta como um campo, `ehTempero: Bool`, e filtrar por ele.

## Um filtro que muda com a tela

O `@Query` é montado junto com a view, e por isso não enxerga o texto da [busca](/conceitos/busca-na-lista-em-swift). O arranjo é uma view **filha**, que recebe o texto e monta a consulta no `init`:

```swift ListaFiltrada.swift
struct ListaFiltrada: View {
    @Query private var plantas: [Planta]

    init(busca: String) {
        let filtro = #Predicate<Planta> {
            busca.isEmpty || $0.nome.localizedStandardContains(busca)
        }
        _plantas = Query(filter: filtro, sort: \Planta.nome)
    }

    var body: some View {
        List(plantas) { Text($0.nome) }
    }
}
```

Quando o texto muda, a filha é refeita com outra consulta. `_plantas`, com sublinhado, é o próprio `Query`, e não o resultado dele.

## Com seções, no iOS 27

```swift PorLocal.swift
struct PorLocal: View {
    @Query(sort: \Vaso.nome, sectionBy: \Vaso.local)
    private var vasos: SectionedResults<Vaso, String>

    var body: some View {
        List {
            ForEach(vasos) { secao in
                Section(secao.title) {
                    ForEach(secao) { Text($0.nome) }
                }
            }
        }
    }
}
```

`Vaso` é um `@Model` com `nome` e `local`, dois textos. Até o iOS 26, agrupe à mão com `Dictionary(grouping:by:)`.

## Perguntar sem trazer tudo

Fora da tela, a consulta é um **`FetchDescriptor`**:

```swift Contar.swift
let semana = Date.now.addingTimeInterval(-7 * 24 * 3600)
var ultimas = FetchDescriptor<Rega>(
    predicate: #Predicate { $0.dia > semana },
    sortBy: [SortDescriptor(\.dia, order: .reverse)]
)
print(try contexto.fetchCount(ultimas), "regas na semana")

ultimas.fetchLimit = 20
ultimas.relationshipKeyPathsForPrefetching = [\.planta]
let recentes = try contexto.fetch(ultimas)
```

- **`fetchCount`** conta no banco. `fetch(…).count` traz todas as fichas só para contá-las.
- **`fetchLimit`** traz as primeiras vinte.
- **`relationshipKeyPathsForPrefetching`** busca as plantas de uma vez, e não uma por linha da lista.

O **`#Index`** do começo, disponível a partir do iOS 18, é o índice do livro: o banco acha pelo nome sem ler ficha por ficha. Ele acelera a leitura e custa um pouco a cada gravação.

> [!sim] Filtre no banco, e não no array
>
> `plantas.filter { … }` depois do `@Query` traz tudo para a memória e refaz a conta a cada desenho. Ponha a condição no predicado.

> [!nao] Não dependa da ordem de planta.regas
>
> A lista de uma relação **não garante** a ordem em que você inseriu. Ordene ao mostrar, `planta.regas.sorted { $0.dia < $1.dia }`, ou faça uma consulta.

> [!atencao] Copie o valor antes do predicado
>
> `#Predicate { $0.dia > .now }` ou `$0.planta == outra` costumam falhar, às vezes só ao rodar. Guarde o valor em um `let` simples, como a data `semana` acima, e use o `let` dentro da macro. Para comparar modelos, compare o `persistentModelID`.
