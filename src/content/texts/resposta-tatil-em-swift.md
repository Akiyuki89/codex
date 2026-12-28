> [!definicao]
>
> A **resposta tátil** (*haptics*) é uma **batidinha** que o aparelho dá na sua mão. É mais curta e precisa que a vibração de uma chamada. No SwiftUI, ela se chama **`sensoryFeedback`** e existe desde o iOS 17.

> [!analogia] O tapinha no ombro
>
> Na sala escura do cinema, o amigo chega e dá **um tapinha no seu ombro**. Você sabe que é ele, sem desviar os olhos do filme e sem ninguém dizer nada. Dois tapas firmes querem dizer “preste atenção”. Mas, se ele cutucasse a cada cena, em cinco minutos você **mudaria de cadeira**.

```animacao
tapinha-no-ombro-sw
```

## O caso comum

```swift BotaoRegar.swift
import SwiftUI

struct BotaoRegar: View {
    @State private var regas = 0

    var body: some View {
        Button("Reguei", systemImage: "drop.fill") { regas += 1 }
            .sensoryFeedback(.success, trigger: regas)
    }
}
```

Você não manda “vibre agora”. Diz **qual valor observar**, e a batida acontece quando ele muda. É o mesmo raciocínio do [`onChange`](/conceitos/task-onappear-e-onchange-em-swift).

## Escolher na hora

A resposta pode depender do que aconteceu. O bloco recebe o valor antigo e o novo, e devolve o tipo, ou `nil` para ficar quieto:

```swift Envio.swift
enum Envio: Equatable { case parado, enviando, pronto, falhou }

BarraDeEnvio(estado: estado)
    .sensoryFeedback(trigger: estado) { antes, agora in
        switch agora {
        case .pronto: .success
        case .falhou: .error
        default: nil
        }
    }
```

A decisão também pode ficar em código comum. Aqui, um controle de umidade que só dá um toque ao **cruzar** uma dezena, e não a cada número:

```swift main.swift
enum Toque { case nenhum, escolha, limite }

func toque(de antes: Int, para agora: Int) -> Toque {
    if antes == agora { return .nenhum }
    if agora == 0 || agora == 100 { return .limite }
    return antes / 10 == agora / 10 ? .nenhum : .escolha
}

var antes = 47, sentidos: [String] = []
for agora in [48, 49, 50, 51, 58, 61, 60, 100, 100] {
    let t = toque(de: antes, para: agora)
    if t != .nenhum { sentidos.append("\(agora): \(t)") }
    antes = agora
}
print(sentidos)
```

```text
["50: escolha", "61: escolha", "100: limite"]
```

Nove movimentos, três batidas.

## O significado de cada um

| Tipo | Quer dizer | No iPhone |
| --- | --- | --- |
| `.success` | Deu certo | Toca |
| `.warning` | Atenção | Toca |
| `.error` | Falhou | Toca |
| `.selection` | O valor escolhido está mudando | Toca |
| `.impact` | Uma coisa bateu em outra | Toca |
| `.alignment` | A peça arrastada se alinhou | Toca |
| `.increase`, `.decrease` | Um valor passou de um limite | **Silêncio**. Só Apple Watch e Vision Pro |
| `.start`, `.stop` | Uma atividade começou ou parou | **Silêncio**. Só Apple Watch |
| `.levelChange` | Mudou de nível de pressão | **Silêncio**. Só Mac |

As três últimas linhas vêm da documentação e explicam muito “não funciona”. O código compila, roda e não faz nada.

O impacto aceita ajustes: `.impact(weight: .light)`, para uma peça leve, ou `.impact(flexibility: .soft, intensity: 0.6)`, para algo macio.

## Fora do SwiftUI

No UIKit, o equivalente são os geradores:

```swift Uikit.swift
import UIKit

final class TelaDaRega: UIViewController {
    private var gerador: UINotificationFeedbackGenerator?

    override func viewDidLoad() {
        super.viewDidLoad()
        gerador = UINotificationFeedbackGenerator(view: view)
    }

    func comecarEnvio() { gerador?.prepare() }
    func terminarEnvio() { gerador?.notificationOccurred(.success) }
}
```

`prepare()` acorda o motor um pouco antes, para a batida sair sem atraso. O `init(view:)` é do iOS 17.5.

Para desenhar o seu próprio ritmo, com intensidade e nitidez, existe o **Core Haptics**, do iOS 13. É o caminho de jogos e instrumentos. Um aplicativo comum quase nunca precisa dele.

## Quando usar

A Apple pede coerência: o mesmo toque para o mesmo tipo de acontecimento, e sempre **junto** de algo que se vê ou se ouve.

| Bom | Ruim |
| --- | --- |
| Uma rega registrada | Cada linha que aparece ao rolar |
| A peça encaixou no lugar | Abrir uma tela |
| O envio falhou, com a mensagem na tela | O envio falhou, e **só** a batida avisa |

`Toggle`, `Picker` e `Slider` já têm a resposta do sistema nos aparelhos compatíveis. Acrescentar outra pode fazer bater duas vezes.

> [!sim] Teste em um iPhone, na mão
>
> O simulador não vibra. Além disso, só segurando se percebe se está forte, atrasado ou chato. Use o recurso por um dia inteiro antes de decidir que ficou bom.

> [!nao] Não troque o significado
>
> `.error` porque “a batida é mais legal” ensina à pessoa que algo deu errado. Elas aprendem esses toques em todos os aplicativos.

> [!atencao] A pessoa pode ter desligado
>
> Há um ajuste do sistema para isso, e nem todo aparelho tem o motor. A resposta tátil é sempre um **reforço**. O aplicativo precisa funcionar igual sem ela.
