> [!definicao]
>
> Um código **depende** de outro quando cita o nome dele: sem o segundo, o primeiro não compila. A **regra da dependência** diz para que lado essas citações podem apontar: sempre **para dentro**, da tela e dos dados para as regras. O domínio não cita ninguém de fora.

> [!analogia] A rua de mão única
>
> A rua leva todos os carros do bairro **para a praça**, e nenhum pode voltar por ela. Quem mora na praça não precisa saber quais ruas existem, nem quando uma entra em obra. Se a prefeitura fecha a rua do mercado, a praça segue igual. Agora imagine mão dupla em tudo: qualquer obra, em qualquer esquina, **trava a praça**.

```animacao
rua-de-mao-unica-sw
```

## Quem conhece quem

| De → para | Pode? | Exemplo |
| --- | --- | --- |
| Tela → aplicação | Sim | O view model chama `RegarPlanta` |
| Dados → domínio | Sim | O repositório devolve `Planta` |
| Domínio → dados | **Não** | `Planta` chamando `URLSession` |
| Domínio → tela | **Não** | `Planta` com uma propriedade `Color` |
| Tela → dados | Evite | A tela criando o banco. Quem cria é a raiz |

O motivo é a **frequência de mudança**. O desenho da tela muda todo mês. O banco muda uma vez por ano. “Planta com sede é a que passou do intervalo” não muda nunca. Se o que nunca muda citar o que muda todo mês, ele vai mudar todo mês também.

## Antes: a regra presa ao banco

```swift RegarPlanta.swift
import GRDB          // a regra cita o banco

struct RegarPlanta {
    let banco: DatabaseQueue

    func callAsFunction(id: Int64) async throws {
        try await banco.write { db in
            try db.execute(
                sql: "UPDATE planta SET ultimaRega = ? WHERE id = ?",
                arguments: [Date.now, id]
            )
        }
    }
}
```

Parece curto e bom. Agora veja o que ele obriga:

- Para testar “regar atualiza a data”, é preciso criar um banco com a tabela certa.
- Trocar o GRDB pelo SwiftData **reescreve a regra**, que não mudou.
- O widget que quiser regar precisa carregar o GRDB inteiro.

## Depois: a seta vira

A regra precisa de alguém que guarde. Em vez de citar o banco, ela descreve **o serviço** de que precisa. O protocolo mora do lado de dentro, junto de quem usa:

```swift Dominio/Horta.swift
import Foundation

struct Planta: Equatable, Sendable {
    let id: Int
    let nome: String
    var ultimaRega: Date?
}

protocol RepositorioDePlantas: Sendable {
    func planta(_ id: Int) async throws -> Planta?
    func guardar(_ planta: Planta) async throws
}

struct RegarPlanta: Sendable {
    let plantas: any RepositorioDePlantas
    let agora: @Sendable () -> Date

    func callAsFunction(id: Int) async throws {
        guard var planta = try await plantas.planta(id) else { return }
        planta.ultimaRega = agora()
        try await plantas.guardar(planta)
    }
}
```

E a borda **obedece**. Duas bordas, a mesma regra:

```swift Dados/Repositorios.swift
actor PlantasNaMemoria: RepositorioDePlantas {
    private var guardadas: [Int: Planta]
    init(_ plantas: [Planta]) { guardadas = Dictionary(uniqueKeysWithValues: plantas.map { ($0.id, $0) }) }

    func planta(_ id: Int) -> Planta? { guardadas[id] }
    func guardar(_ planta: Planta) { guardadas[planta.id] = planta }
}

/// Embrulha outro repositório e anota cada ida.
actor PlantasComDiario: RepositorioDePlantas {
    private let dentro: any RepositorioDePlantas
    private(set) var diario: [String] = []
    init(_ dentro: any RepositorioDePlantas) { self.dentro = dentro }

    func planta(_ id: Int) async throws -> Planta? {
        diario.append("leu \(id)")
        return try await dentro.planta(id)
    }

    func guardar(_ planta: Planta) async throws {
        diario.append("guardou \(planta.id)")
        try await dentro.guardar(planta)
    }
}
```

```swift main.swift
let meioDia = Date(timeIntervalSince1970: 1_798_470_000)
let memoria = PlantasNaMemoria([Planta(id: 7, nome: "Hortelã")])
let comDiario = PlantasComDiario(memoria)

try await RegarPlanta(plantas: comDiario, agora: { meioDia })(id: 7)
print("regada:", await memoria.planta(7)?.ultimaRega == meioDia)
print("diário:", await comDiario.diario)
```

```text
regada: true
diário: ["leu 7", "guardou 7"]
```

`RegarPlanta` não mudou uma letra para ganhar um diário. Ela nem sabe que ele existe.

## A chamada sai, a dependência não

