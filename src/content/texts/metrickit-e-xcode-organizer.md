> [!definicao]
>
> O **Xcode Organizer** é a janela do Xcode com o desempenho do seu aplicativo **nos aparelhos das pessoas**: abertura, travamentos, memória, bateria. O **MetricKit** é a biblioteca que entrega medidas parecidas **ao próprio aplicativo**, para você guardar onde quiser. Nos dois, quem mede é o iOS.

> [!analogia] A leitura do relógio de luz
>
> O medidor na parede trabalha o mês inteiro sem ninguém olhar. Um dia passa o leiturista, anota, e a conta chega com um gráfico: este mês, mês passado, o vizinho parecido com você. Ela não diz que foi o chuveiro. Mas diz **quando** subiu. E, se o disjuntor cair, você não espera o fim do mês: a companhia **avisa na hora**.

```animacao
relogio-de-luz-sw
```

## Organizer: sem escrever código

No Xcode, **Window > Organizer**. Basta o aplicativo estar na loja, com pessoas que aceitaram dividir dados de uso com desenvolvedores.

| Painel | A pergunta |
| --- | --- |
| *Insights* | O que piorou e merece atenção primeiro? |
| *Launch Time* | Quanto demora do toque ao primeiro quadro? |
| *Hang Rate* | Quanto tempo a tela fica sem responder? |
| *Hitches* | O movimento tropeça? |
| *Memory* | Qual o pico, e quanto fica ao ir para o fundo? |
| *Battery Usage* | O que gasta energia? |
| *Disk Writes* | Grava demais no disco? |

Cada barra é uma **versão** do aplicativo. Nos filtros, escolha o aparelho e o ponto da escala: o **típico** (50%) ou o **pior** (90%). Olhe os dois. O típico diz como vai a maioria. O outro mostra o aparelho antigo e cheio.

Quando há dados, aparece uma **meta** tracejada, tirada de aplicativos parecidos ou do seu próprio histórico. O Xcode também avisa de pioras grandes, se você ligar o botão de notificações.

Apareceu “Insufficient usage data available”? Ainda há pouca gente usando. Aí o TestFlight e os seus [testes](/conceitos/testes-de-performance-com-xctest-em-swift) valem mais.

## MetricKit: no seu código

Use quando precisa do que o Organizer não dá: juntar com os seus dados, separar por tela, receber a pilha de um travamento no seu servidor. No iOS 27, a porta de entrada é o **`MetricManager`**:

```swift Medidor.swift
import MetricKit

@MainActor
final class Medidor {
    private let central = MetricManager()
    private var ouvintes: [Task<Void, Never>] = []

    func comecar(_ correio: any CorreioDeMedidas) {
        ouvintes = [
            Task { [central] in
                for await relatorio in central.metricReports { await correio.enviar(relatorio) }
            },
            Task { [central] in
                for await problema in central.diagnosticReports { await correio.enviar(problema) }
            },
        ]
    }
}
```

São duas [sequências assíncronas](/conceitos/asyncsequence-em-swift):

| | `metricReports` | `diagnosticReports` |
| --- | --- | --- |
| O que traz | O resumo das últimas 24 horas | **Um** problema: queda, travamento, excesso de processador, disco ou memória |
| Quando chega | No máximo uma vez por dia | Logo depois do problema |
| Serve para | Ver tendência | Consertar |

Os dois são `Codable`. Mandar para o servidor é transformar em JSON e enviar. Guarde o `Medidor` numa propriedade que dure o aplicativo inteiro, e comece na abertura.

Dentro do relatório há uma lista de resultados, um `enum` com um caso por medida:

```swift Ler.swift
import MetricKit

func resumo(_ relatorio: MetricReport) -> [String] {
    relatorio.intervalEntries.flatMap(\.values).compactMap { valor in
        switch valor {
        case .peakMemory(let medida): "pico de memória: \(medida.value)"
        case .cpuTime(let medida): "processador: \(medida.value)"
        case .hangTime(let medida): "travamentos: \(medida.histogram.buckets.map(\.count).reduce(0, +))"
        default: nil
        }
    }
}
```

## Ler um histograma

Abertura e travamento não chegam como um número, e sim como **baldes**: “de 0 a 200 ms, 340 vezes; de 200 a 400, 95 vezes”. A média desses baldes engana. O que você quer é a mediana e o ponto dos 90%:

