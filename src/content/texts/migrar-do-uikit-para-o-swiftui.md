> [!definicao]
>
> **Migrar** aqui é trocar telas feitas em UIKit por telas em SwiftUI, **uma por vez**, dentro do mesmo aplicativo. As duas bibliotecas [funcionam juntas](/conceitos/uikit-e-swiftui-juntos), e cada versão publicada pode ter um pouco mais da nova.

> [!analogia] A ponte nova ao lado da velha
>
> A cidade não fecha a ponte velha para construir a nova. As duas ficam **lado a lado**. Primeiro passa um caminhão só, de teste. Depois, uma faixa. Se algo range, os carros **voltam** para a velha, que ainda está lá. Só quando tudo passa pela nova é que se desmonta a outra.

```animacao
ponte-ao-lado-da-velha-sw
```

## Vale a pena?

| Situação | Decisão |
| --- | --- |
| Tela nova | SwiftUI, em geral |
| Tela antiga que muda toda semana | Boa candidata |
| Tela antiga que funciona e ninguém toca | Deixe como está |
| Tela com exigência fora do comum de texto ou rolagem | Faça um protótipo e meça antes |

UIKit não está abandonado. Ele ganha novidades todo ano, como o [`updateProperties`](/conceitos/uiview-e-o-ciclo-de-desenho-em-swift) no iOS 26. O motivo para migrar é escrever menos e errar menos, e não medo do prazo.

## Um prazo que é do UIKit

Existe uma exigência, e ela não é sobre SwiftUI. A nota técnica TN3187 da Apple diz que, na versão seguinte ao iOS 26, que é o iOS 27, o aplicativo em UIKit construído com o SDK novo **precisa** usar o ciclo de vida por **cenas** (`UIScene`). Sem isso, ele **não abre**.

Procure `UIApplicationSceneManifest` no Info.plist. Se não está lá, e o `AppDelegate` cria a janela sozinho, faça essa adaptação **antes** de qualquer outra. Ela também prepara o caminho para o SwiftUI.

## O caminho

**Uma ordem que costuma dar certo**

```fluxo
Separar | Tirar regras, rede e banco de dentro dos controllers
Peças | Uma linha de lista, um cartão, um gráfico
Telas das pontas | As que não abrem outras, como Ajustes e Sobre
Telas do meio | Listas e formulários, ainda abertos pelo UIKit
Navegação | NavigationStack no lugar do controller de navegação
Entrada | Um App do SwiftUI no lugar da cena montada à mão
```

## Separar vem primeiro

Um controller que decide **e** desenha não pode ser trocado: as regras iriam junto para o lixo. Tire-as para um objeto comum, com testes:

```swift main.swift
import Foundation

struct Planta { var nome: String; var ultimaRega: Date; var intervalo: Int }

struct LinhaDaPlanta: Equatable { var titulo: String; var detalhe: String; var alerta: Bool }

func linha(de planta: Planta, agora: Date) -> LinhaDaPlanta {
    let dias = Int(agora.timeIntervalSince(planta.ultimaRega) / 86_400)
    let falta = planta.intervalo - dias
    return LinhaDaPlanta(
        titulo: planta.nome,
        detalhe: falta > 0 ? "regar em \(falta) d" : "regar hoje",
        alerta: falta <= 0
    )
}

let agora = Date(timeIntervalSince1970: 1_790_000_000)
let salsa = Planta(nome: "Salsa", ultimaRega: agora.addingTimeInterval(-3 * 86_400), intervalo: 2)
let cacto = Planta(nome: "Cacto", ultimaRega: agora.addingTimeInterval(-3 * 86_400), intervalo: 20)
print(linha(de: salsa, agora: agora))
print(linha(de: cacto, agora: agora))
```

```text
LinhaDaPlanta(titulo: "Salsa", detalhe: "regar hoje", alerta: true)
LinhaDaPlanta(titulo: "Cacto", detalhe: "regar em 17 d", alerta: false)
```

A mesma `LinhaDaPlanta` alimenta a célula antiga hoje e a view nova amanhã. Os testes continuam os mesmos.

## A chave que permite voltar

Um lugar só decide qual versão abrir. Se a nova der problema, desliga-se uma tela, e não o projeto:

```swift main.swift
enum Tela: String, CaseIterable { case horta, detalhe, ajustes, sobre }

struct Caminho {
    var migradas: Set<Tela>
    var desligadas: Set<Tela> = []

    func versao(de tela: Tela) -> String {
        migradas.contains(tela) && !desligadas.contains(tela) ? "SwiftUI" : "UIKit"
    }
}

var caminho = Caminho(migradas: [.sobre, .ajustes, .detalhe])
caminho.desligadas = [.detalhe]
for tela in Tela.allCases { print("\(tela.rawValue): \(caminho.versao(de: tela))") }
```

```text
horta: UIKit
detalhe: UIKit
ajustes: SwiftUI
sobre: SwiftUI
```

```swift Abrir.swift
func abrirAjustes() {
    let tela: UIViewController = caminho.versao(de: .ajustes) == "SwiftUI"
        ? UIHostingController(rootView: AjustesView(ajustes: ajustes))
        : AjustesViewController(ajustes: ajustes)
    navigationController?.pushViewController(tela, animated: true)
}
```

Quando a tela nova estiver firme há algumas versões, **apague a velha**. Duas versões vivas são o dobro de trabalho em cada mudança.

## A entrada do aplicativo

O último passo troca o `@main` de lugar:

```swift MinhaHortaApp.swift
import SwiftUI

@main
struct MinhaHortaApp: App {
    @UIApplicationDelegateAdaptor private var delegado: AppDelegate

    var body: some Scene {
        WindowGroup { RaizView() }
    }
}
```

O **`@UIApplicationDelegateAdaptor`** mantém o seu `AppDelegate` recebendo avisos, como os de notificação. Tire dele o `@main`: só pode haver um. Muitos aplicativos bons param antes desse passo.

## O que muda na cabeça

| Costume do UIKit | No SwiftUI |
| --- | --- |
| “Quando tocar, mude o rótulo” | Mude o estado. O rótulo se refaz |
| Guardar a referência da view | Não existe referência |
| Delegate para devolver um valor | [`@Binding`](/conceitos/state-e-binding-em-swift) ou um bloco |
| Atualizar ao voltar para a tela | O estado já é o mesmo |

> [!sim] Migre e não redesenhe
>
> Trocar a tecnologia **e** a aparência ao mesmo tempo impede de saber o que causou a reclamação. Faça a tela nova igual à velha, publique, e mude o desenho depois.

> [!nao] Não traduza linha por linha
>
> Um `UIViewController` transcrito vira uma view cheia de variáveis soltas. Parta do que a tela **mostra** em cada estado, e escreva a partir daí.

> [!atencao] Confira o que vinha de graça
>
> Rolar ao tocar no alto, arrastar para voltar, teclado, letra grande, leitor de tela: teste cada um na versão nova, em um aparelho com a versão **mais antiga** do iOS que você atende. O comportamento do SwiftUI muda entre versões.
