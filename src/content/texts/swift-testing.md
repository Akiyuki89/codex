> [!definicao]
>
> **Swift Testing** é a biblioteca de testes do Swift. Ela vem com o Xcode e com o próprio Swift, inclusive no Linux. Você marca uma função com `@Test`, escreve a condição dentro de `#expect`, e a biblioteca acha, roda e relata. É a escolha padrão para código novo; a mais antiga, **XCTest**, continua funcionando ao lado.

> [!analogia] A lista do piloto
>
> Antes de decolar, o piloto não “dá uma olhada geral”. Ele tem uma **lista escrita**: combustível, *confere*; portas, *confere*. A maioria dos itens que falham vai para o relatório, e a leitura segue. Mas há item que **para tudo**: sem combustível, não faz sentido conferir as luzes. O `#expect` é o item comum. O `#require` é o que para tudo.

```animacao
lista-do-piloto-sw
```

## O primeiro teste

```swift Rega.swift
struct Planta: Equatable {
    var nome: String
    var intervalo: Int
    var regas: [Int] = []          // dia de cada rega, contando do começo do ano

    enum Erro: Error, Equatable { case diaRepetido(Int) }

    mutating func regar(noDia dia: Int) throws(Erro) {
        guard !regas.contains(dia) else { throw .diaRepetido(dia) }
        regas.append(dia)
        regas.sort()
    }
    var proxima: Int? { regas.last.map { $0 + intervalo } }
}
```

```swift RegaTests.swift
import Testing

@Test("a próxima rega conta do último dia") func proxima() throws {
    var planta = Planta(nome: "Manjericão", intervalo: 2)
    try planta.regar(noDia: 10)
    #expect(planta.proxima == 13)
}
```

```text
✘ Test "a próxima rega conta do último dia" recorded an issue at RegaTests.swift:6:5: Expectation failed: planta.proxima == 13
↳ planta.proxima == 13 → false
↳   planta.proxima → 12
↳     some → 12
↳     some → 13
✘ Test "a próxima rega conta do último dia" failed after 0.001 seconds with 1 issue.
✘ Test run with 1 test in 0 suites failed after 0.001 seconds with 1 issue.
```

O erro foi de propósito (10 + 2 dá 12) para você ver a mensagem. Ela traz **os valores**: `planta.proxima` valia 12. Quem faz isso é a [macro](/conceitos/macros-em-swift): `#expect` lê a expressão que você escreveu, guarda cada pedaço e mostra na falha. Por isso basta uma só, com os operadores comuns: `==`, `<`, `!`, `contains`.

## `#expect` anota, `#require` para

```swift ProximaTests.swift
import Testing

@Suite("Próxima rega", .serialized) struct ProximaTests {
    var planta = Planta(nome: "Hortelã", intervalo: 3)

    @Test("duas conferências erradas, dois recados") func anota() {
        #expect(planta.nome == "Alecrim")
        #expect(planta.intervalo == 7)
    }
    @Test("sem rega, para na primeira linha") func para() throws {
        let dia = try #require(planta.proxima, "a planta nunca foi regada")
        #expect(dia > 0)
    }
}
```

```text
✘ Test "duas conferências erradas, dois recados" recorded an issue at ProximaTests.swift:7:9: Expectation failed: planta.nome == "Alecrim"
↳ planta.nome == "Alecrim" → false
↳   planta.nome → "Hortelã"
✘ Test "duas conferências erradas, dois recados" recorded an issue at ProximaTests.swift:8:9: Expectation failed: planta.intervalo == 7
↳ planta.intervalo == 7 → false
↳   planta.intervalo → 3
✘ Test "duas conferências erradas, dois recados" failed after 0.001 seconds with 2 issues.
✘ Test "sem rega, para na primeira linha" recorded an issue at ProximaTests.swift:11:23: Expectation failed: planta.proxima
↳ a planta nunca foi regada
↳ planta.proxima → nil
↳   planta → Planta(nome: "Hortelã", intervalo: 3, regas: [])
↳     nome → "Hortelã"
↳     intervalo → 3
↳     regas → []
↳   proxima → nil
✘ Test "sem rega, para na primeira linha" failed after 0.001 seconds with 1 issue.
✘ Suite "Próxima rega" failed after 0.001 seconds with 3 issues.
✘ Test run with 2 tests in 1 suite failed after 0.002 seconds with 3 issues.
```

O primeiro teste deu dois recados, porque `#expect` segue em frente. O segundo deu um: sem a data, a linha de baixo não teria o que comparar. Repare em outro uso do `#require`: ele **abre o optional**. Se há valor, entrega; se não há, encerra o teste com um recado, em vez de derrubar tudo como a [exclamação](/conceitos/o-perigo-da-exclamacao-em-swift) faria.

## Conferir um erro esperado

```swift ErrosTests.swift
import Testing

@Suite("Erros", .serialized) struct ErrosTests {
    @Test("não rega duas vezes no mesmo dia") func repetido() throws {
        var planta = Planta(nome: "Hortelã", intervalo: 3)
        try planta.regar(noDia: 5)
        #expect(throws: Planta.Erro.diaRepetido(5)) { try planta.regar(noDia: 5) }
        #expect(planta.regas == [5])
    }
    @Test("dia negativo encerra o programa") func negativo() async {
        await #expect(processExitsWith: .failure) {
            let dia = -1
            precondition(dia >= 0, "dia inválido")
        }
    }
}
```

```text
✔ Test "não rega duas vezes no mesmo dia" passed after 0.001 seconds.
✔ Test "dia negativo encerra o programa" passed after 0.008 seconds.
✔ Suite "Erros" passed after 0.010 seconds.
✔ Test run with 2 tests in 1 suite passed after 0.011 seconds.
```

