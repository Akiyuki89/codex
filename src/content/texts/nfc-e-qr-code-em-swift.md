> [!definicao]
>
> O **NFC** lê uma etiqueta com um chip, encostando o aparelho nela, a poucos centímetros. O **QR Code** é um desenho impresso que a câmera lê. Os dois guardam um texto curto. Quase sempre, o melhor texto é um **endereço** que abre a tela certa do aplicativo.

> [!analogia] O aperto de mão e o cartaz
>
> O **cartaz** na parede fala com quem passa, de longe, e custa quase nada: basta imprimir. Mas qualquer um cola outro cartaz por cima. O **aperto de mão** só acontece de perto, um de cada vez, e não depende de luz nem de mira. Nos dois casos, a primeira conversa é a mesma: “prazer, sou **o vaso 7**”. A história completa vem depois, de outro lugar.

```animacao
aperto-de-mao-e-cartaz-sw
```

## Qual usar

| | NFC | QR Code |
| --- | --- | --- |
| Distância | Encostado | De perto ou de longe |
| Custo | Uma etiqueta por vaso | Papel e tinta |
| Sol, sujeira, escuro | Funciona | Pode falhar |
| Trocar o conteúdo | Regrava | Imprime de novo |
| Quem lê | iPhone 7 ou mais novo | Qualquer câmera |

Na horta, um QR impresso serve para as mudas, que mudam de lugar. O vaso grande da varanda, na chuva, ganha a etiqueta NFC.

## O endereço é o conteúdo

Nada de gravar `{"nome":"Manjericão","rega":2}`. A planta muda, e a etiqueta não. Grave `https://minhahorta.example/plantas/7`. Quem recebe confere:

```swift main.swift
import Foundation

func planta(daEtiqueta texto: String) -> Int? {
    guard let partes = URLComponents(string: texto),
          partes.scheme == "https",
          partes.host == "minhahorta.example" else { return nil }
    let caminho = partes.path.split(separator: "/")
    guard caminho.count == 2, caminho[0] == "plantas",
          let numero = Int(caminho[1]), numero > 0 else { return nil }
    return numero
}

let lidos = [
    "https://minhahorta.example/plantas/7",
    "https://minhahorta.example.golpe.example/plantas/7",
    "http://minhahorta.example/plantas/7",
    "https://minhahorta.example/plantas/-1",
    "tel:0300123"
]
for texto in lidos { print(planta(daEtiqueta: texto).map(String.init) ?? "recusado", " ", texto) }
```

```text
7   https://minhahorta.example/plantas/7
recusado   https://minhahorta.example.golpe.example/plantas/7
recusado   http://minhahorta.example/plantas/7
recusado   https://minhahorta.example/plantas/-1
recusado   tel:0300123
```

A segunda linha é a que pega gente distraída: o texto **começa** igual, mas o site é outro. Comparar com `hasPrefix` deixaria passar. Compare o `host` inteiro.

## Sem abrir o aplicativo

Se `minhahorta.example` for um [link universal](/conceitos/links-universais-em-swift) do seu aplicativo, muita coisa vem de graça:

- **QR Code:** a câmera do iPhone lê e oferece abrir a Minha Horta.
- **NFC:** do iPhone XS em diante, com a tela acesa, basta **encostar**. O sistema mostra um aviso, e o toque nele abre o aplicativo na planta.

A leitura do NFC por fora não funciona com a câmera em uso, em modo avião nem com a Carteira aberta. E ela não aceita esquemas próprios, como `minhahorta://`. Precisa ser link universal.

## Ler QR dentro do aplicativo

O `DataScannerViewController` traz a câmera, a mira e o destaque em volta do código:

```swift LeitorDeEtiqueta.swift
import SwiftUI
import VisionKit

struct LeitorDeEtiqueta: UIViewControllerRepresentable {
    let achou: (String) -> Void

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let leitor = DataScannerViewController(
            recognizedDataTypes: [.barcode(symbologies: [.qr])],
            isHighlightingEnabled: true
        )
        leitor.delegate = context.coordinator
        return leitor
    }

    func updateUIViewController(_ leitor: DataScannerViewController, context: Context) {
        try? leitor.startScanning()
    }

    static func dismantleUIViewController(_ leitor: DataScannerViewController, coordinator: Coordinator) {
        leitor.stopScanning()
    }

    func makeCoordinator() -> Coordinator { Coordinator(achou: achou) }

    final class Coordinator: NSObject, DataScannerViewControllerDelegate {
        let achou: (String) -> Void
        init(achou: @escaping (String) -> Void) { self.achou = achou }

        func dataScanner(_ dataScanner: DataScannerViewController,
                         didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) {
            for case .barcode(let codigo) in addedItems {
                if let texto = codigo.payloadStringValue { achou(texto) }
            }
        }
    }
}
```

