> [!definicao]
>
> O SwiftUI roda em todos os aparelhos da Apple. Com um **alvo multiplataforma**, o mesmo projeto gera o aplicativo do iPhone, do iPad, do Mac e do Apple Vision Pro. O código das regras é um só, e cada tela se **adapta** ao espaço, ao jeito de apontar e aos costumes de cada lugar.

> [!analogia] A mesma peça em palcos diferentes
>
> A companhia leva a mesma peça ao teatro municipal, à praça e à escola. O **texto** não muda uma vírgula. O **cenário** muda: no municipal, três painéis; na escola, uma cadeira. Um ator que só sabe entrar pela esquerda fica perdido na praça, que não tem coxia. Quem prepara bem a turnê separa o que é **peça** do que é **palco**.

```animacao
mesma-peca-sw
```

## Os três caminhos para o Mac

| Caminho | O que é | Quando |
| --- | --- | --- |
| **Designed for iPad** | O aplicativo de iPad, sem mudar nada, no Mac com chip da Apple | De graça, para começar |
| **Mac Catalyst** | O de iPad recompilado, com menus e janelas do Mac | Aplicativo grande em UIKit |
| **Mac nativo** | O mesmo SwiftUI, com o SDK do Mac | Aplicativo novo em SwiftUI |

Para o Vision Pro, há dois: rodar o de iPad como ele é, ou recompilar para o **visionOS**. Tudo se escolhe em **Supported Destinations**, no alvo do projeto.

## Pergunte pelo espaço

“É um iPad?” parece a pergunta certa e não é. No iPad, a pessoa divide a tela, e a janela fica estreita como um iPhone. A pergunta certa é: **quanto espaço tenho agora?**

```swift main.swift
enum Arranjo: String { case umaColuna = "uma coluna", lista = "lista e detalhe", completo = "três colunas" }

func arranjo(largura: Double, letraGrande: Bool) -> Arranjo {
    let util = letraGrande ? largura / 1.4 : largura   // letra maior pede mais espaço
    return switch util {
    case ..<600: .umaColuna
    case ..<1000: .lista
    default: .completo
    }
}

let janelas: [(String, Double, Bool)] = [
    ("iPhone em pé", 402, false),
    ("iPad, um terço da tela", 375, false),
    ("iPad deitado", 1194, false),
    ("iPad deitado, letra grande", 1194, true),
    ("Mac, janela pequena", 640, false)
]
for (nome, largura, letra) in janelas {
    print(nome, "->", arranjo(largura: largura, letraGrande: letra).rawValue)
}
```

```text
iPhone em pé -> uma coluna
iPad, um terço da tela -> uma coluna
iPad deitado -> três colunas
iPad deitado, letra grande -> lista e detalhe
Mac, janela pequena -> lista e detalhe
```

O iPad com a janela estreita recebe **a mesma** tela do iPhone, e está certo. No SwiftUI, muita coisa já faz isso sozinha: o [`NavigationSplitView`](/conceitos/navigationsplitview-no-ipad-em-swift) vira uma pilha quando falta largura, e `horizontalSizeClass` resume o espaço em `.compact` ou `.regular`.

A chave `UIRequiresFullScreen`, que travava o aplicativo em tela cheia no iPad, ficou obsoleta no iOS 26. Contar com um tamanho fixo não é mais opção.

## Um aplicativo, vários palcos

```swift MinhaHortaApp.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    @State private var horta = Horta()

    var body: some Scene {
        WindowGroup {
            TelaPrincipal()
                .environment(horta)
        }
        .commands {
            CommandMenu("Planta") {
                Button("Marcar rega") { horta.regarSelecionada() }
                    .keyboardShortcut("r")
                    .disabled(horta.selecionada == nil)
            }
        }

        #if os(macOS)
        Settings { TelaDeAjustes().environment(horta) }
        MenuBarExtra("Horta", systemImage: "leaf") { ResumoDaBarra().environment(horta) }
        #endif

        #if os(visionOS)
        WindowGroup(id: "vaso-3d") { VasoEmTresDimensoes() }
            .windowStyle(.volumetric)
        #endif
    }
}
```

