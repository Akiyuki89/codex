> [!definicao]
>
> Uma **notificação push** nasce no **seu servidor**. Ele a manda para a **APNs** (*Apple Push Notification service*), a central da Apple, e ela entrega ao aparelho. O aplicativo pode estar fechado.

> [!analogia] O telegrama que passa pela agência
>
> Você não leva o telegrama até a casa de ninguém. Entrega o texto na **agência**, com o endereço, e ela tem o mensageiro. A agência confere quem você é, recusa texto comprido demais e **não garante a hora**. Se a família se mudou, ela devolve: “endereço desconhecido”. E, como o mensageiro lê o papel no caminho, ninguém escreve segredo em telegrama.

```animacao
telegrama-pela-agencia-sw
```

## O caminho

**Do servidor à tela**

```fluxo
O aplicativo pede um endereço à Apple
A Apple devolve o token do aparelho
O aplicativo manda o token ao seu servidor
O servidor envia o aviso à APNs, com o token
A APNs entrega ao aparelho
```

No Xcode, acrescente **Push Notifications** em **Signing & Capabilities**. É preciso uma conta paga de desenvolvedor.

## Pegar o token

O SwiftUI ainda usa um `AppDelegate` para isso:

```swift Entrega.swift
import SwiftUI
import UserNotifications

final class Entrega: NSObject, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions opcoes: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        application.registerForRemoteNotifications()
        return true
    }

    func application(_ application: UIApplication,
                     didRegisterForRemoteNotificationsWithDeviceToken token: Data) {
        Task { try? await Api.unica.guardarToken(token.emHexadecimal) }
    }

    func application(_ application: UIApplication,
                     didFailToRegisterForRemoteNotificationsWithError error: any Error) {
        print("sem token:", error)
    }
}

@main
struct HortaApp: App {
    @UIApplicationDelegateAdaptor(Entrega.self) private var entrega
    var body: some Scene { WindowGroup { TelaDaHorta() } }
}
```

O token vem em bytes, e o servidor o espera em texto hexadecimal:

```swift main.swift
import Foundation

extension Data {
    var emHexadecimal: String { map { String(format: "%02x", $0) }.joined() }
}

let token = Data([0x00, 0x0f, 0xa3, 0x7c])
print(token.emHexadecimal)
print("sem os zeros, ficaria:", token.map { String($0, radix: 16) }.joined())
```

```text
000fa37c
sem os zeros, ficaria: 0fa37c
```

A segunda linha é um defeito famoso: sem o `02`, os zeros à esquerda somem, e o token fica curto e errado.

Registre-se **a cada abertura** e mande o token de novo. Ele muda, por exemplo, ao restaurar o aparelho. Não o guarde como identidade da pessoa.

## O que o servidor manda

```json aviso.json
{
  "aps": {
    "alert": { "title": "A Bia regou a salsa", "body": "200 ml, agora há pouco" },
    "sound": "default",
    "thread-id": "canteiro-3",
    "interruption-level": "active"
  },
  "planta": 7
}
```

Dentro de `aps` vão os campos da Apple. Fora dele, os seus. O limite é de **4 KB**. Por isso, mande o **id** da planta, e não a planta. Vale conferir no servidor antes de enviar:

```swift main.swift
import Foundation

struct Aviso: Encodable {
    struct Aps: Encodable {
        struct Texto: Encodable { let title: String; let body: String }
        let alert: Texto
    }
    let aps: Aps
    let planta: Int
}

func corpo(_ texto: String) throws -> Data {
    var texto = texto
    while true {
        let dados = try JSONEncoder().encode(
            Aviso(aps: .init(alert: .init(title: "Diário", body: texto)), planta: 7))
        if dados.count <= 4096 { return dados }
        texto = String(texto.dropLast(max(1, texto.count / 10)))
    }
}

print(try corpo("Nasceu a primeira flor!").count, "bytes")
print(try corpo(String(repeating: "flor 🌸 ", count: 900)).count, "bytes, depois do corte")
```

```text
81 bytes
3933 bytes, depois do corte
```

O corte é por **caractere**, e não por byte. Cortar bytes no meio de um emoji estragaria o texto.

| Cabeçalho do pedido à APNs | Para |
| --- | --- |
| `apns-topic` | O identificador do aplicativo |
| `apns-push-type` | `alert`, `background`, `liveactivity`… |
| `apns-priority` | `10` agora, `5` quando der |
| `apns-expiration` | Até quando tentar |
| `apns-collapse-id` | Um aviso novo **substitui** o anterior com o mesmo id |

Quando a APNs responde **410**, aquele token não vale mais. Apague-o do seu banco.

## O push silencioso

Com `"content-available": 1`, sem alerta nem som, o sistema pode **acordar** o aplicativo por até 30 segundos para buscar novidades. Repare no “pode”. A Apple trata esses avisos como de baixa prioridade, guarda só o mais recente e pede **no máximo dois ou três por hora**. Se a pessoa fechou o aplicativo à força, eles são descartados.

Use para adiantar trabalho. Nunca para algo que **precisa** acontecer.

## Mudar o aviso antes de ele aparecer

Uma **Notification Service Extension** é um pequeno programa que recebe o push antes da pessoa. Serve para baixar uma foto ou decifrar um texto:

```swift Servico.swift
import UserNotifications

final class Servico: UNNotificationServiceExtension {
    private var entregar: ((UNNotificationContent) -> Void)?
    private var melhor: UNMutableNotificationContent?

    override func didReceive(
        _ pedido: UNNotificationRequest,
        withContentHandler entregar: @escaping (UNNotificationContent) -> Void
    ) {
        self.entregar = entregar
        melhor = pedido.content.mutableCopy() as? UNMutableNotificationContent
        melhor?.subtitle = "Canteiro da varanda"
        if let melhor { entregar(melhor) }
    }

    override func serviceExtensionTimeWillExpire() {
        if let melhor { entregar?(melhor) }
    }
}
```

Ela só é chamada se o JSON trouxer `"mutable-content": 1` e um alerta. O tempo é curto. `serviceExtensionTimeWillExpire` é o último aviso: entregue **o que tiver**.

## “O push não chega”

| Confira | Por quê |
| --- | --- |
| Desenvolvimento ou produção | São endereços diferentes da APNs, e os tokens não se misturam |
| `apns-topic` | Precisa ser o identificador do aplicativo |
| O tipo | `apns-push-type` precisa combinar com o conteúdo |
| O token em hexadecimal | Os zeros à esquerda |
| Os Ajustes do aparelho | A pessoa pode ter desligado, ou estar em um modo Foco |

> [!sim] Mande um aviso de teste sem servidor
>
> O CloudKit Console tem uma página de **Push Notifications** que envia um aviso a um token e mostra a resposta da APNs. Assim você separa defeito do servidor de defeito do aplicativo.

> [!nao] Não ponha segredo no texto
>
> O aviso aparece na **tela bloqueada**, para quem estiver do lado. “Você tem uma mensagem nova” diz o bastante. Com a extensão, o conteúdo pode viajar cifrado.

> [!atencao] Push não é propaganda
>
> Usar avisos para promoção exige que a pessoa tenha **aceitado isso de forma clara**, dentro do aplicativo, com um jeito de sair. É regra da loja. E um aviso inútil custa todos os úteis que viriam depois.