```swift Baldes.swift
struct Balde { let de: Double; let ate: Double; let vezes: Int }

/// Em que ponto da escala estão p% das medidas? Dentro do balde, supõe que estejam espalhadas por igual.
func percentil(_ p: Double, _ baldes: [Balde]) -> Double {
    let alvo = p * Double(baldes.map(\.vezes).reduce(0, +))
    var vistos = 0.0
    for balde in baldes {
        if vistos + Double(balde.vezes) >= alvo {
            return balde.de + (balde.ate - balde.de) * (alvo - vistos) / Double(balde.vezes)
        }
        vistos += Double(balde.vezes)
    }
    return baldes.last?.ate ?? 0
}
```

```swift main.swift
let versoes = [
    "1.4": [Balde(de: 0, ate: 200, vezes: 340), Balde(de: 200, ate: 400, vezes: 95), Balde(de: 400, ate: 1000, vezes: 15)],
    "1.5": [Balde(de: 0, ate: 200, vezes: 330), Balde(de: 200, ate: 400, vezes: 40), Balde(de: 400, ate: 1000, vezes: 80)],
]
for (versao, baldes) in versoes.sorted(by: { $0.key < $1.key }) {
    print(versao, "| mediana", Int(percentil(0.5, baldes)), "ms | p90", Int(percentil(0.9, baldes)), "ms")
}
```

```text
1.4 | mediana 132 ms | p90 336 ms
1.5 | mediana 136 ms | p90 662 ms
```

Os números são inventados, e o caso é típico. A mediana quase não mudou, e quem olhasse só para ela publicaria a 1.5 tranquilo. O **p90** dobrou: para uma em cada dez pessoas, algo piorou muito.

## De qual tela veio?

“Houve engasgos” ajuda pouco. O **StateReporting**, também do iOS 27, deixa você dizer em que situação o aplicativo está, e o MetricKit separa as medidas por ela:

```swift Situacao.swift
import MetricKit
import StateReporting

@ReportableMetadata
struct TamanhoDaHorta { let faixa: String }

extension StateReportingDomain {
    static let telas: StateReportingDomain = "br.com.exemplo.horta.telas"
}

let central = MetricManager(enabledStateReportingDomains: [.telas])
let situacao = StateReporter.reporter(for: "br.com.exemplo.horta.telas", stableMetadata: TamanhoDaHorta.self)

func entrouNoDiario(regas: Int) {
    situacao.reportTransition(to: "diario", stableMetadata: TamanhoDaHorta(faixa: regas > 5_000 ? "grande" : "pequena"))
}
```

Agora o relatório traz engasgos **do diário**, **com horta grande**. Use poucas situações, com nomes estáveis: há um limite de combinações por dia.

E os seus trechos? O `mxSignpost` marca um intervalo, e o MetricKit devolve quantas vezes ele rodou e quanto durou, em cada aparelho:

```swift Trecho.swift
let registro = MetricManager.logHandle(category: "Importacao")

func importarMedindo() async {
    mxSignpost(.begin, log: registro, name: "Importar horta")
    await importar()
    mxSignpost(.end, log: registro, name: "Importar horta")
}
```

## Se você aceita iOS 26 ou anterior

O `MetricManager` só existe no iOS 27. Antes dele, o caminho era o **`MXMetricManager`**, com um *delegate* que recebe `MXMetricPayload` e `MXDiagnosticPayload`. Ele está obsoleto e continua funcionando. Mantenha os dois, separados por `if #available(iOS 27, *)`, enquanto a versão mínima não subir.

> [!sim] Ensaie o recebimento
>
> No Xcode, com o aplicativo rodando num iPhone, **Debug > MetricKit > Simulate MetricKit Payloads** manda um relatório de mentira. Os números não são seus. Servem para conferir se o correio funciona.

> [!nao] Não troque o MetricKit por um cronômetro no body
>
> Medir em todo aparelho, o tempo todo, com código próprio, gasta a bateria que você quer poupar. O sistema mede por amostras, quase sem custo.

> [!atencao] Comece pela pergunta “desde quando?”
>
> Um número sozinho diz pouco. Clique na barra da versão em que ele mudou, abra a lista do que entrou naquela versão, e metade da investigação está feita.
