> [!definicao]
>
> Abrir uma imagem **no tamanho certo** é ler do arquivo só os pontos que a tela vai mostrar. Um arquivo JPEG ou HEIC é **compactado**. Para aparecer, ele precisa ser aberto, e aí cada ponto da foto ocupa **4 bytes** de memória: vermelho, verde, azul e transparência.

> [!analogia] O outdoor dobrado na carteira
>
> Você quer mostrar a foto do seu cachorro aos amigos, e a única cópia é um **outdoor**. Dobra em 64 partes e enfia na carteira. A carteira não fecha, e cada vez que alguém pede para ver, você desdobra o outdoor inteiro na calçada. O que cabe na carteira é uma foto **três por quatro**. Peça à gráfica já desse tamanho.

```animacao
outdoor-na-carteira-sw
```

## A conta da memória

```swift main.swift
import Foundation

func megas(_ largura: Int, _ altura: Int) -> String {
    (Double(largura * altura * 4) / 1_048_576).formatted(.number.precision(.fractionLength(1)).grouping(.never)) + " MB"
}

/// Pontos da tela viram pontos da imagem: uma moldura de 80 numa tela 3x precisa de 240.
func ladoEmPixels(_ pontos: Int, escala: Int) -> Int { pontos * escala }

let miniatura = ladoEmPixels(80, escala: 3)
print("câmera de 48 MP (8064 x 6048):", megas(8064, 6048))
print("câmera de 12 MP (4032 x 3024):", megas(4032, 3024))
print("miniatura de 80 pontos em 3x: ", megas(miniatura, miniatura))
print("30 fotos de 12 MP numa grade: ", megas(4032, 3024 * 30))
print("30 miniaturas:                ", megas(miniatura, miniatura * 30))
```

```text
câmera de 48 MP (8064 x 6048): 186.0 MB
câmera de 12 MP (4032 x 3024): 46.5 MB
miniatura de 80 pontos em 3x:  0.2 MB
30 fotos de 12 MP numa grade:  1395.4 MB
30 miniaturas:                 6.6 MB
```

O tamanho do **arquivo** não entra na conta: a mesma foto bem compactada, com 1 MB, ocupa os mesmos 46,5 MB aberta. É assim que uma grade inocente de 30 fotos passa de 1 GB, e o iOS **encerra** o aplicativo.

## O que não resolve

```swift NaoResolve.swift
Image(uiImage: UIImage(contentsOfFile: caminho)!)
    .resizable()
    .scaledToFill()
    .frame(width: 80, height: 80)
    .clipped()
```

A moldura tem 80 pontos, e a foto continua inteira na memória. `resizable` e `frame` mandam **desenhar menor**. Além disso, a abertura do JPEG acontece na hora de pintar, na thread principal, no meio da rolagem.

## Abrir já pequena

O **ImageIO** é a biblioteca do sistema que lê arquivos de imagem. Ele sabe produzir a miniatura **enquanto** lê, sem montar a foto inteira na memória:

```swift Miniatura.swift
import ImageIO
import SwiftUI

@concurrent
func miniatura(de arquivo: URL, lado: CGFloat, escala: CGFloat) async -> CGImage? {
    let abrir = [kCGImageSourceShouldCache: false] as CFDictionary
    guard let fonte = CGImageSourceCreateWithURL(arquivo as CFURL, abrir) else { return nil }

    let opcoes = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceShouldCacheImmediately: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: lado * escala,
    ] as CFDictionary
    return CGImageSourceCreateThumbnailAtIndex(fonte, 0, opcoes)
}
```

| Opção | Para quê |
| --- | --- |
| `ShouldCache: false` ao abrir | Não guardar a foto grande aberta |
| `CreateThumbnailFromImageAlways` | Criar a miniatura a partir da foto, e não usar a que veio embutida no arquivo |
| `ShouldCacheImmediately` | Abrir **agora**, aqui na thread de trabalho, e não na hora de pintar |
| `CreateThumbnailWithTransform` | Respeitar a rotação: sem ela, foto em pé aparece deitada |
| `ThumbnailMaxPixelSize` | O maior lado, em pixels |

