> [!definicao]
>
> **Código assíncrono** entrega o resultado depois: uma busca, um aviso, um evento. O risco do teste é **olhar cedo demais** e aprovar o que ainda nem aconteceu, ou reprovar o que ia acontecer. A solução é sempre a mesma: ter **o que esperar**, em vez de esperar um tempo.

> [!analogia] A foto instantânea
>
> A câmera instantânea cospe o papel ainda branco. Quem olha na hora diz “não saiu nada”. Quem conta até cem e olha pode ter esperado à toa, ou de menos, se estiver frio. O certo é olhar **quando a imagem aparece**. O teste ruim conta até cem. O bom fica com o papel na mão até ela se revelar.

```animacao
foto-instantanea-sw
```

## O caso direto

Se a função é `async`, o teste também é. O `await` já é a espera:

```swift PrevisaoTests.swift
import Testing

func chuvaDeAmanha() async -> Int {
    try? await Task.sleep(for: .milliseconds(20))      // no lugar da rede
    return 12
}

@Test("traz os milímetros de chuva") func previsao() async {
    #expect(await chuvaDeAmanha() == 12)
}
```

```text
✔ Test "traz os milímetros de chuva" passed after 0.020 seconds.
✔ Test run with 1 test in 0 suites passed after 0.020 seconds.
```

O problema começa quando a função **não** espera pelo trabalho que ela mesma abriu.

## A tarefa que ninguém segura

Um view model costuma ser chamado de um botão, e botão não espera. Então ele abre uma `Task`:

```swift Busca.swift
@MainActor final class BuscaModel {
    private(set) var resultados: [String] = []
    private(set) var carregando = false
    private let procurar: @Sendable (String) async -> [String]

    init(procurar: @escaping @Sendable (String) async -> [String]) { self.procurar = procurar }

    @discardableResult
    func buscar(_ texto: String) -> Task<Void, Never> {
        carregando = true
        return Task {
            resultados = await procurar(texto)
            carregando = false
        }
    }
}
```

```swift BuscaTests.swift
import Testing

@MainActor @Suite("Busca", .serialized) struct BuscaTests {
    let modelo = BuscaModel { texto in ["Hortelã", "Manjericão"].filter { $0.contains(texto) } }

    @Test("olhando cedo demais") func cedo() {
        modelo.buscar("Man")
        #expect(modelo.resultados == ["Manjericão"])
    }
    @Test("esperando a tarefa") func naHora() async {
        await modelo.buscar("Man").value
        #expect(modelo.resultados == ["Manjericão"])
        #expect(!modelo.carregando)
    }
}
```

```text
✘ Test "olhando cedo demais" recorded an issue at BuscaTests.swift:8:9: Expectation failed: modelo.resultados == ["Manjericão"]
↳ modelo.resultados == ["Manjericão"] → false
↳   modelo.resultados → []
✘ Test "olhando cedo demais" failed after 0.001 seconds with 1 issue.
✔ Test "esperando a tarefa" passed after 0.001 seconds.
✘ Suite "Busca" failed after 0.001 seconds with 1 issue.
✘ Test run with 2 tests in 1 suite failed after 0.001 seconds with 1 issue.
```

O primeiro olhou o papel branco. A tarefa nem tinha começado. O segundo pediu a tarefa de volta e esperou o `value`. Bastou a função **devolver** a `Task`: com `@discardableResult`, o botão continua podendo ignorá-la.

Melhor ainda, quando dá: deixe a função `async` e abra a tarefa na view, com [`.task`](/conceitos/task-onappear-e-onchange-em-swift). A regra fica toda testável com um `await`.

## O meio do caminho

“Mostra o carregando enquanto busca” é uma regra, e ela só existe **no meio**. Para olhar ali, o dublê precisa parar até o teste mandar seguir. Um [`AsyncStream`](/conceitos/asyncstream-em-swift) serve de portão:

