> [!definicao]
>
> O iPhone dá a cada aplicativo uma **área isolada** no disco, chamada *sandbox*. Dentro dela há pastas com destinos diferentes. **`FileManager`** é a peça que cria, move, lista e apaga o que está ali.

> [!analogia] A escrivaninha, o arquivo morto e a lousa
>
> No escritório, a **escrivaninha** tem os documentos que são **seus**, e você quer achá-los. O **arquivo morto** guarda papéis que o escritório precisa para funcionar, e ninguém de fora mexe neles. A **lousa** serve para rascunho: à noite, a faxina passa e **apaga tudo**. Ninguém se queixa, desde que o contrato não estivesse na lousa.

```animacao
escrivaninha-e-lousa-sw
```

## As quatro pastas

| Pasta | Para | O sistema apaga? | Vai no backup? |
| --- | --- | --- | --- |
| `.documentsDirectory` | O que a **pessoa** criou | Não | Sim |
| `.applicationSupportDirectory` | O que o **aplicativo** precisa: banco, modelos | Não | Sim |
| `.cachesDirectory` | O que dá para refazer: miniaturas | **Sim**, se faltar espaço | Não |
| `.temporaryDirectory` | Rascunho de agora | **Sim**, a qualquer hora | Não |

Todas são propriedades de `URL`, desde o iOS 16: `URL.documentsDirectory`. A escolha errada tem preço. Miniaturas em Documents incham o backup da pessoa. O diário dela em Caches **some** um dia.

## Gravar, ler, listar, apagar

O nosso ensaio usa uma pasta temporária, para não deixar rastro. No aplicativo, `pasta` seria `URL.documentsDirectory`:


```swift main.swift
let arquivos = FileManager.default
let fotos = pasta.appending(path: "fotos", directoryHint: .isDirectory)
try arquivos.createDirectory(at: fotos, withIntermediateDirectories: true)

try Data("salsa".utf8).write(to: fotos.appending(path: "7.jpg"), options: .atomic)
try Data("alecrim, com flor".utf8).write(to: fotos.appending(path: "8.jpg"), options: .atomic)

let achados = try arquivos.contentsOfDirectory(at: fotos, includingPropertiesForKeys: [.fileSizeKey])
for arquivo in achados.sorted(by: { $0.path < $1.path }) {
    let bytes = try arquivo.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
    print(arquivo.lastPathComponent, bytes, "bytes")
}

try arquivos.removeItem(at: fotos.appending(path: "7.jpg"))
print("a 7 existe?", arquivos.fileExists(atPath: fotos.appending(path: "7.jpg").path))
```

```text
7.jpg 5 bytes
8.jpg 17 bytes
a 7 existe? false
```

**`.atomic`** grava em um arquivo ao lado e só depois troca os nomes. Se a bateria acabar no meio, a pessoa fica com a versão **antiga inteira**, e não com a nova pela metade.

## Um diário inteiro em um arquivo

Para poucos dados, um arquivo JSON com [`Codable`](/conceitos/codable-em-swift) resolve sem banco:

```swift main.swift
struct Anotacao: Codable, Equatable, Sendable { let dia: String; let texto: String }

actor Diario {
    private let arquivo: URL
    init(arquivo: URL) { self.arquivo = arquivo }

    func ler() throws -> [Anotacao] {
        do {
            return try JSONDecoder().decode([Anotacao].self, from: Data(contentsOf: arquivo))
        } catch CocoaError.fileReadNoSuchFile {
            return []
        }
    }

    func acrescentar(_ nova: Anotacao) throws {
        let todas = try ler() + [nova]
        try FileManager.default.createDirectory(
            at: arquivo.deletingLastPathComponent(), withIntermediateDirectories: true)
        try JSONEncoder().encode(todas).write(to: arquivo, options: .atomic)
    }
}

let endereco = pasta.appending(path: "diario.json")
let diario = Diario(arquivo: endereco)
print("no começo:", try await diario.ler().count)

try await diario.acrescentar(Anotacao(dia: "2026-09-12", texto: "Plantei a salsa"))
try await diario.acrescentar(Anotacao(dia: "2026-09-20", texto: "Nasceu!"))
print("depois:", try await diario.ler().map(\.texto))

try Data("{estragado".utf8).write(to: endereco)
do { _ = try await diario.ler() } catch { print("arquivo estragado: avisa, e não apaga") }
```

```text
no começo: 0
depois: ["Plantei a salsa", "Nasceu!"]
arquivo estragado: avisa, e não apaga
```

Duas escolhas importam:

- O **`actor`** põe as gravações em fila. Duas ao mesmo tempo leriam a mesma lista, e uma apagaria a anotação da outra.
- **Só** a falta do arquivo vira lista vazia. Se um arquivo estragado também virasse, a próxima gravação **passaria por cima** do diário inteiro.

## Fora do backup

Um vídeo de aula com 300 MB pode ser baixado de novo. Ele não precisa ir para o iCloud da pessoa:

```swift ForaDoBackup.swift
var video = URL.applicationSupportDirectory.appending(path: "aula-1.mov")
var valores = URLResourceValues()
valores.isExcludedFromBackup = true
try video.setResourceValues(valores)
```

A Apple pede para **não** fazer isso com o que a pessoa criou ou importou, porque ela pode não ter outra cópia.

## Arquivo trancado com o aparelho

O iOS cifra os arquivos quando há um código de bloqueio. O padrão os libera depois do **primeiro desbloqueio**, até reiniciar. Para algo mais íntimo, peça a proteção completa:

```swift Protegido.swift
try dados.write(to: endereco, options: [.atomic, .completeFileProtection])
```

Assim, o arquivo só abre com o aparelho **desbloqueado**. Uma [tarefa de segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) com a tela bloqueada não consegue ler. É o preço, e é a ideia.

> [!sim] Mostre os arquivos da pessoa
>
> `ShareLink` compartilha, e `.fileImporter` deixa escolher um documento do aplicativo Arquivos. O endereço que o importador entrega é emprestado: chame `startAccessingSecurityScopedResource()` antes de ler, e `stopAccessingSecurityScopedResource()` ao terminar.

> [!nao] Não guarde o endereço completo
>
> O caminho até a pasta do aplicativo tem um código que **muda**, por exemplo, em uma atualização. No banco, salve só `"7.jpg"`, e monte o endereço na hora, a partir de `URL.documentsDirectory`.

> [!atencao] O disco enche
>
> Uma gravação pode falhar com `CocoaError.fileWriteOutOfSpace`. Antes de baixar algo grande, leia `volumeAvailableCapacityForImportantUsage` e avise. “Falta espaço” é uma mensagem que a pessoa entende e consegue resolver.