- **`.commands`** cria menus no Mac. No iPad, eles aparecem na barra de menus do sistema e nos atalhos do teclado.
- **`#if os(...)`** corta o código **antes** de compilar. `Settings` e `MenuBarExtra` só existem no Mac, e fora do `#if` o projeto do iPhone não compilaria.
- **A `Horta` é a mesma.** Nenhuma regra mudou.

Muitos `#if` espalhados viram um labirinto. Uma vista por plataforma, num arquivo só dela, é melhor que quinze cortes numa tela:

```swift CartaoAdaptado.swift
import SwiftUI

extension View {
    func destaqueAoApontar() -> some View {
        #if os(visionOS)
        hoverEffect(.lift)
        #elseif os(macOS)
        pointerStyle(.link)
        #else
        hoverEffect()
        #endif
    }
}
```

As telas chamam `.destaqueAoApontar()` e não sabem onde estão. A diferença mora num lugar só.

## O que cada palco espera

| | iPad | Mac | Vision Pro |
| --- | --- | --- | --- |
| Apontar | Dedo, lápis, trackpad | Ponteiro preciso | Olhar e pinçar |
| Alvo mínimo | 44 pontos | Pode ser menor | 60 pontos |
| Teclado | Às vezes | Sempre: atalhos e Tab | Raro |
| Janelas | Várias, de qualquer tamanho | Várias, lado a lado | Flutuam na sala |
| Arrastar entre aplicativos | Comum | Comum | Possível |
| Fechar a janela | O aplicativo segue | O aplicativo continua **aberto** | O aplicativo segue |

No Mac, clique com o botão direito precisa responder: `.contextMenu` serve ao toque longo no iPhone e a esse clique.

## A sala como palco

No visionOS há três formas, da mais simples à mais rara:

| Forma | Como é | Na Minha Horta |
| --- | --- | --- |
| **Janela** | Uma tela de vidro no ar | O aplicativo inteiro |
| **Volume** | Um objeto que se vê em volta | Um vaso em 3D na mesa |
| **Espaço imersivo** | O aplicativo toma a sala | Passear por uma horta pronta |

```swift PassearNaHorta.swift
import SwiftUI

#if os(visionOS)
struct PassearNaHorta: View {
    @Environment(\.openImmersiveSpace) private var abrir
    @Environment(\.dismissImmersiveSpace) private var fechar
    @State private var dentro = false

    var body: some View {
        Toggle("Passear na horta", isOn: $dentro)
            .onChange(of: dentro) { _, entrar in
                Task {
                    guard entrar else { return await fechar() }
                    if case .opened = await abrir(id: "passeio") { return }
                    dentro = false
                }
            }
    }
}
#endif
```

A cena é declarada no `App`, ao lado das janelas: `ImmersiveSpace(id: "passeio") { HortaPronta() }`. O sistema pode **recusar** abrir o espaço, e por isso o interruptor volta sozinho. A saída fica sempre à vista: ninguém gosta de não saber como voltar para a própria sala.

O olhar da pessoa **não chega** ao seu código. O sistema realça o botão sob o olhar e só avisa quando ela pinça os dedos.

## Vale a pena?

| Se | Então |
| --- | --- |
| O aplicativo é novo e em SwiftUI | Ligue iPad e Mac desde o começo. Corrigir cedo custa pouco |
| O uso é de segundos, na rua | iPhone e [relógio](/conceitos/apple-watch-em-swift) bastam |
| Há escrita, tabelas ou edição | O Mac pode virar o lugar preferido |
| A ideia é “ter no Vision Pro” | Comece deixando o de iPad rodar lá |

> [!sim] Teste arrastando a borda
>
> No Mac e no iPad, redimensione a janela devagar, da mínima à máxima. Tudo que quebra aparece em meio minuto: texto cortado, botão que some, coluna espremida.

> [!nao] Não esconda função no palco pequeno
>
> “Só no iPad” irrita quem tem só o iPhone. A função pode ficar um toque mais longe, mas precisa existir.

> [!atencao] A tela pequena pode ser a melhor
>
> Muita gente alarga a do iPhone e chama de aplicativo de Mac. Uma coluna de texto com 1.400 pontos é difícil de ler. Limite a largura com `.frame(maxWidth: 700)` e use a sobra para mostrar **mais uma coisa**, e não a mesma coisa maior.
