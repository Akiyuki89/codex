> [!definicao]
>
> Quando a pessoa sai do aplicativo, o iOS logo o **suspende**, e as transferências comuns param. Uma **sessão de segundo plano** entrega o trabalho a **outro processo do sistema**. Ele continua sozinho e chama o aplicativo quando termina.

> [!analogia] As caixas entregues à transportadora
>
> Você pode levar as caixas da mudança no seu carro. Mas, se parar para dormir, elas param também. Com a transportadora é diferente: você entrega as caixas **fechadas**, com o endereço e uma **etiqueta com o seu nome**. Vai dormir. Elas viajam de madrugada, quando a estrada está vazia. Quando chegam, a campainha toca, e você precisa **levar para dentro na hora**: o caminhão não espera.

```animacao
caixas-na-transportadora-sw
```

## Vale para quê

| Transferência | Sessão |
| --- | --- |
| A lista de plantas, um texto curto | Comum, com [`await`](/conceitos/urlsession-em-swift) |
| Uma foto, com a pessoa olhando | Comum |
| 48 fotos do diário | Segundo plano |
| Um vídeo para assistir no avião | Segundo plano |

## A sessão e a etiqueta

```swift Transferencias.swift
import Foundation

@MainActor
final class Transferencias: NSObject, URLSessionDownloadDelegate {
    static let nome = "transferencias"

    private lazy var sessao: URLSession = {
        let ajustes = URLSessionConfiguration.background(withIdentifier: Self.nome)
        ajustes.isDiscretionary = true
        ajustes.sessionSendsLaunchEvents = true
        return URLSession(configuration: ajustes, delegate: self, delegateQueue: nil)
    }()

    func baixarVideo(de origem: URL, planta: Int) {
        let tarefa = sessao.downloadTask(with: origem)
        tarefa.taskDescription = "planta-\(planta)"
        tarefa.countOfBytesClientExpectsToReceive = 40_000_000
        tarefa.resume()
    }

    func enviarFoto(_ arquivo: URL, para destino: URL) {
        var pedido = URLRequest(url: destino)
        pedido.httpMethod = "PUT"
        sessao.uploadTask(with: pedido, fromFile: arquivo).resume()
    }
}
```

- **`withIdentifier`** é a etiqueta. Com ela, o sistema devolve as transferências ao dono certo depois de reabrir o aplicativo.
- **`isDiscretionary`** deixa o sistema escolher a hora. Ele pode esperar o Wi-Fi e a tomada. Deixe `false` se a pessoa está esperando.
- **`taskDescription`** é um bilhete seu, que volta com a tarefa.
- **`fromFile`**: o envio parte de um **arquivo**. Um `Data` na memória morre com o aplicativo.

## O que chega pelo delegate

Aqui não há `await`. Quem espera pode nem existir mais. O sistema chama um [delegate](/conceitos/delegates-e-data-sources-em-swift):

```swift Chegada.swift
extension Transferencias {
    nonisolated func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask,
                                didFinishDownloadingTo location: URL) {
        guard let http = downloadTask.response as? HTTPURLResponse,
              http.statusCode == 200,
              let nome = downloadTask.taskDescription else { return }

        let destino = URL.documentsDirectory.appending(path: "\(nome).mov")
        try? FileManager.default.removeItem(at: destino)
        try? FileManager.default.moveItem(at: location, to: destino)
    }

    nonisolated func urlSession(_ session: URLSession, task: URLSessionTask,
                                didCompleteWithError error: (any Error)?) {
        guard let error else { return }
        print("falhou:", task.taskDescription ?? "", error)
    }
}
```

`nonisolated` diz que estas funções rodam **fora** da [thread principal](/conceitos/mainactor-em-swift), na fila da sessão.

O endereço `location` é **temporário**. Ele só vale **até esta função terminar**. Uma `Task` aberta ali para mover “daqui a pouco” chega tarde, e o arquivo já sumiu.

Repare no `statusCode`. Uma página de erro também é “um arquivo baixado com sucesso”.

## A campainha

Se o aplicativo está suspenso ou foi fechado pelo sistema, ele é acordado em segundo plano. No SwiftUI, quem atende é um modificador da cena:

```swift HortaApp.swift
import SwiftUI

@main
struct HortaApp: App {
    @State private var transferencias = Transferencias()

    var body: some Scene {
        WindowGroup { TelaDaHorta() }
            .backgroundTask(.urlSession(Transferencias.nome)) {
                await transferencias.retomar()
            }
    }
}
```

`retomar` é uma função sua. Ela recria a sessão, **com o mesmo identificador**, para o sistema entregar os avisos guardados, e espera eles chegarem: o fim é anunciado em `urlSessionDidFinishEvents(forBackgroundURLSession:)`. Em projetos com `AppDelegate`, o caminho é `application(_:handleEventsForBackgroundURLSession:completionHandler:)`.

## Progresso

O delegate também recebe os bytes escritos até ali, em `urlSession(_:downloadTask:didWriteData:totalBytesWritten:totalBytesExpectedToWrite:)`. O total pode vir como **−1**, quando o servidor não o informa. A conta precisa saber disso:

```swift main.swift
import Foundation

func progresso(_ recebidos: Int64, de total: Int64) -> String {
    let lidos = Double(recebidos) / 1_000_000
    guard total > 0 else { return String(format: "%.1f MB", lidos) }
    let parte = min(1, Double(recebidos) / Double(total))
    return String(format: "%.1f MB (%.0f%%)", lidos, parte * 100)
}

print(progresso(12_500_000, de: 50_000_000))
print(progresso(12_500_000, de: -1))
```

```text
12.5 MB (25%)
12.5 MB
```

## O que o sistema não promete

- **Hora marcada.** Ele escolhe quando transferir. `earliestBeginDate` diz “não antes de”, e nunca “exatamente às”.
- **Pressa.** Transferência começada com o aplicativo já em segundo plano é sempre tratada como `isDiscretionary`.
- **Uma corrente de pedidos.** Se cada download só começa quando o anterior termina, o sistema **aumenta a espera** a cada vez que acorda o aplicativo. Ponha todos na fila de uma vez.

> [!sim] Uma sessão só, com muitas tarefas
>
> A Apple recomenda poucas sessões de segundo plano, de preferência **uma**. As 48 fotos são 48 tarefas na mesma sessão.

> [!nao] Não use para tudo
>
> A entrega é mais demorada e cheia de regras. Para a lista da tela inicial, a sessão comum responde antes e com menos código.

> [!atencao] O dedo que joga o aplicativo para cima
>
> Se a pessoa **fecha o aplicativo à força** no seletor de aplicativos, o sistema cancela as transferências e não o reabre sozinho. Nada no código muda isso. Ao abrir de novo, confira com `getAllTasks` o que ainda está em andamento e recomece o que falta.
