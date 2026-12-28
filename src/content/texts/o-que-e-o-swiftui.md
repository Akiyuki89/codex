> [!definicao]
>
> **SwiftUI** é a biblioteca da Apple para construir telas em Swift. Ela é **declarativa**: você escreve **como a tela deve estar** para cada situação. O caminho entre uma situação e outra fica por conta do sistema.

> [!analogia] A foto mostrada ao cabeleireiro
>
> Você senta na cadeira e **mostra uma foto**: “quero assim”. Não diz “corte dois dedos à esquerda, agora vire a tesoura”. O profissional olha o seu cabelo, olha a foto e faz **só o que falta**. Mês que vem, você mostra a mesma foto, e ele quase não corta nada.

```animacao
foto-ao-cabeleireiro-sw
```

## A primeira tela

```swift ContadorDeRegas.swift
import SwiftUI

struct ContadorDeRegas: View {
    @State private var regas = 0

    var body: some View {
        VStack {
            Text("Regas da salsa: \(regas)")
            Button("Reguei") { regas += 1 }
        }
    }
}
```

São quatro ideias:

- **`struct … : View`**: um pedaço de tela é uma struct que segue o [protocolo](/conceitos/protocolos-em-swift) `View`.
- **`body`**: a única exigência do protocolo. É a “foto”.
- **`VStack`**, **`Text`**, **`Button`**: pedaços prontos, encaixados uns nos outros.
- **[`@State`](/conceitos/state-e-binding-em-swift)**: um valor que, ao mudar, pede uma foto nova.

O toque muda `regas`. Em nenhum lugar está escrito “atualize o texto”. O texto **depende** de `regas`, e o SwiftUI sabe.

## O que há por baixo

A ideia cabe em Swift comum, sem tela. Uma função recebe o estado e devolve a descrição. Outra compara a nova com a velha:

```swift main.swift
func body(regas: Int) -> [String] {
    ["Text: Regas da salsa: \(regas)",
     regas >= 2 ? "Text: já chega por hoje" : "vazio",
     "Button: Reguei"]
}

func aplicar(_ velha: [String], _ nova: [String]) {
    for (lugar, par) in zip(velha, nova).enumerated() where par.0 != par.1 {
        print("  lugar \(lugar): [\(par.0)] vira [\(par.1)]")
    }
}

var tela = body(regas: 0)
for regas in 1...2 {
    print("toque \(regas)")
    let nova = body(regas: regas)
    aplicar(tela, nova)
    tela = nova
}
```

```text
toque 1
  lugar 0: [Text: Regas da salsa: 0] vira [Text: Regas da salsa: 1]
toque 2
  lugar 0: [Text: Regas da salsa: 1] vira [Text: Regas da salsa: 2]
  lugar 1: [vazio] vira [Text: já chega por hoje]
```

O botão nunca foi tocado pela troca, porque **não mudou**. O SwiftUI de verdade é bem mais esperto que este modelo: ele sabe quais telas leram qual valor e nem pede a descrição das outras.

A consequência importa: o `body` pode ser chamado **muitas vezes**. Ele deve ser rápido e só descrever. Baixar um arquivo ou gravar no banco ali dentro é erro.

## Onde a tela aparece

O aplicativo também é uma descrição:

```swift MinhaHortaApp.swift
@main
struct MinhaHortaApp: App {
    var body: some Scene {
        WindowGroup {
            ContadorDeRegas()
        }
    }
}
```

`App` é o programa, `WindowGroup` é a janela, e dentro dela vai a primeira tela.

## SwiftUI ou UIKit

O [UIKit](/conceitos/uiview-e-o-ciclo-de-desenho-em-swift) é o jeito anterior, de 2008. Nele, você dá **ordens**: crie o rótulo, ponha aqui, agora troque o texto.

| | SwiftUI | UIKit |
| --- | --- | --- |
| Você escreve | Como a tela deve estar | O que fazer com ela |
| Esquecer de atualizar | Difícil | O defeito mais comum |
| Um pedaço de tela | Struct leve | Objeto que vive na memória |
| Quando usar | Tela nova | Projeto antigo e casos muito finos |

Os dois [convivem no mesmo aplicativo](/conceitos/uikit-e-swiftui-juntos). O SwiftUI existe desde o iOS 13, e cada versão traz peças novas. Antes de usar uma, confira a versão mínima do seu projeto.

> [!sim] Quebre em pedaços pequenos
>
> Um `body` com trinta linhas ainda se lê. Com duzentas, tire a linha da lista, o cabeçalho e o rodapé para structs próprias. Criá-las custa quase nada.

> [!nao] Não procure o “objeto da tela”
>
> Não há um `rotulo.text = …`. Se você quer mudar o que aparece, mude o **estado**. Quem insiste em guardar a view em uma variável briga com a biblioteca.

> [!atencao] some View esconde um tipo enorme
>
> O tipo verdadeiro da primeira tela é algo como uma pilha, com uma dupla, com um texto e um botão dentro. O [`some`](/conceitos/some-e-any-em-swift) evita que você o escreva, e o SwiftUI usa esse tipo para saber o que é o quê entre uma foto e outra.
