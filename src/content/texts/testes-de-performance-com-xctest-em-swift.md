> [!definicao]
>
> Um **teste de performance** roda um trecho várias vezes, mede e compara com um valor combinado, a **linha de base** (*baseline*). Se piorou além da folga, ele **falha**, como qualquer teste. No Swift, essa parte ainda é do **XCTest**: o Swift Testing não mede desempenho.

> [!analogia] A balança toda segunda em jejum
>
> Quem acompanha o peso aprende duas regras. A primeira: sempre **no mesmo dia, na mesma hora, em jejum**, porque o número depois do almoço é outro. A segunda: 200 gramas a mais não querem dizer nada; dois quilos querem. Pesar-se em balanças diferentes, em horas diferentes, dá muitos números e nenhuma informação.

```animacao
balanca-de-segunda-sw
```

## O primeiro

Vamos vigiar a função que resume as regas:

```swift Resumo.swift
struct Rega: Sendable { let planta: Int; let ml: Int }

func resumir(_ regas: [Rega]) -> [Int: Int] {
    regas.reduce(into: [:]) { soma, rega in soma[rega.planta, default: 0] += rega.ml }
}
```

```swift ResumoTests.swift
import XCTest

final class ResumoTests: XCTestCase {
    func testResumirDoisAnosDeRegas() {
        let regas = (0..<500_000).map { Rega(planta: $0 * 7919 % 400, ml: 200) }   // fora do measure
        var resumo: [Int: Int] = [:]

        measure { resumo = resumir(regas) }

        XCTAssertEqual(resumo.count, 400)
    }
}
```

```text
ResumoTests.swift:8: Test Case 'ResumoTests.testResumirDoisAnosDeRegas' measured [Time, seconds] average: 0.004, relative standard deviation: 7.279%, values: [0.004271, 0.004191, 0.004220, ...]
Test Case 'ResumoTests.testResumirDoisAnosDeRegas' passed (0.048 seconds)
```

Esta saída é real, do XCTest no Linux (x86_64). No Xcode, o mesmo resultado aparece num balão ao lado da linha do `measure`.

- **`values`** são as dez repetições, em segundos. Mostramos as três primeiras.
- **`average`** é a média.
- **`relative standard deviation`** é o quanto os valores **variam** entre si. Perto de zero, a medida é confiável. Passou de 10%, algo está atrapalhando.

## Combinar o número

No Xcode, clique no ícone ao lado do `measure` e em **Set Baseline**. A partir daí, o teste compara. No campo **Max STDDEV**, você diz a folga. O valor fica guardado no projeto, **por modelo de aparelho**: o combinado do iPhone antigo não vale para o novo.

| A média ficou | O teste |
| --- | --- |
| Melhor que a linha de base | Passa. Se a melhora for para valer, atualize o combinado |
| Pior, dentro da folga | Passa |
| Pior, além da folga | Falha |

Fora do Xcode não há esse balão, mas a ideia cabe em poucas linhas. É a decisão que ele toma:

```swift Base.swift
struct Base { let media: Double; let folga: Double }

func veredito(_ valores: [Double], contra base: Base) -> String {
    let media = valores.reduce(0, +) / Double(valores.count)
    let variancia = valores.map { ($0 - media) * ($0 - media) }.reduce(0, +) / Double(valores.count)
    let balanco = variancia.squareRoot() / media * 100
    let piora = (media / base.media - 1) * 100
    if balanco > 10 { return "não dá para saber: variou \(Int(balanco))%" }
    return media > base.media * (1 + base.folga) ? "FALHOU: \(Int(piora))% pior" : "passou (\(Int(piora))%)"
}
```

```swift main.swift
let combinado = Base(media: 40, folga: 0.10)
print(veredito([41, 42, 40, 43, 41], contra: combinado))
print(veredito([55, 54, 56, 55, 55], contra: combinado))
print(veredito([38, 71, 40, 90, 39], contra: combinado))
```

```text
passou (3%)
FALHOU: 37% pior
não dá para saber: variou 38%
```

