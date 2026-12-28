> [!definicao]
>
> Há duas portas para fotos. O **`PhotosPicker`** mostra a galeria e entrega **só** o que a pessoa escolheu. A **câmera** pode ser a tela pronta da Apple ou uma feita por você, com **`AVCaptureSession`**.

> [!analogia] O fotógrafo lambe-lambe da praça
>
> Na praça, o fotógrafo tem **tudo montado**: o caixote, o pano, a lente. Você senta, ele cuida da luz, e a foto sai. Serve para quase todo mundo. Quem quer fazer uma foto diferente precisa montar o **próprio caixote**: ligar a lente ao filme, checar a luz, revelar. E quem só quer mostrar um retrato antigo não precisa de fotógrafo: abre o álbum e **tira aquela foto**, sem entregar o álbum inteiro.

```animacao
lambe-lambe-sw
```

## Escolher da galeria

```swift FotoDaPlanta.swift
import PhotosUI
import SwiftUI

struct FotoDaPlanta: View {
    @State private var escolhida: PhotosPickerItem?
    @State private var foto: Image?
    @State private var falhou = false

    var body: some View {
        VStack {
            if let foto { foto.resizable().scaledToFit() }
            if falhou { Text("Não consegui abrir esta foto.") }
            PhotosPicker("Escolher foto", selection: $escolhida, matching: .images)
        }
        .task(id: escolhida) {
            guard let escolhida else { return }
            do {
                foto = try await escolhida.loadTransferable(type: Image.self)
                falhou = foto == nil
            } catch {
                falhou = true
            }
        }
    }
}
```

Não há permissão, nem texto no Info.plist. A galeria roda em **outro processo**, do sistema, e o aplicativo só recebe a escolhida.

`PhotosPickerItem` ainda não é a foto. A original pode estar no iCloud, e baixar leva tempo. Por isso `loadTransferable` é assíncrona. O `.task(id:)` cancela o carregamento anterior se a pessoa trocar de foto.

Para os bytes, que vão para o disco, peça `Data.self`. Para várias fotos, ligue a seleção a uma lista e limite: `PhotosPicker("Fotos", selection: $fotos, maxSelectionCount: 5, matching: .images)`.

## A câmera pronta

`UIImagePickerController` é do UIKit e entra no SwiftUI por uma [ponte](/conceitos/uikit-e-swiftui-juntos):

```swift CameraPronta.swift
import SwiftUI

struct CameraPronta: UIViewControllerRepresentable {
    let aoFotografar: (UIImage) -> Void
    @Environment(\.dismiss) private var fechar

    func makeUIViewController(context: Context) -> UIImagePickerController {
        let camera = UIImagePickerController()
        camera.sourceType = .camera
        camera.delegate = context.coordinator
        return camera
    }

    func updateUIViewController(_ camera: UIImagePickerController, context: Context) {}
    func makeCoordinator() -> Coordinator { Coordinator(dono: self) }

    final class Coordinator: NSObject, UIImagePickerControllerDelegate,
                             UINavigationControllerDelegate {
        let dono: CameraPronta
        init(dono: CameraPronta) { self.dono = dono }

        func imagePickerController(
            _ camera: UIImagePickerController,
            didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]
        ) {
            if let foto = info[.originalImage] as? UIImage { dono.aoFotografar(foto) }
            dono.fechar()
        }
        func imagePickerControllerDidCancel(_ camera: UIImagePickerController) { dono.fechar() }
    }
}
```

Aqui, sim, é preciso [permissão](/conceitos/permissoes-e-privacidade-em-swift) e o texto `NSCameraUsageDescription`. Confira antes `UIImagePickerController.isSourceTypeAvailable(.camera)`. Sem câmera, como no simulador, definir `sourceType = .camera` derruba o aplicativo.

## A sua própria câmera

Com uma grade por cima, para fotografar a planta sempre do mesmo ângulo, é preciso montar o caixote. São três peças: a **entrada** (a lente), a **saída** (a foto) e a **sessão**, que liga as duas:

