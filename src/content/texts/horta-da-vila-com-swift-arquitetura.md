> [!definicao]
>
> **Arquitetura limpa** é organizar o código para que a regra do negócio não dependa de ferramenta. Aqui isso rende uma coisa bem concreta. Um teste consegue juntar quatro celulares, uma rede péssima e um disco que falha em **dois segundos**, dentro de um computador sem iPhone nenhum.

> [!analogia] O relógio de pulso
>
> Um relógio tem três partes. O **mecanismo** conta o tempo, e não sabe se está no braço de alguém. A **caixa** protege o mecanismo e tem encaixes de medida conhecida. A **pulseira** se prende nesses encaixes: couro, aço, borracha. Trocar a pulseira não atrasa o relógio. E o relojoeiro testa o mecanismo **na bancada**, sem braço e sem pulseira.

```animacao
relogio-de-pulso-sw
```

## Quem conhece quem

| Alvo | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `Dominio` | O vaso está com sede? Quem vence o empate? | Ninguém |
| `Aplicacao` | Em que ordem as coisas acontecem? | O domínio |
| `Infra` | Com que banco, que chave e que rede? | Aplicação e domínio |
| `Tela` | Que palavras e que linhas a pessoa vê? | Aplicação e domínio |
| `App` | Como isso vira iPhone? | Todos, menos o servidor |
| `servidor` | O que já chegou, e de que vila? | Ninguém daqui |

O mecanismo é `Dominio`. A caixa é `Aplicacao`, e os encaixes são as portas. SQLite, CryptoKit, URLSession e SwiftUI são pulseiras.

## As portas

Uma **porta** é um [protocolo](/conceitos/protocolos-como-portas-em-swift) que diz o que a aplicação precisa, sem dizer quem faz. São três: a estante, onde o caderno dorme; o correio, que leva e traz; e o cofre, que fecha e abre.

```swift Sources/Aplicacao/Portas.swift
import Dominio
import Foundation

/// Onde o caderno dorme.
public protocol Estante: Sendable {
    func abrir() throws -> Guardado
    /// Tudo o que está na gravação ou nada. Só volta quando está no disco. Página repetida é erro.
    func gravar(_ gravacao: Gravacao) throws
    /// As páginas de um autor depois de `numero`, em ordem.
    func paginas(de autor: Autor, depoisDe numero: Int, limite: Int) throws -> [Anotacao]
    func diario(do vaso: String, limite: Int) throws -> [Anotacao]
}

public struct Guardado: Sendable {
    public var retrato = Horta()
    public var depois: [Anotacao] = []          // o que veio depois do retrato, por autor e número
    public var cursor = 0                       // até onde li no correio
    public var enviadas = 0                     // até que página minha já saiu
    public var quadro: Data?
    public init() {}
}

public struct Gravacao: Sendable {
    public var novas: [Anotacao] = []
    public var retrato: Horta?
    public var cursor: Int?
    public var enviadas: Int?
    public var quadro: Data?
    /// Páginas que deixaram de valer: tudo do autor acima do número.
    public var limites: [Autor: Int] = [:]
    public init() {}
}

/// O servidor. Ele guarda e devolve, sem entender nada.
public protocol Correio: Sendable {
    func quadro() async throws -> Data?
    func publicar(quadro: Data) async throws
    func enviar(_ carta: Data) async throws
    func cartas(depoisDe posicao: Int, limite: Int) async throws -> [Entregue]
}

public struct Entregue: Codable, Sendable {
    public let posicao: Int
    public let carta: Data
    public init(posicao: Int, carta: Data) { (self.posicao, self.carta) = (posicao, carta) }
}

/// Páginas seguidas de um autor: `primeira`, `primeira + 1`…
public struct Lote: Equatable, Sendable {
    public let paginas: [Anotacao]
    public init(paginas: [Anotacao]) { self.paginas = paginas }
}

/// Quem faz parte da vila.
public struct Quadro: Equatable, Sendable {
    public let versao: Int
    public let nomes: [Autor: String]
    /// Quem saiu, e a última página que ainda vale.
    public let limites: [Autor: Int]
    public init(versao: Int, nomes: [Autor: String], limites: [Autor: Int]) {
        (self.versao, self.nomes, self.limites) = (versao, nomes, limites)
    }
}

public enum FalhaDaCarta: Error { case quadroNovo, invalida }

/// As chaves. Só ele sabe fechar e abrir.
public protocol Cofre: Sendable {
    /// Tenho a chave de hoje? Não tem quem ainda não entrou no quadro, nem quem já saiu.
    var pronto: Bool { get }
    /// Confere a assinatura da zeladora. Devolve `nil` se o quadro não é mais novo que o atual.
    func trocar(quadro: Data) throws -> Quadro?
    func fechar(_ lote: Lote) throws -> Data
    func abrir(_ carta: Data) throws(FalhaDaCarta) -> Lote
}
```

