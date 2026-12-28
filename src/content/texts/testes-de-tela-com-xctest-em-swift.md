> [!definicao]
>
> Um **teste de tela** abre o aplicativo de verdade, no simulador ou no aparelho, e o usa de fora: toca, digita, arrasta e lê o que está escrito. Quem faz isso é o framework **XCUIAutomation**. O teste não vê as suas variáveis. Ele vê os **elementos de acessibilidade**, os mesmos que o VoiceOver lê em voz alta.

> [!analogia] O cliente oculto
>
> Algumas lojas contratam um **cliente oculto**: alguém que entra como qualquer pessoa, pede um produto, paga e anota o que aconteceu. Ele não tem a chave do estoque nem vê o computador do caixa. Só sabe o que **um cliente** saberia. É lento e custa mais do que conferir o estoque no papel, mas é o único que descobre a porta emperrada.

```animacao
cliente-oculto-sw
```

## Dê um nome aos elementos

O teste precisa encontrar o botão. O texto “Regar” muda na tradução; a posição muda no próximo desenho. O **identificador** não aparece para ninguém e não muda:

```swift HortaView.swift
import SwiftUI

struct HortaView: View {
    @State private var plantas: [String] = []
    @State private var nome = ""

    var body: some View {
        NavigationStack {
            Form {
                TextField("Nome da planta", text: $nome)
                    .accessibilityIdentifier("cadastro.nome")
                Button("Guardar") { plantas.append(nome); nome = "" }
                    .accessibilityIdentifier("cadastro.guardar")
                    .disabled(nome.isEmpty)
                Section("Plantas") {
                    ForEach(plantas, id: \.self) { planta in
                        Text(planta).accessibilityIdentifier("planta.\(planta)")
                    }
                }
            }
            .navigationTitle("Minha Horta")
        }
    }
}
```

Não confunda com o `accessibilityLabel`. O **rótulo** é lido em voz alta para a pessoa; o **identificador** é só do teste. Trocar um pelo outro faz o VoiceOver falar “cadastro ponto guardar”.

## O teste

```swift CadastroUITests.swift
import XCTest

final class CadastroUITests: XCTestCase {
    @MainActor
    func testCadastrarUmaPlanta() {
        continueAfterFailure = false

        let app = XCUIApplication()
        app.launchArguments = ["-horta-de-teste"]
        app.launch()

        let nome = app.textFields["cadastro.nome"]
        XCTAssertTrue(nome.waitForExistence(timeout: 5))
        nome.tap()
        nome.typeText("Manjericão")
        app.buttons["cadastro.guardar"].tap()

        XCTAssertTrue(app.staticTexts["planta.Manjericão"].waitForExistence(timeout: 5))
    }
}
```

- `continueAfterFailure = false` para na primeira falha. Se o cadastro nem abriu, os toques seguintes só gerariam ruído.
- `app.textFields[...]` é uma **consulta**. Ela não procura na hora: procura quando você usa o resultado.
- `launch()` começa do zero. Se o aplicativo já estava aberto, ele é encerrado antes.

Para escrever o rascunho, o Xcode **grava**: clique no botão vermelho ao lado do editor, use o aplicativo, e ele escreve as consultas. Depois troque as frágeis pelos seus identificadores e acrescente as conferências, que a gravação não faz.

## O mesmo com Swift Testing

A documentação atual da Apple recomenda o Swift Testing também aqui, junto com `import XCUIAutomation`. O XCTest segue valendo para os testes que já existem.

```swift RegaUITests.swift
import Testing
import XCUIAutomation

@MainActor
struct RegaUITests {
    let app = XCUIApplication()

    init() {
        app.launchArguments = ["-horta-de-teste"]
        app.launch()
    }

    @Test("guardar limpa o campo") func limpa() throws {
        let nome = app.textFields["cadastro.nome"]
        try #require(nome.waitForExistence(timeout: 5))
        nome.tap()
        nome.typeText("Hortelã")
        app.buttons["cadastro.guardar"].tap()
        #expect(app.buttons["cadastro.guardar"].wait(for: \.isEnabled, toEqual: false, timeout: 5))
    }
}
```

Muda a moldura; as consultas e os toques são os mesmos.

## Esperar direito

A causa mais comum do teste que falha “às vezes” é a pressa. O teste roda num processo e o aplicativo em outro: entre o toque e a tela nova existe uma animação, uma leitura de disco, uma rede.

| Quero esperar | Use |
| --- | --- |
| Aparecer | `elemento.waitForExistence(timeout: 5)` |
| Sumir | `elemento.waitForNonExistence(timeout: 5)` |
| Uma propriedade mudar | `elemento.wait(for: \.isEnabled, toEqual: true, timeout: 5)` |
| O aplicativo mudar de estado | `app.wait(for: .runningForeground, timeout: 5)` |

