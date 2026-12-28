> [!definicao]
>
> A lista de regas mostra a que horas cada um está em casa e quando a vila viaja. Por isso as cartas viajam com **criptografia de ponta a ponta**: são fechadas no celular de quem escreve e só abrem no celular de quem é da vila. O servidor, no meio, carrega envelopes. Se alguém roubar o banco dele, leva papel ilegível.

> [!analogia] O vizinho que se mudou
>
> Todos na vila têm a chave do depósito de ferramentas. Um dia, um vizinho vai embora. Pedir a chave de volta não adianta: ele pode ter **feito uma cópia**. O que funciona é **trocar a fechadura** e entregar uma chave nova a cada um que ficou. O que ele viu lá dentro, viu. O que chegar depois, não verá.

```animacao
trocar-a-fechadura-sw
```

## Três perguntas, três ferramentas

| Pergunta | Ferramenta | Em palavras comuns |
| --- | --- | --- |
| Quem de fora consegue ler? | AES-GCM, com a chave da vila | A mesma chave fecha e abre |
| Foi mesmo a Bia que escreveu? | Assinatura Curve25519 | Só ela assina, e qualquer um confere |
| Como entregar a chave nova ao Caio? | HPKE | Um cofrinho que qualquer um tranca, e só o Caio destranca |

As três estão no [CryptoKit](/conceitos/cryptokit-em-swift). Por que não bastaria a chave da vila? Porque **todos** a têm. O Caio poderia escrever uma carta em nome da Bia, e ela abriria direitinho. A assinatura é o que separa um do outro.

## Quem é quem

```swift Sources/Infra/Chaves.swift
#if canImport(CryptoKit)
import CryptoKit
#else
import Crypto
#endif
import Dominio
import Foundation

/// O que os outros precisam saber de um aparelho. Pode ser mostrado a qualquer pessoa.
public struct Cracha: Codable, Equatable, Sendable {
    public let nome: String
    public let assinatura: Data           // chave pública que confere as cartas
    public let recebimento: Data          // chave pública que tranca a chave da vila
    /// O autor é a impressão digital da chave: ninguém escolhe o próprio, nem usa o do vizinho.
    public var autor: Autor {
        let digital = SHA256.hash(data: assinatura).prefix(8)
        return Autor(rawValue: digital.map { ($0 < 16 ? "0" : "") + String($0, radix: 16) }.joined())
    }
}

/// As duas chaves privadas. Nunca saem do aparelho.
public struct Identidade: Sendable {
    public let nome: String
    let assinar: Curve25519.Signing.PrivateKey
    let receber: Curve25519.KeyAgreement.PrivateKey

    public init(nome: String) { (self.nome, assinar, receber) = (nome, .init(), .init()) }
    public init(nome: String, segredo: Data) throws {
        self.nome = nome
        assinar = try .init(rawRepresentation: segredo.prefix(32))
        receber = try .init(rawRepresentation: segredo.suffix(32))
    }
    /// Os 64 bytes que vão para o Keychain.
    public var segredo: Data { assinar.rawRepresentation + receber.rawRepresentation }
    public var cracha: Cracha {
        Cracha(nome: nome, assinatura: assinar.publicKey.rawRepresentation, recebimento: receber.publicKey.rawRepresentation)
    }
}

/// O que vai no QR Code. É lido de um iPhone para o outro, e nunca passa pelo servidor.
public struct Convite: Codable, Equatable, Sendable {
    public let endereco: URL
    public let vila: String
    public let senha: String              // só deixa usar a caixa postal; não abre carta nenhuma
    public let zeladora: Data             // chave pública de quem assina o quadro
    public init(endereco: URL, vila: String, senha: String, zeladora: Data) {
        (self.endereco, self.vila, self.senha, self.zeladora) = (endereco, vila, senha, zeladora)
    }
    /// Uma vila que ainda não existe. A senha tem 256 bits sorteados: ninguém precisa decorar.
    public static func novo(endereco: URL, zeladora: Cracha) -> Convite {
        let senha = SymmetricKey(size: .bits256).withUnsafeBytes { Data($0).base64EncodedString() }
        return Convite(endereco: endereco, vila: UUID().uuidString, senha: senha, zeladora: zeladora.assinatura)
    }
}
```

O que olhar:

