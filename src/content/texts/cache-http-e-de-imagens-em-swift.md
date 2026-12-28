> [!definicao]
>
> **Cache** é uma cópia guardada **por perto**, para não buscar de novo. No iPhone há dois níveis comuns. O **cache HTTP** guarda a resposta do servidor, em bytes. O **cache de imagens** guarda a figura já aberta, pronta para a tela.

> [!analogia] O leite com data de validade
>
> Você não vai ao mercado a cada café: há leite em casa, com a **validade** na caixa. Dentro do prazo, é só servir. Venceu? Antes de jogar fora, você **pergunta** ao mercado: “o lote mudou?”. Se ele responde que é o mesmo, a caixa ganha mais uns dias, e você não carregou peso. Só quando mudou é que vale trazer outra.

```animacao
leite-com-validade-sw
```

## O servidor escreve a validade

Dois cabeçalhos da resposta comandam tudo:

| Cabeçalho | Diz |
| --- | --- |
| `Cache-Control: max-age=86400` | Vale por um dia, sem perguntar |
| `Cache-Control: no-store` | Não guarde nunca |
| `ETag: "v1"` | O número do lote deste conteúdo |

A `URLSession` já entende os dois. Com a política padrão, `useProtocolCachePolicy`, ela serve a cópia dentro do prazo e **pergunta** ao servidor depois dele. Você não escreve nada.

Para ver o que acontece por baixo, façamos a pergunta à mão. O aplicativo manda o número do lote em `If-None-Match`, e o servidor responde **304**, “não mudou”, com o corpo vazio:


```swift main.swift
var pedido = URLRequest(url: servidor.appending(path: "foto"))
pedido.cachePolicy = .reloadIgnoringLocalCacheData

let (foto, primeira) = try await URLSession.shared.data(for: pedido)
let lote = (primeira as! HTTPURLResponse).value(forHTTPHeaderField: "ETag")
print("primeira vez:", (primeira as! HTTPURLResponse).statusCode, foto.count, "bytes, lote", lote ?? "-")

pedido.setValue(lote, forHTTPHeaderField: "If-None-Match")
let (vazio, segunda) = try await URLSession.shared.data(for: pedido)
print("perguntando:", (segunda as! HTTPURLResponse).statusCode, vazio.count, "bytes")
```

```text
primeira vez: 200 20004 bytes, lote "v1"
perguntando: 304 0 bytes
```

A foto inteira viajou uma vez. Na segunda, foi só a pergunta.

## Ajustar o URLCache

`URLCache` guarda na memória e no disco. Para fotos, vale dar mais espaço em uma sessão só delas:

```swift SessaoDeFotos.swift
import Foundation

let ajustes = URLSessionConfiguration.default
ajustes.urlCache = URLCache(
    memoryCapacity: 20 * 1024 * 1024,
    diskCapacity: 200 * 1024 * 1024,
    directory: .cachesDirectory.appending(path: "fotos")
)
let sessaoDeFotos = URLSession(configuration: ajustes)
```

| Política do pedido | Faz |
| --- | --- |
| `.useProtocolCachePolicy` | Obedece ao servidor. É a padrão |
| `.returnCacheDataElseLoad` | Usa a cópia, mesmo vencida. Bom sem internet |
| `.reloadIgnoringLocalCacheData` | Ignora a cópia. Bom no “puxar para atualizar” |

## AsyncImage

Até o iOS 26, o `AsyncImage` baixava pela sessão compartilhada, sem ajustes. **A partir do iOS 27**, ele guarda o que baixou seguindo as regras do HTTP. E dá para entregar a ele a sua sessão:

```swift Fotos.swift
import SwiftUI

struct Galeria: View {
    let enderecos: [URL]

    var body: some View {
        ScrollView {
            LazyVStack {
                ForEach(enderecos, id: \.self) { AsyncImage(url: $0) }
            }
        }
        .asyncImageURLSession(sessaoDeFotos)
    }
}
```

