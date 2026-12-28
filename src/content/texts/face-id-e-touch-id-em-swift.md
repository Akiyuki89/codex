> [!definicao]
>
> O **Face ID** reconhece o rosto, e o **Touch ID**, a digital. O framework **LocalAuthentication** deixa o aplicativo pedir essa conferência ao sistema. A resposta é só **sim** ou **não**: os dados do rosto e do dedo não saem do aparelho nem passam pelo seu código.

> [!analogia] O segurança que só diz sim ou não
>
> Na porta do camarim há um segurança que conhece os artistas. Você pergunta: “essa pessoa pode entrar?”. Ele olha e responde **pode** ou **não pode**. Ele não entrega a ficha, a foto nem o motivo. E, se a maquiagem atrapalhar, ele aceita **o crachá**, que no iPhone é o código do aparelho. Note o que ele não sabe responder: qual é a senha da pessoa no banco. Isso é assunto de outra porta.

```animacao
seguranca-do-camarim-sw
```

## Quando usar

A Minha Horta tem uma parte particular: as anotações com o endereço da chácara da família. Queremos pedir o rosto só para abrir essa parte.

| Pergunta | A biometria responde? |
| --- | --- |
| Quem segura o aparelho é o dono dele? | Sim |
| Qual conta está logada no servidor? | Não, isso é o [token](/conceitos/login-e-renovacao-de-token-em-swift) |
| O servidor pode confiar nesse sim? | Não. O servidor não viu nada |

## Pedir a conferência

Primeiro, o motivo. A chave `NSFaceIDUsageDescription` é **obrigatória** para o Face ID. O Touch ID não a usa: ele mostra o texto que vai na chamada.

```swift Dono.swift
import LocalAuthentication

enum RespostaDoDono {
    case confirmado, desistiu, indisponivel
}

struct Dono {
    func confirmar(motivo: String) async -> RespostaDoDono {
        let contexto = LAContext()
        contexto.localizedCancelTitle = "Agora não"

        var problema: NSError?
        guard contexto.canEvaluatePolicy(.deviceOwnerAuthentication, error: &problema) else {
            return .indisponivel
        }
        do {
            try await contexto.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: motivo)
            return .confirmado
        } catch {
            return .desistiu
        }
    }
}
```

- **`LAContext`** é uma conversa com o segurança. Crie um novo a cada pedido.
- **`canEvaluatePolicy`** pergunta antes se dá para pedir. Um aparelho sem código não tem como confirmar ninguém.
- **`evaluatePolicy`** mostra a conferência e espera. Se der errado, lança um erro.

A escolha importante é a **política**, o tipo de prova que aceitamos:

| Política | Aceita | Quando |
| --- | --- | --- |
| `.deviceOwnerAuthentication` | Rosto ou digital, e o código como saída | Quase sempre |
| `.deviceOwnerAuthenticationWithBiometrics` | Só rosto ou digital | Quando você mesmo oferece outra saída |

Com a segunda, quem está de máscara, de luva ou com o dedo molhado **fica preso do lado de fora**, a menos que exista outro caminho.

## Quando trancar de novo

Pedir o rosto a cada troca de tela cansa. Nunca mais pedir não protege. O meio-termo é uma regra pequena: trancar depois de **dois minutos** fora do aplicativo. Como é só lógica, dá para testar sem aparelho:

```swift main.swift
import Foundation

struct Tranca {
    private(set) var aberta = false
    private var saiuEm: Date?
    let tolerancia: TimeInterval

    init(tolerancia: TimeInterval) { self.tolerancia = tolerancia }

    mutating func confirmou() { aberta = true }

    mutating func saiuDoAplicativo(em agora: Date) { saiuEm = agora }

    mutating func voltouAoAplicativo(em agora: Date) {
        guard let saida = saiuEm else { return }
        saiuEm = nil
        if agora.timeIntervalSince(saida) >= tolerancia { aberta = false }
    }
}

var tranca = Tranca(tolerancia: 120)
let inicio = Date(timeIntervalSince1970: 0)

tranca.confirmou()
tranca.saiuDoAplicativo(em: inicio)
tranca.voltouAoAplicativo(em: inicio + 30)
print("voltou em 30 s, aberta:", tranca.aberta)

tranca.saiuDoAplicativo(em: inicio + 60)
tranca.voltouAoAplicativo(em: inicio + 300)
print("voltou em 4 min, aberta:", tranca.aberta)
```