- **O autor é a impressão digital da chave.** Ninguém escolhe o próprio `autor`, e por isso ninguém finge ser outro. Trocar de chave é virar outra pessoa.
- **`Identidade` não é `Codable`.** Assim, ninguém a transforma em JSON sem querer. A única saída é `segredo`, e o destino dele é o Keychain.
- **A senha do convite não abre carta.** Ela só deixa usar a caixa postal. Quem a roubar pode **atrapalhar**, enchendo a caixa de lixo, e não pode ler.

## O cofre

```swift Sources/Infra/CofreDaVila.swift
#if canImport(CryptoKit)
import CryptoKit
#else
import Crypto
#endif
import Aplicacao
import Dominio
import Foundation
import Synchronization

struct Membro: Codable { let cracha: Cracha; var ate: Int? }

/// O corpo do quadro. As chaves da vila vão dentro, trancadas uma vez para cada pessoa.
struct CorpoDoQuadro: Codable {
    var versao: Int
    var membros: [Membro]
    var chaves: [Autor: Data]
}
struct Assinado: Codable { let corpo: Data; let assinatura: Data }

struct Carta: Codable {
    let versao: Int, autor: Autor, primeira: Int
    let selado: Data, assinatura: Data
    /// O que fica à vista entra na conta: trocar uma letra do envelope estraga o lacre.
    static func aVista(_ vila: String, _ versao: Int, _ autor: Autor, _ primeira: Int) -> Data {
        Data("\(vila)|\(versao)|\(autor.rawValue)|\(primeira)".utf8)
    }
}
struct Linha: Codable { let r: Int, d: Int, a: Acao }

public enum FalhaDoQuadro: Error { case naoFoiAZeladora, naoSouAZeladora, estragado }

public final class CofreDaVila: Cofre {
    private struct Aberto { var corpo: CorpoDoQuadro; var chaves: [Int: Data] }
    private let vila: String, eu: Identidade, zeladora: Data
    private let estado = Mutex<Aberto?>(nil)

    public init(vila: String, eu: Identidade, zeladora: Data) { (self.vila, self.eu, self.zeladora) = (vila, eu, zeladora) }

    public var pronto: Bool { estado.withLock { $0.map { $0.chaves[$0.corpo.versao] != nil } ?? false } }

    // MARK: cartas

    public func fechar(_ lote: Lote) throws -> Data {
        guard let aberto = estado.withLock({ $0 }), let chave = aberto.chaves[aberto.corpo.versao],
              let primeira = lote.paginas.first?.numero else { throw FalhaDaCarta.quadroNovo }
        let autor = eu.cracha.autor, versao = aberto.corpo.versao
        let aVista = Carta.aVista(vila, versao, autor, primeira)
        let texto = try JSONEncoder().encode(lote.paginas.map { Linha(r: $0.relogio, d: $0.dia, a: $0.acao) })
        let selado = try AES.GCM.seal(texto, using: SymmetricKey(data: chave), authenticating: aVista).combined!
        let carta = Carta(versao: versao, autor: autor, primeira: primeira, selado: selado,
                          assinatura: try eu.assinar.signature(for: aVista + selado))
        let plist = PropertyListEncoder()
        plist.outputFormat = .binary                           // bytes como bytes; em JSON, cresceriam um terço
        return try plist.encode(carta)
    }

    public func abrir(_ dados: Data) throws(FalhaDaCarta) -> Lote {
        guard let carta = try? PropertyListDecoder().decode(Carta.self, from: dados),
              let aberto = estado.withLock({ $0 }) else { throw .invalida }
        guard carta.versao <= aberto.corpo.versao else { throw .quadroNovo }
        let aVista = Carta.aVista(vila, carta.versao, carta.autor, carta.primeira)
        guard let membro = aberto.corpo.membros.first(where: { $0.cracha.autor == carta.autor }),
              let publica = try? Curve25519.Signing.PublicKey(rawRepresentation: membro.cracha.assinatura),
              publica.isValidSignature(carta.assinatura, for: aVista + carta.selado),
              let chave = aberto.chaves[carta.versao],
              let caixa = try? AES.GCM.SealedBox(combined: carta.selado),
              let texto = try? AES.GCM.open(caixa, using: SymmetricKey(data: chave), authenticating: aVista),
              let linhas = try? JSONDecoder().decode([Linha].self, from: texto), carta.primeira > 0 else { throw .invalida }
        return Lote(paginas: linhas.enumerated().map { i, l in
            Anotacao(autor: carta.autor, numero: carta.primeira + i, relogio: l.r, dia: l.d, acao: l.a)
        })
    }

    // MARK: quadro

    public var quadro: Quadro? { estado.withLock { $0.map { Self.resumir($0.corpo) } } }

    public func trocar(quadro dados: Data) throws -> Quadro? {
        guard let assinado = try? PropertyListDecoder().decode(Assinado.self, from: dados),
              let chave = try? Curve25519.Signing.PublicKey(rawRepresentation: zeladora),
              chave.isValidSignature(assinado.assinatura, for: contexto + assinado.corpo) else {
            throw FalhaDoQuadro.naoFoiAZeladora
        }
        let corpo = try PropertyListDecoder().decode(CorpoDoQuadro.self, from: assinado.corpo)
        let trancadas = corpo.chaves[eu.cracha.autor]          // quem saiu não acha nada aqui
        let chaves = try trancadas.map { try destrancar($0, versao: corpo.versao) }
        let mudou = estado.withLock { atual in
            guard corpo.versao > atual?.corpo.versao ?? 0 else { return false }
            atual = Aberto(corpo: corpo, chaves: chaves ?? atual?.chaves ?? [:])
            return true
        }
        return mudou ? Self.resumir(corpo) : nil
    }

    /// Só a zeladora consegue: a assinatura precisa bater com a chave que veio no convite.
    /// `ate` é a última página de quem sai que ainda vale. Devolve `nil` se não há o que mudar.
    public func novoQuadro(entrando: Cracha? = nil, saindo: Autor? = nil, ate: Int = 0) throws -> Data? {
        guard eu.cracha.assinatura == zeladora else { throw FalhaDoQuadro.naoSouAZeladora }
        let atual = estado.withLock { $0 }
        var membros = atual?.corpo.membros ?? [Membro(cracha: eu.cracha)]
        if let entrando {
            if membros.contains(where: { $0.cracha == entrando }) { return nil }
            membros.append(Membro(cracha: entrando))
        } else if let saindo {
            guard let i = membros.firstIndex(where: { $0.cracha.autor == saindo && $0.ate == nil }) else { return nil }
            membros[i].ate = ate
        } else if atual != nil { return nil }
        let versao = (atual?.corpo.versao ?? 0) + 1
        var chaves = atual?.chaves ?? [:]
        chaves[versao] = SymmetricKey(size: .bits256).withUnsafeBytes { Data($0) }      // fechadura nova a cada mudança

        var corpo = CorpoDoQuadro(versao: versao, membros: membros, chaves: [:])
        for m in membros where m.ate == nil {
            corpo.chaves[m.cracha.autor] = try trancar(chaves, para: m.cracha, versao: versao)
        }
        let plist = PropertyListEncoder()
        plist.outputFormat = .binary
        let dados = try plist.encode(corpo)
        return try plist.encode(Assinado(corpo: dados, assinatura: try eu.assinar.signature(for: contexto + dados)))
    }

    private var contexto: Data { Data("quadro|\(vila)|".utf8) }
    private static let cifra = HPKE.Ciphersuite.Curve25519_SHA256_ChachaPoly

    private func trancar(_ chaves: [Int: Data], para cracha: Cracha, versao: Int) throws -> Data {
        let publica = try Curve25519.KeyAgreement.PublicKey(rawRepresentation: cracha.recebimento)
        var remetente = try HPKE.Sender(recipientKey: publica, ciphersuite: Self.cifra,
                                        info: contexto + Data("\(versao)".utf8))
        return remetente.encapsulatedKey + (try remetente.seal(try JSONEncoder().encode(chaves)))
    }

    private func destrancar(_ dados: Data, versao: Int) throws -> [Int: Data] {
        var destino = try HPKE.Recipient(privateKey: eu.receber, ciphersuite: Self.cifra,
                                         info: contexto + Data("\(versao)".utf8),
                                         encapsulatedKey: Data(dados.prefix(32)))
        return try JSONDecoder().decode([Int: Data].self, from: try destino.open(Data(dados.dropFirst(32))))
    }

    private static func resumir(_ c: CorpoDoQuadro) -> Quadro {
        Quadro(versao: c.versao, nomes: Dictionary(c.membros.map { ($0.cracha.autor, $0.cracha.nome) }) { a, _ in a },
               limites: Dictionary(c.membros.compactMap { m in m.ate.map { (m.cracha.autor, $0) } }) { a, _ in a })
    }
}
```