```swift CarregandoTests.swift
import Testing

@MainActor @Test("mostra carregando enquanto busca") func meio() async {
    let (portao, abrir) = AsyncStream.makeStream(of: Void.self)
    let modelo = BuscaModel { _ in
        for await _ in portao { break }        // fica aqui até o teste abrir
        return ["Alecrim"]
    }
    let tarefa = modelo.buscar("Ale")
    await Task.yield()
    #expect(modelo.carregando)
    #expect(modelo.resultados.isEmpty)

    abrir.yield()
    await tarefa.value
    #expect(!modelo.carregando)
    #expect(modelo.resultados == ["Alecrim"])
}
```

```text
✔ Test "mostra carregando enquanto busca" passed after 0.001 seconds.
✔ Test run with 1 test in 0 suites passed after 0.001 seconds.
```

Nenhum tempo foi escolhido. O teste passa num computador rápido e num lento.

## O evento que chega

Às vezes não há valor para esperar, e sim um **aviso**: uma closure chamada, uma notificação. A `confirmation` conta quantas vezes ele veio:

```swift SensorTests.swift
import Testing

struct SensorDeUmidade {
    var aoSecar: @Sendable (String) -> Void
    func ler(_ leituras: [(vaso: String, umidade: Int)]) async {
        for leitura in leituras where leitura.umidade <= 20 { aoSecar(leitura.vaso) }
    }
}

@Suite("Sensor", .serialized) struct SensorTests {
    @Test("avisa uma vez para cada vaso seco") func avisa() async {
        await confirmation("vaso seco", expectedCount: 2) { avisou in
            let sensor = SensorDeUmidade { _ in avisou() }
            await sensor.ler([("Hortelã", 12), ("Alecrim", 55), ("Manjericão", 18)])
        }
    }
    @Test("com a terra úmida, silêncio") func silencio() async {
        await confirmation("aviso à toa", expectedCount: 0) { avisou in
            let sensor = SensorDeUmidade { _ in avisou() }
            await sensor.ler([("Hortelã", 20)])
        }
    }
}
```

```text
✔ Test "avisa uma vez para cada vaso seco" passed after 0.001 seconds.
✘ Test "com a terra úmida, silêncio" recorded an issue at SensorTests.swift:18:27: Confirmation was confirmed 1 time, but expected to be confirmed 0 times
↳ aviso à toa
✘ Test "com a terra úmida, silêncio" failed after 0.001 seconds with 1 issue.
✘ Suite "Sensor" failed after 0.001 seconds with 1 issue.
✘ Test run with 2 tests in 1 suite failed after 0.001 seconds with 1 issue.
```

A segunda pegou um defeito: com 20 exatos, o combinado era não avisar. O `expectedCount` aceita número, zero ou intervalo: `1...` quer dizer “pelo menos uma vez”.

Atenção a uma diferença. A `confirmation` **não fica esperando**: quando o bloco termina, ela conta. O evento precisa acontecer **antes** do fim do bloco. Se ele vem de uma função antiga, com closure no fim, embrulhe-a com [`withCheckedContinuation`](/conceitos/continuations-em-swift) e espere por ela lá dentro.

No XCTest, a peça parecida é a `XCTestExpectation`: o código chama `fulfill()`, e o teste espera com `await fulfillment(of: [aviso], timeout: 2)`. Essa, sim, aguarda até o prazo.

## O relógio na mão do teste

A busca de verdade não dispara a cada letra. Ela espera a pessoa parar por 300 milésimos: é o ***debounce***. Testar com o relógio da parede custaria 300 milésimos por caso, e ainda falharia num servidor lento. O Swift permite **receber o relógio** de fora, e o teste entrega um que só anda quando mandado:

