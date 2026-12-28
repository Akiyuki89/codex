> [!definicao]
>
> **UIKit** é a biblioteca de telas que o iPhone usa desde o começo. Nela, cada pedaço da tela é um objeto **`UIView`**: um retângulo que sabe se desenhar e que guarda outros dentro. Você **altera** esses objetos, e o sistema atualiza a tela no **ciclo de atualização** seguinte.

> [!analogia] O caminhão do lixo
>
> Ninguém chama o caminhão a cada saquinho. Você põe o saco **na calçada**, e isso já basta: é o aviso de que há o que levar. O vizinho põe o dele. À noite, o caminhão passa **uma vez** e leva tudo. Se cada saco tivesse o seu caminhão, a rua pararia. `setNeedsLayout()` é pôr o saco na calçada.

```animacao
caminhao-do-lixo-sw
```

## Uma diferença de raciocínio

| | SwiftUI | UIKit |
| --- | --- | --- |
| Você escreve | Como a tela **é** para este estado | **O que mudar** agora |
| A peça | Uma descrição, refeita o tempo todo | Um objeto, que continua o mesmo |
| Esqueceu de atualizar | O sistema refaz | A tela fica velha |

Vale conhecer mesmo que você comece hoje pelo SwiftUI. Há muito código em UIKit nas empresas, e algumas partes do sistema ainda se usam por ele.

## Marcar, e deixar para depois

Duas famílias de método parecem iguais e não são. As que começam com **`setNeeds`** só marcam. A `layoutIfNeeded` faz **já**, se houver marca.

Este modelo pequeno, em Swift comum, mostra a ideia. O de verdade está dentro do UIKit:

```swift main.swift
final class Peca {
    private var marcada = false
    private(set) var arrumacoes = 0

    func setNeedsLayout() { marcada = true }

    func layoutIfNeeded() {
        guard marcada else { return }
        marcada = false
        arrumacoes += 1
    }
}

let calma = Peca()
for _ in 1...5 { calma.setNeedsLayout() }
calma.layoutIfNeeded()
print("cinco pedidos, um ciclo:", calma.arrumacoes)

let apressada = Peca()
for _ in 1...5 {
    apressada.setNeedsLayout()
    apressada.layoutIfNeeded()
}
print("cinco pedidos, cada um na hora:", apressada.arrumacoes)
```

```text
cinco pedidos, um ciclo: 1
cinco pedidos, cada um na hora: 5
```

## Os três trabalhos

| Trabalho | Você escreve em | E pede com |
| --- | --- | --- |
| **Conteúdo**: texto, cor, o que aparece | `updateProperties()`, iOS 26 | `setNeedsUpdateProperties()` |
| **Lugar**: tamanho e posição | `layoutSubviews()` | `setNeedsLayout()` |
| **Desenho**: linhas e formas suas | `draw(_:)` | `setNeedsDisplay()` |

Os da coluna do meio, você **escreve e nunca chama**. Quem chama é o sistema.

A gota que mostra a umidade desenha a si mesma:

```swift GotaView.swift
import UIKit

final class GotaView: UIView {
    var umidade: CGFloat = 0.5 {
        didSet { setNeedsDisplay() }
    }

    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = .clear
        contentMode = .redraw
    }

    required init?(coder: NSCoder) { fatalError("esta view só é criada por código") }

    override func draw(_ rect: CGRect) {
        let gota = UIBezierPath(ovalIn: bounds.insetBy(dx: 4, dy: 4))
        UIColor.systemGray5.setFill()
        gota.fill()

        gota.addClip()
        let topo = bounds.height * (1 - umidade)
        UIColor.systemBlue.setFill()
        UIBezierPath(rect: CGRect(x: 0, y: topo, width: bounds.width, height: bounds.height)).fill()
    }
}
```

- O **`didSet`** marca a gota sempre que o número muda. Sem essa linha, o valor muda e a figura continua a antiga.
- **`contentMode = .redraw`** manda desenhar de novo se o **tamanho** mudar. O normal é o sistema esticar o desenho pronto, que é mais barato.
- O **`init?(coder:)`** atende quem monta telas no editor visual do Xcode. O compilador o exige.

`draw(_:)` é para figuras que não existem prontas. Para cor, cantos e texto, use as propriedades e as views do sistema.

## O UIKit que observa

A partir do iOS 26, ler um objeto [`@Observable`](/conceitos/observable-e-environment-em-swift) dentro desses métodos já cria a ligação:

```swift ResumoView.swift
@Observable
final class Resumo { var comSede = 0 }

final class ResumoView: UIView {
    let resumo: Resumo
    private let rotulo = UILabel()

    init(resumo: Resumo) {
        self.resumo = resumo
        super.init(frame: .zero)
        addSubview(rotulo)
    }

    required init?(coder: NSCoder) { fatalError("esta view só é criada por código") }

    override func updateProperties() {
        super.updateProperties()
        rotulo.text = "\(resumo.comSede) com sede"
        rotulo.isHidden = resumo.comSede == 0
    }
}
```

Mudou `resumo.comSede`, o método roda de novo. Ninguém chamou nada. No iOS 18, isso existe **desligado**: é preciso ligar com a chave `UIObservationTrackingEnabled` no Info.plist e usar `layoutSubviews`, porque `updateProperties` só chegou no 26.

> [!sim] Marque quando mudar
>
> Uma propriedade que afeta a figura pede um `didSet` com o `setNeeds` certo. Marcar dez vezes custa quase o mesmo que marcar uma.

> [!nao] Não chame draw nem layoutSubviews
>
> Chamados à mão, eles rodam fora de hora e, no caso do `draw`, sem o lugar onde desenhar. Peça com `setNeedsDisplay()` ou `setNeedsLayout()`.

> [!atencao] layoutIfNeeded tem o seu uso
>
> Ele serve quando você precisa do tamanho **já**, ou para [animar uma mudança de posição](/conceitos/auto-layout-em-swift). Em um laço, vira o caminhão que passa a cada saquinho.
