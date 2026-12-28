> [!definicao]
>
> O **Time Profiler** descobre quem gasta o processador. De tempos em tempos, ele **fotografa** o que cada thread está fazendo e, no fim, conta quem mais apareceu. O **Allocations** faz o mesmo papel para a memória: anota cada pedaço que o programa pediu, quem pediu e se já devolveu.

> [!analogia] Fotos da cozinha a cada minuto
>
> O dono do restaurante quer saber onde o cozinheiro gasta o dia. Em vez de segui-lo, ele prende uma câmera que tira **uma foto por minuto**. À noite, conta: em 300 fotos de 500, ele estava descascando batata. Pronto, já sabe o que mudar. Mas a foto não diz se foram **mil** batatas depressa ou **dez** bem devagar. E o tempero, jogado em dois segundos, talvez não apareça em foto nenhuma.

```animacao
fotos-da-cozinha-sw
```

## A foto por dentro

Cada foto guarda a **pilha de chamadas**: quem chamou quem, até a função que rodava naquele instante. Vamos construir um perfilador de brinquedo. O roteiro abaixo é inventado e diz quanto cada pilha durou:

```swift Perfil.swift
struct Trecho { let pilha: [String]; let ms: Double }

struct Perfil {
    private(set) var fotos = 0
    private(set) var total: [String: Int] = [:]     // apareceu na foto, em qualquer lugar da pilha
    private(set) var proprio: [String: Int] = [:]   // era ela quem estava rodando

    init(_ roteiro: [Trecho], umaFotoACada passo: Double) {
        var agora = 0.0, proximaFoto = passo
        for trecho in roteiro {
            agora += trecho.ms
            while proximaFoto <= agora {
                fotos += 1
                proximaFoto += passo
                for funcao in Set(trecho.pilha) { total[funcao, default: 0] += 1 }
                proprio[trecho.pilha.last!, default: 0] += 1
            }
        }
    }
}
```

```swift main.swift
let umaLinha = [
    Trecho(pilha: ["body", "linha", "formatarData"], ms: 0.9),
    Trecho(pilha: ["body", "linha"], ms: 0.2),
]
let roteiro = [Trecho(pilha: ["body", "ordenar"], ms: 12)]
    + Array(repeating: umaLinha, count: 40).flatMap(\.self)
    + [Trecho(pilha: ["body", "temperar"], ms: 0.3)]

let perfil = Perfil(roteiro, umaFotoACada: 1)
print("fotos:", perfil.fotos)
for nome in ["body", "linha", "formatarData", "ordenar", "temperar"] {
    let vezes = roteiro.filter { $0.pilha.contains(nome) }.count
    print(nome, "| total", perfil.total[nome] ?? 0, "| próprio", perfil.proprio[nome] ?? 0,
          "| trechos no roteiro:", vezes)
}
```

```text
fotos: 56
body | total 56 | próprio 0 | trechos no roteiro: 82
linha | total 44 | próprio 8 | trechos no roteiro: 80
formatarData | total 36 | próprio 36 | trechos no roteiro: 40
ordenar | total 12 | próprio 12 | trechos no roteiro: 1
temperar | total 0 | próprio 0 | trechos no roteiro: 1
```

- **`body`** tem o maior peso **total** e peso **próprio** zero. Ela não faz nada pesado: ela **chama** quem faz. Mexer nela não adianta.
- **`formatarData`** é a culpada: aparece em quase todas as fotos, na ponta da pilha.
- **`temperar`** não aparece. É rápida demais para a câmera, e tudo bem: também é rápida demais para ser problema.
- A última coluna, o Time Profiler **não tem**. Ele diz que `formatarData` levou 36 fotos, e não que foram 40 chamadas.

Essa falta decide o remédio. Se são poucas chamadas demoradas, melhore a função ou tire-a da thread principal. Se são milhares de chamadas curtas, o conserto está em quem chama: chame **menos**. Para saber quantas foram, marque o trecho com um [signpost](/conceitos/os-signpost-e-trechos-proprios-em-swift).

