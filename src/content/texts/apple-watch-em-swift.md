> [!definicao]
>
> Um aplicativo para o **Apple Watch** roda no **watchOS** e é feito em SwiftUI. Ele pode viver sozinho ou andar junto com o do iPhone. Os dois são **programas separados**, em aparelhos separados, e trocam recados pelo **WatchConnectivity** ou se encontram na nuvem.

> [!analogia] O bilhete de bolso e o caderno em casa
>
> O caderno da horta fica em casa, completo e pesado. Para sair, você leva um **bilhete** no bolso: três nomes e uma caixinha para marcar. No quintal, você risca o que regou. Ao voltar, **passa a limpo**. Ninguém copia o caderno inteiro no bilhete. E o bilhete serve mesmo com o caderno longe, que é o motivo de ele existir.

```animacao
bilhete-de-bolso-sw
```

## O que cabe no pulso

| No iPhone | No relógio |
| --- | --- |
| Cadastrar planta com foto | Marcar que regou |
| Histórico e gráficos | Quantas estão com sede |
| Editar a rotina | Adiar para amanhã |

Se a pessoa precisa ficar com o braço levantado por mais que alguns segundos, a tarefa é do iPhone.

## A tela

```swift RelogioDaHorta.swift
import SwiftUI

struct Pendente: Identifiable, Hashable {
    let id: Int
    let nome: String
}

struct TelaDoRelogio: View {
    @State private var pendentes = [Pendente(id: 7, nome: "Manjericão"), Pendente(id: 9, nome: "Hortelã")]

    var body: some View {
        NavigationStack {
            List {
                ForEach(pendentes) { planta in
                    Button {
                        withAnimation { pendentes.removeAll { $0 == planta } }
                    } label: {
                        Label(planta.nome, systemImage: "drop")
                    }
                }
            }
            .sensoryFeedback(.success, trigger: pendentes)
            .navigationTitle("Com sede")
            .overlay {
                if pendentes.isEmpty {
                    ContentUnavailableView("Tudo regado", systemImage: "checkmark.circle")
                }
            }
        }
    }
}
```

É o SwiftUI de sempre: `NavigationStack`, `List`, `Button`. Muda a **medida**. Botões ocupam a largura toda, o texto é curto, e a confirmação é uma **vibração**, porque muitas vezes ninguém está olhando.

## Quatro jeitos de mandar um recado

O WatchConnectivity tem quatro envios, e escolher errado é a causa de “às vezes não chega”:

| Envio | Como é | Use para |
| --- | --- | --- |
| `updateApplicationContext` | Só o **último** vale. O novo cobre o antigo | O estado atual: quem está com sede |
| `transferUserInfo` | **Fila**: todos chegam, em ordem | Fatos: “reguei a 7 às 8h” |
| `sendMessage` | Na hora, se o outro lado está ao alcance | Uma pergunta com resposta já |
| `transferFile` | Arquivo, quando der | Uma foto |

A diferença entre os dois primeiros merece um experimento. O modelo abaixo imita o comportamento, com o relógio longe do iPhone:

```swift main.swift
struct Correio {
    private(set) var contexto: [Int] = []
    private(set) var fila: [Int] = []

    mutating func atualizarContexto(_ valor: [Int]) { contexto = valor }  // cobre o anterior
    mutating func entrarNaFila(_ valor: Int) { fila.append(valor) }       // espera a vez
}

var correio = Correio()
for planta in [7, 9, 12] {
    correio.atualizarContexto([planta])   // errado para fatos
    correio.entrarNaFila(planta)          // certo para fatos
}
print("pelo contexto chegaram:", correio.contexto)
print("pela fila chegaram:", correio.fila)
```

```text
pelo contexto chegaram: [12]
pela fila chegaram: [7, 9, 12]
```

Três regas feitas no quintal, e pelo contexto só a última chega. Contexto é para **estado**. Fila é para **acontecimento**.

## Ligar os dois

```swift Ponte.swift
import Foundation
import WatchConnectivity

final class Ponte: NSObject, WCSessionDelegate {
    private let aoReceber: @Sendable (Int, Date) -> Void

    init(aoReceber: @escaping @Sendable (Int, Date) -> Void) {
        self.aoReceber = aoReceber
        super.init()
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    func mandarRega(planta: Int, hora: Date) {
        guard WCSession.default.activationState == .activated else { return }
        WCSession.default.transferUserInfo(["planta": planta, "hora": hora])
    }

    func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) {
        guard let planta = userInfo["planta"] as? Int, let hora = userInfo["hora"] as? Date else { return }
        aoReceber(planta, hora)
    }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState,
                 error: (any Error)?) { }

    #if os(iOS)
    func sessionDidBecomeInactive(_ session: WCSession) { }
    func sessionDidDeactivate(_ session: WCSession) { session.activate() }
    #endif
}
```

- A mesma classe serve nos **dois** aplicativos. Cada um cria a sua.
- Os dois últimos métodos existem só no iPhone e tratam de quem tem **mais de um relógio**: a sessão desliga de um e liga no outro.
- O dicionário aceita só tipos simples: número, texto, data, listas. Nada de `struct` sua.
- Se a sessão ainda não está ativa, este código **desiste**. Na vida real, guarde a rega no banco do relógio e mande quando a ativação terminar.

## O iPhone nem sempre está perto

A Apple é direta: o iPhone **não pode ser a fonte principal** de dados do relógio. A pessoa sai para correr sem ele, e um aplicativo independente pode estar instalado só no pulso. Então:

1. O relógio busca na sua API com o [URLSession](/conceitos/urlsession-em-swift), pela rede que houver.
2. Guarda uma cópia pequena, para abrir sem rede.
3. Usa o iPhone como **atalho**, quando ele está por perto.

E, como a mesma rega pode chegar por dois caminhos, a chegada precisa ignorar repetidas. É o mesmo cuidado da [sincronização](/conceitos/sincronizacao-e-conflitos-em-swift): um identificador por acontecimento.

## A complicação

A **complicação** é o pedacinho no mostrador, como “3 vasos”. Ela é um [widget](/conceitos/widgets-e-live-activities-em-swift) com as famílias `.accessoryCircular`, `.accessoryRectangular`, `.accessoryInline` ou `.accessoryCorner`, e um toque abre o aplicativo. É o que mais traz gente de volta, porque está sempre à vista.

Para atualizá-la do iPhone, existe `transferCurrentComplicationUserInfo`, com **50 envios por dia**. Mande quando o número mudar, e não a cada minuto.

> [!sim] Comece pela notificação
>
> Um aviso de rega do iPhone já aparece no relógio, com os botões que você criou em [notificações](/conceitos/notificacoes-em-swift). Para muita gente, isso basta. Só faça o aplicativo se houver mais a oferecer.

> [!nao] Simulador engana na conexão
>
> No simulador, os dois lados estão sempre ao alcance. O defeito aparece no par de verdade, com o iPhone na outra ponta da casa e o relógio com pouca bateria.

> [!atencao] A coroa também é controle
>
> `.digitalCrownRotation` liga a coroa a um valor. Girar para escolher quantos mililitros é mais preciso que acertar um botão minúsculo com o dedo molhado.
