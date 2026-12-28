> [!definicao]
>
> Gastar pouca **bateria** é fazer **menos** trabalho e fazê-lo **junto**. Cada parte do telefone, como o rádio, o GPS ou o processador, gasta para **acordar** e continua acesa um tempo depois. Muitos trabalhos pequenos e espalhados não a deixam dormir.

> [!analogia] Uma ida ao mercado por ovo
>
> A receita pede doze ovos. Você vai ao mercado, compra **um**, volta, quebra, e sai de novo para buscar o segundo. No fim do dia, comprou os mesmos doze ovos e gastou o tanque do carro. Ninguém faz isso com ovos. Aplicativos fazem o dia inteiro, com pedidos à internet. Escreva a **lista**, e vá uma vez.

```animacao
ida-ao-mercado-sw
```

## Quem gasta

| Parte | O que a acende | Como gastar menos |
| --- | --- | --- |
| **Rede** | Cada pedido, e um tempo depois dele | Agrupar, comprimir, [cache](/conceitos/cache-http-e-de-imagens-em-swift) |
| **Localização** | Precisão alta, atualização contínua | [A menor precisão que serve](/conceitos/localizacao-e-mapkit-em-swift), e desligar |
| **Processador** | Laços, relógios, telas recalculadas | [Trabalhar menos](/conceitos/views-redesenhadas-a-toa-em-swift) |
| **Tela e GPU** | Brilho, animação sem fim, 120 quadros | Parar o que ninguém vê; ter modo escuro |
| **Disco** | Gravar toda hora | Juntar gravações |

## Juntar os pedidos

Na Minha Horta, a pessoa rega dez vasos em um minuto, um toque para cada. A primeira versão mandava um pedido por toque. A segunda espera um pouco, junta e manda um só:

```swift Agrupador.swift
actor Agrupador<Item: Sendable> {
    private var espera: [Item] = []
    private var despertador: Task<Void, Never>?
    private let pausa: Duration
    private let maximo: Int
    private let enviar: @Sendable ([Item]) async -> Void

    init(pausa: Duration, maximo: Int, enviar: @escaping @Sendable ([Item]) async -> Void) {
        self.pausa = pausa
        self.maximo = maximo
        self.enviar = enviar
    }

    func incluir(_ item: Item) async {
        espera.append(item)
        if espera.count >= maximo { return await despachar() }
        guard despertador == nil else { return }           // já há uma saída marcada
        despertador = Task { [pausa] in
            try? await Task.sleep(for: pausa)
            if !Task.isCancelled { await self.despachar() }
        }
    }

    /// Também é chamada quando o aplicativo vai para o fundo.
    func despachar() async {
        despertador?.cancel()
        despertador = nil
        guard !espera.isEmpty else { return }
        let lote = espera
        espera = []
        await enviar(lote)
    }
}
```

```swift main.swift
actor Servidor {
    private(set) var pedidos: [Int] = []
    func receber(_ quantas: Int) { pedidos.append(quantas) }
}

let servidor = Servidor()
let agrupador = Agrupador<String>(pausa: .milliseconds(100), maximo: 20) { await servidor.receber($0.count) }

for vaso in 1...10 { await agrupador.incluir("vaso \(vaso)") }          // dez toques seguidos
try await Task.sleep(for: .milliseconds(160))
print("dez toques:", await servidor.pedidos)

for vaso in 1...45 { await agrupador.incluir("vaso \(vaso)") }          // o teto não deixa o lote crescer
await agrupador.despachar()                                             // o aplicativo foi para o fundo
print("mais 45:   ", await servidor.pedidos)
```

```text
dez toques: [10]
mais 45:    [10, 20, 20, 5]
```

A rega já está gravada [no aparelho](/conceitos/aplicativo-offline-primeiro-em-swift) desde o primeiro toque. O que espera é só o envio, e por isso ninguém nota os segundos de atraso. No aplicativo, a pausa pode ser de dez ou vinte segundos.

## Perguntar toda hora, ou ser avisado

“Chegou algo novo?” a cada 30 segundos são 2.880 perguntas por dia, quase todas com a mesma resposta: não.

| Precisa | Use |
| --- | --- |
| Saber de algo que acontece às vezes | [Notificação push](/conceitos/notificacoes-push-em-swift): o servidor chama |
| Ver mudanças ao vivo, com a tela aberta | [WebSocket](/conceitos/websocket-no-swift), fechado ao sair |
| Estar em dia ao abrir | Atualizar ao abrir, e a [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) |
| Conferir se mudou | O `ETag`: a resposta “nada mudou” não traz corpo |