Este é o ponto que mais confunde. Durante a execução, `RegarPlanta` **chama** o banco. A chamada vai para fora. Mas, no código escrito, `RegarPlanta` cita só o protocolo, que está dentro, e é o banco que cita o protocolo.

| | Aponta para |
| --- | --- |
| A chamada, com o aplicativo rodando | De dentro para fora |
| A citação, no código | De fora para dentro |

Virar a segunda sem mexer na primeira é a **inversão de dependência**. Ela custa um protocolo e só vale a pena na **fronteira** entre camadas.

## As três tentações

**Uma cor no domínio.** Parece prático, e arrasta o SwiftUI para dentro da regra:

```swift Planta+Cor.swift
import SwiftUI       // no domínio, não

extension Planta {
    var cor: Color { ultimaRega == nil ? .red : .green }
}
```

O domínio diz o **fato**, e a tela escolhe a cor:

```swift main.swift
enum Sede: String, CaseIterable { case nenhuma, hoje, atrasada }     // domínio

func simbolo(_ sede: Sede) -> (nome: String, texto: String) {        // tela
    switch sede {
    case .nenhuma: ("leaf", "Em dia")
    case .hoje: ("drop", "Regar hoje")
    case .atrasada: ("drop.triangle", "Atrasada")
    }
}

for sede in Sede.allCases { print(sede.rawValue, "->", simbolo(sede).nome, "|", simbolo(sede).texto) }
```

```text
nenhuma -> leaf | Em dia
hoje -> drop | Regar hoje
atrasada -> drop.triangle | Atrasada
```

**O `Codable` com os nomes da API.** No dia em que o servidor trocar `days` por `interval`, o domínio muda junto. O formato de fora pertence à borda, como mostra [Mapear dados entre camadas](/conceitos/mapear-dados-entre-camadas-em-swift).

**O `UIImage` na planta.** Guarde o **nome** do arquivo da foto. Quem abre a imagem é a tela.

## Vigiar sem depender da memória

Numa pasta comum, nada impede o `import` errado. Um conferente pequeno resolve. Ele lê cada arquivo e compara os imports com a lista de cada pasta:

```swift main.swift
import Foundation

let permitido: [String: Set<String>] = [
    "Dominio": ["Foundation"],
    "Aplicacao": ["Foundation"],
    "Dados": ["Foundation", "GRDB"],
    "Tela": ["Foundation", "Observation", "SwiftUI"]
]

func infracoes(em arquivos: [String: String]) -> [String] {
    arquivos.sorted { $0.key < $1.key }.flatMap { caminho, texto in
        let pasta = String(caminho.prefix { $0 != "/" })
        let imports = texto.split(separator: "\n")
            .filter { $0.hasPrefix("import ") }
            .map { String($0.dropFirst(7).prefix { !$0.isWhitespace }) }
        return imports
            .filter { !(permitido[pasta] ?? []).contains($0) }
            .map { "\(caminho): \(pasta) não pode importar \($0)" }
    }
}

let projeto = [
    "Dominio/Planta.swift": "import Foundation\nimport SwiftUI   // só uma cor\nstruct Planta {}",
    "Aplicacao/RegarPlanta.swift": "import Foundation\nstruct RegarPlanta {}",
    "Dados/PlantasNoBanco.swift": "import Foundation\nimport GRDB\nstruct PlantasNoBanco {}",
    "Tela/TelaDeHoje.swift": "import SwiftUI\nimport GRDB\nstruct TelaDeHoje {}"
]
let achadas = infracoes(em: projeto)
print(achadas.isEmpty ? "tudo certo" : achadas.joined(separator: "\n"))
```

```text
Dominio/Planta.swift: Dominio não pode importar SwiftUI
Tela/TelaDeHoje.swift: Tela não pode importar GRDB
```

Rode isso no servidor de integração, lendo as pastas de verdade, e a regra deixa de depender de alguém lembrar na revisão. O conferente tem um limite: dentro de um mesmo alvo, a `Planta` pode citar `TelaDeHoje` sem `import` nenhum. Para o **compilador** recusar também isso, cada camada precisa virar um módulo, assunto de [Regras de dependência entre pacotes](/conceitos/regras-de-dependencia-entre-pacotes-em-swift).

> [!sim] Leia só os imports
>
> Abra os arquivos do domínio e olhe as primeiras linhas. `Foundation` e mais nada é o esperado. É a conferência mais barata que existe, e leva um minuto.

> [!nao] Não inverta tudo
>
> Um protocolo para cada `struct` só dá trabalho. Inverta onde há **fronteira**: rede, banco, relógio, arquivos, localização. Entre duas regras do domínio, chame direto.

> [!atencao] O `Foundation` é uma concessão
>
> A rigor, `Date` e `Calendar` também vêm de fora. Só que eles são estáveis há anos e existem em toda plataforma do Swift, inclusive no servidor. Trocar isso por tipos próprios custa caro e não rende.
