> [!definicao]
>
> A tela do iPhone é redesenhada muitas vezes por segundo, e cada desenho é um **quadro**. Nas telas **ProMotion**, são até 120 por segundo: um a cada **8,3 milissegundos**. Se o aplicativo não entrega o quadro no prazo, o anterior fica na tela por mais tempo. Esse tropeço no movimento se chama **engasgo** (*hitch*).

> [!analogia] Pular corda no ritmo
>
> Duas colegas batem a corda, e ela passa pelo chão **sempre no mesmo ritmo**. Você pode pular com folga, pode pular em cima da hora. O que não dá é pular um pouquinho **depois**: a corda já bateu no pé, e só resta esperar a volta seguinte. Quem olha de longe não repara nos cem pulos certos. Repara no tropeço.

```animacao
corda-no-ritmo-sw
```

## Um milissegundo de atraso custa oito

A tela não espera, e também não mostra quadro pela metade. O quadro que perdeu a vez entra na próxima. Este programa faz a conta para uma rolagem de 120 quadros, com seis deles lentos:

```swift main.swift
import Foundation

struct Tela {
    let porSegundo: Double
    var intervalo: Double { 1000 / porSegundo }

    /// Quantos milissegundos o quadro chegou depois da hora.
    func atraso(_ ms: Double) -> Double {
        (max(1, (ms / intervalo).rounded(.up)) - 1) * intervalo
    }
}

let rolagem = Array(repeating: 5.0, count: 114) + [9, 9, 12, 20, 31, 18]
let media = rolagem.reduce(0, +) / Double(rolagem.count)
print("média:", media.formatted(.number.precision(.fractionLength(1))), "ms por quadro")

for tela in [Tela(porSegundo: 60), Tela(porSegundo: 120)] {
    let perdido = rolagem.reduce(0) { $0 + tela.atraso($1) }
    let atrasados = rolagem.filter { tela.atraso($0) > 0 }.count
    let segundos = Double(rolagem.count) / tela.porSegundo
    print("\(Int(tela.porSegundo)) por segundo: \(atrasados) atrasados,",
          "\(Int((perdido / segundos).rounded())) ms de engasgo por segundo")
}
```

```text
média: 5.6 ms por quadro
60 por segundo: 3 atrasados, 25 ms de engasgo por segundo
120 por segundo: 6 atrasados, 83 ms de engasgo por segundo
```

Os mesmos tempos, em duas telas. Na de 60, três quadros passaram do prazo. Na de 120, os seis, e o quadro de **9 ms**, que estourou por menos de um milissegundo, custou 8,3. A média de 5,6 ms cabe nos dois prazos e **esconde** tudo isso.

## A régua da Apple

Esse último número existe de verdade. O [Xcode Organizer](/conceitos/metrickit-e-xcode-organizer) mostra a **taxa de engasgos** (*hitch rate*) do seu aplicativo nos aparelhos das pessoas, em **ms de pausa por segundo** de movimento:

| Taxa | Leitura da Apple |
| --- | --- |
| Até 10 ms/s | Bom |
| Até 25 ms/s | Atenção |
| Até 50 ms/s | Crítico |
| Acima de 50 ms/s | Corrija já |

## Três etapas, em fila

O seu código não é o único que trabalha num quadro. Ele passa por três mãos, e cada uma tem **um intervalo**:

**A viagem de um quadro**

```fluxo
O seu aplicativo, na thread principal, calcula o que mudou
O servidor de desenho do iOS, em outro processo, pinta os pontos
A tela mostra o resultado, na próxima batida
```

A thread principal é a linha de trabalho que cuida dos toques e da tela. Daí saem dois tipos de engasgo:

| Quem atrasou | Nome | Causa comum |
| --- | --- | --- |
| O aplicativo | *Commit hitch* | `body` pesado, conta ou leitura de disco na thread principal |
| O servidor de desenho | *Render hitch* | Sombras, desfoques e transparências demais, camadas empilhadas |

O segundo surpreende: o seu código terminou a tempo, mas **pediu** um desenho caro. As três mãos trabalham ao mesmo tempo, cada uma num quadro diferente, como numa linha de montagem.

Você não fica com os 8,3 ms inteiros. O sistema também usa a thread principal, e o aparelho pode estar ocupado. A orientação da Apple é ficar **abaixo de 5 ms** por quadro.

## Engasgar não é travar

| | Engasgo (*hitch*) | Travamento (*hang*) |
| --- | --- | --- |
| Quando | Há movimento: rolar, arrastar, animar | Um toque sem resposta |
| A partir de | Um intervalo da tela, 8 ou 17 ms | 100 ms já se nota |
| O que se vê | O movimento pula | O botão parece quebrado |

A maioria das ferramentas da Apple acusa travamento quando a thread principal fica presa por mais de **250 ms**. Comece por eles: são mais fáceis de achar, e a mesma causa costuma produzir os engasgos.

## Quem tem 120, e quando

As telas ProMotion estão no iPhone 13 Pro e nos Pro seguintes, no iPhone Air, no iPhone 17 em diante e no iPad Pro. SwiftUI e UIKit usam a velocidade maior sozinhos. Só quem anima **por conta própria**, com `CADisplayLink`, precisa pedir. Essa peça chama uma função a cada quadro:

```swift Relogio.swift
import UIKit

final class RelogioDeQuadros: NSObject {
    private var ligacao: CADisplayLink?

    func comecar() {
        let ligacao = CADisplayLink(target: self, selector: #selector(quadro))
        ligacao.preferredFrameRateRange = CAFrameRateRange(minimum: 80, maximum: 120, preferred: 120)
        ligacao.add(to: .main, forMode: .common)
        self.ligacao = ligacao
    }

    @objc private func quadro(_ ligacao: CADisplayLink) {
        let prazo = ligacao.targetTimestamp - ligacao.timestamp
        avancarAgua(por: prazo)
    }

    func parar() { ligacao?.invalidate(); ligacao = nil }

    private func avancarAgua(por segundos: Double) { /* move a gota pelo tempo que passou */ }
}
```

No iPhone, esse pedido só vale com a chave `CADisableMinimumFrameDurationOnPhone` ligada no Info.plist. E ele é um **pedido**: com a bateria no modo de pouca energia, ou com o aparelho quente, a tela fica em velocidades menores. Por isso a gota anda pelo **tempo que passou**, e nunca “dois pontos por quadro”.

> [!sim] Prefira devagar e constante
>
> Se a sua animação não consegue 120, peça 60 e cumpra. Movimento regular a 60 parece mais liso que 120 com tropeços.

> [!nao] “Na média, está bom”
>
> A média de uma rolagem ruim quase sempre é boa. Olhe os **piores** quadros e a taxa de engasgos.

> [!atencao] Nem todo atraso importa
>
> Uma tela parada que troca um texto pode perder um quadro sem ninguém ver. Gaste o seu tempo onde há movimento: listas, arrastar, transições. O caminho para achar o culpado está em [Instruments](/conceitos/instruments-em-swift).