Uma porta boa promete **comportamento**, e não só tipos. Leia os comentários:

- **“Tudo o que está na gravação ou nada.”** Páginas novas e posição no correio vão na **mesma** `Gravacao`. Separadas em dois métodos, um dia alguém gravaria só a primeira.
- **“Só volta quando está no disco.”** É essa promessa que deixa a tela dizer “regado” sem mentir.
- **“Página repetida é erro.”** Se dois cadernos abrirem o mesmo arquivo por engano, o segundo reclama. Ignorar a repetida faria a rega sumir em silêncio.
- **`FalhaDaCarta`** só tem dois casos, porque só há duas atitudes: buscar o quadro novo ou jogar a carta fora.

O `Quadro` da aplicação tem nomes e limites, e nenhuma chave. As chaves não atravessam a porta.

## A montagem

Alguém precisa conhecer todas as peças. É a `Vila`:

```swift Sources/Infra/Vila.swift
import Aplicacao
import Dominio
import Foundation

/// A montagem: o único lugar que escolhe as peças de verdade.
public struct Vila: Sendable {
    public let caderno: Caderno
    public let carteiro: Carteiro
    let correio: any Correio
    let cofre: CofreDaVila

    public init(arquivo: URL, eu: Identidade, convite: Convite) async throws {
        try await self.init(estante: EstanteSQLite(arquivo: arquivo), eu: eu, convite: convite,
                            correio: CorreioHTTP(convite: convite))
    }

    /// Os testes entram por aqui, com um correio que perde cartas e um disco que cai.
    public init(estante: any Estante, eu: Identidade, convite: Convite, correio: any Correio,
                hoje: @escaping @Sendable () -> Int = Vila.hoje) async throws {
        let caderno = try Caderno(eu: eu.cracha.autor, estante: estante, hoje: hoje)
        let cofre = CofreDaVila(vila: convite.vila, eu: eu, zeladora: convite.zeladora)
        if let dados = caderno.quadroGuardado, let quadro = try cofre.trocar(quadro: dados) {
            try await caderno.adotar(quadro, dados: dados)     // sem internet, a vila já abre com as chaves de ontem
        }
        (self.caderno, self.correio, self.cofre) = (caderno, correio, cofre)
        carteiro = Carteiro(caderno: caderno, correio: correio, cofre: cofre)
    }

    public var nomes: [Autor: String] { cofre.quadro?.nomes ?? [:] }

    /// Dias desde 1/1/1970 no calendário de quem está com o aparelho na mão, e não em UTC.
    public static let hoje: @Sendable () -> Int = {
        let agora = Date.now
        return Int((agora.timeIntervalSince1970 + Double(TimeZone.current.secondsFromGMT(for: agora))) / 86_400)
    }
}

/// Só a zeladora usa. Quem entra lê o caderno desde o começo; quem sai não abre mais nada novo.
extension Vila {
    public func fundar() async throws { try await mudar { _ in try cofre.novoQuadro() } }
    public func receberVizinho(_ cracha: Cracha) async throws {
        try await mudar { _ in try cofre.novoQuadro(entrando: cracha) }
    }
    /// Vale tudo o que ele escreveu e a zeladora já leu. O que chegar depois disso é descartado por todos.
    public func despedir(_ autor: Autor) async throws {
        try await mudar { try cofre.novoQuadro(saindo: autor, ate: $0.vistas[autor]) }
    }

    private func mudar(_ novo: (Horta) throws -> Data?) async throws {
        // O quadro anterior pode ter chegado sem que a resposta voltasse: sem buscar, sairiam dois com o mesmo número.
        _ = try await carteiro.passar()
        guard let quadro = try novo(await caderno.horta) else { return }
        try await correio.publicar(quadro: quadro)
        _ = try await carteiro.passar()
    }
}
```

