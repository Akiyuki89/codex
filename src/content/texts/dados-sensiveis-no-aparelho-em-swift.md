> [!definicao]
>
> **Dado sensível** é o que faz mal à pessoa se outro vir: senha, token, documento, endereço, saúde, a foto do quintal com a localização. Protegê-lo no aparelho é responder a três perguntas: **onde ele mora**, **quando pode ser lido** e **por onde pode escapar** sem querer.

> [!analogia] A porta da geladeira ou a gaveta trancada
>
> Na porta da geladeira ficam a lista de compras e o desenho da criança. Todos que passam veem, e tudo bem. O contrato fica na **gaveta**. O passaporte, na gaveta **trancada**. Ninguém tranca a lista de compras, e o problema nunca é a gaveta. É o dia em que alguém usou o contrato para anotar um telefone e o prendeu na geladeira.

```animacao
geladeira-ou-gaveta-sw
```

## Primeiro, a lista

Antes do código, escreva o que o aplicativo guarda. Para a Minha Horta:

| Dado | Se alguém vir | Onde mora | Precisa mesmo? |
| --- | --- | --- | --- |
| Nome das plantas | Nada | SwiftData, proteção padrão | Sim |
| Token de acesso | Entra na conta | [Keychain](/conceitos/keychain-em-swift) | Sim |
| Fotos do quintal | Mostram a casa | Arquivo, proteção completa | Sim |
| Localização exata da horta | O endereço da pessoa | Lugar nenhum | **Não**: a cidade basta |
| Senha digitada no login | Tudo | Lugar nenhum | **Não**: some depois do envio |

A última coluna é a que mais protege. O que não foi guardado não vaza, não aparece no backup e não precisa de cifra.

## A proteção de arquivos

Todo iPhone com código de bloqueio **cifra** os arquivos. O que você escolhe é **quando** a chave está disponível:

| Nível | O arquivo abre | Bom para |
| --- | --- | --- |
| `.completeFileProtection` | Só com o aparelho desbloqueado | Fotos, documentos, o que a pessoa criou |
| `.completeFileProtectionUnlessOpen` | Desbloqueado. Se já estava aberto, continua | Um download que segue com a tela apagada |
| `.completeFileProtectionUntilFirstUserAuthentication` | Depois do primeiro desbloqueio, até reiniciar. **É o padrão** | O que o [segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift) precisa ler |
| `.noFileProtection` | Sempre | Quase nada |

O padrão já é bom. Para as fotos, vale subir um degrau:

```swift Fotos.swift
import Foundation

struct AlbumDaHorta {
    let pasta = URL.applicationSupportDirectory.appending(path: "fotos")

    func guardar(_ foto: Data, nome: String) throws {
        try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true)
        try foto.write(to: pasta.appending(path: nome), options: [.atomic, .completeFileProtection])
    }
}
```

O preço: com o aparelho bloqueado, a leitura **falha**. Uma tarefa de madrugada que abre essas fotos recebe um erro, e isso está certo. Antes de tentar, `UIApplication.shared.isProtectedDataAvailable` diz se dá.

## As frestas

O dado está bem guardado, e escapa por outro lado. São quase sempre estas:

| Fresta | Como fechar |
| --- | --- |
| **O log** | Nada de `print` com dado de pessoa. O [Logger](/conceitos/registro-de-logs-com-oslog-em-swift) esconde os textos, se você não marcar `.public` |
| **A foto do seletor de aplicativos** | Cubra a tela quando ela deixa de estar ativa |
| **A área de transferência** | Copie com prazo de validade |
| **O backup** | Segredos com `ThisDeviceOnly` na Keychain |
| **O endereço da web** | Nunca `?token=…`: endereços ficam em registros de servidor |
| **O relatório de falhas** | Confira o que a mensagem de erro carrega |

## A foto do seletor

Quando a pessoa sai do aplicativo, o iOS **fotografa** a tela para mostrar no seletor. Se havia um documento ali, ele está na foto. Cubra antes:

```swift Cortina.swift
import SwiftUI

struct Cortina: ViewModifier {
    @Environment(\.scenePhase) private var fase

    func body(content: Content) -> some View {
        content.overlay {
            if fase != .active {
                Rectangle().fill(.regularMaterial).ignoresSafeArea()
                    .overlay { Image(systemName: "leaf.fill").font(.largeTitle) }
            }
        }
    }
}

struct Documentos: View {
    let contrato: String
    var body: some View {
        Text(contrato).modifier(Cortina())
    }
}
```

Num [widget](/conceitos/widgets-e-live-activities-em-swift), o recurso é outro: **`.privacySensitive()`** marca o texto que o sistema deve esconder com a tela bloqueada.

## Copiar com prazo

O que foi copiado pode ser colado em qualquer lugar, e vai para os outros aparelhos da pessoa. Para um código de convite, dê dois minutos e fique só neste:

```swift Copiar.swift
import UIKit
import UniformTypeIdentifiers

func copiarConvite(_ codigo: String) {
    UIPasteboard.general.setItems(
        [[UTType.utf8PlainText.identifier: codigo]],
        options: [.localOnly: true, .expirationDate: Date.now.addingTimeInterval(120)]
    )
}
```

## Um tipo que não se deixa imprimir

A maior parte dos vazamentos não é ataque. É um `print(pessoa)` esquecido. Dá para fazer o próprio tipo se recusar:

```swift Sigiloso.swift
struct Sigiloso<Valor> {
    private let valor: Valor
    init(_ valor: Valor) { self.valor = valor }

    /// O nome comprido é de propósito: quem lê o código nota.
    func revelar() -> Valor { valor }
}

extension Sigiloso: CustomStringConvertible, CustomDebugStringConvertible, CustomReflectable {
    var description: String { "•••" }
    var debugDescription: String { "•••" }
    var customMirror: Mirror { Mirror(self, children: []) }
}

extension Sigiloso: Sendable where Valor: Sendable {}
```

```swift main.swift
struct Conta { let apelido: String; let token: Sigiloso<String> }

let conta = Conta(apelido: "Ana", token: Sigiloso("eyJhbGciOi"))

print(conta)
print("falhou o envio de \(conta)")
dump(conta)
print("só quando se pede:", conta.token.revelar().count, "letras")
```

```text
Conta(apelido: "Ana", token: •••)
falhou o envio de Conta(apelido: "Ana", token: •••)
▿ main.Conta
  - apelido: "Ana"
  - token: •••
só quando se pede: 10 letras
```

Três jeitos de imprimir, e nenhum mostra o token. O **`customMirror`** é o que segura o `dump`, que ignora a descrição e espia as propriedades por dentro. Não é cofre: quem tem o código revela quando quer. É um corrimão contra descuido, e funciona bem em mensagens de erro.

E repare no que **não** fizemos: `Sigiloso` não é `Codable`. Tentar gravá-lo num JSON não compila, e a conversa acontece antes.

> [!sim] Escolha o degrau certo, e não o mais alto
>
> Tudo com proteção completa parece melhor, até o widget e a sincronização falharem com a tela bloqueada. Fotos no alto, plantas no padrão.

> [!nao] Não invente a sua cifra
>
> Embaralhar letras ou usar Base64 não protege nada. Se precisa cifrar por conta própria, use o [CryptoKit](/conceitos/cryptokit-em-swift), com a chave na Keychain.

> [!atencao] Sem código de bloqueio, não há proteção
>
> A cifra dos arquivos depende do código do aparelho. Para o que for muito sensível, use na Keychain a opção `WhenPasscodeSetThisDeviceOnly`: sem código, ela nem grava.
