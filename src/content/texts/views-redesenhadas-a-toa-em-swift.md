> [!definicao]
>
> Uma **view redesenhada à toa** é aquela cujo `body` roda de novo sem que nada na tela dela tenha mudado. O SwiftUI anota o que cada `body` **leu**, e o chama outra vez quando um desses dados muda. Quem lê demais é chamado demais.

> [!analogia] O interfone que toca no prédio inteiro
>
> O entregador chega para o apartamento 32 e aperta **um botão que toca em todos**. Sessenta pessoas largam o que faziam, vão até o interfone e descobrem que não é com elas. Ninguém fez nada de errado, e o prédio inteiro perdeu tempo. O conserto não é ensinar as pessoas a atender mais depressa. É ligar **um fio por apartamento**.

```animacao
interfone-do-predio-sw
```

## O fio que liga a todos

A lista da Minha Horta tem 60 plantas, e cada linha mostra um coração se a planta é favorita:

```swift Antes.swift
import SwiftUI

struct LinhaDaPlanta: View {
    let planta: Planta
    @Environment(Horta.self) private var horta

    var body: some View {
        HStack {
            Text(planta.nome)
            Spacer()
            Image(systemName: horta.favoritas.contains(planta.id) ? "heart.fill" : "heart")
        }
    }
}
```

A linha pergunta “a **minha** planta está lá?”. Mas, para o [`@Observable`](/conceitos/observable-e-environment-em-swift), ela leu `favoritas`, a coleção **inteira**. Tocar num coração muda a coleção, e as 60 linhas são chamadas.

A biblioteca de observação funciona fora da tela, então dá para contar de verdade. Cada “linha” abaixo faz a leitura do `body`, e anotamos quantas seriam chamadas de novo:

```swift Contar.swift
import Observation
import Synchronization

final class Contador: Sendable {
    private let valor = Mutex(0)
    func mais() { valor.withLock { $0 += 1 } }
    var total: Int { valor.withLock { $0 } }
}

/// Lê como cada linha leria, faz a mudança e devolve quantas foram avisadas.
@MainActor
func avisadas(_ linhas: Range<Int>, ler: (Int) -> Void, mudar: () -> Void) -> Int {
    let contador = Contador()
    for linha in linhas {
        withObservationTracking { ler(linha) } onChange: { contador.mais() }
    }
    mudar()
    return contador.total
}
```

```swift main.swift
@MainActor @Observable final class Horta { var favoritas: Set<Int> = [3, 8] }

@MainActor @Observable final class PlantaObservavel {
    var favorita = false
}

let horta = Horta()
print("lendo a coleção inteira:", avisadas(0..<60, ler: { _ = horta.favoritas.contains($0) },
                                           mudar: { horta.favoritas.insert(32) }), "linhas avisadas")

let plantas = (0..<60).map { _ in PlantaObservavel() }
print("lendo só a sua planta: ", avisadas(0..<60, ler: { _ = plantas[$0].favorita },
                                         mudar: { plantas[32].favorita = true }), "linha avisada")
```

```text
lendo a coleção inteira: 60 linhas avisadas
lendo só a sua planta:  1 linha avisada
```

## Três jeitos de separar os fios

**1. Entregar o valor pronto.** É o mais usado. Quem está em cima lê a coleção **uma vez** e passa a resposta:

```swift Depois.swift
struct ListaDePlantas: View {
    @Environment(Horta.self) private var horta

    var body: some View {
        List(horta.plantas) { planta in
            LinhaDaPlanta(nome: planta.nome, favorita: horta.favoritas.contains(planta.id))
        }
    }
}

struct LinhaDaPlanta: View {
    let nome: String
    let favorita: Bool

    var body: some View {
        HStack {
            Text(nome)
            Spacer()
            Image(systemName: favorita ? "heart.fill" : "heart")
        }
    }
}
```

O `body` da lista roda de novo e recria as linhas visíveis, que são structs baratas. O SwiftUI compara os campos de cada uma com os de antes, e só chama o `body` da linha cujo `favorita` mudou.

