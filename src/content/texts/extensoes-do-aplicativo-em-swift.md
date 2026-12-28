> [!definicao]
>
> Uma **extensão** (app extension) é um pequeno programa que vem dentro do seu aplicativo e aparece em **outro lugar** do sistema: na folha de compartilhar, na notificação, no teclado, na Tela de Início. Quem a abre e fecha é o sistema. Ela roda separada, com menos memória e por pouco tempo.

> [!analogia] Os quiosques da mesma loja
>
> A loja fica no centro. Ela tem um **quiosque** no aeroporto e outro no shopping. O quiosque leva a marca, mas não é a loja: tem dois metros, uma pessoa e três produtos. Quem quer encomendar deixa o pedido numa **caixa**, e a loja recolhe no fim do dia. O atendente do quiosque não grita para o depósito, porque o depósito está do outro lado da cidade.

```animacao
quiosques-da-loja-sw
```

## Quais existem

| Extensão | Na Minha Horta |
| --- | --- |
| **Compartilhar** (Share) | Mandar uma foto da galeria para uma planta |
| **Ação** (Action) | Identificar a planta de uma foto aberta em outro aplicativo |
| **Widget** | [Regas de hoje](/conceitos/widgets-e-live-activities-em-swift) |
| **Serviço de notificação** | Pôr a foto da planta no [push](/conceitos/notificacoes-push-em-swift) antes de mostrar |
| **Conteúdo de notificação** | Um desenho próprio para o aviso aberto |
| **Teclado**, **Safari**, **Arquivos** | Não fazem sentido aqui |

A lista completa, que a Apple mantém na documentação, tem dezenas de tipos. Cada uma é um **alvo** novo no projeto: File > New > Target.

## O aplicativo e a extensão não se veem

```arvore
MinhaHorta.app
├── MinhaHorta             # o aplicativo
└── PlugIns
    ├── Compartilhar.appex # a extensão de compartilhar
    └── Widgets.appex      # os widgets
```

São programas diferentes, com memória diferente. A extensão pode rodar com o aplicativo **fechado**. Eles se encontram em três lugares:

| Encontro | Serve para |
| --- | --- |
| **App Group**, pasta e `UserDefaults` em comum | Arquivos e ajustes |
| Grupo do [Keychain](/conceitos/keychain-em-swift) | O token do login |
| Um **pacote Swift** com o código em comum | As regras, sem copiar e colar |

## A caixa de correio

O desenho mais seguro é uma **caixa**: a extensão escreve um arquivo por pedido, e o aplicativo recolhe quando abrir. Isso é só arquivo, e dá para rodar:

```swift main.swift
import Foundation

struct Recado: Codable { let id: UUID; let nota: String; let foto: String? }

struct CaixaDeCorreio {
    let pasta: URL

    func deixar(_ recado: Recado) throws {
        try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true)
        let dados = try JSONEncoder().encode(recado)
        try dados.write(to: pasta.appending(path: "\(recado.id).json"), options: .atomic)
    }

    // Só apaga depois que "guardar" deu certo.
    func recolher(_ guardar: (Recado) throws -> Void) throws -> Int {
        let arquivos = (try? FileManager.default.contentsOfDirectory(at: pasta, includingPropertiesForKeys: nil)) ?? []
        var total = 0
        for arquivo in arquivos where arquivo.pathExtension == "json" {
            guard let recado = try? JSONDecoder().decode(Recado.self, from: Data(contentsOf: arquivo)) else { continue }
            try guardar(recado)
            try FileManager.default.removeItem(at: arquivo)
            total += 1
        }
        return total
    }
}

let caixa = CaixaDeCorreio(pasta: .temporaryDirectory.appending(path: "caixa-\(UUID())"))
try caixa.deixar(Recado(id: UUID(), nota: "Folha amarela", foto: "a.heic"))
try caixa.deixar(Recado(id: UUID(), nota: "Primeira flor", foto: nil))

var guardados: [String] = []
print("recolhidos:", try caixa.recolher { guardados.append($0.nota) })
print(guardados.sorted())
print("de novo:", try caixa.recolher { guardados.append($0.nota) })
```

```text
recolhidos: 2
["Folha amarela", "Primeira flor"]
de novo: 0
```