Antes de mostrar, confira `DataScannerViewController.isSupported`, porque aparelhos mais antigos não têm, e `isAvailable`, que fica falso sem a permissão da câmera. Nos dois casos, ofereça digitar o número do vaso.

## Ler e gravar NFC

```swift LeitorNFC.swift
import CoreNFC

final class LeitorNFC: NSObject, NFCNDEFReaderSessionDelegate {
    private var sessao: NFCNDEFReaderSession?
    private let achou: @Sendable (URL) -> Void

    init(achou: @escaping @Sendable (URL) -> Void) { self.achou = achou }

    func comecar() {
        guard NFCNDEFReaderSession.readingAvailable else { return }
        sessao = NFCNDEFReaderSession(delegate: self, queue: nil, invalidateAfterFirstRead: true)
        sessao?.alertMessage = "Encoste o topo do iPhone na etiqueta do vaso."
        sessao?.begin()
    }

    func readerSession(_ session: NFCNDEFReaderSession, didDetectNDEFs messages: [NFCNDEFMessage]) {
        let enderecos = messages.flatMap(\.records).compactMap { $0.wellKnownTypeURIPayload() }
        if let primeiro = enderecos.first { achou(primeiro) }
    }

    func readerSession(_ session: NFCNDEFReaderSession, didInvalidateWithError error: any Error) {
        sessao = nil
    }
}
```

- **NDEF** é o formato padrão das etiquetas: uma mensagem com um ou mais registros.
- Ligue a capacidade **Near Field Communication Tag Reading** e escreva o motivo em `NFCReaderUsageDescription`.
- O sistema mostra a própria folha de leitura, com a sua mensagem. O fim da sessão **também** chega pelo método de erro, até quando deu tudo certo.

Para gravar, use o outro método do delegate, `readerSession(_:didDetect:)`: ele entrega a etiqueta, e nela você chama `connect`, depois `writeNDEF`, com um registro feito por `NFCNDEFPayload.wellKnownTypeURIPayload(url:)`.

## Gerar o QR para imprimir

```swift EtiquetaImpressa.swift
import CoreImage
import CoreImage.CIFilterBuiltins
import UIKit

func etiqueta(para endereco: URL) -> UIImage? {
    let filtro = CIFilter.qrCodeGenerator()
    filtro.message = Data(endereco.absoluteString.utf8)
    filtro.correctionLevel = "M"
    guard let pequeno = filtro.outputImage else { return nil }
    let grande = pequeno.transformed(by: CGAffineTransform(scaleX: 12, y: 12))
    guard let imagem = CIContext().createCGImage(grande, from: grande.extent) else { return nil }
    return UIImage(cgImage: imagem)
}
```

O filtro devolve um ponto por quadradinho, uma imagem minúscula. A ampliação por um número **inteiro** mantém as bordas retas. O `correctionLevel` diz quanto do desenho pode estragar: `L`, `M`, `Q` ou `H`. Para uma etiqueta que vai tomar chuva, `Q` é uma boa escolha, e o desenho fica mais denso.

> [!sim] Escreva o número embaixo
>
> “Vaso 7”, em letras grandes, ao lado do código. Serve para quem não enxerga o desenho, para quem está com a câmera quebrada e para você, com as mãos na terra.

> [!nao] Ler não é obedecer
>
> Uma etiqueta pode levar a `plantas/7/apagar`. Ler um código **abre uma tela**, e nada mais. Qualquer mudança pede um toque da pessoa, já dentro do aplicativo.

> [!atencao] Quem não tem o aplicativo
>
> O mesmo endereço pode abrir uma página do site ou um [App Clip](/conceitos/app-clips-em-swift), um pedacinho do aplicativo que roda sem instalar. A etiqueta do vaso no quintal da vizinha vira um convite.
