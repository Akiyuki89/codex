> [!definicao]
>
> Uma **porta** é um [protocolo](/conceitos/protocolos-em-swift) que descreve um serviço de que a regra precisa, como “guardar plantas”. Um **adaptador** é um tipo que cumpre esse protocolo com uma tecnologia real, como SQLite ou a rede. O desenho se chama **portas e adaptadores**, ou arquitetura hexagonal.

> [!analogia] O engate rápido da mangueira
>
> A torneira do quintal tem um **engate**. Nele entram a mangueira, o esguicho, o irrigador e a lavadora. A torneira não muda, e nem sabe qual está ligado. O engate tem uma **medida combinada**, e quem se adapta é a peça. Mas atenção ao teste da loja: não basta a peça entrar no engate. Abra a água, porque há peça que encaixa e **pinga**.

```animacao
engate-rapido-sw
```

## Quem escreve a porta

A porta nasce da necessidade de quem **usa**, e não do que a tecnologia oferece. Compare duas:

```swift PortaRuim.swift
protocol ServicoDePlantas {
    func get(_ url: URL, headers: [String: String]) async throws -> (Data, HTTPURLResponse)
    func query(_ sql: String) throws -> [[String: Any]]
}
```

```swift PortaBoa.swift
import Foundation

struct Foto: Equatable, Sendable { let nome: String; let bytes: Data }

enum ErroDoAlbum: Error, Equatable { case naoExiste, semEspaco }

protocol Album: Sendable {
    /// Guardar com um nome que já existe troca a foto.
    func guardar(_ foto: Foto) async throws
    /// Lança `naoExiste` se não achar.
    func foto(_ nome: String) async throws -> Foto
    /// Apagar o que não existe não é erro.
    func apagar(_ nome: String) async throws
    /// Em ordem alfabética.
    func nomes() async throws -> [String]
}
```

A primeira é a rede e o banco vestidos de protocolo: trocar de tecnologia muda a porta e todo mundo que a usa. A segunda fala de **fotos**. Dá para cumpri-la com arquivos, com iCloud ou com um servidor.

| Sinal de porta ruim | O conserto |
| --- | --- |
| Aparece `URL`, `SQL`, `JSON` na assinatura | Troque por tipos do domínio |
| Leva o nome da biblioteca | Dê o nome do serviço: `Album`, e não `KingfisherProtocol` |
| Tem um método por tela | Junte por assunto |
| Lança o erro da tecnologia | Um `enum` de erros seu |

Os comentários não são enfeite. Eles são a **promessa** que a assinatura não consegue dizer: o que acontece ao repetir, ao faltar, e em que ordem vem.

## Dois adaptadores

Um na memória, para previews e testes. Outro em arquivos, para valer:

```swift Adaptadores.swift
actor AlbumNaMemoria: Album {
    private var fotos: [String: Foto] = [:]
    func guardar(_ foto: Foto) { fotos[foto.nome] = foto }
    func foto(_ nome: String) throws -> Foto {
        guard let foto = fotos[nome] else { throw ErroDoAlbum.naoExiste }
        return foto
    }
    func apagar(_ nome: String) { fotos[nome] = nil }
    func nomes() -> [String] { fotos.keys.sorted() }
}

actor AlbumEmPasta: Album {
    private let pasta: URL
    init(pasta: URL) throws {
        self.pasta = pasta
        try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true)
    }

    func guardar(_ foto: Foto) throws {
        do {
            try foto.bytes.write(to: caminho(foto.nome), options: .atomic)
        } catch CocoaError.fileWriteOutOfSpace {
            throw ErroDoAlbum.semEspaco
        }
    }
    func foto(_ nome: String) throws -> Foto {
        guard let bytes = try? Data(contentsOf: caminho(nome)) else { throw ErroDoAlbum.naoExiste }
        return Foto(nome: nome, bytes: bytes)
    }
    func apagar(_ nome: String) throws { try FileManager.default.removeItem(at: caminho(nome)) }
    func nomes() throws -> [String] { try FileManager.default.contentsOfDirectory(atPath: pasta.path()) }

    private func caminho(_ nome: String) -> URL { pasta.appending(path: nome) }
}
```

O segundo compila e parece certo. Está?

## Abrir a água

O compilador confere o **encaixe**. Para conferir a promessa, escrevemos cada frase dos comentários como um teste e passamos **os dois** adaptadores pelo mesmo caminho. Isso se chama **teste de contrato**:

```swift Contrato.swift
func conferir(_ album: any Album) async -> [String] {
    var falhas: [String] = []
    func espera(_ frase: String, _ teste: () async throws -> Bool) async {
        do { if try await !teste() { falhas.append(frase) } }
        catch { falhas.append("\(frase) (lançou erro)") }
    }

    let a = Foto(nome: "a", bytes: Data([1])), b = Foto(nome: "b", bytes: Data([2]))

    await espera("guarda e devolve igual") {
        try await album.guardar(b)
        return try await album.foto("b") == b
    }
    await espera("guardar de novo troca") {
        try await album.guardar(Foto(nome: "b", bytes: Data([9])))
        return try await album.foto("b").bytes == Data([9])
    }
    await espera("nomes em ordem alfabética") {
        for nome in ["m", "d", "z", "k"] { try await album.guardar(Foto(nome: nome, bytes: Data())) }
        try await album.guardar(a)
        return try await album.nomes() == ["a", "b", "d", "k", "m", "z"]
    }
    await espera("apagar o que não existe não é erro") {
        try await album.apagar("nunca existiu")
        return true
    }
    await espera("o que falta lança naoExiste") {
        do { _ = try await album.foto("nunca existiu"); return false }
        catch { return error as? ErroDoAlbum == .naoExiste }
    }
    return falhas
}
```

```swift main.swift
let pasta = URL.temporaryDirectory.appending(path: "album-\(UUID())")
let adaptadores: [(String, any Album)] = [
    ("memória", AlbumNaMemoria()),
    ("pasta", try AlbumEmPasta(pasta: pasta))
]
for (nome, album) in adaptadores {
    let falhas = await conferir(album)
    print("\(nome):", falhas.isEmpty ? "cumpre tudo" : "")
    for falha in falhas { print("   pinga:", falha) }
}
```

```text
memória: cumpre tudo
pasta:
   pinga: nomes em ordem alfabética
   pinga: apagar o que não existe não é erro (lançou erro)
```

O adaptador de arquivos quebra **duas** promessas. A lista de uma pasta vem na ordem do disco, e apagar um arquivo que não existe lança erro. Com a memória no teste e a pasta no aparelho, os testes passariam e o aplicativo falharia. O conserto são duas linhas:

```swift Conserto.swift
func apagar(_ nome: String) throws {
    do { try FileManager.default.removeItem(at: caminho(nome)) }
    catch CocoaError.fileNoSuchFile { }
}
func nomes() throws -> [String] { try FileManager.default.contentsOfDirectory(atPath: pasta.path()).sorted() }
```


Com o [Swift Testing](/conceitos/swift-testing), esse contrato vira um [teste parametrizado](/conceitos/testes-parametrizados-em-swift), com a lista de adaptadores como argumento.

## A biblioteca de terceiros

A mesma ideia protege você de quem não controla. A Minha Horta manda eventos de uso para um serviço de análise. Sem porta, o `import` da biblioteca aparece em trinta telas:

```swift Medidor.swift
protocol Medidor: Sendable {
    func anotar(_ fato: FatoDeUso)
}

enum FatoDeUso {
    case regou(atrasada: Bool)
    case abriuPlanta
}

import AnaliseLegal            // só este arquivo conhece a biblioteca

struct MedidorAnaliseLegal: Medidor {
    func anotar(_ fato: FatoDeUso) {
        switch fato {
        case .regou(let atrasada): AnaliseLegal.track("watering", ["late": "\(atrasada)"])
        case .abriuPlanta: AnaliseLegal.track("plant_open")
        }
    }
}
```

`AnaliseLegal` é um nome inventado. O que importa é o resto: trocar de fornecedor muda **um** arquivo. E o `enum` decide o que pode ser medido, sem que alguém mande o nome da pessoa por engano.

## Protocolo ou struct de funções?

Para portas pequenas, há uma alternativa sem protocolo, uma `struct` com closures:

```swift main.swift
import Foundation

struct Clima: Sendable {
    var vaiChover: @Sendable (_ cidade: String) async throws -> Bool
}

extension Clima {
    static let sempreSol = Clima(vaiChover: { _ in false })
    static func fixo(_ respostas: [String: Bool]) -> Clima {
        Clima(vaiChover: { respostas[$0] ?? false })
    }
}

let clima = Clima.fixo(["Santos": true])
print(try await clima.vaiChover("Santos"), try await clima.vaiChover("Goiânia"))
```

```text
true false
```

| | Protocolo | Struct de closures |
| --- | --- | --- |
| Vários métodos e estado interno | Melhor | Fica confuso |
| Uma ou duas funções | Um pouco cerimonioso | Melhor |
| Trocar **um** método no teste | Outro tipo inteiro | Uma linha |
| Rótulos e documentação | Naturais | Rótulo só como `_ cidade` |

> [!sim] Escreva a regra primeiro
>
> Programe o caso de uso como se a porta já existisse. O protocolo que sobra tem só os métodos que alguém chamou. Começar pelo banco dá um protocolo com quinze métodos, dos quais se usam três.

> [!nao] Uma porta com um adaptador só
>
> Se nunca haverá outro, nem no teste, o protocolo só atrapalha a leitura. Rede, banco, relógio e serviços de fora quase sempre têm dois: o real e o de teste. Uma conta de somar não tem.

> [!atencao] Mude a porta devagar
>
> Trocar uma assinatura quebra todos os adaptadores de uma vez. Acrescente o método novo com uma versão padrão numa [extensão](/conceitos/extensions-em-swift), mude quem usa e só então apague o antigo.
