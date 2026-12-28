> [!definicao]
>
> O **Swift Package Manager**, ou **SwiftPM**, é a ferramenta oficial que organiza código Swift em **pacotes**, baixa os pacotes de outras pessoas, compila e testa tudo. Ele vem com o Swift e já está dentro do Xcode. Um **pacote** é uma pasta com código e um arquivo, o `Package.swift`, que descreve o que há nela.

> [!analogia] O bolo com a mesma marca e o mesmo lote
>
> A receita diz “farinha de trigo, marca tal, **de 1 kg para cima**”. Dá certo com várias. Mas a confeitaria que vende o mesmo bolo todo dia anota **o lote** que usou: marca, data e número. Quem assar amanhã usa aquele lote, e o bolo sai igual. Mudar de lote é uma decisão, com prova antes. E a confeiteira não compra o recheio de qualquer um, porque quem come o bolo é o cliente **dela**.

```animacao
mesmo-lote-de-farinha-sw
```

## A forma de um pacote

```arvore
RegrasDaHorta
├── Package.swift                 # o que há aqui
├── Package.resolved              # versões travadas
├── Sources
│   └── RegrasDaHorta             # um alvo: um módulo
│       ├── PorLocal.swift
│       ├── Dicas.swift
│       └── Recursos
│           └── dicas.json
└── Tests
    └── RegrasDaHortaTests
        └── RegrasTests.swift
```

`swift package init` cria o esqueleto. No Xcode, é File > New > Package. O `Package.swift` é código Swift comum, que monta um objeto:

```swift Package.swift
// swift-tools-version: 6.4
import PackageDescription

let package = Package(
    name: "RegrasDaHorta",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: [
        .library(name: "RegrasDaHorta", targets: ["RegrasDaHorta"])
    ],
    dependencies: [
        .package(url: "https://github.com/apple/swift-collections.git", from: "1.3.0")
    ],
    targets: [
        .target(
            name: "RegrasDaHorta",
            dependencies: [.product(name: "OrderedCollections", package: "swift-collections")],
            resources: [.process("Recursos")]
        ),
        .testTarget(name: "RegrasDaHortaTests", dependencies: ["RegrasDaHorta"])
    ]
)
```

A primeira linha parece um comentário e **não é**: ela diz a versão mínima das ferramentas, e muda o que o arquivo aceita. Precisa ser a primeira.

| Palavra | O que é |
| --- | --- |
| **Alvo** (`target`) | Uma pasta de código que vira um [módulo](/conceitos/modulos-e-controle-de-acesso-em-swift). É o que você importa |
| **Produto** (`product`) | O que outros pacotes podem usar. Alvo sem produto é assunto interno |
| **Dependência** (`dependency`) | Outro pacote, com a faixa de versões aceita |
| **Recurso** (`resource`) | Arquivo que vai junto e não é código |

A confusão mais comum: a dependência entra **duas vezes**. Uma no pacote, para baixar. Outra no alvo, para usar. Esquecer a segunda dá “no such module”.

## O código

Só o que é [`public`](/conceitos/modulos-e-controle-de-acesso-em-swift) aparece para quem importa. E o `init` de uma `struct` pública também precisa ser escrito e marcado:

```swift Sources/RegrasDaHorta/PorLocal.swift
import OrderedCollections

public struct Planta: Equatable, Sendable {
    public let nome: String
    public let local: String

    public init(nome: String, local: String) {
        self.nome = nome
        self.local = local
    }
}

/// Junta por local, na ordem em que cada local apareceu.
public func porLocal(_ plantas: [Planta]) -> [(local: String, nomes: [String])] {
    OrderedDictionary(grouping: plantas, by: \.local).map { ($0.key, $0.value.map(\.nome)) }
}
```

O `OrderedDictionary`, da biblioteca de coleções da Apple, é um dicionário que lembra a ordem de chegada.

Os recursos são lidos por `Bundle.module`, um atalho que o SwiftPM cria para cada alvo que tem recursos. `Bundle.main` é o do aplicativo, e não acharia o arquivo:

```swift Sources/RegrasDaHorta/Dicas.swift
import Foundation

public func dicas() throws -> [String: String] {
    guard let arquivo = Bundle.module.url(forResource: "dicas", withExtension: "json") else {
        throw CocoaError(.fileNoSuchFile)
    }
    return try JSONDecoder().decode([String: String].self, from: Data(contentsOf: arquivo))
}
```

