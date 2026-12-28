> [!definicao]
>
> A **Keychain** (chaveiro) é um cofre do próprio iOS, feito para coisas pequenas e secretas: senhas, tokens, chaves de cifra. O sistema cifra cada item e só o entrega ao aplicativo que o guardou, nas condições combinadas.

> [!analogia] O cofre do quarto do hotel
>
> A mala fica aberta no quarto, e a camareira entra e sai. O **passaporte** vai para o cofre. Ele é pequeno: cabe o passaporte, não cabe a mala. Cada quarto tem o seu, e o hóspede do lado não abre. E você combina **quando** ele abre: com a porta do quarto destrancada, ou só com a sua digital.

```animacao
cofre-do-hotel-sw
```

## O que vai para o cofre

| Vai | Não vai |
| --- | --- |
| [Token](/conceitos/login-e-renovacao-de-token-em-swift) de acesso e de renovação | O tema do aplicativo |
| A chave que cifra o banco | As plantas |
| Uma senha que o aplicativo precisa reapresentar | Fotos |

## A API é antiga

As funções são em C, recebem dicionários e devolvem um número. Funcionam bem, mas ninguém quer vê-las espalhadas. Escreva este embrulho uma vez:

```swift Cofre.swift
import Foundation
import Security

struct FalhaNoCofre: Error { let codigo: OSStatus }

struct Cofre: GuardaSegredos {
    let servico = "br.com.exemplo.horta"

    private func busca(_ conta: String) -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: servico,
         kSecAttrAccount as String: conta]
    }

    func guardar(_ segredo: Data, em conta: String) throws {
        let novo: [String: Any] = [
            kSecValueData as String: segredo,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]
        var codigo = SecItemUpdate(busca(conta) as CFDictionary, novo as CFDictionary)
        if codigo == errSecItemNotFound {
            let item = busca(conta).merging(novo) { $1 }
            codigo = SecItemAdd(item as CFDictionary, nil)
        }
        guard codigo == errSecSuccess else { throw FalhaNoCofre(codigo: codigo) }
    }

    func ler(_ conta: String) throws -> Data? {
        var pedido = busca(conta)
        pedido[kSecReturnData as String] = true
        var achado: CFTypeRef?
        switch SecItemCopyMatching(pedido as CFDictionary, &achado) {
        case errSecSuccess: return achado as? Data
        case errSecItemNotFound: return nil
        case let codigo: throw FalhaNoCofre(codigo: codigo)
        }
    }

    func apagar(_ conta: String) throws {
        let codigo = SecItemDelete(busca(conta) as CFDictionary)
        guard codigo == errSecSuccess || codigo == errSecItemNotFound else {
            throw FalhaNoCofre(codigo: codigo)
        }
    }
}
```

Leia assim: **serviço** é a gaveta, **conta** é a etiqueta. `guardar` tenta **trocar** o que já existe, e só cria se não achou. Chamar apenas `SecItemAdd` funciona na primeira vez. Na segunda, devolve `errSecDuplicateItem`, e o token novo **não é gravado**. É o defeito clássico daqui.

## O resto do aplicativo vê isto

```swift GuardaSegredos.swift
import Foundation

protocol GuardaSegredos: Sendable {
    func guardar(_ segredo: Data, em conta: String) throws
    func ler(_ conta: String) throws -> Data?
    func apagar(_ conta: String) throws
}

struct Tokens: Codable, Equatable { var acesso: String; var renovacao: String }

struct CofreDeTokens {
    let cofre: any GuardaSegredos

    func salvar(_ tokens: Tokens) throws {
        try cofre.guardar(JSONEncoder().encode(tokens), em: "tokens")
    }
    func atuais() throws -> Tokens? {
        try cofre.ler("tokens").map { try JSONDecoder().decode(Tokens.self, from: $0) }
    }
    func sair() throws { try cofre.apagar("tokens") }
}
```

No teste, um dicionário faz o papel do cofre:

```swift main.swift
import Synchronization

final class CofreDeMentira: GuardaSegredos {
    private let itens = Mutex<[String: Data]>([:])
    func guardar(_ segredo: Data, em conta: String) { itens.withLock { $0[conta] = segredo } }
    func ler(_ conta: String) -> Data? { itens.withLock { $0[conta] } }
    func apagar(_ conta: String) { itens.withLock { $0[conta] = nil } }
}

let tokens = CofreDeTokens(cofre: CofreDeMentira())
print("antes do login:", try tokens.atuais() as Any)

try tokens.salvar(Tokens(acesso: "a1", renovacao: "r1"))
try tokens.salvar(Tokens(acesso: "a2", renovacao: "r2"))
print("depois de renovar:", try tokens.atuais()?.acesso ?? "-")

try tokens.sair()
print("depois de sair:", try tokens.atuais() as Any)
```

```text
antes do login: nil
depois de renovar: a2
depois de sair: nil
```

Os dois tokens vão juntos, em um item só. Separados, o aplicativo poderia fechar entre uma gravação e a outra, e ficar com um par que não combina.

## Quando o cofre abre

| `kSecAttrAccessible…` | Lê quando | Use para |
| --- | --- | --- |
| `WhenUnlocked` (padrão) | O aparelho está desbloqueado | O que só a tela usa |
| `AfterFirstUnlock` | Depois do primeiro desbloqueio, até reiniciar | O que o [segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) usa |
| `WhenPasscodeSetThisDeviceOnly` | Desbloqueado, e só se houver código de bloqueio | O mais sensível |

O final **`ThisDeviceOnly`** impede o segredo de passar para um **aparelho novo** pelo backup. Para tokens, costuma ser o certo: no iPhone novo, a pessoa faz login. A orientação da Apple é escolher a opção **mais restrita** que ainda atende.

Para pedir o rosto ou a digital na hora de ler, há o `SecAccessControlCreateWithFlags`, explicado em [Face ID e Touch ID](/conceitos/face-id-e-touch-id-em-swift).

> [!sim] Trate o código de erro
>
> `OSStatus` é um número, e `SecCopyErrorMessageString` o traduz. Um `nil` sem explicação faz o aplicativo parecer deslogado quando o aparelho só estava bloqueado.

> [!nao] Não escreva segredos seus no aplicativo
>
> A Keychain protege o que **chega** ao aparelho. Uma chave de API digitada no código vai dentro do aplicativo, e qualquer um a extrai. O lugar dela é [o servidor](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-swift).

> [!atencao] O item pode sobreviver ao aplicativo
>
> Ao apagar e instalar de novo, itens antigos da Keychain **podem continuar lá**. A Apple não promete nem um lado nem o outro. Se isso atrapalha, grave no `UserDefaults` um “já abri”, que some com o aplicativo, e limpe o cofre na primeira abertura.