## O segundo nível: a imagem pronta

Mesmo com os bytes em casa, abrir um JPEG custa tempo: a figura é **descomprimida** antes de ir para a tela. Em uma lista rolando, isso se repete. Um cache na memória guarda a versão pronta. A Apple oferece o **`NSCache`**, um dicionário que se esvazia sozinho quando falta memória:

```swift Prontas.swift
import UIKit

@concurrent
func abrir(_ dados: Data) async -> UIImage? {
    UIImage(data: dados)?.preparingForDisplay()
}

@MainActor
final class FotosProntas {
    private let guardadas = NSCache<NSURL, UIImage>()

    init() { guardadas.totalCostLimit = 60 * 1024 * 1024 }

    func foto(_ endereco: URL) async throws -> UIImage? {
        if let pronta = guardadas.object(forKey: endereco as NSURL) { return pronta }
        let (dados, _) = try await sessaoDeFotos.data(from: endereco)
        guard let foto = await abrir(dados) else { return nil }
        let peso = Int(foto.size.width * foto.size.height * foto.scale * foto.scale * 4)
        guardadas.setObject(foto, forKey: endereco as NSURL, cost: peso)
        return foto
    }
}
```

`preparingForDisplay()` descomprime a figura, e [`@concurrent`](/conceitos/trabalho-pesado-fora-da-thread-principal-em-swift) faz isso longe da thread que desenha a tela. O **peso** é a conta que importa: uma imagem aberta gasta 4 bytes por ponto, seja qual for o tamanho do arquivo.

```swift main.swift
func megas(_ largura: Int, _ altura: Int) -> Double {
    Double(largura * altura * 4) / 1_048_576
}
print("foto de 4032 x 3024 aberta:", megas(4032, 3024).rounded(), "MB")
print("miniatura de 300 x 300:", (megas(300, 300) * 100).rounded() / 100, "MB")
```

```text
foto de 4032 x 3024 aberta: 47.0 MB
miniatura de 300 x 300: 0.34 MB
```

Um arquivo de 3 MB no disco vira 47 MB na memória. Por isso, antes de guardar muitas fotos, guarde fotos [do tamanho certo](/conceitos/imagens-no-tamanho-certo-em-swift).

## Duas perguntas ao mesmo tempo

Dez linhas da lista podem pedir a mesma foto juntas, antes de a primeira chegar. Guarde a **tarefa**, e não só o resultado:

```swift main.swift
actor Baixador {
    private var tarefas: [String: Task<Int, Never>] = [:]
    private(set) var idas = 0

    func foto(_ nome: String) async -> Int {
        if let tarefa = tarefas[nome] { return await tarefa.value }
        idas += 1
        let tarefa = Task { try? await Task.sleep(for: .milliseconds(30)); return 20_000 }
        tarefas[nome] = tarefa
        return await tarefa.value
    }
}

let baixador = Baixador()
await withTaskGroup(of: Void.self) { grupo in
    for _ in 1...10 { grupo.addTask { _ = await baixador.foto("salsa") } }
}
print("dez pedidos,", await baixador.idas, "ida ao servidor")
```

```text
dez pedidos, 1 ida ao servidor
```

> [!sim] Troque o nome quando a foto mudar
>
> Se cada versão tem um endereço próprio, como `salsa-v2.jpg`, a validade pode ser de um ano, e nunca aparece foto velha. É o arranjo mais simples para imagens.

> [!nao] Não guarde respostas com dados pessoais no disco
>
> O `URLCache` escreve no aparelho. Para extratos e mensagens, peça `no-store` ao servidor ou use uma sessão `.ephemeral`, que não deixa nada no disco.

> [!atencao] Cache não é banco
>
> O sistema apaga a pasta de caches quando falta espaço. Se o aplicativo precisa **abrir sem internet**, guarde os dados em um [banco](/conceitos/swiftdata), e use o cache só para o que dá para baixar de novo.