```swift RelogioManual.swift
import Synchronization

final class RelogioManual: Clock {
    struct Instant: InstantProtocol {
        var passado: Duration = .zero
        func advanced(by d: Duration) -> Self { Self(passado: passado + d) }
        func duration(to outro: Self) -> Duration { outro.passado - passado }
        static func < (a: Self, b: Self) -> Bool { a.passado < b.passado }
    }
    private struct Estado {
        var agora = Instant()
        var contador = 0
        var dormindo: [Int: (ate: Instant, acordar: CheckedContinuation<Void, any Error>)] = [:]
    }
    private let estado = Mutex(Estado())
    var now: Instant { estado.withLock { $0.agora } }
    var minimumResolution: Duration { .zero }
    var quantosDormem: Int { estado.withLock { $0.dormindo.count } }

    func sleep(until fim: Instant, tolerance: Duration?) async throws {
        let id = estado.withLock { $0.contador += 1; return $0.contador }
        try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { c in
                let resposta: Result<Void, any Error>? = estado.withLock {
                    if Task.isCancelled { return .failure(CancellationError()) }
                    if fim <= $0.agora { return .success(()) }
                    $0.dormindo[id] = (fim, c)
                    return nil
                }
                if let resposta { c.resume(with: resposta) }
            }
        } onCancel: {
            estado.withLock { $0.dormindo.removeValue(forKey: id) }?.acordar.resume(throwing: CancellationError())
        }
    }
    func avancar(_ d: Duration) {
        let prontos = estado.withLock { e in
            e.agora = e.agora.advanced(by: d)
            let quem = e.dormindo.filter { $0.value.ate <= e.agora }
            for id in quem.keys { e.dormindo[id] = nil }
            return quem.values.map(\.acordar)
        }
        for c in prontos { c.resume() }
    }
    func esperarDorminhoco() async { while quantosDormem == 0 { await Task.yield() } }
}
```

É a peça mais comprida do artigo, e se escreve **uma vez** por projeto. O que ela faz cabe numa frase: `sleep` guarda quem dormiu numa lista, e `avancar` acorda quem já venceu. O resto cuida do [cancelamento](/conceitos/task-e-cancelamento-em-swift) e protege a lista com um [`Mutex`](/conceitos/mutex-e-atomics-em-swift).

```swift DebounceTests.swift
import Testing

@MainActor final class CampoDeBusca {
    private(set) var pesquisas: [String] = []
    private(set) var tarefa: Task<Void, Never>?
    private let relogio: any Clock<Duration>
    init(relogio: any Clock<Duration> = ContinuousClock()) { self.relogio = relogio }

    func digitar(_ texto: String) {
        tarefa?.cancel()
        tarefa = Task {
            do { try await relogio.sleep(for: .milliseconds(300)) } catch { return }
            pesquisas.append(texto)
        }
    }
}

@MainActor @Test("só pesquisa quando a pessoa para de digitar") func debounce() async {
    let relogio = RelogioManual()
    let campo = CampoDeBusca(relogio: relogio)

    campo.digitar("m")
    await relogio.esperarDorminhoco()
    relogio.avancar(.milliseconds(200))
    campo.digitar("man")
    await relogio.esperarDorminhoco()

    relogio.avancar(.milliseconds(299))
    #expect(campo.pesquisas.isEmpty)

    relogio.avancar(.milliseconds(1))
    await campo.tarefa?.value
    #expect(campo.pesquisas == ["man"])
}
```

```text
✔ Test "só pesquisa quando a pessoa para de digitar" passed after 0.001 seconds.
✔ Test run with 1 test in 0 suites passed after 0.001 seconds.
```

Quinhentos milésimos de história, conferidos até o último, num teste que não esperou nenhum. No aplicativo, o valor padrão é o `ContinuousClock`, e ninguém nota a troca.

| Situação | O que esperar |
| --- | --- |
| Função `async` | O `await` dela |
| `Task` aberta por dentro | O `.value` da tarefa devolvida |
| Closure ou aviso | `confirmation`, com a chamada dentro do bloco |
| Sequência de valores | `for await`, com saída depois do número esperado |
| Tempo | Um relógio injetado |
| O estado no meio | Um dublê com portão |

> [!sim] Ponha um teto
>
> `.timeLimit(.minutes(1))` na suíte impede que um `await` que nunca volta prenda a bateria inteira.

> [!nao] Não durma para esperar
>
> `sleep` de dois segundos em cinquenta testes são cem segundos por rodada. E, no dia em que o servidor estiver ocupado, dois não bastam.

> [!atencao] Tarefa largada fala por outro teste
>
> Um teste que termina com uma `Task` ainda viva deixa que ela falhe **durante o vizinho**. Espere ou cancele tudo o que o teste abriu.
