> [!definicao]
>
> **Medir** é descobrir quanto tempo o código leva **para quem vai usar**. Isso pede três cuidados: a versão **Release** (a da loja, com as otimizações do compilador), um **aparelho de verdade**, de preferência antigo, e **várias** repetições.

> [!analogia] A barraca testada na ventania
>
> A barraca de camping fica linda montada na sala. Não venta, o chão é plano, há luz. Quem fabrica barraca não a testa na sala: leva para o morro, num dia de vento, e monta **dez vezes**. Se ela aguenta ali, aguenta no quintal de qualquer um. O seu iPhone novo, na mesa, na tomada, é a sala.

```animacao
barraca-na-ventania-sw
```

## O mesmo código, duas versões

O compilador tem dois jeitos de trabalhar. Em **Debug**, ele compila depressa e deixa tudo fácil de investigar, sem otimizar. Em **Release**, ele gasta mais tempo e reescreve o seu código para rodar melhor: junta funções, tira conferências repetidas, corta alocações.

Vamos medir um trabalho real da Minha Horta: ler 200 mil regas, somar por planta e ordenar.

```swift Resumo.swift
struct Rega { let planta: Int; let dia: Int; let ml: Int }
struct Resumo { let planta: Int; var total = 0; var ultimo = 0 }

func resumir(_ regas: [Rega]) -> [Resumo] {
    var porPlanta: [Int: Resumo] = [:]
    for rega in regas {
        var resumo = porPlanta[rega.planta] ?? Resumo(planta: rega.planta)
        resumo.total += rega.ml
        resumo.ultimo = max(resumo.ultimo, rega.dia)
        porPlanta[rega.planta] = resumo
    }
    return porPlanta.values.sorted { ($0.total, $0.planta) > ($1.total, $1.planta) }
}
```

O medidor repete e guarda **todos** os tempos:

```swift Medidor.swift
import Foundation

struct Medicao {
    private let tempos: [Double]          // em ms, do menor para o maior

    init(vezes: Int, _ trabalho: () -> Void) {
        let relogio = ContinuousClock()
        tempos = (0..<vezes).map { _ in relogio.measure(trabalho) / .milliseconds(1) }.sorted()
    }

    /// 0,5 é a mediana; 0,9 é o tempo que 9 em cada 10 repetições respeitam.
    func percentil(_ p: Double) -> Double { tempos[Int(Double(tempos.count - 1) * p)] }

    var linha: String {
        [("melhor", 0), ("mediana", 0.5), ("p90", 0.9), ("pior", 1)]
            .map { "\($0.0) \(percentil($0.1).formatted(.number.precision(.fractionLength(1))))" }
            .joined(separator: " | ")
    }
}
```

```swift main.swift
let regas = (0..<200_000).map { Rega(planta: $0 * 7919 % 500, dia: $0 / 550, ml: 100 + $0 % 300) }
var plantas = 0
let medicao = Medicao(vezes: 40) { plantas = resumir(regas).count }
print(plantas, "plantas |", medicao.linha)
```

```text Debug (-Onone), em ms
500 plantas | melhor 19.1 | mediana 20.9 | p90 26.5 | pior 33.5
```

```text Release (-O), em ms
500 plantas | melhor 3.1 | mediana 3.3 | p90 3.8 | pior 5.5
```

Medimos num computador com Linux (x86_64), **que não é um iPhone**. Os milissegundos não valem para o aparelho. O que vale é a **distância** entre as duas linhas, com o mesmo código e os mesmos dados. Quem otimiza olhando o Debug conserta problemas que não existem e deixa passar os que existem.

## Ler os números

- **Mediana**: metade das repetições foi mais rápida, metade mais lenta. Um caso ruim não a estraga, ao contrário da média.
- **p90**: nove em cada dez ficaram abaixo dela. É a que mostra o que a pessoa azarada sente. O Xcode Organizer usa a mesma ideia: a visão típica é a de 50%, e a dos piores casos, a de 90%.
- **Pior**: guarde, mas desconfie. Pode ter sido outro programa ocupando a máquina.

## No Xcode

O botão **Run** usa Debug. O **Profile** (Command-I) já compila em Release e abre o [Instruments](/conceitos/instruments-em-swift). Para rodar em Release sem ele, abra Product > Scheme > Edit Scheme, e em **Run** troque **Build Configuration** para Release.

| Onde você mediu | Vale para decidir? |
| --- | --- |
| Preview ou simulador | Não: é o processador do Mac |
| iPhone novo, em Debug | Não |
| iPhone novo, em Release | Só para comparar antes e depois |
| iPhone antigo, em Release | Sim |

Qual aparelho antigo? O mais velho que roda a versão mínima do iOS que você aceita. Se só puder ter um, tenha esse.

## O aparelho também muda

O iPhone quente se protege **trabalhando mais devagar**. No modo de pouca energia, também. Anote o estado junto do número, ou a comparação de amanhã não quer dizer nada:

```swift Estado.swift
import UIKit

func estadoDoAparelho() -> String {
    let processo = ProcessInfo.processInfo
    let calor = switch processo.thermalState {
    case .nominal: "frio"
    case .fair: "morno"
    case .serious: "quente"
    case .critical: "quente demais"
    @unknown default: "desconhecido"
    }
    return "\(calor), pouca energia: \(processo.isLowPowerModeEnabled)"
}
```

## Roteiro de uma boa medida

- [ ] Versão Release, em aparelho antigo
- [ ] Aparelho frio, sem o modo de pouca energia
- [ ] Dados do tamanho dos de quem usa há dois anos, e não os seus três vasos de teste
- [ ] Vinte repetições ou mais, com mediana e p90
- [ ] Uma mudança de cada vez, medida antes e depois

> [!nao] Cuidado com o código que some
>
> Em Release, se ninguém usa o resultado, o compilador pode **apagar** a conta inteira, e você mede o nada. Por isso o exemplo guarda e imprime a contagem de plantas.

> [!atencao] Os dados fazem o defeito
>
> Muita lentidão só aparece com volume. Prepare um botão, só na versão de testes, que cria 500 plantas e 20 mil regas. É a ventania portátil.
