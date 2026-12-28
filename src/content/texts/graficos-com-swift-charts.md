> [!definicao]
>
> **Swift Charts** é a biblioteca da Apple para gráficos, do iOS 16. Você diz **quais dados** e **que marca** usar: barra, linha, ponto. Ela calcula as escalas, desenha os eixos e a legenda, e deixa o gráfico disponível ao leitor de tela.

> [!analogia] Os riscos no batente da porta
>
> Todo aniversário, a criança encosta no batente, e a mãe faz **um risco** com a data ao lado. Um risco sozinho é um número. Cinco riscos contam **uma história**: aqui cresceu devagar, ali deu um estirão. Ninguém precisa ler as medidas. Mas repare no detalhe: todos foram medidos **a partir do mesmo chão**. Se cada ano começasse de um degrau diferente, a porta mentiria.

```animacao
riscos-no-batente-sw
```

## O primeiro gráfico

```swift RegasDaSemana.swift
import Charts
import SwiftUI

struct RegasDaSemana: View {
    let dias: [RegasDoDia]

    var body: some View {
        Chart(dias) { dia in
            BarMark(
                x: .value("Dia", dia.data, unit: .day),
                y: .value("Mililitros", dia.ml)
            )
            .foregroundStyle(.blue)
        }
        .frame(height: 220)
    }
}
```

- **`Chart`** é a moldura. Ele percorre os dados, como um `ForEach`.
- **`BarMark`** é uma marca: uma barra para cada dado.
- **`.value("Dia", …)`** liga um campo a um lugar. O texto é o **nome** daquilo, usado na leitura em voz alta e nas legendas.
- **`unit: .day`** diz que a barra vale um dia inteiro, e não um instante.

## Qual marca

| A pergunta | Marca |
| --- | --- |
| Qual planta bebeu mais? | `BarMark` |
| Como a altura mudou no tempo? | `LineMark` |
| Sol e altura têm relação? | `PointMark` |
| Qual é a meta? | `RuleMark`, uma linha reta |
| Que parte do todo? | `SectorMark`, iOS 17 |

Marcas se somam dentro do mesmo `Chart`. Uma linha com pontos em cima, mais a meta:

```swift Altura.swift
Chart {
    ForEach(medidas) { m in
        LineMark(x: .value("Data", m.data), y: .value("Altura", m.cm))
            .foregroundStyle(by: .value("Planta", m.planta))
        PointMark(x: .value("Data", m.data), y: .value("Altura", m.cm))
            .foregroundStyle(by: .value("Planta", m.planta))
    }
    RuleMark(y: .value("Hora de podar", 30))
        .lineStyle(StrokeStyle(dash: [4]))
        .annotation(position: .top, alignment: .leading) {
            Text("podar").font(.caption)
        }
}
.chartYScale(domain: 0...40)
```

`foregroundStyle(by:)` separa **uma linha por planta**, escolhe as cores e cria a legenda. Sem ele, todas as medidas virariam uma linha só, em zigue-zague.

## Preparar os dados

O gráfico mostra o que recebe. O registro tem uma linha por rega. O gráfico quer uma por dia, e **com os dias vazios**:

```swift main.swift
import Foundation

let calendario = {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = TimeZone(identifier: "America/Sao_Paulo")!
    return c
}()

func dia(_ d: Int, _ hora: Int) -> Date {
    calendario.date(from: DateComponents(year: 2026, month: 9, day: d, hour: hora))!
}

let regas = [(dia(21, 7), 200), (dia(21, 18), 150), (dia(24, 8), 300)]

func porDia(_ regas: [(Date, Int)], de inicio: Date, dias: Int) -> [(Date, Int)] {
    let somas = Dictionary(regas.map { (calendario.startOfDay(for: $0.0), $0.1) }, uniquingKeysWith: +)
    return (0..<dias).map { n in
        let data = calendario.date(byAdding: .day, value: n, to: calendario.startOfDay(for: inicio))!
        return (data, somas[data] ?? 0)
    }
}

for (data, ml) in porDia(regas, de: dia(21, 0), dias: 4) {
    print(calendario.component(.day, from: data), String(repeating: "|", count: ml / 25), ml)
}
```

```text
21 |||||||||||||| 350
22  0
23  0
24 |||||||||||| 300
```

Os dias 22 e 23 aparecem com **zero**. Aqui, zero é verdade: ninguém regou. Com **altura**, seria mentira: a planta não encolheu até sumir, só não foi medida. Nesse caso, deixe o dia de fora, e a linha liga os pontos que existem.

## O chão da porta

Os mesmos dois números, com dois começos de eixo:

```swift main.swift
func altura(_ valor: Double, de minimo: Double, ate maximo: Double) -> Double {
    (valor - minimo) / (maximo - minimo) * 100
}

for minimo in [0.0, 180] {
    let salsa = altura(200, de: minimo, ate: 220), menta = altura(210, de: minimo, ate: 220)
    print("eixo a partir de \(Int(minimo)): menta parece \((menta / salsa * 100).rounded() / 100)x a salsa")
}
```

```text
eixo a partir de 0: menta parece 1.05x a salsa
eixo a partir de 180: menta parece 1.5x a salsa
```

A diferença real é de 5%. Com o eixo cortado, a barra fica **uma vez e meia** maior. Em **barras**, o olho compara comprimentos: comece no zero. Em **linhas**, o que importa é a inclinação, e um eixo mais próximo dos dados pode mostrar melhor a mudança.

## Tocar no gráfico

```swift Tocar.swift
@State private var escolhido: Date?

Chart(dias) { dia in
    BarMark(x: .value("Dia", dia.data, unit: .day), y: .value("Mililitros", dia.ml))
        .opacity(escolhido == nil || mesmoDia(dia.data, escolhido) ? 1 : 0.4)
}
.chartXSelection(value: $escolhido)
.chartXAxis {
    AxisMarks(values: .stride(by: .day)) { _ in
        AxisValueLabel(format: .dateTime.weekday(.narrow))
    }
}
```

- **`chartXSelection`** (iOS 17) põe em `escolhido` o ponto do eixo sob o dedo. Ele é um **instante**, e não o dia exato: compare pelo dia.
- **`chartXAxis`** muda as marcas do eixo. Aqui, a inicial do dia da semana.
- Para meses de dados, `.chartScrollableAxes(.horizontal)` com `.chartXVisibleDomain(length:)` mostra um pedaço e deixa rolar.

> [!sim] Escreva a conclusão em cima
>
> “Você regou 30% menos que na semana passada” conta em uma frase o que o gráfico mostra. Serve a quem tem pressa e a quem não vê o desenho. O gráfico vem embaixo, como prova.

> [!nao] Não ponha dez fatias em uma pizza
>
> O olho compara mal os ângulos. Com mais de quatro ou cinco partes, barras deitadas em ordem mostram melhor. E, se são só dois números, escreva os dois números.

> [!atencao] Cor sozinha não basta
>
> Quem não distingue verde de vermelho vê duas linhas iguais. Junte `.symbol(by: .value("Planta", m.planta))`, que muda também a **forma** dos pontos. Para muitos milhares de pontos, use `LinePlot` e `PointPlot`, do iOS 18, feitos para coleções grandes.
