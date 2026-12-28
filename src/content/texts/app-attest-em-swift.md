> [!definicao]
>
> O **App Attest** é um serviço da Apple que dá ao seu servidor uma **prova** de que o pedido veio do seu aplicativo original, sem alterações, num aparelho verdadeiro da Apple. A prova é uma assinatura feita com uma chave que mora no **Secure Enclave**, um processador à parte do qual a chave não sai.

> [!analogia] A nota contra a luz
>
> O caixa recebe uma nota e a ergue **contra a luz**. Está lá a marca-d'água. Ele não perguntou “esta nota é verdadeira?” para quem a entregou: que resposta o falsário daria? A prova está no papel, foi posta ali **por quem fabrica dinheiro**, e o caixa sabe conferir sozinho.

```animacao
marca-dagua-sw
```

## Por que o aplicativo não se confere sozinho

A ideia comum é escrever um `if aparelhoModificado { sair() }`. Quem alterou o aplicativo apaga essa linha. **Toda** conferência feita dentro dele está na mão de quem você quer barrar. Por isso o App Attest manda a prova para fora, e quem decide é o servidor.

## As duas etapas

| | Atestar | Afirmar |
| --- | --- | --- |
| Em inglês | *attestation* | *assertion* |
| Quando | Uma vez, por pessoa e por aparelho | Em cada pedido importante |
| Quem participa | O aplicativo, a **Apple** e o seu servidor | O aplicativo e o seu servidor |
| O que prova | “Esta chave é de um aplicativo original” | “Este pedido foi feito com aquela chave” |

## Etapa 1: apresentar a chave

```swift Atestado.swift
import CryptoKit
import DeviceCheck
import Foundation

struct Atestado {
    let servico = DCAppAttestService.shared
    let api: any ApiDeAtestado

    /// Devolve o nome da chave, ou nil se este aparelho não tem o serviço.
    func apresentar() async throws -> String? {
        guard servico.isSupported else { return nil }

        let chave = try await servico.generateKey()
        let desafio = try await api.desafio()                         // bytes sorteados pelo servidor
        let resumo = Data(SHA256.hash(data: desafio))
        let prova = try await servico.attestKey(chave, clientDataHash: resumo)

        try await api.registrar(chave: chave, prova: prova)           // o servidor confere e guarda
        return chave
    }
}
```

- **`generateKey`** cria o par no Secure Enclave e devolve só o **nome** da chave. Guarde-o: não há como perguntar de novo.
- **`attestKey`** fala com a Apple, que assina embaixo. O resultado traz certificados que o servidor confere até a raiz da Apple.
- O **desafio** é um número sorteado na hora. Sem ele, alguém gravaria uma prova boa e a repetiria para sempre.

Se `attestKey` falhar com `serverUnavailable`, tente mais tarde **com a mesma chave**. Com qualquer outro erro, jogue a chave fora e crie outra.

## Etapa 2: assinar o pedido

```swift Pedido.swift
import CryptoKit
import DeviceCheck
import Foundation

struct PedidoAssinado: Encodable { let dados: Data; let assinatura: Data }

func assinar(_ acao: String, desafio: String, chave: String) async throws -> PedidoAssinado {
    let dados = try JSONEncoder().encode(["acao": acao, "desafio": desafio])
    let resumo = Data(SHA256.hash(data: dados))
    let assinatura = try await DCAppAttestService.shared.generateAssertion(chave, clientDataHash: resumo)
    return PedidoAssinado(dados: dados, assinatura: assinatura)
}
```

Não há limite de afirmações, e elas não passam pela Apple. Mesmo assim, use no que importa: resgatar um prêmio, chamar o serviço de inteligência artificial que custa caro. Rolar a lista de plantas não precisa.

## O que o servidor confere

É aqui que o trabalho acontece. Este modelo faz as contas da etapa 2, com uma chave comum no lugar do Secure Enclave:

```swift Servidor.swift
import CryptoKit
import Foundation

struct Afirmacao { let autenticador: Data; let assinatura: Data }

struct Registro { let publica: P256.Signing.PublicKey; var contador: UInt32 = 0 }

enum Recusa: Error { case assinaturaNaoConfere, outroAplicativo, repetido, desafioErrado }

func conferir(_ a: Afirmacao, dados: Data, desafio: String, app: String, _ registro: inout Registro) throws(Recusa) {
    // 1 a 3: refaz a conta e confere a assinatura com a chave pública guardada na etapa 1
    let nonce = Data(SHA256.hash(data: a.autenticador + Data(SHA256.hash(data: dados))))
    guard let assinatura = try? P256.Signing.ECDSASignature(derRepresentation: a.assinatura),
          registro.publica.isValidSignature(assinatura, for: nonce) else { throw .assinaturaNaoConfere }

    // 4: os primeiros 32 bytes dizem de qual aplicativo é
    guard a.autenticador.prefix(32) == Data(SHA256.hash(data: Data(app.utf8))) else { throw .outroAplicativo }

    // 5: o contador só anda para a frente
    let contador = a.autenticador.dropFirst(33).prefix(4).reduce(UInt32(0)) { $0 << 8 | UInt32($1) }
    guard contador > registro.contador else { throw .repetido }

    // 6: o desafio é o que sorteamos agora
    guard String(decoding: dados, as: UTF8.self).contains(desafio) else { throw .desafioErrado }
    registro.contador = contador
}
```