**2. Um objeto por item**, como no exemplo executado. Vale quando a linha tem estado próprio, como um download em andamento.

**3. Ler mais embaixo.** Se só o contador do topo usa `horta.regasDeHoje`, deixe a leitura dentro de uma view chamada `ContadorDeHoje`, e não no `body` da tela toda. A leitura pertence a quem a faz.

| Situação | Jeito |
| --- | --- |
| A linha só mostra | Valor pronto |
| A linha muda sozinha, várias vezes | Um objeto observável por item |
| Um cantinho da tela muda, o resto não | Uma view só para o cantinho |

## O que muda depressa, isolado

Um cronômetro na tela muda dez vezes por segundo. Se o tempo mora no estado da tela, **tudo** acompanha: a lista, o cabeçalho, o rodapé.

```swift Cronometro.swift
struct TelaDaRega: View {
    let inicio: Date
    let plantas: [Planta]

    var body: some View {
        VStack {
            TempoDeRega(inicio: inicio)       // só ela acorda
            List(plantas) { Text($0.nome) }
        }
    }
}

struct TempoDeRega: View {
    let inicio: Date

    var body: some View {
        TimelineView(.periodic(from: inicio, by: 0.1)) { contexto in
            let segundos = contexto.date.timeIntervalSince(inicio)
            Text(segundos, format: .number.precision(.fractionLength(1)))
                .monospacedDigit()
        }
    }
}
```

## Avisar só quando importa

A posição da rolagem muda a cada quadro. Se você quer apenas saber se a lista **saiu do topo**, guarde essa resposta, e não a posição:

```swift Rolagem.swift
struct HortaRolando: View {
    @State private var saiuDoTopo = false

    var body: some View {
        ScrollView { Conteudo() }
            .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > 40 } action: { _, passou in
                saiuDoTopo = passou
            }
            .toolbarBackgroundVisibility(saiuDoTopo ? .visible : .hidden, for: .navigationBar)
    }
}
```

A primeira closure transforma a posição num `Bool`, e a segunda só roda quando **ele** muda. Descer até o fim da lista e voltar ao topo dá **dois** avisos, e não um por quadro. Esse modificador pede iOS 18. O `onGeometryChange` segue o mesmo desenho, e costuma substituir um `GeometryReader` que recalculava a tela.

## Outras portas por onde a atualização entra

| Descuido | Por que acorda a view | Troque por |
| --- | --- | --- |
| Guardar uma closure que monta view: `let conteudo: () -> V` | O SwiftUI não sabe comparar closures | Chamar no `init` e guardar o **resultado** |
| `ObservableObject` com muitos `@Published` | Qualquer um deles avisa todos | `@Observable` |
| Valor que muda toda hora no `environment` | Todos que o leem acordam | Um objeto observável, lido onde é usado |
| `id(UUID())` | A view é outra a cada vez, e o estado se perde | [Identidade](/conceitos/identidade-das-views-em-swift) estável |

Um caso ficou para trás. Até o Xcode 26, `@State private var modelo = Modelo()` criava um `Modelo` **a cada** vez que a struct era recriada, para jogar fora em seguida. No Xcode 27, o `@State` virou uma macro que cria uma vez só. O conserto vale do iOS 17 em diante: basta compilar de novo.

> [!sim] Meça antes de separar
>
> Abra o [instrumento do SwiftUI](/conceitos/instrumento-do-swiftui), faça o gesto e olhe a coluna de contagem. Só mexa no que aparece lá. Uma tela com 40 views minúsculas também cansa quem lê.

> [!nao] Não espalhe .equatable()
>
> O modificador `.equatable()` faz o SwiftUI usar o **seu** `==` para decidir se refaz a view. Se o `==` esquecer um campo, a tela fica velha, e o defeito é difícil de achar. Deixe para quando a comparação automática for cara de verdade.

> [!atencao] Refazer não é redesenhar
>
> O `body` rodar de novo não quer dizer que a tela foi pintada outra vez. O SwiftUI compara o resultado e só repinta a diferença. O custo está em **calcular** mil vezes a mesma resposta.
