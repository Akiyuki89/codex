> [!definicao]
>
> **UIKit e SwiftUI** podem dividir o mesmo aplicativo, e até a mesma tela. Um **controller de hospedagem** põe uma view do SwiftUI onde o UIKit espera um controller. Um **representante** (*representable*) faz o contrário: põe uma `UIView` onde o SwiftUI espera uma view.

> [!analogia] A intérprete na reunião
>
> De um lado, quem só fala português. Do outro, quem só fala japonês. Entre eles, a **intérprete**. Ela leva a fala de cá para lá: “mudou o preço”. E traz a de lá para cá: “eles aceitaram”. Ela não decide nada. E um detalhe importa: se ela traduzir com base nas anotações **da reunião passada**, os dois lados vão se entender mal.

```animacao
interprete-na-reuniao-sw
```

## SwiftUI dentro do UIKit

Uma tela inteira é uma linha:

```swift Abrir.swift
let tela = UIHostingController(rootView: ResumoDaHorta(armario: armario))
navigationController?.pushViewController(tela, animated: true)
```

Um pedaço de tela entra como **controller filho**. São sempre os mesmos quatro passos:

```swift Filho.swift
func mostrarResumo() {
    let filho = UIHostingController(rootView: ResumoDaHorta(armario: armario))
    filho.sizingOptions = .intrinsicContentSize

    addChild(filho)
    view.addSubview(filho.view)
    filho.view.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
        filho.view.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
        filho.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
        filho.view.trailingAnchor.constraint(equalTo: view.trailingAnchor)
    ])
    filho.didMove(toParent: self)
}
```

**`sizingOptions`** (iOS 16) faz o tamanho acompanhar o conteúdo. Com `.intrinsicContentSize`, a altura muda quando o texto cresce, e o [Auto Layout](/conceitos/auto-layout-em-swift) fica sabendo.

Em uma linha de lista, use `UIHostingConfiguration`, que dispensa o controller:

```swift Celula.swift
celula.contentConfiguration = UIHostingConfiguration {
    LinhaDaPlanta(planta: planta)
}
```

## UIKit dentro do SwiftUI

As bolinhas que mostram a página atual são um `UIPageControl`. O SwiftUI não oferece essa peça sozinha:

```swift Bolinhas.swift
import SwiftUI
import UIKit

struct Bolinhas: UIViewRepresentable {
    let total: Int
    @Binding var atual: Int

    func makeUIView(context: Context) -> UIPageControl {
        let peca = UIPageControl()
        peca.addTarget(context.coordinator,
                       action: #selector(Coordinator.mudou(_:)), for: .valueChanged)
        return peca
    }

    func updateUIView(_ peca: UIPageControl, context: Context) {
        context.coordinator.pai = self
        peca.numberOfPages = total
        peca.currentPage = atual
    }

    func makeCoordinator() -> Coordinator { Coordinator(pai: self) }

    @MainActor
    final class Coordinator: NSObject {
        var pai: Bolinhas
        init(pai: Bolinhas) { self.pai = pai }

        @objc func mudou(_ peca: UIPageControl) { pai.atual = peca.currentPage }
    }
}
```

| Método | Quando | O que fazer |
| --- | --- | --- |
| `makeCoordinator` | Uma vez, antes de tudo | Criar quem recebe os avisos |
| `makeUIView` | Uma vez | Criar a peça |
| `updateUIView` | A cada mudança de estado | Passar os valores novos |
| `dismantleUIView` | Ao sair | Desligar o que ficou ligado |

O **Coordinator** existe porque o representante é uma struct, que se refaz o tempo todo. O UIKit precisa de um **objeto** que fique, para lhe mandar avisos.

Uma tela inteira do UIKit entra do mesmo jeito, com `UIViewControllerRepresentable`.

## A anotação da reunião passada

A primeira linha do `updateUIView` parece sobrar. Sem ela, o Coordinator guarda uma **cópia velha** da struct:

```swift main.swift
struct Tela { var plantas: [String] }

final class Coordenador {
    var pai: Tela
    init(pai: Tela) { self.pai = pai }
    func tocaram(_ i: Int) -> String { pai.plantas.indices.contains(i) ? pai.plantas[i] : "não existe" }
}

var tela = Tela(plantas: ["salsa"])
let coordenador = Coordenador(pai: tela)

tela = Tela(plantas: ["alecrim", "menta"])
print("sem atualizar:", coordenador.tocaram(0), "e", coordenador.tocaram(1))

coordenador.pai = tela
print("atualizado:", coordenador.tocaram(0), "e", coordenador.tocaram(1))
```

```text
sem atualizar: salsa e não existe
atualizado: alecrim e menta
```

O `@Binding` sozinho escaparia, porque ele aponta para o valor de verdade. Uma lista ou um bloco guardado na struct, não.

## Um estado para os dois

O elo mais simples é um objeto [`@Observable`](/conceitos/observable-e-environment-em-swift). O SwiftUI o observa. O UIKit também, desde o iOS 26, quando você o lê em `updateProperties()`. Nenhum dos lados precisa avisar o outro.

> [!sim] Procure a peça pronta primeiro
>
> Mapa, escolher fotos, compartilhar, página da web: muito do que pedia um representante já existe no SwiftUI. O `WebView`, por exemplo, chegou no iOS 26. Cada ponte a menos é código a menos.

> [!nao] Não mexa no frame da peça hospedada
>
> A documentação é direta: quem controla `frame`, `bounds`, `center` e `transform` é o SwiftUI. Mudar por fora dá em comportamento indefinido. Para sugerir um tamanho, implemente `sizeThatFits`.

> [!atencao] Não crie a peça no updateUIView
>
> Ele roda muitas vezes. Uma `UIView` nova a cada passada perde o texto digitado, a rolagem e o foco. Crie em `makeUIView` e, aqui, só mude valores. Se algum deles for caro, compare antes de atribuir.
