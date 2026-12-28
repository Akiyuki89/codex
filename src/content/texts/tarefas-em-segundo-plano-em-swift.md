> [!definicao]
>
> Quando a pessoa sai do aplicativo, o iOS o **suspende**: ele fica na memória, mas **não executa nada**. Uma **tarefa em segundo plano** é um pedido para rodar um pouco mesmo assim. Quem decide **se** e **quando** é o sistema.

> [!analogia] A faxina do prédio de madrugada
>
> O síndico pede: “lavem a escada **quando der**, depois das dez”. O zelador escolhe a hora em que ninguém passa e a luz é mais barata. Pode ser hoje às três, pode ser amanhã. A equipe tem um **tempo contado**: quando o zelador avisa que acabou, guarda os baldes e deixa para a próxima noite o que faltou. Ninguém marca uma cirurgia nesse horário.

```animacao
faxina-de-madrugada-sw
```

## Que ferramenta usar

| Você quer | Use | Tempo |
| --- | --- | --- |
| Terminar de gravar algo ao sair | `beginBackgroundTask` | Pouco, sem número garantido |
| Deixar a lista fresca para a próxima abertura | Atualização (*app refresh*) | Até 30 segundos |
| Limpar o banco, preparar um modelo | Processamento | Minutos, em geral carregando |
| Exportar o vídeo que a pessoa **acabou de pedir** | Processamento contínuo, iOS 26 | Até o fim, com progresso |
| Baixar ou enviar arquivos | [Sessão de segundo plano](/conceitos/envio-e-download-em-segundo-plano-em-swift) | O que precisar |

## Pedir e atender

No Xcode, ligue **Background Modes** com **Background fetch**, e liste o identificador em `BGTaskSchedulerPermittedIdentifiers`, no Info.plist. Depois:

```swift HortaApp.swift
import BackgroundTasks
import SwiftUI

@main
struct HortaApp: App {
    @Environment(\.scenePhase) private var fase
    static let atualizar = "br.com.exemplo.horta.atualizar"

    var body: some Scene {
        WindowGroup { TelaDaHorta() }
            .onChange(of: fase) { _, nova in
                if nova == .background { Task { await Self.agendar() } }
            }
            .backgroundTask(.appRefresh(Self.atualizar)) {
                await Self.agendar()
                await Horta.unica.buscarNovidades()
            }
    }

    static func agendar() async {
        let pedido = BGAppRefreshTaskRequest(identifier: atualizar)
        pedido.earliestBeginDate = .now.addingTimeInterval(4 * 3600)
        if #available(iOS 27, *) {
            try? await BGTaskScheduler.shared.submitTaskRequest(pedido)
        } else {
            try? BGTaskScheduler.shared.submit(pedido)
        }
    }
}
```

- **`earliestBeginDate`** é “não antes de”. Quatro horas quer dizer **quatro ou mais**, talvez amanhã.
- **O pedido vale uma vez.** Por isso, a primeira linha da tarefa agenda a próxima.
- **`submit(_:)`** ficou obsoleto no iOS 27. A nova versão é assíncrona e conta todos os motivos de recusa.
- Cabem **1** pedido de atualização e **10** de processamento na fila. Pedir de novo troca o anterior.

Também no iOS 27, `.backgroundTask` atende tarefas de processamento, com `.processingTask(_:)`. Antes dele, usa-se `BGTaskScheduler.shared.register(forTaskWithIdentifier:using:launchHandler:)`.

## O tempo pode acabar

Quando o prazo vence, o SwiftUI [cancela](/conceitos/task-e-cancelamento-em-swift) a tarefa. Quem não parar é encerrado. O remédio é trabalhar em **pedaços**, salvando a cada um:

