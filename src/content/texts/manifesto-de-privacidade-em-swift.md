> [!definicao]
>
> O **manifesto de privacidade** é um arquivo dentro do aplicativo, o `PrivacyInfo.xcprivacy`, que declara duas coisas: **quais dados** ele coleta, e **por que** ele usa certas funções do iOS que poderiam identificar o aparelho. A Apple o lê no envio, e o Xcode junta todos num relatório.

> [!analogia] O rótulo do pacote de biscoito
>
> O rótulo diz o que tem dentro, em ordem, com nomes padronizados. Quem é alérgico a amendoim não precisa confiar na propaganda: lê a lista. E o fabricante não pode escrever “outros segredinhos”. Se o recheio vem **de outra fábrica**, ela manda o rótulo dela, e o seu tem que somar.

```animacao
rotulo-do-biscoito-sw
```

## As quatro perguntas

| Chave | A pergunta |
| --- | --- |
| `NSPrivacyTracking` | Usa dados para [rastrear](/conceitos/autorizacao-de-rastreamento-em-swift) a pessoa entre empresas? |
| `NSPrivacyTrackingDomains` | Se sim, com quais endereços fala para isso? |
| `NSPrivacyCollectedDataTypes` | Que dados **saem** do aparelho, e para quê? |
| `NSPrivacyAccessedAPITypes` | Que funções sensíveis usa, e por quê? |

## O da Minha Horta

O aplicativo guarda as preferências no `UserDefaults` e manda relatórios de queda. No Xcode, **File > New > File**, modelo **App Privacy**:

```text PrivacyInfo.xcprivacy
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>NSPrivacyTracking</key>
    <false/>
    <key>NSPrivacyCollectedDataTypes</key>
    <array>
        <dict>
            <key>NSPrivacyCollectedDataType</key>
            <string>NSPrivacyCollectedDataTypeCrashData</string>
            <key>NSPrivacyCollectedDataTypeLinked</key>
            <false/>
            <key>NSPrivacyCollectedDataTypeTracking</key>
            <false/>
            <key>NSPrivacyCollectedDataTypePurposes</key>
            <array>
                <string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string>
            </array>
        </dict>
    </array>
    <key>NSPrivacyAccessedAPITypes</key>
    <array>
        <dict>
            <key>NSPrivacyAccessedAPIType</key>
            <string>NSPrivacyAccessedAPICategoryUserDefaults</string>
            <key>NSPrivacyAccessedAPITypeReasons</key>
            <array>
                <string>CA92.1</string>
            </array>
        </dict>
    </array>
</dict>
</plist>
```

Leia de trás para a frente. Usamos o `UserDefaults` pelo motivo **CA92.1**, “dados que só este aplicativo lê”. E coletamos **relatórios de queda**, sem ligar à pessoa (`Linked`), sem rastrear, para o aplicativo funcionar.

**Coletar** quer dizer mandar para fora do aparelho. O nome das plantas, que só mora no iPhone, não entra.

## Por que o UserDefaults?

Algumas funções comuns dão pistas do aparelho: quanto espaço livre, há quanto tempo está ligado, quais teclados. Juntando várias, dá para reconhecer a mesma pessoa em aplicativos diferentes **sem pedir licença**. O nome disso é *fingerprinting*, e é proibido, mesmo com permissão. Daí a exigência de um motivo.

São cinco categorias, com códigos prontos. Os que você mais vai usar:

| Categoria | O que a aciona | Motivo comum |
| --- | --- | --- |
| `…CategoryUserDefaults` | `UserDefaults`, `@AppStorage` | **CA92.1**: só este aplicativo lê. **1C8F.1**: divide com o widget, no mesmo App Group |
| `…CategoryFileTimestamp` | Data de criação ou de alteração de arquivo | **C617.1**: arquivos do próprio aplicativo. **DDA9.1**: para mostrar à pessoa. **3B52.1**: arquivos que ela escolheu |
| `…CategoryDiskSpace` | Espaço livre no aparelho | **E174.1**: conferir se cabe antes de gravar. **85F4.1**: para mostrar à pessoa |
| `…CategorySystemBootTime` | `systemUptime` | **35F9.1**: medir tempo entre dois eventos do aplicativo |
| `…CategoryActiveKeyboards` | Lista de teclados ativos | **54BD.1**: adaptar a tela ao teclado |

O código é uma **promessa**: usar aquela função só para aquilo. Leia o texto completo de cada um na documentação antes de escolher.

## Um conferente