O que olhar:

- **Dois construtores.** O primeiro usa SQLite e rede de verdade. O segundo recebe qualquer `Estante` e qualquer `Correio`, e é por ele que os testes entram.
- **O quadro guardado é lido na abertura.** Sem isso, um celular sem sinal abriria a horta e não saberia fechar cartas.
- **`mudar` passa no correio antes.** O motivo está no [artigo do cofre](/conceitos/horta-da-vila-com-swift-cofre).

## A montagem no iPhone

O pacote não sabe onde guardar chaves, nem onde fica a pasta do aplicativo. Quem liga as duas pontas é a `Portaria`:

```swift App/Portaria.swift
import Foundation
import Infra
import Observation
import Tela

/// Monta as peças do pacote com as do iPhone. Só existe uma, e ela só abre um `Caderno` por arquivo.
@MainActor @Observable final class Portaria {
    struct Casa {
        let vila: Vila
        let painel: PainelModel
        let convite: Convite
        let eu: Identidade
        var souZeladora: Bool { eu.cracha.assinatura == convite.zeladora }
    }
    enum Estado { case abrindo, fora, dentro(Casa), falhou }

    static let unica = Portaria()
    private(set) var estado = Estado.abrindo
    @ObservationIgnored private let chaveiro = Chaveiro()
    @ObservationIgnored private var abertura: Task<Void, Never>?

    var casa: Casa? { if case .dentro(let casa) = estado { casa } else { nil } }

    /// A tela e a tarefa em segundo plano podem chamar juntas: as duas esperam a mesma abertura.
    func abrir() async {
        if casa != nil { return }
        let tarefa = abertura ?? Task { await tentarAbrir() }
        abertura = tarefa
        await tarefa.value
        abertura = nil
    }

    private func tentarAbrir() async {
        do {
            guard let eu = try identidade(), let dados = try chaveiro.ler("convite") else { estado = .fora; return }
            let convite = try JSONDecoder().decode(Convite.self, from: dados)
            let pasta = URL.applicationSupportDirectory
            try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true)
            let arquivo = pasta.appending(path: "\(eu.cracha.autor.rawValue).sqlite")
            let vila = try await Vila(arquivo: arquivo, eu: eu, convite: convite)
            let painel = PainelModel(caderno: vila.caderno, nomes: { vila.nomes }, hoje: Vila.hoje,
                                     passar: { _ = try await vila.carteiro.passar() })
            estado = .dentro(Casa(vila: vila, painel: painel, convite: convite, eu: eu))
        } catch {
            estado = .falhou
        }
    }

    func identidade() throws -> Identidade? {
        guard let segredo = try chaveiro.ler("identidade"), let nome = try chaveiro.ler("nome") else { return nil }
        return try Identidade(nome: String(decoding: nome, as: UTF8.self), segredo: segredo)
    }

    /// As chaves nascem uma vez só: chave nova é outro autor.
    func apresentar(nome: String) throws -> Identidade {
        if let eu = try identidade() { return eu }
        let eu = Identidade(nome: nome)
        try chaveiro.guardar(Data(nome.utf8), em: "nome")
        try chaveiro.guardar(eu.segredo, em: "identidade")
        return eu
    }

    func entrar(_ convite: Convite) async throws {
        try chaveiro.guardar(try JSONEncoder().encode(convite), em: "convite")
        await abrir()
    }

    func fundar(nome: String, endereco: URL) async throws {
        let eu = try apresentar(nome: nome)
        try await entrar(Convite.novo(endereco: endereco, zeladora: eu.cracha))
        try await casa?.vila.fundar()                          // sem internet, falha: a tela dos vizinhos oferece terminar
    }
}
```