```swift Camera.swift
import AVFoundation

actor Camera {
    nonisolated(unsafe) let sessao = AVCaptureSession()
    private let saida = AVCapturePhotoOutput()

    func ligar() throws {
        guard !sessao.isRunning else { return }
        guard let lente = AVCaptureDevice.default(.builtInWideAngleCamera,
                                                  for: .video, position: .back) else {
            throw SemCamera()
        }
        let entrada = try AVCaptureDeviceInput(device: lente)

        sessao.beginConfiguration()
        sessao.sessionPreset = .photo
        if sessao.canAddInput(entrada) { sessao.addInput(entrada) }
        if sessao.canAddOutput(saida) { sessao.addOutput(saida) }
        sessao.commitConfiguration()

        sessao.startRunning()
    }

    func desligar() { sessao.stopRunning() }

    func fotografar(_ ajudante: sending any AVCapturePhotoCaptureDelegate) {
        saida.capturePhoto(with: AVCapturePhotoSettings(), delegate: ajudante)
    }
}

struct SemCamera: Error {}
```

- **`startRunning()`** demora e bloqueia quem o chama. Na thread principal, a tela congela ao abrir. Aqui ele fica dentro de um [`actor`](/conceitos/actors-em-swift).
- A foto chega em `photoOutput(_:didFinishProcessingPhoto:error:)`, e os bytes, em `photo.fileDataRepresentation()`. O `capturePhoto` não segura o ajudante para você: guarde-o até a foto chegar.
- A imagem ao vivo é uma `AVCaptureVideoPreviewLayer`, mostrada por uma ponte. Ela precisa da sessão **fora** do ator, e por isso o `nonisolated(unsafe)`: é você dizendo ao compilador que se responsabiliza. A camada só olha, e quem liga e desliga continua sendo o ator.
- Desde o iOS 18, `.onCameraCaptureEvent` faz os botões físicos do aparelho tirarem a foto na **sua** câmera.

## A foto é grande demais

Uma foto de 12 megapixels aberta gasta uns [47 MB](/conceitos/cache-http-e-de-imagens-em-swift). Para a lista, faça uma miniatura. A conta do tamanho:

```swift main.swift
struct Tamanho: Equatable { var largura: Int; var altura: Int }

func caber(_ original: Tamanho, noLado maximo: Int) -> Tamanho {
    let maior = max(original.largura, original.altura)
    guard maior > maximo else { return original }
    let escala = Double(maximo) / Double(maior)
    return Tamanho(largura: Int((Double(original.largura) * escala).rounded()),
                   altura: Int((Double(original.altura) * escala).rounded()))
}

for foto in [Tamanho(largura: 4032, altura: 3024), Tamanho(largura: 3024, altura: 4032),
             Tamanho(largura: 800, altura: 600)] {
    let nova = caber(foto, noLado: 1200)
    print("\(foto.largura)x\(foto.altura) -> \(nova.largura)x\(nova.altura)")
}
```

```text
4032x3024 -> 1200x900
3024x4032 -> 900x1200
800x600 -> 800x600
```

A última não cresceu. Aumentar uma foto pequena só gasta espaço. Para reduzir no aparelho, prefira a biblioteca ImageIO, que lê o arquivo **já no tamanho menor**. Veja [Imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-em-swift).

> [!sim] Dê os dois caminhos
>
> “Tirar foto” e “Escolher da galeria”, lado a lado. Quem negou a câmera continua podendo usar o aplicativo.

> [!nao] Não esqueça de desligar
>
> A sessão ligada gasta bateria, esquenta o aparelho e mantém aceso o ponto verde da câmera. Chame `desligar()` quando a tela sair.

> [!atencao] A foto conta mais do que parece
>
> O arquivo pode trazer **a data e o lugar exato** onde foi tirado. Antes de mandar para um servidor ou mostrar a outros, grave uma cópia sem esses dados. A horta da pessoa fica na casa dela.
