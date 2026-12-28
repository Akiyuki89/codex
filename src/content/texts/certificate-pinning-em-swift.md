> [!definicao]
>
> Quando o aplicativo abre uma conexão `https`, o servidor mostra um **certificado**, e o iOS confere se quem o assinou é uma das **autoridades** em que ele confia. A lista é longa. ***Certificate pinning*** é apertar essa lista: para este endereço, só aceito **estas chaves**.

> [!analogia] A lista de quem busca a criança
>
> Na saída da escola, o porteiro não entrega a criança a qualquer adulto **com documento verdadeiro**. O documento é real, e daí? Ele olha a lista que a família deixou: a mãe, o avô. Funciona bem, até o dia em que os dois ficam presos no trânsito, e a tia, de confiança, fica no portão. A lista não estava errada. Estava **curta**.

```animacao
quem-busca-a-crianca-sw
```

## Do que ele protege

Sem pinning, uma autoridade que erre, ou que seja invadida, pode emitir um certificado válido para `api.exemplo.br` em nome de outra pessoa. É raro. Outro caso: uma empresa instala no iPhone do funcionário um certificado próprio, para inspecionar a rede. Para o iOS, ele passa a valer.

Com pinning, nos dois casos a conexão é **recusada**.

## E o que ele custa

A orientação da Apple é direta: na maioria dos casos, pinning **não é necessário e deve ser evitado**. O motivo é o dia da troca. O certificado vence, alguém do time de infraestrutura renova com uma chave nova, e **todos** os aplicativos instalados param de conectar. A correção depende de uma [versão nova na loja](/conceitos/liberacao-em-fases-em-swift), e de cada pessoa atualizar.

| Vale considerar | Melhor não |
| --- | --- |
| Banco, saúde, governo, uma norma que exige | Diário de plantas |
| Você controla o servidor e o calendário das chaves | O servidor é de outra empresa |
| Existe um plano escrito para a troca | “Colocamos porque é mais seguro” |

A Minha Horta não usa. O exemplo a seguir é para quando você precisar.

## Fixar no Info.plist

Do iOS 14 em diante, não é preciso escrever código. As chaves são declaradas dentro do [ATS](/conceitos/app-transport-security-em-swift):

```text Info.plist
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSPinnedDomains</key>
    <dict>
        <key>api.exemplo.br</key>
        <dict>
            <key>NSPinnedLeafIdentities</key>
            <array>
                <dict>
                    <key>SPKI-SHA256-BASE64</key>
                    <string>Gsg+LIZQ1QqsyH8nPpi6xi50163NC5bSrDCzKKi/ktI=</string>
                </dict>
                <dict>
                    <key>SPKI-SHA256-BASE64</key>
                    <string>bcixYW7Pq+72ayUwKU5NlJOivlO5nsSvTZMVrOws/1Y=</string>
                </dict>
            </array>
        </dict>
    </dict>
</dict>
```

Duas chaves, e basta **uma** bater. A primeira é a que o servidor usa hoje. A segunda é a **reserva**: já existe, está guardada fora do servidor, e ninguém a usa ainda. No dia da troca, ela entra, e os aplicativos antigos continuam funcionando.

Há dois níveis para fixar:

| Chave | Fixa | A troca do certificado do servidor |
| --- | --- | --- |
| `NSPinnedLeafIdentities` | A chave do **seu servidor** | Precisa usar uma das fixadas |
| `NSPinnedCAIdentities` | A chave da **autoridade** que assina | Livre, enquanto a autoridade for a mesma |

A Apple recomenda o segundo: protege quase igual e quebra muito menos. Se declarar os dois, **os dois** precisam bater.

## De onde sai esse texto

É o hash SHA-256 da **chave pública**, no formato chamado SPKI. Não é o hash do certificado. O certificado muda a cada renovação, e a chave pode ser mantida. O comando, a partir do arquivo do certificado:

```bash
openssl x509 -in api.pem -noout -pubkey \
  | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary | openssl enc -base64
```

O mesmo cálculo em Swift, com a chave pública de um certificado de ensaio:

```swift Pino.swift
import CryptoKit
import Foundation

/// O pino de uma chave: SHA-256 do bloco SPKI, em Base64.
func pino(_ chave: P256.Signing.PublicKey) -> String {
    Data(SHA256.hash(data: chave.derRepresentation)).base64EncodedString()
}
```

```swift main.swift
let doServidor = try P256.Signing.PublicKey(pemRepresentation: """
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEjnqwg5/rNRHPqU6uzFgeuNtGCooA
iT5kUXdSllD6KdqQ+4yW1S7tIYJ1yBgT2643tqd1rqVev1pT/Y2OwmN9eQ==
-----END PUBLIC KEY-----
""")

print("certo: ", pino(doServidor))
print("errado:", Data(SHA256.hash(data: doServidor.x963Representation)).base64EncodedString())
```