Alguém acrescenta uma tela que mostra o espaço livre, esquece o manifesto, e a loja recusa o envio na sexta-feira. Dá para saber antes. O programa lê o código, lê o manifesto e compara:

```swift Conferente.swift
import Foundation

struct Manifesto: Decodable {
    struct Uso: Decodable { let NSPrivacyAccessedAPIType: String; let NSPrivacyAccessedAPITypeReasons: [String] }
    let NSPrivacyAccessedAPITypes: [Uso]?
}

let pistas: [(categoria: String, sinais: [String])] = [
    ("UserDefaults", ["UserDefaults", "@AppStorage"]),
    ("FileTimestamp", ["creationDate", "modificationDate", "contentModificationDateKey", "creationDateKey"]),
    ("DiskSpace", ["volumeAvailableCapacity", "volumeTotalCapacity", "systemFreeSize"]),
    ("SystemBootTime", ["systemUptime", "mach_absolute_time"]),
    ("ActiveKeyboards", ["activeInputModes"]),
]

func faltando(codigo: [String: String], manifesto: Data) throws -> [String] {
    let usos = try PropertyListDecoder().decode(Manifesto.self, from: manifesto).NSPrivacyAccessedAPITypes ?? []
    let declarados = Set(usos.filter { !$0.NSPrivacyAccessedAPITypeReasons.isEmpty }.map(\.NSPrivacyAccessedAPIType))

    return pistas.flatMap { categoria, sinais -> [String] in
        guard !declarados.contains("NSPrivacyAccessedAPICategory" + categoria) else { return [] }
        return codigo.sorted { $0.key < $1.key }.compactMap { arquivo, texto in
            sinais.first { texto.contains($0) }.map { "\(arquivo) usa \($0): falta \(categoria)" }
        }
    }
}
```

```swift main.swift
let codigo = [
    "Ajustes.swift": "@AppStorage(\"horaDoLembrete\") private var hora = 8",
    "Espaco.swift": "let livre = try url.resourceValues(forKeys: [.volumeAvailableCapacityKey])",
    "Foto.swift": "let quando = try url.resourceValues(forKeys: [.creationDateKey]).creationDate",
]
let manifesto = Data("""
<plist version="1.0"><dict><key>NSPrivacyAccessedAPITypes</key><array><dict>
<key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string>
<key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string></array>
</dict></array></dict></plist>
""".utf8)

let avisos = try faltando(codigo: codigo, manifesto: manifesto)
print(avisos.isEmpty ? "em dia" : avisos.joined(separator: "\n"))
```

```text
Foto.swift usa creationDate: falta FileTimestamp
Espaco.swift usa volumeAvailableCapacity: falta DiskSpace
```

Procurar palavras dá alarme falso de vez em quando: uma foto da galeria também tem `creationDate`, e essa não conta. Um alarme falso custa um minuto. O envio recusado custa a tarde.

## As bibliotecas dos outros

Cada biblioteca traz o **próprio** manifesto. O seu não precisa repetir o que ela declara, e ela não pode se apoiar no seu. A Apple mantém uma lista de bibliotecas conhecidas em que o manifesto é **obrigatório**, e Alamofire e boa parte do Firebase estão nela. Biblioteca antiga sem ele? Atualize.

Num [pacote](/conceitos/swift-package-manager) seu, o Xcode não inclui o arquivo sozinho. Declare como recurso:

```swift Package.swift
.target(name: "HortaCore", resources: [.process("PrivacyInfo.xcprivacy")])
```

## O relatório

Em **Product > Archive**, clique com o botão direito no arquivo e escolha **Generate Privacy Report**. Sai um PDF com a soma de todos os manifestos.

Ele ajuda a preencher as **etiquetas de privacidade** da página da loja. São duas declarações separadas: o manifesto vai no aplicativo, e as etiquetas se preenchem no [App Store Connect](/conceitos/app-store-connect-e-a-revisao-em-swift). As duas precisam contar a mesma história.

> [!sim] Crie o arquivo no primeiro dia
>
> Um `@AppStorage` já pede declaração. Crescer junto com o código é mais leve do que descobrir tudo no dia do envio.

> [!nao] Não invente valores
>
> Um código que não está na lista torna o manifesto **inválido**, e a loja recusa por isso também. Copie da documentação.

> [!atencao] O aviso diz o nome do arquivo
>
> O email da Apple traz a categoria e o caminho dentro do aplicativo. Se o caminho for de uma biblioteca, o conserto é nela, e não no seu manifesto.