O que olhar:

- **`abertura` guarda a tarefa em andamento.** A tela e a [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) podem pedir para abrir no mesmo instante. Sem essa linha, seriam dois cadernos no mesmo arquivo. É o cuidado da [reentrância](/conceitos/reentrancia-em-actors-em-swift).
- **O arquivo tem o nome do autor.** Quem troca de iPhone ganha chaves novas, vira outro autor e começa um arquivo novo. As páginas antigas voltam pelo correio.
- **`Estado` é um [enum](/conceitos/enums-com-valores-associados-em-swift)** com quatro casos. Não existe “aberta e com falha ao mesmo tempo”.

Compilamos este arquivo no Linux com um `Chaveiro` de mentira, para conferir os tipos. Ele não rodou em um iPhone.

## A regra vigiada

O Swift só acha um módulo que o alvo declarou. Quase sempre: se outro alvo já deixou o módulo pronto na pasta de compilação, o import proibido [passa por sorte](/conceitos/regras-de-dependencia-entre-pacotes-em-swift). Por isso há um teste:

```swift Tests/HortaTests/ArquiteturaTests.swift
import Foundation
import Testing

/// Quem pode importar quem. O que não está na lista de um alvo é proibido nele.
private let lei: [String: Set<String>] = [
    "Dominio": [],
    "Aplicacao": ["Dominio", "Foundation"],
    "Tela": ["Dominio", "Aplicacao", "Observation"],
]

@Test("cada camada só importa o que a lei permite", arguments: lei.keys.sorted())
func camadas(alvo: String) throws {
    let pasta = URL(filePath: #filePath).appending(path: "../../../Sources/\(alvo)").standardizedFileURL
    let arquivos = try FileManager.default.contentsOfDirectory(at: pasta, includingPropertiesForKeys: nil)
    #expect(!arquivos.isEmpty)
    for arquivo in arquivos {
        let texto = try String(contentsOf: arquivo, encoding: .utf8)
        for achado in texto.matches(of: /(?m)^\s*(?:@\w+ )?import (\w+)/) where !lei[alvo]!.contains(String(achado.1)) {
            Issue.record("\(alvo)/\(arquivo.lastPathComponent) não pode importar \(achado.1)")
        }
    }
}
```

Pusemos `import Foundation` em `Horta.swift`, de propósito. O compilador aceita, porque o Foundation está sempre à mão. O teste, não:

```text swift test --filter camadas
✘ Test "cada camada só importa o que a lei permite" recorded an issue
  with 1 argument alvo → "Dominio": Issue recorded
↳ Dominio/Horta.swift não pode importar Foundation
```

> [!nao] Uma porta para cada tabela
>
> `VasoRepository`, `RegaRepository`, cada um com `insert` e `update`. Aí a promessa “tudo ou nada” não tem onde morar. Desenhe a porta pela **ação**, e não pela tabela.

> [!atencao] Isto tem preço
>
> São quatro alvos e três protocolos antes da primeira rega. Para um aplicativo que só mostra uma lista vinda da rede, [um pacote com dois alvos](/conceitos/por-que-separar-em-camadas-em-swift) basta. Aqui há criptografia, disco e rede que falham, e é poder simular essas falhas que paga a conta.