```text
certo:  Gsg+LIZQ1QqsyH8nPpi6xi50163NC5bSrDCzKKi/ktI=
errado: swwlUlt9/30/ruHQyDdpXbK/G09V6tgRwF45F/mgiz0=
```

A primeira linha é igual à que o `openssl` devolveu, e à que está no `Info.plist` acima. A segunda é um tropeço clássico. A função `SecKeyCopyExternalRepresentation`, do iOS, entrega a chave **sem o cabeçalho** que diz o tipo dela. O hash sai com cara de certo e **nunca bate** com nada.

## O dia da troca, ensaiado

```swift Porteiro.swift
struct Porteiro {
    let lista: Set<String>

    /// `cadeia`: o pino do servidor, da autoridade intermediária e da raiz.
    func deixaPassar(_ cadeia: [String]) -> Bool { !lista.isDisjoint(with: cadeia) }
}
```

```swift main.swift
let hoje = ["chave-A", "autoridade-X", "raiz"]
let depoisDaTroca = ["chave-B", "autoridade-X", "raiz"]
let outraAutoridade = ["chave-C", "autoridade-Y", "raiz-2"]

let estrategias = [
    ("só a chave de hoje", Porteiro(lista: ["chave-A"])),
    ("hoje e reserva    ", Porteiro(lista: ["chave-A", "chave-B"])),
    ("a autoridade      ", Porteiro(lista: ["autoridade-X"])),
]
print("                    hoje  | troca | outra autoridade")
for (nome, porteiro) in estrategias {
    let respostas = [hoje, depoisDaTroca, outraAutoridade].map { porteiro.deixaPassar($0) ? "entra" : "BARRA" }
    print(nome, respostas.joined(separator: " | "))
}
```

```text
                    hoje  | troca | outra autoridade
só a chave de hoje entra | BARRA | BARRA
hoje e reserva     entra | entra | BARRA
a autoridade       entra | entra | BARRA
```

A primeira linha é o aplicativo que para no mundo inteiro, numa troca **de rotina**. As outras duas passam por ela. E nenhuma aceita um servidor de outra autoridade, que era o objetivo.

## Com código, se precisar

O delegate do `URLSession` ainda serve para um caso: trocar as chaves aceitas sem publicar versão. Ele recebe o pedido de conferência e decide:

```swift Sessao.swift
import Foundation
import Security

final class Conferente: NSObject, URLSessionDelegate {
    let aceitas: Set<Data>
    init(aceitas: Set<Data>) { self.aceitas = aceitas }

    func urlSession(_ session: URLSession, didReceive desafio: URLAuthenticationChallenge)
        async -> (URLSession.AuthChallengeDisposition, URLCredential?) {
        guard desafio.protectionSpace.authenticationMethod == NSURLAuthenticationMethodServerTrust,
              desafio.protectionSpace.host == "api.exemplo.br" else { return (.performDefaultHandling, nil) }

        guard let confianca = desafio.protectionSpace.serverTrust,
              SecTrustEvaluateWithError(confianca, nil),                      // primeiro, a conferência normal
              let chave = SecTrustCopyKey(confianca),
              let bytes = SecKeyCopyExternalRepresentation(chave, nil) as Data?,
              aceitas.contains(bytes) else { return (.cancelAuthenticationChallenge, nil) }

        return (.useCredential, URLCredential(trust: confianca))
    }
}
```

Aqui comparamos a chave inteira, sem hash, e por isso o tropeço de antes não aparece. A linha do **`SecTrustEvaluateWithError`** não pode faltar. Sem ela, você trocaria a conferência do sistema pela sua, em vez de somar as duas.

> [!sim] Escreva o plano da troca antes de fixar
>
> Quem gera a chave nova, quando ela entra na lista, quantas versões antigas ainda estão em uso, o que a tela mostra se a conexão for recusada. Se ninguém sabe responder, não fixe ainda.

> [!nao] Não fixe o arquivo do certificado
>
> É o tutorial mais antigo e o que mais quebra. O certificado muda em **toda** renovação, e hoje elas acontecem em poucos meses ou semanas.

> [!atencao] Pinning não esconde nada de quem tem o aparelho
>
> Num iPhone modificado, a conferência pode ser desligada. Ele protege a pessoa **contra a rede**, e não o seu servidor contra um curioso. Para isso, veja o [App Attest](/conceitos/app-attest-em-swift).