- **`.atomic`** faz o arquivo aparecer inteiro ou não aparecer. O aplicativo nunca lê pela metade.
- **Um arquivo por recado** evita que os dois escrevam no mesmo lugar ao mesmo tempo.
- **Apagar depois de guardar**: se o aplicativo cair no meio, o recado continua na caixa.

No iPhone, a pasta vem do grupo: `FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: "group.br.minhahorta")`.

## Receber uma foto

O sistema abre a extensão com um `UIViewController`. Dentro dele cabe SwiftUI:

```swift ShareViewController.swift
import SwiftUI
import UIKit
import UniformTypeIdentifiers

final class ShareViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        let tela = UIHostingController(rootView: NovaNota(
            salvar: { [weak self] nota in Task { await self?.salvar(nota) } },
            cancelar: { [weak self] in self?.sair() }
        ))
        addChild(tela)
        tela.view.frame = view.bounds
        tela.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(tela.view)
        tela.didMove(toParent: self)
    }

    private func salvar(_ nota: String) async {
        if let foto = await copiarFoto() { deixarNaCaixa(nota: nota, foto: foto) }
        extensionContext?.completeRequest(returningItems: nil)
    }

    private func sair() {
        extensionContext?.cancelRequest(withError: CocoaError(.userCancelled))
    }

    private func copiarFoto() async -> String? {
        let item = extensionContext?.inputItems.first as? NSExtensionItem
        guard let provedor = item?.attachments?.first,
              provedor.hasItemConformingToTypeIdentifier(UTType.image.identifier),
              let pasta = FileManager.default.containerURL(
                  forSecurityApplicationGroupIdentifier: "group.br.minhahorta") else { return nil }
        let nome = "\(UUID()).heic"
        return await withCheckedContinuation { continuacao in
            provedor.loadFileRepresentation(forTypeIdentifier: UTType.image.identifier) { origem, _ in
                let copiou = origem.flatMap {
                    try? FileManager.default.copyItem(at: $0, to: pasta.appending(path: nome))
                } != nil
                continuacao.resume(returning: copiou ? nome : nil)
            }
        }
    }
}
```

`NovaNota` é uma tela comum em SwiftUI, com um campo de texto e dois botões, e `deixarNaCaixa` usa a `CaixaDeCorreio` de cima. Dois cuidados carregam o exemplo. `loadFileRepresentation` entrega um **arquivo**, e nós o copiamos sem abrir a imagem: uma foto grande aberta na memória pode **encerrar** a extensão. E todo caminho termina em `completeRequest` ou `cancelRequest`. Sem isso, a folha fica presa na tela da pessoa.

## Dizer o que aceita

No `Info.plist` da extensão, dentro de `NSExtensionAttributes`, a regra de ativação decide quando ela aparece na folha:

```xml Info.plist
<key>NSExtensionActivationRule</key>
<dict>
    <key>NSExtensionActivationSupportsImageWithMaxCount</key>
    <integer>4</integer>
</dict>
```

Assim, ela aparece para até quatro imagens, e some para textos e vídeos. O modelo do Xcode vem com `TRUEPREDICATE`, que aceita tudo. Isso é só para testes: troque antes de enviar, ou a App Store **recusa**.

## O que não funciona lá dentro

| Falta | Por quê | Saída |
| --- | --- | --- |
| `UIApplication.shared` | Não há aplicativo | `extensionContext` |
| Muita memória | O sistema dá menos que ao aplicativo | Copie arquivos, reduza fotos |
| Trabalho longo | Ela fecha logo | Deixe na caixa, ou use uma sessão de [envio em segundo plano](/conceitos/envio-e-download-em-segundo-plano-em-swift) |
| Compra e anúncio | Regra 4.4 da loja | Leve ao aplicativo |

> [!sim] O código em comum mora num pacote
>
> Ponha `Recado` e `CaixaDeCorreio` num pacote Swift, usado pelos dois alvos. Marcar o mesmo arquivo em cinco alvos funciona por um mês e vira um nó no segundo.

> [!nao] Versões andam juntas, dados não
>
> A extensão atualiza com o aplicativo, mas um recado antigo pode estar na caixa. Deixe os campos novos **opcionais**, para o formato velho continuar legível.

> [!atencao] Depure pela dona da casa
>
> Para depurar uma extensão, rode o **esquema dela**, e o Xcode pergunta em que aplicativo abrir. Escolha Fotos, compartilhe uma imagem, e os pontos de parada funcionam.