Todas devolvem `Bool` **assim que** a condição vale. O tempo é só o máximo. Já um `sleep(3)` gasta três segundos sempre, e ainda assim falha no dia em que o computador demora quatro. A diferença dá para medir com uma tela de mentira, que fica pronta em 40 ms:

```swift main.swift
import Foundation

final class TelaDeMentira {
    let prontaEm: Duration
    let relogio = ContinuousClock()
    let inicio: ContinuousClock.Instant
    init(prontaEm: Duration) { self.prontaEm = prontaEm; inicio = relogio.now }
    var pronta: Bool { inicio.duration(to: relogio.now) >= prontaEm }
}

@MainActor func esperar(limite: Duration, cada passo: Double = 0.005, _ condicao: () -> Bool) -> Bool {
    let relogio = ContinuousClock(); let inicio = relogio.now
    while inicio.duration(to: relogio.now) < limite {
        if condicao() { return true }
        Thread.sleep(forTimeInterval: passo)
    }
    return condicao()
}

let relogio = ContinuousClock()
let fixo = relogio.measure {
    let tela = TelaDeMentira(prontaEm: .milliseconds(40))
    Thread.sleep(forTimeInterval: 0.5)
    print("espera fixa: pronta?", tela.pronta)
}
let esperto = relogio.measure {
    let tela = TelaDeMentira(prontaEm: .milliseconds(40))
    print("espera pela condição: pronta?", esperar(limite: .seconds(5)) { tela.pronta })
}
print("a fixa gastou pelo menos meio segundo:", fixo >= .milliseconds(500))
print("a outra terminou em menos de 100 ms:", esperto < .milliseconds(100))
```

```text
espera fixa: pronta? true
espera pela condição: pronta? true
a fixa gastou pelo menos meio segundo: true
a outra terminou em menos de 100 ms: true
```

## Um ponto de partida conhecido

O teste não pode depender do que sobrou da execução anterior nem da internet. O aplicativo olha os argumentos e, no modo de teste, monta tudo com [dublês](/conceitos/dubles-com-protocolos-em-swift):

```swift MinhaHortaApp.swift
import SwiftUI

@main struct MinhaHortaApp: App {
    private let repositorio: any RepositorioDePlantas

    init() {
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-horta-de-teste") {
            repositorio = RepositorioNaMemoria()
            return
        }
        #endif
        repositorio = RepositorioNoDisco()
    }
    var body: some Scene { WindowGroup { HortaView() } }
}
```

O `#if DEBUG` garante que esse atalho **não vai** na versão da loja.

As perguntas de [permissão](/conceitos/permissoes-e-privacidade-em-swift) também sobram de uma execução para outra: depois do primeiro “Permitir”, o sistema não pergunta mais. `app.resetAuthorizationStatus(for: .camera)`, antes do `launch()`, faz a pergunta voltar.

## Uma tela, um tipo

Com cinco testes, os identificadores se repetem em cinco lugares. Junte-os num tipo por tela, e o teste volta a contar uma história:

```swift TelaDeCadastro.swift
import XCUIAutomation

@MainActor
struct TelaDeCadastro {
    let app: XCUIApplication

    @discardableResult
    func cadastrar(_ planta: String) -> Self {
        let nome = app.textFields["cadastro.nome"]
        _ = nome.waitForExistence(timeout: 5)
        nome.tap()
        nome.typeText(planta)
        app.buttons["cadastro.guardar"].tap()
        return self
    }
    func mostra(_ planta: String) -> Bool {
        app.staticTexts["planta.\(planta)"].waitForExistence(timeout: 5)
    }
}
```

Esse arranjo se chama ***page object***: o objeto da página. Quando o desenho mudar, muda um arquivo.

> [!sim] Aproveite a visita
>
> Com o aplicativo aberto na tela certa, `try app.performAccessibilityAudit()` faz a [auditoria de acessibilidade](/conceitos/auditoria-de-acessibilidade-em-swift) em uma linha.

> [!sim] Escolha pelo prejuízo
>
> Cadastrar, regar, comprar, entrar na conta. Se um desses quebra, a pessoa vai embora. Os demais detalhes cabem em testes menores.

> [!nao] Não confira a regra por aqui
>
> Testar oito intervalos de rega tocando na tela leva minutos. Na [regra](/conceitos/testes-parametrizados-em-swift), leva milésimos. Aqui basta um caminho.

> [!atencao] Encontrar não é poder tocar
>
> `exists` diz que o elemento está na árvore; `isHittable` diz que dá para tocar nele. Um botão atrás do teclado existe e não recebe o toque.