O `@concurrent` manda a função para [fora da thread principal](/conceitos/trabalho-pesado-fora-da-thread-principal-em-swift). Se você já tem um `UIImage` na mão, `foto.preparingThumbnail(of:)` faz algo parecido, e também deve ser chamado fora da thread principal. Só que ele parte de uma imagem que já está com você: para fotos em disco, prefira o ImageIO.

## Na tela, com moldura pronta

```swift FotoDaPlanta.swift
struct FotoDaPlanta: View {
    let arquivo: URL
    let lado: CGFloat
    @Environment(\.displayScale) private var escala
    @State private var foto: CGImage?

    var body: some View {
        ZStack {
            Rectangle().fill(.quaternary)
            if let foto {
                Image(decorative: foto, scale: escala).resizable().scaledToFill()
            }
        }
        .frame(width: lado, height: lado)
        .clipShape(.rect(cornerRadius: 12))
        .task(id: arquivo) {
            foto = await miniatura(de: arquivo, lado: lado, escala: escala)
        }
    }
}
```

- A moldura cinza já tem o tamanho final. A lista não pula quando a foto chega.
- **`task(id:)`** cancela sozinho quando a linha some, e recomeça se a foto trocar.
- `Image(decorative:)` é para figura sem informação. Se a foto diz algo, dê a ela uma [descrição para o VoiceOver](/conceitos/acessibilidade-e-voiceover-em-swift).

## Guardar sem encher

Fazer a miniatura custa processador. Guarde a pronta, com um **teto em bytes**:

```swift Guardadas.swift
import Foundation

final class Miniatura { let bytes: Int; init(bytes: Int) { self.bytes = bytes } }

@MainActor
final class Guardadas {
    private let cache = NSCache<NSString, Miniatura>()
    private(set) var feitas = 0

    init(tetoEmMegas: Int) { cache.totalCostLimit = tetoEmMegas * 1_048_576 }

    func pegar(_ nome: String, lado: Int) -> Miniatura {
        let chave = "\(nome)@\(lado)" as NSString
        if let pronta = cache.object(forKey: chave) { return pronta }
        feitas += 1
        let nova = Miniatura(bytes: lado * lado * 4)
        cache.setObject(nova, forKey: chave, cost: nova.bytes)
        return nova
    }
}
```

```swift main.swift
let guardadas = Guardadas(tetoEmMegas: 20)
for _ in 1...3 { for foto in 1...40 { _ = guardadas.pegar("foto\(foto)", lado: 240) } }
print("120 pedidos,", guardadas.feitas, "miniaturas feitas")
_ = guardadas.pegar("foto1", lado: 1200)
print("a mesma foto na tela cheia:", guardadas.feitas, "feitas")
```

```text
120 pedidos, 40 miniaturas feitas
a mesma foto na tela cheia: 41 feitas
```

A chave leva o **lado**. Sem ele, a tela de detalhe receberia a miniatura da lista, borrada.

## Gravar três tamanhos

Se as fotos são do próprio aplicativo, faça a conta uma vez só, na hora de guardar:

```arvore
Fotos/
├── original/  # como veio da câmera, para exportar
├── tela/      # lado de 1290, para abrir
└── lista/     # lado de 240, para a grade
```

Se vêm do servidor, peça o tamanho no endereço. Baixar 3 MB para mostrar 80 pontos também gasta [rede e bateria](/conceitos/bateria-e-rede-em-swift).

> [!sim] Confira no Allocations
>
> Abra a grade com 30 fotos e veja a memória. Se ela passar muito da conta acima, há foto inteira aberta em algum lugar.

> [!nao] Não aumente a escala “por garantia”
>
> Uma miniatura duas vezes maior no lado ocupa **quatro** vezes mais memória, e ninguém enxerga a diferença.

> [!atencao] As figuras do próprio aplicativo também contam
>
> O catálogo de imagens já entrega a versão certa para a escala da tela. Mas um desenho de 3000 pontos num ícone de 40 continua sendo um outdoor. Exporte no tamanho de uso, ou use vetor.
