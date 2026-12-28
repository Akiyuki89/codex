> [!definicao]
>
> Um **teste automatizado** é um programa que usa o seu código e confere o resultado sozinho. A **estratégia de testes** é decidir o que conferir em cada camada: a regra, os dados, o estado da tela e o aplicativo inteiro. O bom teste é o **menor** que ainda pegaria o defeito.

> [!analogia] O tempero, o prato e o jantar
>
> Quem cozinha prova três vezes. Prova **o molho na colher**, toda hora, porque custa um segundo. Prova **o prato montado**, para ver se o molho combina com a massa. E, antes da festa, faz **um jantar completo**, com mesa posta. Ninguém serve um jantar inteiro só para descobrir se falta sal no molho.

```animacao
tempero-prato-jantar-sw
```

## Um defeito de beirada

A regra da Minha Horta parece pronta: a planta está com sede quando já passaram os dias combinados desde a última rega.

```swift Sede.swift
struct Planta {
    var nome: String
    var intervalo: Int          // de quantos em quantos dias se rega
    var diasSemRega: Int
}

func estaComSede(_ planta: Planta) -> Bool {
    planta.diasSemRega > planta.intervalo
}
```

Quem escreveu testou com dez dias sem água e achou certo. Um arquivo de testes pergunta também pelas beiradas:

```swift SedeTests.swift
import Testing

@Suite("Sede", .serialized) struct SedeTests {
    @Test("muito tempo sem água dá sede") func atrasada() {
        #expect(estaComSede(Planta(nome: "Manjericão", intervalo: 2, diasSemRega: 10)))
    }
    @Test("regada hoje não tem sede") func regadaHoje() {
        #expect(!estaComSede(Planta(nome: "Manjericão", intervalo: 2, diasSemRega: 0)))
    }
    @Test("no dia combinado já tem sede") func noDiaCerto() {
        #expect(estaComSede(Planta(nome: "Manjericão", intervalo: 2, diasSemRega: 2)))
    }
}
```

```text
✔ Test "muito tempo sem água dá sede" passed after 0.001 seconds.
✔ Test "regada hoje não tem sede" passed after 0.001 seconds.
✘ Test "no dia combinado já tem sede" recorded an issue at SedeTests.swift:11:9: Expectation failed: estaComSede(Planta(nome: "Manjericão", intervalo: 2, diasSemRega: 2))
↳ estaComSede(Planta(nome: "Manjericão", intervalo: 2, diasSemRega: 2)) → false
↳   Planta(nome: "Manjericão", intervalo: 2, diasSemRega: 2) → ()
✘ Test "no dia combinado já tem sede" failed after 0.001 seconds with 1 issue.
✘ Suite "Sede" failed after 0.002 seconds with 1 issue.
✘ Test run with 3 tests in 1 suite failed after 0.002 seconds with 1 issue.
```

O terceiro reprovou. O sinal devia ser `>=`: com `>`, a horta inteira seria regada **um dia depois** do combinado, sempre. Na tela ninguém notaria. O teste nota em milésimos de segundo.

## Três tamanhos

| Tamanho | O que ele usa | Quanto custa | Quantos ter |
| --- | --- | --- | --- |
| **Unidade** | Uma função ou um tipo, sem rede nem disco | Milésimos de segundo | Muitos: é a base |
| **Integração** | Duas ou mais peças de verdade juntas | Um pouco mais, por causa do disco | Alguns |
| **Tela** | O aplicativo aberto num simulador, com toques | Segundos cada um | Poucos |

É a **pirâmide de testes**: larga embaixo, estreita em cima. Quando ela fica de cabeça para baixo, com quase tudo testado pela tela, a bateria demora, falha por motivo que não é defeito, e o time para de olhar.

## Um teste de integração

O teste de unidade não pega erro na **tradução**: um campo com nome trocado no arquivo, uma data gravada de um jeito e lida de outro. Para isso, use o disco de verdade, numa pasta que só o teste conhece:

```swift Caderno.swift
import Foundation

struct Rega: Codable, Equatable {
    var planta: String
    var quando: Date
}

struct Caderno {
    let arquivo: URL

    func guardar(_ regas: [Rega]) throws {
        let codificador = JSONEncoder()
        codificador.dateEncodingStrategy = .iso8601
        try codificador.encode(regas).write(to: arquivo, options: .atomic)
    }
    func ler() throws -> [Rega] {
        guard FileManager.default.fileExists(atPath: arquivo.path) else { return [] }
        let decodificador = JSONDecoder()
        decodificador.dateDecodingStrategy = .iso8601
        return try decodificador.decode([Rega].self, from: Data(contentsOf: arquivo))
    }
}
```