```swift Tests/RegrasDaHortaTests/RegrasTests.swift
import RegrasDaHorta
import Testing

@Test func juntaNaOrdemEmQueApareceu() {
    let grupos = porLocal([
        Planta(nome: "Hortelã", local: "Varanda"),
        Planta(nome: "Cacto", local: "Sala"),
        Planta(nome: "Tomate", local: "Varanda")
    ])
    #expect(grupos.map(\.local) == ["Varanda", "Sala"])
    #expect(grupos[0].nomes == ["Hortelã", "Tomate"])
}

@Test func achaAsDicas() throws {
    #expect(try dicas()["cacto"] != nil)
}
```

Rodamos este pacote de verdade. `swift test` baixa a dependência, compila e testa. O fim da saída:

```text
✔ Test juntaNaOrdemEmQueApareceu() passed after 0.001 seconds.
✔ Test achaAsDicas() passed after 0.001 seconds.
✔ Test run with 2 tests in 0 suites passed after 0.001 seconds.
```

## Que versões aceitar

As versões têm três números, como **1.3.0**: quebra, novidade, conserto. É o **versionamento semântico**: mudou o primeiro, algo que você usa pode ter quebrado.

| Você escreve | Aceita |
| --- | --- |
| `from: "1.3.0"` | De 1.3.0 até antes de **2.0.0** |
| `.upToNextMinor(from: "1.3.0")` | De 1.3.0 até antes de **1.4.0** |
| `"1.3.0"..<"1.5.0"` | A faixa escrita |
| `exact: "1.3.0"` | Só ela |
| `branch: "main"` | O que estiver lá hoje. Só durante o desenvolvimento |
| `path: "../Horta"` | A pasta ao lado, sem versão |

Conferimos as quatro primeiras com `swift package dump-package`, que mostra como o arquivo foi entendido. Ele revela uma pegadinha: `from: "0.4.0"` aceita até antes da **1.0.0**. Pacotes que começam com zero costumam quebrar a cada número do meio. Para eles, prefira `.upToNextMinor`.

## O arquivo que trava

`from: "1.3.0"` é uma faixa. Qual versão entrou de verdade? O `Package.resolved` responde. Este é o do nosso pacote, cortado:

```json Package.resolved
{
  "pins" : [
    {
      "identity" : "swift-collections",
      "location" : "https://github.com/apple/swift-collections.git",
      "state" : {
        "revision" : "c423e344e9d88520855da70b8e51c38624895e8b",
        "version" : "1.7.8"
      }
    }
  ],
  "version" : 3
}
```

Pedimos “1.3.0 ou mais”, e veio a **1.7.8**. Enquanto esse arquivo existir, todo mundo recebe a 1.7.8, mesmo que saiam versões mais novas, até alguém decidir mudar.

- **Aplicativo:** guarde o arquivo no git. No Xcode, ele fica dentro do projeto, em `project.xcworkspace/xcshareddata/swiftpm`.
- **Biblioteca:** ele não vale para quem usa a sua biblioteca. Quem manda é a faixa do `Package.swift`.

| Comando | Faz |
| --- | --- |
| `swift package resolve` | Baixa o que o arquivo trava |
| `swift package update` | Procura versões novas **dentro da faixa** e reescreve o arquivo |
| `swift package show-dependencies` | Mostra a árvore inteira, inclusive os pacotes dos pacotes |

## No Xcode

Em **File > Add Package Dependency**, cole o endereço, escolha a regra de versão e diga em **que alvo** o produto entra. Para um pacote seu, arraste a pasta para dentro do projeto: ele vira um pacote local, editável ali mesmo, sem número de versão. É assim que quase todo aplicativo começa a se dividir em [pacotes por funcionalidade](/conceitos/pacotes-por-funcionalidade-em-swift).

## Partes opcionais

Desde o Swift 6.1, um pacote pode oferecer **traits**: partes que só entram se alguém pedir. Uma biblioteca de configuração pode trazer a leitura de YAML como opcional, e quem não usa não baixa o que ela precisa:

```swift Package.swift
.package(url: "https://github.com/apple/swift-configuration.git", from: "1.0.0", traits: [.defaults, "YAML"])
```

`.defaults` mantém o que já vinha ligado. Sem ele, a lista **substitui** o padrão.

> [!sim] Olhe quem vem junto
>
> Antes de adotar um pacote, rode `swift package show-dependencies`. Um que parece pequeno pode trazer oito. Veja também a última versão, quantas pessoas mantêm e a licença.

> [!nao] Pacote de 20 linhas não vale a dependência
>
> Um `Color(hex:)` se escreve em cinco minutos. A dependência fica anos, pode ser abandonada e, se for tomada por alguém mal-intencionado, roda **dentro** do seu aplicativo.

> [!atencao] Resolveu errado, limpe na ordem
>
> Quando o Xcode insiste numa versão, tente File > Packages > Reset Package Caches antes de apagar pastas. E desconfie de duas dependências que pedem faixas **sem encontro**, como 1.x e 2.x do mesmo pacote: não há versão que sirva às duas.
