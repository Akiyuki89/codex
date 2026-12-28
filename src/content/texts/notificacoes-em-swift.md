> [!definicao]
>
> Uma **notificação local** é um aviso que o aplicativo **deixa combinado** com o sistema: o quê, e quando. Na hora, o iPhone mostra, mesmo com o aplicativo fechado e sem internet. Se o aviso vem de um servidor, é uma [notificação push](/conceitos/notificacoes-push-em-swift).

> [!analogia] O despertador armado na véspera
>
> À noite, você acerta o despertador e **vai dormir**. Ele não precisa de você acordado para tocar. Se mudar de ideia, é preciso **desarmar**: ele não adivinha que hoje é feriado. E cinco despertadores tocando a cada dez minutos têm um só destino: a gaveta.

```animacao
despertador-na-vespera-sw
```

## Pedir licença

```swift Pedir.swift
import UserNotifications

func pedirLicenca() async -> Bool {
    let centro = UNUserNotificationCenter.current()
    return (try? await centro.requestAuthorization(options: [.alert, .sound, .badge])) ?? false
}
```

Peça quando a pessoa **ligar um lembrete**, e não na abertura. Há uma opção mais leve: com `.provisional`, o sistema não pergunta nada. Os avisos chegam **em silêncio** na Central de Notificações, e a pessoa decide ali se quer continuar.

## Armar o despertador

```swift Lembretes.swift
struct Lembretes {
    let centro = UNUserNotificationCenter.current()

    func lembrar(_ planta: Planta, dias: [Int], hora: Int) async throws {
        for dia in dias {
            let conteudo = UNMutableNotificationContent()
            conteudo.title = "Hora de regar"
            conteudo.body = "\(planta.nome) está com sede."
            conteudo.sound = .default
            conteudo.userInfo = ["planta": planta.id]
            conteudo.categoryIdentifier = "rega"

            let quando = DateComponents(hour: hora, minute: 0, weekday: dia)
            let gatilho = UNCalendarNotificationTrigger(dateMatching: quando, repeats: true)
            try await centro.add(UNNotificationRequest(
                identifier: "rega-\(planta.id)-\(dia)", content: conteudo, trigger: gatilho))
        }
    }

    func desarmar(_ planta: Planta) {
        centro.removePendingNotificationRequests(
            withIdentifiers: (1...7).map { "rega-\(planta.id)-\($0)" })
    }
}
```

Três partes: o **conteúdo**, o **gatilho** e o **identificador**. O identificador é o que permite trocar e cancelar. Com um `UUID` sorteado, você nunca mais acha o aviso.

| Gatilho | Dispara |
| --- | --- |
| `UNCalendarNotificationTrigger` | Em um dia e hora, com ou sem repetição |
| `UNTimeIntervalNotificationTrigger` | Depois de tantos segundos. Repetindo, no mínimo 60 |
| `UNLocationNotificationTrigger` | Ao entrar ou sair de uma região |

## Que dias são esses?

No calendário, `weekday` vai de **1, domingo**, a 7, sábado. Antes de agendar, dá para conferir a conta com a Foundation:

```swift main.swift
import Foundation

let calendario = {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = TimeZone(identifier: "America/Sao_Paulo")!
    return c
}()

let agora = calendario.date(from: DateComponents(year: 2026, month: 12, day: 28, hour: 9))!
let formato = Date.FormatStyle(locale: Locale(identifier: "pt_BR"), calendar: calendario,
                               timeZone: calendario.timeZone)
    .weekday(.wide).day().month().hour().minute()

func proximos(_ quantos: Int, dia: Int, hora: Int) -> [Date] {
    let quando = DateComponents(hour: hora, minute: 0, weekday: dia)
    var datas: [Date] = [], ultima = agora
    while datas.count < quantos,
          let data = calendario.nextDate(after: ultima, matching: quando,
                                         matchingPolicy: .nextTime) {
        datas.append(data)
        ultima = data
    }
    return datas
}

print("agora:", agora.formatted(formato))
for data in proximos(2, dia: 2, hora: 8) { print("segunda, 8h:", data.formatted(formato)) }
for data in proximos(1, dia: 2, hora: 19) { print("segunda, 19h:", data.formatted(formato)) }
```

```text
agora: segunda-feira, 28 de dez., 09:00
segunda, 8h: segunda-feira, 4 de jan., 08:00
segunda, 8h: segunda-feira, 11 de jan., 08:00
segunda, 19h: segunda-feira, 28 de dez., 19:00
```

Era segunda, às 9h. O aviso das 8h já passou e fica para a **outra** segunda. O das 19h ainda é hoje.

Os `DateComponents` **sem fuso** seguem o relógio da parede. Se a pessoa viaja, “8 horas” continua sendo 8 da manhã onde ela estiver. Para uma rega, é o certo.

## Quando a pessoa toca

```swift Central.swift
final class Central: NSObject, UNUserNotificationCenterDelegate {
    func userNotificationCenter(
        _ center: UNUserNotificationCenter, willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse
    ) async {
        guard let id = response.notification.request.content.userInfo["planta"] as? Int else { return }
        if response.actionIdentifier == "regada" {
            await Horta.unica.regar(id)
        } else {
            await Navegador.unico.abrir(.planta(id))
        }
    }
}
```

- **`willPresent`**: sem ele, um aviso que chega com o aplicativo **aberto** não aparece. É a dúvida número um sobre o assunto.
- **`didReceive`**: o toque. O `userInfo` diz qual planta, e o [navegador](/conceitos/navegacao-fora-das-views-em-swift) abre a tela.

Ligue o delegate **logo na abertura**, em `application(_:didFinishLaunchingWithOptions:)`. Depois disso, o toque que abriu o aplicativo se perde.

## Um botão no aviso

```swift Botao.swift
let regada = UNNotificationAction(identifier: "regada", title: "Já reguei")
let categoria = UNNotificationCategory(identifier: "rega", actions: [regada],
                                       intentIdentifiers: [])
UNUserNotificationCenter.current().setNotificationCategories([categoria])
```

A pessoa resolve sem abrir nada. O texto liga à notificação pelo `categoryIdentifier`.

> [!sim] Junte os avisos
>
> Cinco plantas às 8h são **um** aviso: “5 plantas para regar hoje”. Com `threadIdentifier` igual, o sistema também agrupa os que chegarem separados.

> [!nao] Não agende o ano inteiro
>
> O iOS guarda um número limitado de avisos pendentes por aplicativo, cerca de 64, e descarta o excesso. Use repetição, ou agende só os próximos dias e renove quando a pessoa abrir.

> [!atencao] O despertador não sabe que você já regou
>
> O aviso das 19h toca mesmo se a pessoa regou às 10h. Ao registrar a rega, cancele o de hoje e agende a partir de amanhã. Um lembrete errado ensina a ignorar os certos.