```swift CadernoTests.swift
import Testing
import Foundation

@Suite("Caderno no disco", .serialized) struct CadernoTests {
    let caderno = Caderno(arquivo: FileManager.default.temporaryDirectory
        .appending(path: "horta-\(UUID().uuidString).json"))

    @Test("sem arquivo, a lista vem sem nada") func primeiroUso() throws {
        #expect(try caderno.ler().isEmpty)
    }
    @Test("o que entra é o que sai") func idaEVolta() throws {
        let rega = Rega(planta: "Hortelã", quando: Date(timeIntervalSince1970: 1_000.5))
        try caderno.guardar([rega])
        let volta = try #require(try caderno.ler().first)
        #expect(volta.planta == "Hortelã")
        #expect(volta.quando.timeIntervalSince1970 == 1_000.5)
    }
}
```

```text
✔ Test "sem arquivo, a lista vem sem nada" passed after 0.001 seconds.
✘ Test "o que entra é o que sai" recorded an issue at CadernoTests.swift:16:9: Expectation failed: volta.quando.timeIntervalSince1970 == 1_000.5
↳ volta.quando.timeIntervalSince1970 == 1_000.5 → false
↳   volta.quando.timeIntervalSince1970 → 1000.0
↳   1_000.5 → 1000.5
✘ Test "o que entra é o que sai" failed after 0.001 seconds with 1 issue.
✘ Suite "Caderno no disco" failed after 0.001 seconds with 1 issue.
✘ Test run with 2 tests in 1 suite failed after 0.002 seconds with 1 issue.
```

Surpresa: o formato ISO 8601 do `JSONEncoder` guarda **segundos inteiros**, e a rega perdeu meio segundo no caminho: entrou 1000,5 e voltou 1000. Pode ser aceitável, e aí o teste passa a conferir por segundo; pode não ser, e aí muda o formato gravado. O importante é ter sido **uma decisão**, e não uma descoberta do cliente.

Repare também no `UUID` do nome do arquivo. Cada teste ganha o seu, e um não encontra a sujeira do outro.

## O que testar em cada camada

| Camada | Pergunte | Não pergunte |
| --- | --- | --- |
| [Domínio](/conceitos/entidades-e-casos-de-uso-em-swift) | A regra vale nas beiradas? O valor inválido é recusado? | Se o Swift sabe somar |
| [Dados](/conceitos/repositorios-rede-banco-e-cache-em-swift) | O que grava volta igual? E o JSON sem um campo? E sem rede? | Se o SwiftData grava |
| [Estado da tela](/conceitos/mvvm-com-swiftui) | Depois do toque, o estado é o esperado? E no erro? | A cor do botão |
| View | A tela desenha igual à [imagem aprovada](/conceitos/testes-de-imagem-da-tela-em-swift)? | A conta de dias: ela não deveria estar aqui |
| Aplicativo | Dá para cadastrar uma planta e regar, do toque ao disco? | Cada combinação de formulário |

A regra que resolve dúvida: teste **o que você escreveu**, e não o que a Apple escreveu.

:::nota Faz sentido só com camadas
Se a conta de sede mora dentro do `body` da view, o único jeito de testá-la é abrir a tela e tocar. [Separar em camadas](/conceitos/por-que-separar-em-camadas-em-swift) é o que torna o teste barato possível.
:::

## Onde eles ficam no projeto

O Xcode cria dois alvos de teste (*targets*) junto com o projeto. Um **alvo** é uma coisa que o Xcode sabe montar: o aplicativo é um, cada conjunto de testes é outro.

```arvore
MinhaHorta/
├── MinhaHorta/  # o aplicativo
│   ├── Dominio/
│   ├── Dados/
│   └── Telas/
├── MinhaHortaTests/  # unidade e integração: chamam o código direto
│   ├── SedeTests.swift
│   └── CadernoTests.swift
└── MinhaHortaUITests/  # tela: só enxergam o que a pessoa enxerga
    └── CadastroUITests.swift
```

Os testes do primeiro alvo começam com `@testable import MinhaHorta`. Essa palavra abre para o teste o que é `internal`, o [acesso padrão](/conceitos/modulos-e-controle-de-acesso-em-swift) do Swift. Os do segundo alvo não importam nada do aplicativo: eles o abrem e tocam nele.

Se as regras moram num [pacote](/conceitos/swift-package-manager), melhor ainda: `swift test` roda tudo no terminal, sem simulador.

> [!sim] Escreva o teste antes do conserto
>
> Chegou um defeito? Primeiro o teste que falha por causa dele, depois a correção. Assim você prova que achou a causa certa, e ela nunca volta calada.

> [!nao] Não meça a estratégia pela quantidade
>
> Duzentos testes de `get` e `set` não seguram nada. Três testes na beirada da regra que cobra dinheiro seguram.

> [!atencao] Teste que às vezes falha é defeito
>
> Quase sempre ele depende da hora, da ordem ou de uma sobra no disco. Quem se acostuma a “rodar de novo que passa” deixa de acreditar também na falha verdadeira.
