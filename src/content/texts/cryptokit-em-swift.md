> [!definicao]
>
> O **CryptoKit** é a biblioteca da Apple para **criptografia**: transformar dados de um jeito que só quem deve consiga ler, ou provar que ninguém os alterou. Ela dá peças prontas e difíceis de usar errado. A mesma biblioteca existe fora da Apple, com o nome de **swift-crypto**.

> [!analogia] O selo de cera
>
> Uma carta fechada com cera derretida e a marca do **anel** da família. Quem recebe confere duas coisas num olhar. O selo está **inteiro**: ninguém abriu. E a marca é **daquele** anel: foi mesmo a família quem mandou. O segredo não está na cera, que se compra na esquina. Está no anel, que nunca sai do dedo.

```animacao
selo-de-cera-sw
```

## Qual peça para qual pergunta

| A pergunta | A peça |
| --- | --- |
| Este arquivo é igual àquele? | **Hash**: `SHA256` |
| Quem mandou conhece o segredo que nós dois temos? | **HMAC** |
| Como guardo isto sem que ninguém leia? | **Cifra**: `AES.GCM` |
| Quem mandou é quem diz ser, sem dividirmos segredo? | **Assinatura**: `Curve25519.Signing` ou `P256.Signing` |
| Como combinamos um segredo com quem nunca vimos? | **Acordo de chaves**: `Curve25519.KeyAgreement` |

## Hash: a impressão digital

Uma função de **hash** recebe qualquer quantidade de dados e devolve sempre o mesmo tamanho. Mudou uma vírgula, muda tudo. E não há caminho de volta.

```swift main.swift
import CryptoKit
import Foundation

func digital(_ texto: String) -> String {
    SHA256.hash(data: Data(texto.utf8)).map { String(format: "%02x", $0) }.joined()
}
print(digital("Manjericão, rega às 8h"))
print(digital("Manjericão, rega às 9h"))
```

```text
5a06ae25058d4a81a29ace8c0476744e0c60ef2221e2bc2b5a0059a28e5b00c2
922f0e0258066eda10358fa2862520c5813318e246d9fbf43cccf66b4907c6d1
```

Serve para conferir se um download chegou inteiro, ou para não enviar de novo uma foto que o servidor já tem.

## Cifrar: AES.GCM

O diário vai para um backup num serviço que não é seu. Cifre antes:

```swift Diario.swift
import CryptoKit
import Foundation

struct CaixaForte {
    let chave: SymmetricKey

    func fechar(_ dados: Data, dono: String) throws -> Data {
        try AES.GCM.seal(dados, using: chave, authenticating: Data(dono.utf8)).combined!
    }
    func abrir(_ fechado: Data, dono: String) throws -> Data {
        try AES.GCM.open(AES.GCM.SealedBox(combined: fechado), using: chave, authenticating: Data(dono.utf8))
    }
}
```

```swift main.swift
let caixa = CaixaForte(chave: SymmetricKey(size: .bits256))
let texto = Data("dia 12: as mudas de tomate pegaram".utf8)

let fechado = try caixa.fechar(texto, dono: "ana")
print("de", texto.count, "para", fechado.count, "bytes")
print("igual se fechar de novo?", try caixa.fechar(texto, dono: "ana") == fechado)
print(String(decoding: try caixa.abrir(fechado, dono: "ana"), as: UTF8.self))

var mexido = fechado
mexido[20] ^= 1
for (nome, dados, dono) in [("um bit trocado", mexido, "ana"), ("dono trocado", fechado, "rui")] {
    do { _ = try caixa.abrir(dados, dono: dono); print(nome, "abriu") }
    catch { print(nome, "não abre") }
}
```

```text
de 34 para 62 bytes
igual se fechar de novo? false
dia 12: as mudas de tomate pegaram
um bit trocado não abre
dono trocado não abre
```

- **`seal`** cifra e lacra. O resultado, `combined`, junta três partes: um número aleatório de 12 bytes (*nonce*), o texto cifrado e o lacre de 16 bytes. Por isso os 28 a mais. O `!` cabe aqui: `combined` só é `nil` quando se escolhe à mão um nonce de outro tamanho.
- Fechar o **mesmo** texto duas vezes dá resultados **diferentes**, por causa do número aleatório. Quem espia não sabe que os dois diários são iguais.
- **`open`** confere o lacre antes de devolver qualquer coisa. Um bit trocado, e ele se recusa.
- **`authenticating`** prende ao lacre um dado que viaja aberto. O diário da Ana não abre como se fosse do Rui.

A chave do exemplo some quando o programa termina. No aplicativo, ela é criada **uma vez** e vai para a [Keychain](/conceitos/keychain-em-swift). Perdeu a chave, perdeu o diário: não há “esqueci a senha”.