```swift main.swift
struct Aparelho {                                             // faz o papel do iPhone
    let chave = P256.Signing.PrivateKey()
    var contador: UInt32 = 0
    let app: String

    mutating func afirmar(_ dados: Data) throws -> Afirmacao {
        contador += 1
        let quatro = withUnsafeBytes(of: contador.bigEndian) { Data($0) }
        let autenticador = Data(SHA256.hash(data: Data(app.utf8))) + [0] + quatro
        let nonce = Data(SHA256.hash(data: autenticador + Data(SHA256.hash(data: dados))))
        return Afirmacao(autenticador: autenticador, assinatura: try chave.signature(for: nonce).derRepresentation)
    }
}

let app = "A1B2C3D4E5.br.com.exemplo.horta"
var iphone = Aparelho(app: app)
var registro = Registro(publica: iphone.chave.publicKey)

@MainActor func tentar(_ caso: String, _ a: Afirmacao, _ dados: Data, desafio: String) {
    do { try conferir(a, dados: dados, desafio: desafio, app: app, &registro); print("\(caso): aceito") }
    catch { print("\(caso): \(error)") }
}

let pedido = Data(#"{"acao":"resgatar","desafio":"x81"}"#.utf8)
let boa = try iphone.afirmar(pedido)
tentar("pedido normal", boa, pedido, desafio: "x81")
tentar("o mesmo, gravado e repetido", boa, pedido, desafio: "x81")
tentar("ação trocada no caminho", boa, Data(#"{"acao":"apagar","desafio":"x81"}"#.utf8), desafio: "x81")

var falso = Aparelho(app: "FFFFFFFFFF.app.pirata")
tentar("aplicativo pirata", try falso.afirmar(pedido), pedido, desafio: "x81")
```

```text
pedido normal: aceito
o mesmo, gravado e repetido: repetido
ação trocada no caminho: assinaturaNaoConfere
aplicativo pirata: assinaturaNaoConfere
```

O pirata cai na primeira conferência: a chave dele não é a que a Apple confirmou. E se ele tentar registrar a própria chave? A Apple não assina embaixo, porque o aplicativo não é o seu.

O modelo é só a **afirmação**. A conferência da etapa 1 tem mais passos (certificados até a raiz, `counter` igual a zero, ambiente de teste ou de produção) e um formato binário próprio, o CBOR. No servidor de verdade, use uma biblioteca pronta e siga o roteiro da Apple item por item.

## Quando o serviço não existe

`isSupported` é `false` no simulador e em alguns aparelhos. Na maioria das [extensões](/conceitos/extensoes-do-aplicativo-em-swift), o serviço não funciona nem quando a resposta é `true`. Se o servidor exigir a prova de todos, essas pessoas ficam de fora. A orientação da Apple é seguir **sem** ela, e o servidor trata o pedido com menos confiança: um limite menor, uma confirmação a mais.

E cuidado: um aplicativo falso também pode dizer “aqui não tem”. Se um grupo de contas nunca apresenta prova e pede muito, desconfie.

## Ligar aos poucos

Cada pessoa atesta uma vez, e a Apple limita quantos pedidos por segundo aceita de um mesmo aplicativo. Com muita gente, use uma [chave de recurso](/conceitos/feature-flags-em-swift) e libere em grupos. A chave dura até a pessoa **reinstalar** ou trocar de aparelho. Aí, a etapa 1 recomeça.

> [!sim] Comece só observando
>
> Nas primeiras semanas, registre quem falharia, sem barrar ninguém. Você descobre os próprios defeitos antes de trancar pessoas reais.

> [!nao] Não guarde a chave na conta da pessoa
>
> É uma por pessoa **e** por aparelho. Com iPhone e iPad, são duas, e as duas são válidas.

> [!atencao] Prova de origem não é prova de honestidade
>
> O App Attest diz que o pedido veio do seu aplicativo. Não diz que a pessoa pode fazer aquilo. Login, permissões e limites continuam no servidor.
