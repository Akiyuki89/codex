> [!definicao]
>
> **`@Observable`** marca uma [classe](/conceitos/classes-em-swift) para que o SwiftUI **perceba** quando os campos dela mudam. **`@Environment`** é o caminho para entregar esse objeto a **todas as telas de baixo** sem passar de mão em mão. Os dois juntos existem desde o iOS 17.

> [!analogia] O Wi-Fi da casa
>
> O roteador fica na sala, e o sinal chega **a todos os cômodos**. Você não puxa um fio por dentro de cada quarto até o último. Quem precisa, conecta. E, quando chega uma mensagem para o celular da Ana, só **o celular dela** toca. A televisão, ligada na mesma rede, nem percebe.

```animacao
wifi-da-casa-sw
```

## Um objeto para várias telas

O `@Observable` é uma [macro](/conceitos/macros-em-swift) e funciona também fora do iPhone. Aqui, `withObservationTracking` faz o papel do SwiftUI: executa um trecho, anota **o que ele leu** e avisa na próxima mudança.

```swift main.swift
import Observation

@Observable
final class Horta {
    var dono = "Ana"
    var regas = 0
}

let horta = Horta()

func desenhar(_ nome: String, _ corpo: () -> Void) {
    withObservationTracking(corpo) { print("  avisado:", nome) }
}

desenhar("cabeçalho") { print("cabeçalho leu", horta.dono) }
desenhar("contador") { print("contador leu", horta.regas) }

print("mudo as regas")
horta.regas = 1
print("mudo o dono")
horta.dono = "Bia"
```

```text
cabeçalho leu Ana
contador leu 0
mudo as regas
  avisado: contador
mudo o dono
  avisado: cabeçalho
```

Cada um foi avisado **só** pelo que leu. É por isso que a tela do cabeçalho não se refaz a cada rega.

## Guardar e entregar

Quem **cria** o objeto o guarda com [`@State`](/conceitos/state-e-binding-em-swift). Depois, `.environment` o deixa no ar:

```swift MinhaHortaApp.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    @State private var horta = Horta()

    var body: some Scene {
        WindowGroup {
            TelaInicial()
                .environment(horta)
        }
    }
}
```

Qualquer tela de baixo pega pelo **tipo**:

```swift ContadorDeRegas.swift
struct ContadorDeRegas: View {
    @Environment(Horta.self) private var horta

    var body: some View {
        Text("Regas: \(horta.regas)")
        Button("Reguei") { horta.regas += 1 }
    }
}
```

As telas do meio do caminho não precisam saber que a horta existe.

Se a tela é vizinha, não use o ambiente. Passe o objeto como parâmetro comum, `let horta: Horta`. Também funciona: o que vale é **ler o campo dentro do `body`**.

## O ambiente já vem com valores

O sistema põe muita coisa no ar: o modo escuro, o idioma, o tamanho da letra. Pega-se pelo nome:

```swift Fundo.swift
struct Fundo: View {
    @Environment(\.colorScheme) private var tema

    var body: some View {
        Text(tema == .dark ? "Boa noite" : "Bom dia")
    }
}
```

Um valor seu entra com a macro `@Entry`:

```swift Unidade.swift
extension EnvironmentValues {
    @Entry var unidadeDaRega: String = "ml"
}

struct Quantidade: View {
    @Environment(\.unidadeDaRega) private var unidade

    var body: some View {
        Text("200 \(unidade)")
    }
}
```

Quem está em cima troca com `.environment(\.unidadeDaRega, "litros")`. Só o que está **abaixo** desse ponto vê a troca.

## O jeito antigo

Projetos que ainda aceitam o iOS 16 usam outro conjunto. A correspondência é direta:

| Antigo, do iOS 13 e 14 | Atual, do iOS 17 |
| --- | --- |
| `class Horta: ObservableObject` | `@Observable class Horta` |
| `@Published var regas` | `var regas` |
| `@StateObject` | `@State` |
| `@ObservedObject` | Parâmetro comum, ou [`@Bindable`](/conceitos/bindable-e-formularios-em-swift) |
| `.environmentObject(horta)` | `.environment(horta)` |
| `@EnvironmentObject var horta: Horta` | `@Environment(Horta.self) var horta` |

A diferença que se sente: no antigo, qualquer `@Published` que muda refaz **todas** as telas que observam o objeto, mesmo as que não leram aquele campo.

> [!sim] Marque a classe com MainActor
>
> O estado que a tela lê deve mudar na [fila da tela](/conceitos/mainactor-em-swift). `@MainActor @Observable final class Horta` deixa isso escrito, e o compilador confere. Em projetos com o isolamento padrão ligado, já vem assim.

> [!nao] Não ponha tudo em um objeto só
>
> Um `AppState` com perfil, horta, loja e ajustes vira a gaveta da bagunça. Faça um objeto por assunto. O ambiente aceita quantos você quiser, um por tipo.

> [!atencao] Esquecer o .environment derruba o aplicativo
>
> O compilador não confere se alguém entregou o objeto. Se a tela pede `Horta` e ninguém a pôs no ar, o programa **para** ao abrir a tela. Acontece muito em [previews](/conceitos/previews-em-swift). Onde a falta é normal, peça com opcional: `private var horta: Horta?`.