## Assinar

Quando os dois lados dividem um segredo, o **HMAC** basta. Quando não dividem, usa-se um **par**: a chave **privada** assina, e a **pública**, que qualquer um pode ter, confere. O servidor publica um pacote de espécies. O aplicativo quer saber se veio mesmo dele:

```swift main.swift
import CryptoKit
import Foundation

let doServidor = Curve25519.Signing.PrivateKey()          // nunca sai do servidor
let noAplicativo = doServidor.publicKey                   // esta pode ir no aplicativo

let pacote = Data("especies-v7".utf8)
let assinatura = try doServidor.signature(for: pacote)

print("assinatura:", assinatura.count, "bytes")
print("veio do servidor:", noAplicativo.isValidSignature(assinatura, for: pacote))
print("pacote trocado:", noAplicativo.isValidSignature(assinatura, for: Data("especies-v8".utf8)))
```

```text
assinatura: 64 bytes
veio do servidor: true
pacote trocado: false
```

Repare no que está no aplicativo: só a chave **pública**. Quem a extrair consegue conferir assinaturas, e nenhuma criar.

## A chave que ninguém copia

O iPhone tem um processador à parte, o **Secure Enclave**, que cria chaves e **nunca as entrega**. Você pede “assine isto”, e recebe a assinatura:

```swift Enclave.swift
import CryptoKit
import Foundation

func assinarNoEnclave(_ pedido: Data) throws -> Data {
    guard SecureEnclave.isAvailable else { throw SemEnclave() }
    let chave = try SecureEnclave.P256.Signing.PrivateKey()
    guardarNoCofre(chave.dataRepresentation)      // um bloco cifrado, que só este aparelho usa
    return try chave.signature(for: pedido).derRepresentation
}
```

O que vai para a Keychain não é a chave. É um bloco que só o **mesmo** Secure Enclave sabe usar.

## Senhas são outro assunto

`SHA256` foi feito para ser **rápido**. Para senha de pessoas, isso é ruim: quem roubar a lista testa bilhões por segundo. Senhas pedem algoritmos lentos de propósito, como Argon2 e bcrypt, e isso roda [no servidor](/conceitos/hash-e-criptografia-no-adonis). No aplicativo, a senha passa pela conexão cifrada e não fica guardada.

## E os computadores quânticos?

Um computador quântico grande o bastante quebraria as chaves públicas usadas hoje. Ele ainda não existe, mas alguém pode **gravar agora e abrir depois**. Do iOS 26 em diante, o CryptoKit traz algoritmos preparados para isso. A opção sugerida é **híbrida**, que só cai se os dois algoritmos caírem:

```swift main.swift
import CryptoKit
import Foundation

let suite = HPKE.Ciphersuite.XWingMLKEM768X25519_SHA256_AES_GCM_256
let daAna = try XWingMLKEM768X25519.PrivateKey()
let assunto = Data("diario".utf8)

var remetente = try HPKE.Sender(recipientKey: daAna.publicKey, ciphersuite: suite, info: assunto)
let carta = try remetente.seal(Data("as mudas pegaram".utf8))

var destinataria = try HPKE.Recipient(privateKey: daAna, ciphersuite: suite, info: assunto,
                                      encapsulatedKey: remetente.encapsulatedKey)
print(String(decoding: try destinataria.open(carta), as: UTF8.self))
print("a chave que viaja junto:", remetente.encapsulatedKey.count, "bytes")
```

```text
as mudas pegaram
a chave que viaja junto: 1120 bytes
```

**HPKE** é o nome do envelope pronto: cifra para alguém de quem você só tem a chave pública. O preço do modo híbrido aparece na última linha. Com uma curva comum, seriam 32 bytes.

Os programas deste artigo rodaram no Linux, com o swift-crypto. No aplicativo, o `import` é `CryptoKit`, e as chamadas são as mesmas.

> [!sim] Compare com as funções da biblioteca
>
> `isValidAuthenticationCode` e `isValidSignature` levam o mesmo tempo acertando ou errando. Comparar byte a byte com `==` pode contar, pelo tempo, quantos acertaram.

> [!nao] Não reaproveite o nonce
>
> Deixe o `seal` criar um a cada vez, como fizemos. Repetir o número com a mesma chave quebra a cifra AES-GCM.

> [!atencao] A loja pergunta sobre criptografia
>
> A cada envio, o App Store Connect quer saber se o aplicativo usa cifra não isenta. A chave `ITSAppUsesNonExemptEncryption`, no `Info.plist`, responde de uma vez. HTTPS do sistema costuma ser isento. Cifra própria pede que você leia as regras de exportação.