## Ler no Instruments

Depois de selecionar o trecho ruim, a tabela tem três desenhos dos mesmos dados:

| Desenho | Bom para |
| --- | --- |
| **Call Tree** | Seguir um caminho com calma, com os números exatos |
| **Flame Graph** | Bater o olho: bloco **largo** é tempo gasto |
| **Top Functions** | Achar a função pequena chamada de muitos lugares |

Na árvore, *Weight* é o peso total, e *Self Weight*, o próprio. Ligue **Hide System Libraries** para ver primeiro as funções com o seu nome. No gráfico de chamas, a posição da esquerda para a direita **não é tempo**: os blocos mais pesados ficam à esquerda.

## Allocations: a memória que não volta

Um aplicativo que passa do limite de memória é **encerrado** pelo iOS, sem mensagem de erro. O Allocations mostra a memória subindo e descendo. O truque que mais acha defeito são as **gerações**:

**Uma ida e volta**

```fluxo
Abra o aplicativo e espere a memória sossegar
Clique em Mark Generation
Entre na tela da planta e volte
Clique em Mark Generation outra vez
Repita três ou quatro vezes e olhe o que cresceu em cada geração
```

Entrar e sair deveria custar **zero**. Se cada geração guarda uma `TelaDaPlanta`, ela não está indo embora. O mesmo raciocínio cabe num contador em Swift:

```swift Vivos.swift
final class Album {
    nonisolated(unsafe) static var vivos = 0
    let foto: [UInt8]
    init(bytes: Int) { foto = Array(repeating: 0, count: bytes); Self.vivos += 1 }
    deinit { Self.vivos -= 1 }
}

final class CacheDeAlbuns {
    private var guardados: [Int: Album] = [:]
    private var ordem: [Int] = []
    private let limite: Int
    init(limite: Int) { self.limite = limite }

    func album(_ id: Int) -> Album {
        if let pronto = guardados[id] { return pronto }
        let novo = Album(bytes: 1_000_000)
        guardados[id] = novo
        ordem.append(id)
        if ordem.count > limite { guardados[ordem.removeFirst()] = nil }
        return novo
    }
}
```

```swift main.swift
for limite in [Int.max, 3] {
    let cache = CacheDeAlbuns(limite: limite)
    var geracoes: [Int] = []
    for visita in 1...6 {
        _ = cache.album(visita)
        geracoes.append(Album.vivos)
    }
    print(limite == .max ? "sem limite:" : "limite de \(limite):", geracoes, "MB vivos por visita")
}
```

```text
sem limite: [1, 2, 3, 4, 5, 6] MB vivos por visita
limite de 3: [1, 2, 3, 3, 3, 3] MB vivos por visita
```

Na primeira linha ninguém esqueceu nada: o cache **sabe** onde está cada álbum. O instrumento Leaks não acusaria vazamento. Mesmo assim a memória só sobe. É a **memória abandonada**: guardada, alcançável e inútil.

## O que olhar no Allocations

- **Persistent** é o que ainda está vivo. **Transient** é o que já foi devolvido.
- Muitos transitórios também custam. Pedir e devolver memória mil vezes por segundo aparece no Time Profiler como `swift_allocObject` e `swift_release`.
- Fotos quase nunca aparecem com o tamanho do arquivo. Veja [imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-em-swift).

> [!nao] Não otimize pela intuição
>
> “Deve ser a rede” é um palpite. Dez segundos de Time Profiler custam menos que uma tarde melhorando a função errada.

> [!atencao] Repita o gesto para juntar fotos
>
> Um engasgo de 20 ms rende poucas fotos, e pouca foto engana. Repita o mesmo gesto dez vezes na gravação e filtre pela função. O retrato fica nítido.