```text
voltou em 30 s, aberta: true
voltou em 4 min, aberta: false
```

A regra recebe a hora **de fora**, no parâmetro `em:`. Por isso o exemplo simula quatro minutos sem esperar nenhum.

## A tela

```swift AnotacoesParticulares.swift
import SwiftUI

struct AnotacoesParticulares: View {
    @State private var aberta = false
    @State private var semCodigo = false
    @Environment(\.scenePhase) private var fase

    var body: some View {
        Group {
            if aberta {
                List { Text("Chácara: portão azul, à esquerda da ponte") }
            } else {
                ContentUnavailableView {
                    Label("Anotações trancadas", systemImage: "lock")
                } actions: {
                    Button("Abrir") { Task { await abrir() } }
                }
            }
        }
        .onChange(of: fase) { _, nova in
            if nova == .background { aberta = false }
        }
        .alert("Ative o código do iPhone para usar esta área", isPresented: $semCodigo) { }
    }

    private func abrir() async {
        switch await Dono().confirmar(motivo: "Abrir as anotações da chácara") {
        case .confirmado: aberta = true
        case .indisponivel: semCodigo = true
        case .desistiu: break
        }
    }
}
```

Esta versão tranca na hora em que o aplicativo sai da frente. Para usar a tolerância, troque o `Bool` pela `Tranca` e mande para ela os dois momentos.

O texto do pedido completa a frase “quero isso para…”. “Abrir as anotações da chácara” diz tudo. “Autenticação necessária” não diz nada.

## Proteger de verdade

Repare no ponto fraco da tela acima: quem decide é um `if`. Num aparelho adulterado, dá para alterar o programa e pular o `if`. Para segredos que valem o esforço, a proteção precisa estar **no cofre**. O [Keychain](/conceitos/keychain-em-swift) sabe guardar um item que só sai com a presença do dono:

```swift SegredoComDono.swift
import Foundation
import Security

func guardarComDono(_ segredo: Data, conta: String) -> Bool {
    var erro: Unmanaged<CFError>?
    guard let regra = SecAccessControlCreateWithFlags(
        nil,
        kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly,
        .userPresence,
        &erro
    ) else { return false }

    let item: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrAccount as String: conta,
        kSecAttrAccessControl as String: regra,
        kSecValueData as String: segredo
    ]
    return SecItemAdd(item as CFDictionary, nil) == errSecSuccess
}
```

Agora não há `if` para pular. Ler esse item faz o **sistema** pedir o rosto ou o código, e sem isso os dados não saem.

| Opção | Efeito |
| --- | --- |
| `.userPresence` | Rosto, digital ou código |
| `.biometryAny` | Só biometria, com qualquer rosto ou dedo cadastrado |
| `.biometryCurrentSet` | Só biometria, e o item se perde se alguém cadastrar outro rosto ou dedo |

> [!sim] Mostre o nome certo no botão
>
> `contexto.biometryType` diz se o aparelho tem Face ID, Touch ID ou Optic ID. “Abrir com Face ID” num aparelho de Touch ID confunde. Na dúvida, escreva só “Abrir”.

> [!nao] O sim não vale para o servidor
>
> Mandar `biometriaOk: true` para a API não prova nada: qualquer programa manda isso. Se o servidor precisa de uma prova, use uma chave de acesso (passkey), que assina um desafio.

> [!atencao] Esconda também a foto da tela
>
> Ao sair, o sistema guarda uma imagem do aplicativo para mostrar na lista de abertos. Se a anotação estava na tela, ela aparece ali. Cubra o conteúdo quando a `scenePhase` virar `.inactive`, que vem **antes** de `.background`.
