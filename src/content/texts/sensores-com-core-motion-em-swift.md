> [!definicao]
>
> O **Core Motion** entrega o que os sensores de movimento do aparelho percebem. O **acelerômetro** mede aceleração, inclusive a da gravidade. O **giroscópio** mede giro. O **magnetômetro** mede o campo magnético. O framework combina os três e responde perguntas melhores: para que lado está o chão? O aparelho está girando?

> [!analogia] A bolha do nível de pedreiro
>
> O pedreiro encosta o nível na prateleira e olha a **bolha**. Ela não diz “aceleração de 0,98 no eixo Y”: ela mostra se está **torto**. Quem faz a conta é a física do tubo. E ele espera um instante, porque a bolha **balança** antes de parar. O Core Motion é a sua bolha: ele junta os sensores, e você espera a leitura acalmar.

```animacao
bolha-do-nivel-sw
```

## Os três eixos

Segure o iPhone em pé, de frente para você:

| Eixo | Aponta para | Gravidade com o aparelho em pé |
| --- | --- | --- |
| `x` | A direita | 0 |
| `y` | Cima | −1 |
| `z` | Você, saindo da tela | 0 |

Os valores vêm em **g**: 1 g é a força da gravidade na Terra. Deitado na mesa, com a tela para cima, o `z` vale −1 e os outros dois ficam perto de zero.

## A prateleira está torta?

A Minha Horta ajuda a instalar prateleiras para os vasos. Com o aparelho em pé, encostado na prateleira, o ângulo sai de dois números da gravidade:

```swift main.swift
import Foundation

func inclinacao(x: Double, y: Double) -> Double {
    atan2(x, -y) * 180 / .pi
}

func texto(_ graus: Double) -> String {
    let valor = abs(graus).formatted(.number.precision(.fractionLength(1)).locale(Locale(identifier: "pt_BR")))
    return switch graus {
    case -0.5...0.5: "No nível"
    case ..<0: "Caída \(valor)° para a esquerda"
    default: "Caída \(valor)° para a direita"
    }
}

for (x, y) in [(0.0, -1.0), (0.05, -0.999), (-0.21, -0.978)] {
    print(texto(inclinacao(x: x, y: y)))
}
```

```text
No nível
Caída 2,9° para a direita
Caída 12,1° para a esquerda
```

`atan2` recebe os dois lados de um triângulo e devolve o ângulo, em radianos. Multiplicar por 180 e dividir por π transforma em graus. A faixa de meio grau existe porque **ninguém** segura um aparelho em 0,0.

## Acalmar a leitura

A mão treme, e o número treme junto. Um **filtro passa-baixa** resolve: cada leitura nova puxa o valor só um pouco.

```swift main.swift
import Foundation

struct Filtro {
    private var valor: Double?
    let peso: Double

    init(peso: Double) { self.peso = peso }

    mutating func receber(_ novo: Double) -> Double {
        let calmo = valor.map { $0 + peso * (novo - $0) } ?? novo
        valor = calmo
        return calmo
    }
}

var filtro = Filtro(peso: 0.2)
for cru in [2.0, 4.5, 0.3, 3.8, 1.1, 2.4] {
    let calmo = filtro.receber(cru)
    print(String(format: "cru %.1f   calmo %.2f", cru, calmo))
}
```

```text
cru 2.0   calmo 2.00
cru 4.5   calmo 2.50
cru 0.3   calmo 2.06
cru 3.8   calmo 2.41
cru 1.1   calmo 2.15
cru 2.4   calmo 2.20
```

O cru pula entre 0,3 e 4,5. O calmo quase não sai do lugar. O preço é um pequeno **atraso**: com peso menor, a tela fica mais calma e mais lenta para acompanhar.

## Ligar o sensor