É o arquivo mais denso do projeto. Quatro pontos:

1. **O que fica à vista também é conferido.** O servidor precisa receber a versão, o autor e o número da primeira página sem abrir nada. `aVista` junta esses campos, e eles entram na assinatura e no lacre do AES-GCM. Trocar um número do envelope estraga a carta.
2. **Conferir vem antes de abrir.** Uma carta de quem não está no quadro é descartada sem que os dados dela sejam lidos.
3. **As chaves antigas vão junto.** O quadro leva, para cada pessoa, **todas** as chaves até hoje. É assim que quem entra lê o caderno desde o começo.
4. **`Mutex`** protege o estado. O cofre é usado por [várias tarefas ao mesmo tempo](/conceitos/mutex-e-atomics-em-swift), que abrem cartas em paralelo.

## Entrar e sair

**Quando o Caio se muda**

```fluxo
A zeladora busca tudo o que chegou | lê até a página 57 do Caio
Ela sorteia uma chave nova, a versão 5
O quadro diz: do Caio, vale até a 57
A chave 5 vai trancada para cada um que ficou
A zeladora assina e publica o quadro
Cada celular confere a assinatura e adota
```

O limite resolve um problema chato. O Caio pode ter escrito uma página 58 no último minuto, e alguns celulares já a leram, e outros não. Sem uma regra, a vila ficaria **dividida**. Com ela, todos cortam no mesmo ponto, inclusive quem já tinha lido. É o `adotar` do [caderno](/conceitos/horta-da-vila-com-swift-caderno).

