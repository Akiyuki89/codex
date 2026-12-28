> [!definicao]
>
> Uma animação comum vai de um estado a outro. **`PhaseAnimator`** passa por **várias poses**, uma depois da outra. **`KeyframeAnimator`** vai além: cada propriedade tem **a sua própria linha do tempo**, com marcas chamadas **quadros-chave** (*keyframes*). Os dois são do iOS 17.

> [!analogia] A coreografia marcada no chão
>
> No ensaio, há **marcas de fita** no palco. “No um, você está aqui. No dois, ali, de braço erguido. No três, de volta.” O dançarino liga uma marca à outra. Isso são as **fases**. Num balé mais fino, o coreógrafo escreve **uma linha para cada parte do corpo**: o pé sai no tempo um, o braço só no tempo dois, a cabeça gira no meio. São os **quadros-chave**.

```animacao
marcas-no-palco-sw
```

## Fases

A gota que comemora uma rega: cresce, encolhe e volta.

```swift GotaFeliz.swift
import SwiftUI

enum Pose: CaseIterable {
    case repouso, salto, queda

    var escala: Double {
        switch self {
        case .repouso: 1
        case .salto: 1.3
        case .queda: 0.9
        }
    }
    var subida: Double { self == .salto ? -24 : 0 }
}

struct GotaFeliz: View {
    let regas: Int

    var body: some View {
        Image(systemName: "drop.fill")
            .phaseAnimator(Pose.allCases, trigger: regas) { gota, pose in
                gota
                    .scaleEffect(pose.escala)
                    .offset(y: pose.subida)
            } animation: { pose in
                pose == .salto ? .bouncy(duration: 0.3) : .smooth(duration: 0.2)
            }
    }
}
```

- A lista de fases é qualquer coleção de valores `Equatable`. Um enum deixa os nomes claros.
- **`trigger`**: quando `regas` muda, a sequência toca **uma vez** e termina na **primeira** fase.
- Sem `trigger`, ela se repete para sempre. Serve para um indicador de “ouvindo”.
- O último bloco escolhe a animação **para chegar** àquela fase.

## Quadros-chave

Agora a gota sobe, e **só depois** de sair do chão começa a girar. A subida e o giro têm tempos diferentes. Nenhuma sequência de poses descreve isso bem.

```swift GotaMalabarista.swift
struct Movimento {
    var altura = 0.0
    var giro = Angle.zero
}

struct GotaMalabarista: View {
    let regas: Int

    var body: some View {
        Image(systemName: "drop.fill")
            .keyframeAnimator(initialValue: Movimento(), trigger: regas) { gota, m in
                gota
                    .rotationEffect(m.giro)
                    .offset(y: m.altura)
            } keyframes: { _ in
                KeyframeTrack(\.altura) {
                    CubicKeyframe(-60, duration: 0.3)
                    SpringKeyframe(0, duration: 0.5)
                }
                KeyframeTrack(\.giro) {
                    LinearKeyframe(.zero, duration: 0.15)
                    CubicKeyframe(.degrees(360), duration: 0.45)
                }
            }
    }
}
```

Cada **`KeyframeTrack`** é uma linha da partitura e cuida de **uma** propriedade. Dentro dela, cada quadro-chave diz **aonde chegar** e **em quanto tempo**:

| Quadro-chave | Jeito de chegar |
| --- | --- |
| `LinearKeyframe` | Passo constante |
| `CubicKeyframe` | Curva suave |
| `SpringKeyframe` | Mola |
| `MoveKeyframe` | Salta direto, sem meio |

## Ler a partitura

Dado um instante, cada linha responde o seu valor. Um modelo só com trechos lineares:

```swift main.swift
struct Trilha {
    var inicio: Double
    var quadros: [(valor: Double, duracao: Double)]

    func valor(em tempo: Double) -> Double {
        var de = inicio, resta = tempo
        for quadro in quadros {
            if resta < quadro.duracao {
                return de + (quadro.valor - de) * (resta / quadro.duracao)
            }
            resta -= quadro.duracao
            de = quadro.valor
        }
        return de
    }
}

let altura = Trilha(inicio: 0, quadros: [(-60, 0.3), (0, 0.5)])
let giro = Trilha(inicio: 0, quadros: [(0, 0.15), (360, 0.45)])

for decimo in stride(from: 0, through: 8, by: 2) {
    let t = Double(decimo) / 10
    print("\(t) s  altura \(Int(altura.valor(em: t).rounded()))  giro \(Int(giro.valor(em: t).rounded()))°")
}
```

```text
0.0 s  altura 0  giro 0°
0.2 s  altura -40  giro 40°
0.4 s  altura -48  giro 200°
0.6 s  altura -24  giro 360°
0.8 s  altura 0  giro 360°
```

Em 0,2 segundo, a gota já subiu dois terços e mal começou a girar. As linhas correm **juntas**, cada uma no seu ritmo.

## Qual usar

| O movimento | Use |
| --- | --- |
| Vai de um estado a outro | [`withAnimation`](/conceitos/animacoes-e-transicoes-em-swift) |
| Tem poses em sequência | `PhaseAnimator` |
| Tem partes com tempos diferentes | `KeyframeAnimator` |
| É de um ícone do sistema | [`symbolEffect`](/conceitos/sf-symbols-em-swift) |

Há uma diferença de fundo. Uma animação comum pode mudar de rumo no meio: a pessoa toca de novo, e a mola parte **de onde está**. Os quadros-chave seguem o **roteiro**. Por isso, servem para comemorações e enfeites, e não para o que o dedo controla.

> [!sim] Ponha os valores em uma struct
>
> `Movimento` reúne tudo o que se mexe, com nomes. Fica fácil acrescentar uma sombra ou uma escala: mais um campo, mais uma linha.

> [!nao] Não deixe algo pulando para sempre
>
> Um ícone que se repete sem parar rouba a atenção do resto da tela e gasta bateria. Use o `trigger`, e deixe a repetição para algo que **está mesmo acontecendo**.

> [!atencao] Cada quadro chama o seu bloco
>
> A Apple avisa: o bloco do `keyframeAnimator` roda a cada quadro. Conta pesada ali dentro trava justamente a animação. E, com [Reduzir Movimento](/conceitos/reduzir-movimento-em-swift) ligado, pule a coreografia e mostre só o resultado.