O terceiro caso é o mais comum na vida real, e o que mais desmoraliza esses testes. Um teste que falha por sorteio acaba ignorado.

## Outras métricas

O `measure` simples mede o relógio. Para outras perguntas, diga qual:

```swift Metricas.swift
import XCTest

final class ImportacaoTests: XCTestCase {
    func testImportarNaoEncheAMemoria() throws {
        let opcoes = XCTMeasureOptions()
        opcoes.iterationCount = 5
        let arquivo = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "dois-anos", withExtension: "csv"))

        measure(metrics: [XCTClockMetric(), XCTMemoryMetric(), XCTStorageMetric()], options: opcoes) {
            _ = try? Importador().importar(arquivo)
        }
    }
}
```

| Métrica | Mede |
| --- | --- |
| `XCTClockMetric` | Tempo de relógio |
| `XCTCPUMetric` | Trabalho do processador, que varia menos que o relógio |
| `XCTMemoryMetric` | Memória |
| `XCTStorageMetric` | Bytes gravados no disco |
| `XCTOSSignpostMetric` | Um [trecho seu](/conceitos/os-signpost-e-trechos-proprios-em-swift), pelo nome |
| `XCTApplicationLaunchMetric` | A [abertura](/conceitos/tempo-de-abertura-em-swift) |
| `XCTHitchMetric` | Os [engasgos](/conceitos/os-8-milissegundos-de-cada-quadro-em-swift), do iOS 26 em diante |

## Abertura e rolagem

As duas medidas que a pessoa mais sente pedem um [teste de tela](/conceitos/testes-de-tela-com-xctest-em-swift), que abre o aplicativo de verdade:

```swift Sentidas.swift
import XCTest

final class DesempenhoSentidoTests: XCTestCase {
    @MainActor
    func testAbertura() {
        measure(metrics: [XCTApplicationLaunchMetric()]) {
            XCUIApplication().launch()
        }
    }

    @MainActor
    func testRolarODiario() {
        let app = XCUIApplication()
        app.launchArguments = ["-regas-de-ensaio", "5000"]
        app.launch()
        app.tabBars.buttons["Diário"].tap()
        let lista = app.collectionViews.firstMatch

        let opcoes = XCTMeasureOptions()
        opcoes.invocationOptions = [.manuallyStop]
        measure(metrics: [XCTHitchMetric(application: app)], options: opcoes) {
            lista.swipeUp(velocity: .fast)
            stopMeasuring()
            lista.swipeDown(velocity: .fast)     // volta ao começo, sem contar
        }
    }
}
```

- **`launchArguments`** pede ao aplicativo que crie 5 mil regas de mentira. Rolar três linhas não testa nada.
- **`manuallyStop`** deixa você encerrar a medida antes de arrumar a tela para a próxima repetição.
- Em aparelhos com iOS anterior ao 26, `XCTOSSignpostMetric.scrollingAndDecelerationMetric` cobre a rolagem.

## Em jejum: preparar o esquema

| Ajuste | Por quê |
| --- | --- |
| Configuração **Release** no Test | É a versão que a pessoa usa |
| Desmarcar **Debug executable** | O depurador pesa |
| Desligar cobertura de código e *sanitizers* | Eles acrescentam conferências ao seu código |
| Um [plano de teste](/conceitos/planos-de-teste-e-cobertura-em-swift) só para desempenho | Os outros testes continuam rápidos |
| Sempre o mesmo aparelho | A linha de base é por modelo |

> [!sim] Poucos, e nos lugares certos
>
> Abertura, rolagem da lista principal, e a operação mais pesada. Três testes que todos respeitam valem mais que trinta que ninguém lê.

> [!nao] Não meça a internet
>
> Um teste que baixa algo mede o humor do servidor. Use um arquivo guardado no projeto de testes e meça só o seu código.

> [!atencao] O teste guarda a memória do conserto
>
> Consertou uma lentidão que deu trabalho? Escreva o teste **antes** do conserto, veja falhar, conserte e deixe-o lá. Daqui a um ano, ele lembra por você.