### Dois tropeços bem escondidos

**O quadro publicado duas vezes.** A zeladora publica a versão 5, o servidor guarda, e a resposta se perde. Ela tenta de novo e cria **outra** versão 5, com outra chave. Metade da vila fica com uma, e metade com a outra, sem conseguir ler as cartas alheias. Por isso `mudar`, na `Vila`, busca o quadro atual antes. Se a mudança já está lá, não há nada a fazer.

**O convite lido cedo demais.** Este foi um erro nosso. A Bia lê o convite antes de a zeladora ler o crachá dela. O aplicativo buscava as cartas, não conseguia abrir nenhuma e seguia em frente. Quando ela entrava no quadro, o cursor já tinha passado por tudo: o começo da horta **nunca** chegaria. A cura é `pronto`: sem a chave de hoje, o carteiro nem olha as cartas.

## Os testes

O mais útil estraga a carta, um byte de cada vez:

```swift Tests/HortaTests/CofreTests.swift
@Test("carta mexida é recusada, qualquer que seja o byte") func mexida() async throws {
    let v = try await vila()
    let carta = try #require(await c.correio.cartas.first)
    var recusadas = 0
    for i in carta.indices {
        var ruim = carta
        ruim[i] ^= 1
        if let aberta = try? v.zeladora.cofre.abrir(ruim) {
            #expect(try aberta == v.zeladora.cofre.abrir(carta))     // só bytes de enfeite do plist podem mudar
        } else {
            recusadas += 1
        }
    }
    #expect(recusadas > carta.count * 8 / 10)
}
```

Quase todo byte trocado derruba a carta. Os poucos que não derrubam são sobras do formato do arquivo, e o conteúdo sai igual. O teste aceita só isso: **recusar ou devolver a mesma coisa**.

E este conta a história de quem entra e de quem sai:

```swift Tests/HortaTests/CofreTests.swift
@Test("quem entra lê o começo; quem sai não lê o que vem depois") func entradaESaida() async throws {
    let v = try await vila(), caio = Identidade(nome: "Caio")
    let doCaio = try await c.abrir(caio)
    try await v.zeladora.receberVizinho(caio.cracha)
    _ = try await doCaio.carteiro.passar()
    #expect(await doCaio.caderno.horta == v.zeladora.caderno.horta)

    try await v.zeladora.despedir(caio.cracha.autor)
    _ = try await v.bia.carteiro.passar()
    try await v.bia.caderno.anotar(.plantar(nome: "Segredo", cada: 2))
    _ = try await v.bia.carteiro.passar()
    #expect(try await doCaio.carteiro.passar() == Passada())
    #expect(await doCaio.caderno.horta.vasos.count == 1)
}
```

## No iPhone

O segredo de 64 bytes vai para o [Keychain](/conceitos/keychain-em-swift):