## Deixar o sistema escolher a hora

A cópia de segurança das fotos não tem pressa. Diga isso à sessão, e o iOS a encaixa quando houver Wi-Fi e tomada:

```swift Sessoes.swift
import Foundation

func sessaoDaCopia() -> URLSession {
    let ajustes = URLSessionConfiguration.background(withIdentifier: "br.com.exemplo.horta.copia")
    ajustes.isDiscretionary = true               // quando for melhor para o aparelho
    ajustes.allowsExpensiveNetworkAccess = false // nada de celular nem de roteador pessoal
    ajustes.allowsConstrainedNetworkAccess = false // respeita o modo de poucos dados
    return URLSession(configuration: ajustes)
}
```

- **Rede cara** (*expensive*) é, em geral, a do celular ou a de um iPhone servindo de roteador.
- **Rede restrita** (*constrained*) é quando a pessoa ligou o **Modo de Dados Reduzidos**. Ela pediu, então cumpra.

Para os pedidos comuns, ligue `waitsForConnectivity`: em vez de falhar e tentar de novo em círculos, a sessão espera a rede aparecer.

## Quando a pessoa pede economia

No **Modo Pouca Energia**, o iOS já reduz animações e tarefas. O aplicativo deve ajudar:

```swift Energia.swift
struct Ritmo: Equatable {
    var atualizarACada: Duration?
    var animar: Bool
    var baixarFotosGrandes: Bool
}

enum Calor: Int { case frio, morno, quente, critico }

func ritmo(poucaEnergia: Bool, calor: Calor) -> Ritmo {
    switch (poucaEnergia, calor) {
    case (_, .critico): Ritmo(atualizarACada: nil, animar: false, baixarFotosGrandes: false)
    case (true, _), (_, .quente): Ritmo(atualizarACada: .seconds(900), animar: false, baixarFotosGrandes: false)
    case (false, .morno): Ritmo(atualizarACada: .seconds(300), animar: true, baixarFotosGrandes: false)
    case (false, .frio): Ritmo(atualizarACada: .seconds(120), animar: true, baixarFotosGrandes: true)
    }
}
```

```swift main.swift
for (poucaEnergia, calor) in [(false, Calor.frio), (false, .morno), (true, .frio), (false, .critico)] {
    let escolha = ritmo(poucaEnergia: poucaEnergia, calor: calor)
    print(poucaEnergia ? "pouca energia," : "normal,", calor, "->",
          escolha.atualizarACada.map { "\($0)" } ?? "parado", "| animar:", escolha.animar)
}
```

```text
normal, frio -> 120.0 seconds | animar: true
normal, morno -> 300.0 seconds | animar: true
pouca energia, frio -> 900.0 seconds | animar: false
normal, critico -> parado | animar: false
```

A regra é uma função comum, fácil de testar. Os dados vêm de `ProcessInfo.processInfo.isLowPowerModeEnabled` e `.thermalState`, e o sistema avisa quando mudam, pelas notificações `NSProcessInfoPowerStateDidChange` e `thermalStateDidChangeNotification`.

## Medir

O instrumento **Power Profiler**, do iOS 26 em diante, mostra o peso do aplicativo em processador, GPU, tela e rede. Ele também grava **sem o Mac**: em Ajustes > Desenvolvedor, ligue *Performance Trace*, saia para regar o quintal, e abra o arquivo depois.

- Os valores **não** se comparam entre modelos diferentes. Compare antes e depois, no mesmo aparelho.
- Carregando pelo cabo, o consumo total aparece como **zero**. Use a conexão sem fio.

> [!sim] Desligue ao sair
>
> Localização, Bluetooth, câmera, animação e relógio precisam de um lugar que os **desligue**. O `.task` do SwiftUI ajuda: ao sumir a tela, ele cancela.

> [!nao] Não impeça o telefone de dormir
>
> `isIdleTimerDisabled = true` deixa a tela acesa. Serve para uma receita na cozinha. Se ficar ligado depois que a tela fecha, a bateria acaba no bolso.

> [!atencao] Relógio com folga
>
> Se precisa de um `Timer` que se repete, dê a ele uma `tolerance`. Com alguns segundos de folga, o sistema o junta com outros trabalhos e acorda uma vez só. A Apple sugere pelo menos 10% do intervalo.
