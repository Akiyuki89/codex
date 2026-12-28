> [!definicao]
>
> Para parte das pessoas, ver a tela dar zoom, girar ou deslizar em camadas provoca **tontura, náusea e dor de cabeça**. O olho vê movimento, e o ouvido interno diz que o corpo está parado. **Reduzir Movimento** é o ajuste do iPhone para isso. O sistema já obedece. As animações que **você** criou precisam obedecer também.

> [!analogia] O banco da frente
>
> Quem enjoa no carro não precisa ficar em casa. Senta na **frente**, olha para a estrada, e o motorista faz a curva mais devagar. O passeio é o mesmo, e chega ao mesmo lugar. O que não funciona é o motorista dizer “eu não enjoo com isso” e seguir igual. Nem cancelar a viagem de todos.

```animacao
banco-da-frente-sw
```

## O que faz mal e o que não faz

| Provoca | Costuma ser tranquilo |
| --- | --- |
| Zoom na tela inteira | Mudar de cor |
| Giro, redemoinho | Aparecer e sumir aos poucos |
| Fundo e frente em velocidades diferentes (*parallax*) | Um botão que afunda de leve |
| Mola que balança várias vezes | Uma barra que enche |
| Carrossel que anda sozinho | O que se move **com** o dedo |
| Entrar e sair de foco | |

A última linha da direita vale explicar. Rolar a lista move a tela inteira e não incomoda, porque foi **a pessoa** que moveu.

## Ler o ajuste

```swift Florescer.swift
import SwiftUI

struct CartaoDaColheita: View {
    @Environment(\.accessibilityReduceMotion) private var reduzir
    @State private var aberto = false

    var body: some View {
        VStack {
            Button("Ver a colheita") {
                withAnimation(reduzir ? .easeInOut(duration: 0.2) : .bouncy) { aberto.toggle() }
            }
            if aberto {
                FotoDaColheita()
                    .transition(reduzir ? .opacity : .scale.combined(with: .move(edge: .bottom)))
            }
        }
    }
}
```

Sem o ajuste, a foto sobe, cresce e balança. Com ele, **aparece aos poucos**, no mesmo lugar. As duas pessoas entendem que algo novo chegou. É a ideia central: a animação **conta** alguma coisa, e quem a reduz não deve perder a informação.

## Um lugar só para decidir

Espalhar `reduzir ? … : …` por quarenta telas garante que dez serão esquecidas. Ponha a regra numa função, e as telas pedem pela **intenção**:

```swift Movimento.swift
enum Intencao { case chegou, mudouDeTela, enfeite, resposta }
enum Jeito: String { case completo = "completa", esmaecer = "só esmaece", nada = "parado" }

struct Movimento {
    var reduzir: Bool

    func jeito(_ intencao: Intencao) -> Jeito {
        guard reduzir else { return .completo }
        return switch intencao {
        case .chegou, .mudouDeTela: .esmaecer     // conta algo: troca de jeito
        case .enfeite: .nada                      // não conta nada: some
        case .resposta: .completo                 // pequena e sob o dedo: fica
        }
    }
}
```

```swift main.swift
let casos: [(String, Intencao)] = [
    ("planta nova na lista", .chegou), ("abrir o detalhe", .mudouDeTela),
    ("folhas caindo no fundo", .enfeite), ("botão que afunda", .resposta),
]
for (nome, intencao) in casos {
    print("\(nome): \(Movimento(reduzir: false).jeito(intencao).rawValue) | \(Movimento(reduzir: true).jeito(intencao).rawValue)")
}
```

```text
planta nova na lista: completa | só esmaece
abrir o detalhe: completa | só esmaece
folhas caindo no fundo: completa | parado
botão que afunda: completa | completa
```

Na tela, uma extensão traduz o jeito em transição, e cada view usa uma linha:

```swift Aplicar.swift
import SwiftUI

extension Movimento {
    var chegada: AnyTransition {
        jeito(.chegou) == .completo ? .move(edge: .bottom) : .opacity
    }
}

struct Diario: View {
    @Environment(\.accessibilityReduceMotion) private var reduzir
    let regas: [Rega]

    var body: some View {
        ForEach(regas) { rega in
            LinhaDaRega(rega: rega).transition(Movimento(reduzir: reduzir).chegada)
        }
    }
}
```

## O que nunca para

Folhas caindo no fundo, um carrossel que troca sozinho, um GIF. São piores que uma transição, porque **não acabam**. Com o ajuste ligado, pare:

```swift Folhas.swift
import SwiftUI

struct FolhasCaindo: View {
    @Environment(\.accessibilityReduceMotion) private var reduzir

    var body: some View {
        TimelineView(.animation(paused: reduzir)) { momento in
            DesenhoDasFolhas(instante: momento.date)
        }
        .accessibilityHidden(true)
    }
}
```

Para todo mundo, movimento sem fim precisa de um jeito de parar. Ele também gasta [bateria](/conceitos/bateria-e-rede-em-swift).

E um limite que não depende de ajuste: **nada pisca mais de três vezes por segundo**. Além disso, há risco de provocar convulsão em quem tem epilepsia fotossensível.

## Os ajustes vizinhos

| Nos Ajustes | No SwiftUI | O que fazer |
| --- | --- | --- |
| Reduzir Movimento | `accessibilityReduceMotion` | Este artigo |
| *Prefer Cross-Fade Transitions* | `accessibilityPrefersCrossFadeTransitions`, do iOS 26.4 | Trocar o deslizar por esmaecer |
| Reduzir Transparência | `accessibilityReduceTransparency` | Fundo sólido no lugar do translúcido |
| *Auto-Play Animated Images* | `accessibilityPlayAnimatedImages` | Falso: mostre só o primeiro quadro |
| *Dim Flashing Lights* | `accessibilityDimFlashingLights` | Suavizar clarões em vídeo |

As transições do próprio sistema, como empurrar uma tela no `NavigationStack`, já se ajustam. Cuide das suas.

> [!sim] Mantenha a mudança visível
>
> Um item que some da lista sem nada faz a pessoa se perguntar se ela tocou errado. Um esmaecer de dois décimos responde.

> [!nao] Não crie um ajuste próprio no lugar do sistema
>
> “Animações: sim ou não” no seu menu obriga cada pessoa a descobri-lo, em cada aplicativo. Leia o do iPhone. O seu, se existir, serve para dar mais controle.

> [!atencao] O teste é rápido, e quase ninguém faz
>
> Ajustes > Acessibilidade > Movimento. Ligue e passeie pelo aplicativo por dois minutos. Tudo que ainda desliza, gira ou cresce é seu para consertar.