```swift Nivel.swift
import CoreMotion
import Observation
import SwiftUI

@MainActor
@Observable
final class Nivel {
    private(set) var graus = 0.0
    private(set) var disponivel = true
    @ObservationIgnored private let sensores = CMMotionManager()

    func ligar() {
        guard sensores.isDeviceMotionAvailable else {
            disponivel = false
            return
        }
        sensores.deviceMotionUpdateInterval = 1.0 / 30.0
        sensores.startDeviceMotionUpdates(to: .main) { [weak self] dados, _ in
            guard let gravidade = dados?.gravity else { return }
            let novo = atan2(gravidade.x, -gravidade.y) * 180 / .pi
            MainActor.assumeIsolated {
                guard let self else { return }
                self.graus += 0.2 * (novo - self.graus)
            }
        }
    }

    func desligar() { sensores.stopDeviceMotionUpdates() }
}

struct TelaDoNivel: View {
    @State private var nivel = Nivel()

    var body: some View {
        Group {
            if nivel.disponivel {
                Circle()
                    .fill(abs(nivel.graus) <= 0.5 ? .green : .orange)
                    .frame(width: 60)
                    .offset(x: nivel.graus * 6)
                    .accessibilityLabel("Inclinação de \(Int(nivel.graus.rounded())) graus")
            } else {
                ContentUnavailableView("Este aparelho não mede inclinação", systemImage: "level")
            }
        }
        .onAppear { nivel.ligar() }
        .onDisappear { nivel.desligar() }
    }
}
```

- **`gravity`** já vem limpa: o framework separou a gravidade do movimento da mão, que fica em `userAcceleration`.
- **`deviceMotionUpdateInterval`** está em segundos. Trinta vezes por segundo sobra para uma bolha. Pedir cem gasta bateria e ninguém vê.
- **`MainActor.assumeIsolated`** diz ao compilador o que já é verdade: mandamos o sensor responder na fila principal, em `to: .main`.
- **`onDisappear`** desliga. Sem isso, o sensor continua ligado com a tela fechada.

## Contar passos

Para passos, há um serviço próprio, que já trabalha sozinho em segundo plano e guarda os últimos **sete dias**:

```swift Passos.swift
import CoreMotion

func passosDeHoje(_ pedometro: CMPedometer) async -> Int? {
    guard CMPedometer.isStepCountingAvailable() else { return nil }
    let inicio = Calendar.current.startOfDay(for: .now)
    return await withCheckedContinuation { continuacao in
        pedometro.queryPedometerData(from: inicio, to: .now) { dados, _ in
            continuacao.resume(returning: dados?.numberOfSteps.intValue)
        }
    }
}
```

Passos e tipo de atividade são dados pessoais. Eles pedem [permissão](/conceitos/permissoes-e-privacidade-em-swift) e o texto em `NSMotionUsageDescription`.

| Quero | Use |
| --- | --- |
| Inclinação, giro, balanço | `CMMotionManager`, com device motion |
| Passos e distância | `CMPedometer` |
| Andares e altitude relativa | `CMAltimeter` |
| Está andando, correndo, de carro? | `CMMotionActivityManager` |
| Movimento da cabeça, com fones | `CMHeadphoneMotionManager` |
| Histórico de saúde, com o relógio junto | [HealthKit](/conceitos/saude-com-healthkit-em-swift) |

> [!sim] Leia sem ser avisado
>
> Num jogo, chame `startDeviceMotionUpdates()` sem bloco e leia a propriedade `deviceMotion` a cada quadro. É o caminho que a Apple recomenda quando só o valor mais recente interessa.

> [!nao] Um gerente só
>
> Dois `CMMotionManager` no mesmo aplicativo disputam o sensor e podem mudar a frequência um do outro. Crie um e passe-o para quem precisa.

> [!atencao] O simulador não tem gravidade
>
> Os sensores precisam de um aparelho de verdade. Por isso vale separar, como fizemos: a conta do ângulo e o filtro são funções comuns, testáveis em qualquer lugar. Só o fio que liga o sensor fica para o teste na mão.