O segundo é um **teste de saída** (*exit test*). O [`precondition`](/conceitos/precondition-assert-e-fatalerror-em-swift) encerra o programa, e encerraria os testes junto. Então a biblioteca abre **outro processo**, deixa que ele caia e confere como caiu. Isso vale no Mac e no Linux, e não no iPhone nem no simulador: ali, deixe a regra num pacote e rode no Mac.

## A suíte: uma cópia por teste

Uma **suíte** é um tipo com testes dentro. O `init` prepara; cada teste ganha **uma cópia nova**:

```swift SuiteTests.swift
import Testing

@Suite("Cada teste, uma horta", .serialized) struct HortaTests {
    var horta: [Planta]

    init() { horta = [Planta(nome: "Manjericão", intervalo: 2)] }

    @Test mutating func `apagar deixa a horta sem planta`() {
        horta.removeAll()
        #expect(horta.isEmpty)
    }
    @Test func `o teste vizinho não percebeu`() {
        #expect(horta.count == 1)
    }
}
```

```text
✔ Test "apagar deixa a horta sem planta" passed after 0.001 seconds.
✔ Test "o teste vizinho não percebeu" passed after 0.001 seconds.
✔ Suite "Cada teste, uma horta" passed after 0.001 seconds.
✔ Test run with 2 tests in 1 suite passed after 0.001 seconds.
```

O nome entre crases é outra forma de escrever a frase, sem repetir. E a cópia nova importa porque os testes rodam **ao mesmo tempo**, em qualquer ordem. O que eles compartilham, como um arquivo, um `static var` ou o relógio, vira falha que aparece um dia sim, outro não. Use `.serialized` na suíte só quando não der para separar. Aqui, ele está nos exemplos para a saída aparecer em ordem.

## Características

Elas vão nos parênteses de `@Test` e de `@Suite`; na suíte, valem para todos de dentro.

| Característica | Para quê |
| --- | --- |
| `.tags(.dinheiro)` | Agrupar testes de arquivos diferentes. Declare em `extension Tag { @Tag static var dinheiro: Self }` |
| `.enabled(if: …)` | Rodar só se a condição valer |
| `.disabled("espera o servidor novo")` | Pular, dizendo por quê |
| `.timeLimit(.minutes(1))` | Falhar se demorar mais. A unidade é minuto |
| `.serialized` | Um de cada vez, dentro da suíte |
| `.bug("https://…")` | Ligar o teste ao registro do defeito |

Para um defeito que já se conhece e ainda não se consertou, não apague nem desligue o teste. Embrulhe:

```swift ConhecidoTests.swift
import Testing

extension Tag { @Tag static var calendario: Self }

@Test("virada do ano", .tags(.calendario), .timeLimit(.minutes(1))) func virada() throws {
    var planta = Planta(nome: "Alecrim", intervalo: 7)
    try planta.regar(noDia: 363)
    withKnownIssue("a conta ainda não vira o ano") {
        #expect(planta.proxima == 5)
    }
}
```

```text
━ Test "virada do ano" recorded a known issue at ConhecidoTests.swift:9:9: Expectation failed: planta.proxima == 5
↳ a conta ainda não vira o ano
↳ planta.proxima == 5 → false
↳   planta.proxima → 370
↳     some → 370
↳     some → 5
━ Test "virada do ano" passed after 0.001 seconds with 1 known issue.
━ Test run with 1 test in 0 suites passed after 0.002 seconds with 1 known issue.
```

O teste passa e fica anotado como problema conhecido. No dia em que alguém consertar a virada, o `withKnownIssue` **falha**, avisando que já dá para tirar o embrulho.

## E o XCTest?

| XCTest | Swift Testing |
| --- | --- |
| `class RegaTests: XCTestCase` | `struct RegaTests`, sem herdar de nada |
| `func testProxima()` | `@Test func proxima()` |
| `XCTAssertEqual(a, b)` e as outras funções `XCTAssert…` | `#expect(a == b)` |
| `XCTUnwrap(x)` | `#require(x)` |
| `setUp()` e `tearDown()` | `init` e `deinit` (este pede uma `class` ou um `actor`) |
| `XCTSkip` | `.enabled(if:)`, ou `Test.cancel()` no meio |
| `XCTExpectFailure` | `withKnownIssue` |
| `measure { }` | Não existe: [desempenho](/conceitos/testes-de-performance-com-xctest-em-swift) continua no XCTest |

Os dois moram no mesmo alvo. Não é preciso migrar de uma vez: teste novo em Swift Testing, teste velho quando você mexer nele.

Cuidado com funções de apoio compartilhadas. Um `XCTAssert` chamado de dentro de um `@Test` era ignorado em silêncio: o teste **passava**. O Swift 6.4 criou modos de convivência: conforme a versão declarada no pacote, a falha do outro lado vira aviso ou vira falha. Num projeto do Xcode, o ajuste fica no [plano de testes](/conceitos/planos-de-teste-e-cobertura-em-swift).

> [!sim] Dê ao teste uma frase
>
> “No dia combinado já tem sede” conta a regra a quem lê a falha. `testSede2` obriga a abrir o arquivo.

> [!sim] Rode um grupo só
>
> No terminal, `swift test --filter Rega` roda os testes que têm “Rega” no nome. No Xcode, clique no losango ao lado da função.

> [!nao] Não importe Testing no aplicativo
>
> A biblioteca é só do alvo de testes. As funções de teste não são retiradas na versão da loja: quem abrisse o arquivo do aplicativo as encontraria.

> [!atencao] Teste sem conferência passa
>
> Uma função com `@Test` que não tem nenhum `#expect` é aprovada se chegar ao fim. Desconfie da bateria que nunca falhou: quebre a regra de propósito e veja se alguém reclama.
