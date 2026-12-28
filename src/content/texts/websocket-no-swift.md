> [!definicao]
>
> **WebSocket** é uma conexão que fica **aberta** entre o aplicativo e o servidor. Os dois podem mandar mensagens a qualquer hora. Na [`URLSession`](/conceitos/urlsession-em-swift) comum, o servidor só fala quando perguntam. Aqui, ele avisa sozinho.

> [!analogia] O walkie-talkie entre dois acampamentos
>
> Mandar um bilhete e esperar a resposta serve para muita coisa. Mas, se dois acampamentos querem saber **na hora** quando a chuva chega, eles deixam o **canal aberto**. Qualquer um aperta o botão e fala. De tempos em tempos, alguém diz “na escuta?”, e o outro, “na escuta”. Se ninguém responde, a bateria acabou ou a montanha tapou o sinal: é hora de **chamar de novo**.

```animacao
walkie-talkie-sw
```

## Quando vale a pena

| Você precisa | Use |
| --- | --- |
| Dados ao abrir a tela | Um pedido comum |
| Atualizar a cada poucos minutos | Um pedido comum, repetido |
| Chat, placar, edição em dupla | WebSocket |
| Avisar com o aplicativo fechado | [Push](/conceitos/notificacoes-push-em-swift) |

Na Minha Horta, duas pessoas cuidam do mesmo canteiro. Quando a Bia rega, o celular do Caio mostra na hora.

## Entrar, ouvir e falar


```swift main.swift
let conversa = URLSession.shared.webSocketTask(with: servidor.appending(path: "canteiro"))
conversa.resume()

try await conversa.send(.string(#"{"tipo": "entrar"}"#))

for _ in 1...2 {
    switch try await conversa.receive() {
    case .string(let texto): print("texto:", texto)
    case .data(let dados): print("bytes:", dados.count)
    @unknown default: break
    }
}
conversa.cancel(with: .goingAway, reason: nil)
```

```text
texto: {"tipo": "rega", "planta": 7, "ml": 200, "quem": "Bia"}
texto: {"tipo": "rega", "planta": 8, "ml": 100, "quem": "Caio"}
```

O endereço começa com **`wss://`**, a versão protegida, prima do `https`. (O nosso ensaio usa `ws://`, porque o servidor está no próprio computador.) `receive()` traz **uma** mensagem. Para a próxima, chame de novo.

## Uma conversa como sequência

O laço de `receive` fica melhor escondido. Um [`AsyncThrowingStream`](/conceitos/asyncstream-em-swift) entrega valores prontos:

```swift Canteiro.swift
struct Rega: Codable, Sendable {
    var tipo = "rega"
    let planta: Int
    let ml: Int
    var quem: String?
}

struct Canteiro: Sendable {
    let conversa: URLSessionWebSocketTask

    init(caminho: String = "canteiro") {
        conversa = URLSession.shared.webSocketTask(with: servidor.appending(path: caminho))
        conversa.resume()
    }

    func entrar() async throws {
        try await conversa.send(.string(#"{"tipo": "entrar"}"#))
    }

    func avisar(_ rega: Rega) async throws {
        let dados = try JSONEncoder().encode(rega)
        try await conversa.send(.string(String(decoding: dados, as: UTF8.self)))
    }

    func regas() -> AsyncThrowingStream<Rega, any Error> {
        AsyncThrowingStream { saida in
            let escuta = Task {
                do {
                    while true {
                        guard case .string(let texto) = try await conversa.receive() else { continue }
                        if let rega = try? JSONDecoder().decode(Rega.self, from: Data(texto.utf8)) {
                            saida.yield(rega)
                        }
                    }
                } catch {
                    saida.finish(throwing: error)
                }
            }
            saida.onTermination = { _ in
                escuta.cancel()
                conversa.cancel(with: .goingAway, reason: nil)
            }
        }
    }
}
```

Quem usa não sabe que há um WebSocket ali:

```swift main.swift
func ouvirTres() async throws {
    let canteiro = Canteiro()
    try await canteiro.entrar()
    try await canteiro.avisar(Rega(planta: 7, ml: 150))

    var ouvidas = 0
    for try await rega in canteiro.regas() {
        print("\(rega.quem ?? "?") regou a planta \(rega.planta) com \(rega.ml) ml")
        ouvidas += 1
        if ouvidas == 3 { break }
    }
}

try await ouvirTres()
```

```text
Bia regou a planta 7 com 200 ml
Caio regou a planta 8 com 100 ml
você regou a planta 7 com 150 ml
```

Quando o `for` acaba, ou a tela fecha e a tarefa é cancelada, o `onTermination` encerra a conversa. Ninguém fica falando sozinho.

## A conexão cai

O elevador, o túnel, a troca do Wi-Fi pelo 5G: a pergunta não é se ela vai cair, e sim **quando**. Este servidor desliga depois de duas mensagens:

```swift main.swift
@MainActor func ouvirSempre(tentativas: Int) async {
    for tentativa in 1...tentativas {
        do {
            let canteiro = Canteiro(caminho: "cai")
            try await canteiro.entrar()
            print("conexão \(tentativa): conectado; buscar o que perdi")
            for try await rega in canteiro.regas() { print("  rega de", rega.quem ?? "?") }
        } catch {
            print("  caiu; pausa antes da próxima")
            try? await Task.sleep(for: .milliseconds(20 * tentativa))
        }
    }
}

await ouvirSempre(tentativas: 2)
```

```text
conexão 1: conectado; buscar o que perdi
  caiu; pausa antes da próxima
conexão 2: conectado; buscar o que perdi
  caiu; pausa antes da próxima
```

O detalhe que muita gente esquece está na mensagem “buscar o que perdi”. Durante a queda, o servidor falou, e **ninguém ouviu**. Ao reconectar, faça um pedido comum pelos dados atuais e só depois confie nas novidades. A pausa segue a mesma regra das [novas tentativas](/conceitos/erros-novas-tentativas-e-tempo-limite-em-swift): cresce e tem sorteio.

## “Na escuta?”

Uma conexão morta pode parecer viva por um bom tempo. `sendPing(pongReceiveHandler:)` manda um toque e avisa quando a resposta volta. Muitos aplicativos fazem isso a cada meio minuto, mais ou menos. Combine o intervalo com quem cuida do servidor: alguns desligam quem fica calado.

> [!sim] Trate a mensagem como aviso
>
> “A planta 7 mudou” é mais seguro que a planta inteira. Ao receber, o aplicativo atualiza pelo mesmo caminho de sempre, e uma mensagem perdida não deixa os dados errados.

> [!nao] Não conte com ele em segundo plano
>
> Quando a pessoa sai, o iOS suspende o aplicativo, e a conversa morre em silêncio. Encerre ao sair e reabra ao voltar, observando o [`scenePhase`](/conceitos/ciclo-de-vida-de-uma-view-em-swift).

> [!atencao] No Apple Watch é diferente
>
> O relógio só permite WebSocket em casos específicos, listados na nota técnica TN3135 da Apple. No iPhone, a partir do iOS 26, o framework Network também tem um `WebSocket` próprio, para quem precisa de controle mais fino.