```swift main.swift
actor Progresso {
    private(set) var feitas: [Int] = []
    func anotar(_ foto: Int) { feitas.append(foto) }
    func faltam(de todas: ClosedRange<Int>) -> [Int] { todas.filter { !feitas.contains($0) } }
}

let progresso = Progresso()

@Sendable func gerarMiniaturas(_ todas: ClosedRange<Int>) async {
    for foto in await progresso.faltam(de: todas) {
        do {
            try await Task.sleep(for: .milliseconds(20))
        } catch {
            return print("  acabou o tempo; largo a foto", foto)
        }
        await progresso.anotar(foto)
    }
    print("  terminei todas")
}

for noite in 1...2 {
    print("noite \(noite)")
    let tarefa = Task { await gerarMiniaturas(1...6) }
    if noite == 1 {
        while await progresso.feitas.count < 3 { await Task.yield() }
        tarefa.cancel()
    }
    await tarefa.value
    print("  prontas:", await progresso.feitas.count, "de 6")
}
```

```text
noite 1
  acabou o tempo; largo a foto 4
  prontas: 3 de 6
noite 2
  terminei todas
  prontas: 6 de 6
```

O `sleep` faz o papel do trabalho com uma foto. Na segunda noite, ele continuou de onde parou. Se o trabalho só valesse inteiro, a primeira noite seria jogada fora, e talvez **todas** as outras.

## Terminar o que a pessoa pediu

Ela tocou em **Exportar diário em PDF** e foi responder uma mensagem. No iOS 26 e seguintes:

```swift Exportar.swift
import BackgroundTasks

func exportarDiario() async throws {
    let id = "br.com.exemplo.horta.exportar"
    _ = BGTaskScheduler.shared.register(forTaskWithIdentifier: id, using: nil) { tarefa in
        guard let continua = tarefa as? BGContinuedProcessingTask else { return }
        nonisolated(unsafe) let tarefa = continua
        let trabalho = Task {
            tarefa.progress.totalUnitCount = 48
            for pagina in 1...48 {
                guard !Task.isCancelled else { break }
                await desenhar(pagina)
                tarefa.progress.completedUnitCount = Int64(pagina)
            }
            tarefa.setTaskCompleted(success: !Task.isCancelled)
        }
        tarefa.expirationHandler = { trabalho.cancel() }
    }

    let pedido = BGContinuedProcessingTaskRequest(
        identifier: id, title: "Diário em PDF", subtitle: "Preparando as páginas")
    try BGTaskScheduler.shared.submit(pedido)
}
```

O sistema mostra o andamento em uma [Live Activity](/conceitos/widgets-e-live-activities-em-swift), e a pessoa pode cancelar. O `nonisolated(unsafe)` está ali porque a tarefa do sistema não é [`Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6), e nós a usamos em dois lugares. Só vale para algo começado **por ela**, com o aplicativo na frente. O registro é feito **uma vez** por identificador: numa segunda exportação, só o pedido se repete. E o progresso precisa andar: uma tarefa parada parece travada.

## “Nunca roda”

| Motivo | Detalhe |
| --- | --- |
| O aplicativo foi fechado à força | O sistema respeita e não o acorda |
| A pessoa quase não o abre | O sistema dá prioridade a quem é usado |
| Modo de Pouca Energia, ou atualização desligada nos Ajustes | Nada de tarefas |
| O identificador não está no Info.plist | O pedido é recusado |
| Você testou por cinco minutos | A espera real é de horas |

Para testar, a Apple documenta um comando no depurador do Xcode que simula a chamada, em um aparelho de verdade. Ele usa uma função privada: nunca a deixe no código que vai para a loja.

> [!sim] Escreva o aplicativo como se nunca fosse rodar
>
> Ao abrir, atualize os dados de qualquer jeito. A tarefa só faz a pessoa encontrá-los prontos **mais vezes**.

> [!nao] Não use para lembretes
>
> “Rodar às 8h e mostrar um aviso” falha, porque a hora não é sua. Agende uma [notificação local](/conceitos/notificacoes-em-swift), que é pontual e não precisa do aplicativo.

> [!atencao] O banco pode estar trancado
>
> De madrugada, o aparelho está bloqueado. Arquivos com proteção completa e itens da [Keychain](/conceitos/keychain-em-swift) do tipo “só desbloqueado” **não abrem**. É o caso que nunca aparece na sua mesa, porque lá a tela está sempre acesa.
