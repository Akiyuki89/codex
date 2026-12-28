> [!definicao]
>
> No iPad e no Mac, um aplicativo pode ter **mais de uma janela** aberta. **`WindowGroup`** é o **molde**: dele saem quantas janelas a pessoa quiser. Cada janela é uma **cena** (*scene*), com vida própria. Ela pode ir para o fundo enquanto a outra continua à vista.

> [!analogia] Duas mesas, a mesma cozinha
>
> No restaurante, a mesa 3 está na sobremesa, e a mesa 8 acabou de sentar. Cada uma tem **o seu pedido e o seu momento**. Mas a **cozinha é uma só**: se acabou o peixe, acabou para as duas. Uma cozinha por mesa seria absurdo, e um pedido único para o salão inteiro, também.

```animacao
duas-mesas-sw
```

## Cada coisa no seu nível

```swift MinhaHortaApp.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    @State private var horta = Horta()

    var body: some Scene {
        WindowGroup {
            Principal()
                .environment(horta)
        }

        WindowGroup("Planta", for: Planta.ID.self) { $id in
            JanelaDaPlanta(id: id)
                .environment(horta)
        }
    }
}
```

- `horta` está no **`App`**, acima das janelas. Todas veem o **mesmo** objeto. É a cozinha.
- O que está em `@State` **dentro** de `Principal` é de **cada** janela: a aba, o caminho, a busca. É a mesa.
- O segundo `WindowGroup` é outro molde, para janelas que mostram **uma** planta.

A diferença entre os dois níveis roda em Swift comum:

```swift main.swift
final class Horta { var regas = 0 }

struct Janela {
    let horta: Horta
    var aba = "horta"
}

let horta = Horta()
var esquerda = Janela(horta: horta)
let direita = Janela(horta: horta)

esquerda.aba = "loja"
esquerda.horta.regas += 1

print("esquerda:", esquerda.aba, esquerda.horta.regas)
print("direita: ", direita.aba, direita.horta.regas)
```

```text
esquerda: loja 1
direita:  horta 1
```

A aba mudou em uma. A rega apareceu nas duas.

## Abrir uma janela

```swift Abrir.swift
struct LinhaDaPlanta: View {
    let planta: Planta
    @Environment(\.openWindow) private var abrirJanela
    @Environment(\.supportsMultipleWindows) private var aceitaVarias

    var body: some View {
        Text(planta.nome)
            .contextMenu {
                if aceitaVarias {
                    Button("Abrir em outra janela", systemImage: "macwindow") {
                        abrirJanela(value: planta.id)
                    }
                }
            }
    }
}
```

O SwiftUI acha o molde pelo **tipo** do valor. O tipo precisa ser `Hashable` e `Codable`, porque o sistema guarda o valor para reabrir a janela depois.

`supportsMultipleWindows` responde se **aqui** dá para abrir outra. No iPhone, a resposta é não, e o botão nem aparece.

E se a janela daquela planta já está aberta? A documentação diz: em vez de criar outra, o sistema **traz a existente** para a frente. A regra, como modelo:

```swift main.swift
struct Mesa {
    private(set) var janelas: [Int] = []

    mutating func abrir(_ planta: Int) -> String {
        if let i = janelas.firstIndex(of: planta) {
            janelas.append(janelas.remove(at: i))
            return "trouxe para a frente"
        }
        janelas.append(planta)
        return "criou"
    }
}

var mesa = Mesa()
for planta in [7, 8, 7] { print("planta \(planta):", mesa.abrir(planta)) }
print("do fundo para a frente:", mesa.janelas)
```

```text
planta 7: criou
planta 8: criou
planta 7: trouxe para a frente
do fundo para a frente: [8, 7]
```

## Ligar no iPad

No iPad, várias janelas só funcionam com esta chave no `Info.plist`, dentro de `UIApplicationSceneManifest`:

```xml Info.plist
<key>UIApplicationSceneManifest</key>
<dict>
    <key>UIApplicationSupportsMultipleScenes</key>
    <true/>
</dict>
```

No Mac, o `WindowGroup` já permite.

## O que muda no seu código

| Assunto | Com uma janela | Com várias |
| --- | --- | --- |
| `scenePhase` lido em uma view | O aplicativo inteiro | Só **aquela** janela |
| [`@SceneStorage`](/conceitos/guardar-e-restaurar-a-navegacao-em-swift) | Um valor | Um valor **por janela** |
| Um objeto “tela atual” compartilhado | Funciona | Uma janela mexe na outra |
| Link recebido | A única janela | O sistema escolhe uma |

A terceira linha é onde os aplicativos quebram. Um `Navegador.shared` com o caminho atual faz as duas janelas andarem juntas, como duas mesas dividindo um prato. Crie um navegador **por janela**, com `@State` na raiz dela.

> [!sim] Passe o id, e não a planta
>
> A janela aberta com um valor o recebe de volta amanhã, na restauração. Um id continua valendo. Uma cópia da planta estaria velha.

> [!nao] Não conte janelas para decidir
>
> “Se é a primeira janela, carregue os dados” falha quando a pessoa fecha a primeira. Carregue no nível do `App`, ou no modelo, que sabe se já carregou.

> [!atencao] O fundo é de cada uma
>
> Uma janela pode ir para o fundo com a outra na tela. Se você solta o banco de dados quando **uma** fase vira `.background`, derruba a que ficou. Lida no `App`, a fase junta todas: ela só diz `.active` se alguma está ativa.