```swift App/Chaveiro.swift
import Foundation
import Security

struct FalhaDoChaveiro: Error { let codigo: OSStatus }

/// O que não pode vazar mora no Keychain, e não vai para o backup de outro aparelho.
struct Chaveiro {
    private func busca(_ nome: String) -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "br.com.exemplo.horta",
         kSecAttrAccount as String: nome]
    }

    func guardar(_ dados: Data, em nome: String) throws {
        let novo: [String: Any] = [
            kSecValueData as String: dados,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]
        var codigo = SecItemUpdate(busca(nome) as CFDictionary, novo as CFDictionary)
        if codigo == errSecItemNotFound { codigo = SecItemAdd(busca(nome).merging(novo) { $1 } as CFDictionary, nil) }
        guard codigo == errSecSuccess else { throw FalhaDoChaveiro(codigo: codigo) }
    }

    func ler(_ nome: String) throws -> Data? {
        var pedido = busca(nome)
        pedido[kSecReturnData as String] = true
        var achado: CFTypeRef?
        switch SecItemCopyMatching(pedido as CFDictionary, &achado) {
        case errSecSuccess: return achado as? Data
        case errSecItemNotFound: return nil
        case let codigo: throw FalhaDoChaveiro(codigo: codigo)
        }
    }
}
```

`AfterFirstUnlock` deixa a tarefa em segundo plano ler a chave com a tela bloqueada, desde que o aparelho tenha sido desbloqueado uma vez depois de ligar. `ThisDeviceOnly` impede que ela vá parar em outro aparelho pelo backup.

O crachá e o convite passam de um iPhone para o outro por [QR Code](/conceitos/nfc-e-qr-code-em-swift), de perto, sem servidor. É isso que impede alguém no meio de trocar uma chave pela dele:

```swift App/Codigos.swift
import CoreImage.CIFilterBuiltins
import SwiftUI
import VisionKit

struct QRView<Valor: Encodable>: View {
    let valor: Valor

    var body: some View {
        if let imagem {
            Image(uiImage: imagem).interpolation(.none).resizable().scaledToFit().accessibilityLabel("Código QR")
        }
    }
    private var imagem: UIImage? {
        let filtro = CIFilter.qrCodeGenerator()
        filtro.message = (try? JSONEncoder().encode(valor)) ?? Data()
        guard let pontos = filtro.outputImage,
              let pronta = CIContext().createCGImage(pontos, from: pontos.extent) else { return nil }
        return UIImage(cgImage: pronta)
    }
}

/// Lê um QR e só avisa se ele for do tipo pedido.
struct LeitorView<Valor: Decodable>: UIViewControllerRepresentable {
    let achou: (Valor) -> Void

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let leitor = DataScannerViewController(recognizedDataTypes: [.barcode(symbologies: [.qr])])
        leitor.delegate = context.coordinator
        return leitor
    }
    func updateUIViewController(_ leitor: DataScannerViewController, context: Context) {
        try? leitor.startScanning()
    }
    static func dismantleUIViewController(_ leitor: DataScannerViewController, coordinator: Leitura) {
        leitor.stopScanning()
    }
    func makeCoordinator() -> Leitura { Leitura(achou: achou) }

    final class Leitura: NSObject, DataScannerViewControllerDelegate {
        let achou: (Valor) -> Void
        init(achou: @escaping (Valor) -> Void) { self.achou = achou }

        func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem],
                         allItems: [RecognizedItem]) {
            for case .barcode(let codigo) in addedItems {
                guard let texto = codigo.payloadStringValue,
                      let valor = try? JSONDecoder().decode(Valor.self, from: Data(texto.utf8)) else { continue }
                achou(valor)
            }
        }
    }
}
```

O leitor é genérico: `LeitorView<Cracha>` ignora um QR de convite, e o contrário também. Ele precisa da frase `NSCameraUsageDescription` no `Info.plist` e não funciona no simulador. Estes dois arquivos **não rodaram**: conferimos a sintaxe e os nomes na documentação da Apple.

> [!nao] Uma chave dentro do aplicativo
>
> “Coloco a chave no código, e só o meu aplicativo abre.” Qualquer pessoa baixa o aplicativo e [extrai a chave](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-swift). E ela seria a mesma para todas as vilas do mundo. Chave boa nasce no aparelho e é diferente para cada um.

> [!atencao] O que este cofre não faz
>
> O servidor ainda sabe **quem** mandou carta, de que tamanho e a que horas, e lê os nomes do quadro. Ele pode **esconder** cartas: um buraco na numeração denuncia, e a falta da última não. Quem saiu guarda o que já leu. E um vizinho mal-intencionado, com chave válida, consegue mandar páginas diferentes com o mesmo número para pessoas diferentes. Antes de proteger gente em risco, chame quem audita criptografia, ou use um protocolo pronto para grupos, como o MLS.
