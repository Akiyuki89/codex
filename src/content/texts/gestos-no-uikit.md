> [!definicao]
>
> Um **`UIGestureRecognizer`** é um objeto que você prende a uma view. Ele observa os dedos e avisa quando reconhece um **gesto**: toque, arrasto, pinça, giro. Há um tipo para cada gesto.

> [!analogia] O juiz que decide o lance
>
> Dois jogadores tocam na bola quase juntos. O juiz não apita na hora: ele olha **mais um instante**, vê como o lance continua, e só então decide de quem é. Às vezes dá vantagem aos dois. Às vezes, um lance só conta se o outro **não** aconteceu. Sem juiz, cada um gritaria “é minha”.

```animacao
juiz-do-lance-sw
```

## O primeiro toque

```swift Toque.swift
import UIKit

final class FotoViewController: UIViewController {
    private let foto = UIImageView(image: UIImage(named: "salsa"))

    override func viewDidLoad() {
        super.viewDidLoad()
        view.addSubview(foto)
        foto.isUserInteractionEnabled = true

        let toque = UITapGestureRecognizer(target: self, action: #selector(tocou))
        foto.addGestureRecognizer(toque)
    }

    @objc private func tocou(_ gesto: UITapGestureRecognizer) {
        print("tocaram em", gesto.location(in: foto))
    }
}
```

- **`target`** e **`action`** são “avise este objeto, chamando este método”. É o jeito antigo do UIKit, de antes das closures.
- **`#selector`** é o nome do método, conferido pelo compilador, e **`@objc`** deixa o UIKit chamá-lo.
- **`isUserInteractionEnabled = true`** é a linha que falta em quase toda pergunta de “o toque não funciona”. Em `UIImageView`, o normal é ignorar os dedos.

## Gestos que duram

O toque avisa **uma vez**. O arrasto avisa a cada movimento, e o **estado** diz em que ponto está:

```swift Arrasto.swift
@objc private func arrastou(_ gesto: UIPanGestureRecognizer) {
    let andou = gesto.translation(in: view)
    switch gesto.state {
    case .began, .changed:
        cartao.transform = CGAffineTransform(translationX: andou.x, y: 0)
    case .ended:
        andou.x < -120 ? remover() : voltarAoLugar()
    case .cancelled, .failed:
        voltarAoLugar()
    default:
        break
    }
}
```

| Estado | Quer dizer |
| --- | --- |
| `.possible` | Ainda não sei se é o meu gesto |
| `.began` | É. Começou |
| `.changed` | O dedo andou |
| `.ended` | Terminou bem |
| `.cancelled` | O sistema interrompeu, como em uma ligação |
| `.failed` | Não era o meu gesto |

Trate o **`.cancelled`**. Sem ele, o cartão fica parado no meio da tela quando algo interrompe o dedo.

## Quando dois disputam

O normal é **um só** ganhar. Você muda isso de três jeitos.

**Um espera o outro falhar.** Toque simples abre, toque duplo favorita:

```swift Dois.swift
let duplo = UITapGestureRecognizer(target: self, action: #selector(favoritar))
duplo.numberOfTapsRequired = 2
let simples = UITapGestureRecognizer(target: self, action: #selector(abrir))
simples.require(toFail: duplo)
```

A espera tem um preço. O `0.3` abaixo é um número só deste exemplo:

```swift main.swift
let espera = 0.3

func decidir(_ toques: [Double]) -> [String] {
    var saida: [String] = [], i = 0
    while i < toques.count {
        if i + 1 < toques.count, toques[i + 1] - toques[i] <= espera {
            saida.append("duplo em \(toques[i + 1])s")
            i += 2
        } else {
            saida.append("simples em \(toques[i] + espera)s, tocado em \(toques[i])s")
            i += 1
        }
    }
    return saida
}

decidir([1.0, 1.2, 2.0]).forEach { print($0) }
```

```text
duplo em 1.2s
simples em 2.3s, tocado em 2.0s
```

O toque simples só é aceito **depois** da espera. Quem põe um toque duplo em um botão deixa o botão lento para todo mundo.

**Os dois valem.** Pinçar e girar ao mesmo tempo pede o delegate do gesto:

```swift Juntos.swift
extension FotoViewController: UIGestureRecognizerDelegate {
    func gestureRecognizer(_ gesto: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith outro: UIGestureRecognizer) -> Bool {
        gesto is UIPinchGestureRecognizer && outro is UIRotationGestureRecognizer
            || gesto is UIRotationGestureRecognizer && outro is UIPinchGestureRecognizer
    }
}
```

**Um nem começa.** O cartão se arrasta de lado, dentro de uma lista que rola para baixo. `gestureRecognizerShouldBegin` responde se aquele movimento interessa. A regra é uma comparação:

```swift main.swift
func ehDeLado(vx: Double, vy: Double) -> Bool { abs(vx) > abs(vy) }

print("quase reto para baixo:", ehDeLado(vx: 40, vy: -600) ? "cartão" : "lista")
print("para o lado:", ehDeLado(vx: -500, vy: 120) ? "cartão" : "lista")
```

```text
quase reto para baixo: lista
para o lado: cartão
```

```swift Comeca.swift
func gestureRecognizerShouldBegin(_ gesto: UIGestureRecognizer) -> Bool {
    guard let arrasto = gesto as? UIPanGestureRecognizer else { return true }
    let v = arrasto.velocity(in: view)
    return abs(v.x) > abs(v.y)
}
```

## Levar para o SwiftUI

Desde o iOS 18, `UIGestureRecognizerRepresentable` põe um desses reconhecedores em uma view do SwiftUI, com `.gesture(…)`. É a saída para um gesto que o [SwiftUI](/conceitos/gestos-em-swift) não oferece, sem hospedar uma `UIView` inteira.

> [!sim] Use o botão quando é botão
>
> `UIButton` já tem a aparência de apertado, a área certa e a leitura em voz alta. Um gesto em uma `UIView` comum não traz nada disso, e a pessoa que usa leitor de tela não descobre que ali se toca.

> [!nao] Não prenda o mesmo gesto a duas views
>
> Um reconhecedor pertence a **uma** view, e diz qual na propriedade `view`. Crie um para cada, mesmo que os dois chamem o mesmo método.

> [!atencao] O gesto pode roubar o toque da view
>
> Por padrão (`cancelsTouchesInView`), quando o gesto é reconhecido, a view deixa de receber aqueles dedos. Um toque preso no fundo da tela, para esconder o teclado, pode impedir a escolha de uma linha. Ponha `false` nesse caso.
