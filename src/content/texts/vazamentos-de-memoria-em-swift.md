> [!definicao]
>
> Um **vazamento** (*memory leak*) é memória que o programa não usa mais e **não devolve**. Em Swift, um objeto só some quando [ninguém mais o segura](/conceitos/contagem-automatica-de-referencias-arc-em-swift). Se algo esquecido continua segurando, a tela que a pessoa fechou segue viva, com as fotos e tudo.

> [!analogia] Guarda-chuvas que ninguém veio buscar
>
> O restaurante tem um porta-guarda-chuva. Cada cliente deixa o seu e leva na saída. Um ou outro esquece. Num dia, não faz diferença. Em um mês, o balcão está cheio, e quem chega não tem onde pôr o seu. Nenhum cliente fez nada grave. O problema é que **ninguém confere** no fim da noite o que sobrou, e de quem é.

```animacao
guarda-chuvas-esquecidos-sw
```

## O sinal: um deinit calado

O `deinit` roda quando o objeto vai embora. Fechou a tela e ele não rodou? Ela continua lá. Este view model ouve as regas que chegam de outro aparelho, e parece certo:

```swift Vazando.swift
@MainActor
final class DiarioViewModel {
    private(set) var regas: [String] = []
    private var ouvinte: Task<Void, Never>?

    func comecar(_ chegadas: AsyncStream<String>) {
        ouvinte = Task { [weak self] in
            guard let self else { return }
            for await rega in chegadas { regas.append(rega) }
        }
    }

    deinit { print("  deinit: DiarioViewModel foi embora") }
}
```

```swift main.swift
let (chegadas, envio) = AsyncStream.makeStream(of: String.self)

@MainActor func abrirEFechar() async {
    let modelo = DiarioViewModel()
    modelo.comecar(chegadas)
    envio.yield("salsa")
    try? await Task.sleep(for: .milliseconds(20))
    print("tela aberta, com", modelo.regas.count, "rega; agora ela fecha")
}
await abrirEFechar()
try await Task.sleep(for: .milliseconds(20))
print("20 ms depois de fechar")
```

```text
tela aberta, com 1 rega; agora ela fecha
20 ms depois de fechar
```

O `deinit` não falou. Há um `[weak self]`, e mesmo assim vazou. O `guard let self` transformou a referência fraca em **forte**, e ela dura até o fim da closure. Só que o laço espera a próxima rega para sempre, e a closure nunca acaba.

## Soltar em cada volta

```swift Certo.swift
@MainActor
final class DiarioViewModel {
    private(set) var regas: [String] = []
    private var ouvinte: Task<Void, Never>?

    func comecar(_ chegadas: AsyncStream<String>) {
        ouvinte = Task { [weak self] in
            for await rega in chegadas {
                guard let self else { return }      // forte só durante esta volta
                regas.append(rega)
            }
        }
    }

    deinit {
        ouvinte?.cancel()                           // e a tarefa não fica esperando à toa
        print("  deinit: DiarioViewModel foi embora")
    }
}
```

```swift main.swift
let (chegadas, envio) = AsyncStream.makeStream(of: String.self)

@MainActor func abrirEFechar() async {
    let modelo = DiarioViewModel()
    modelo.comecar(chegadas)
    envio.yield("salsa")
    try? await Task.sleep(for: .milliseconds(20))
    print("tela aberta, com", modelo.regas.count, "rega; agora ela fecha")
}
await abrirEFechar()
print("depois de fechar")
```

```text
tela aberta, com 1 rega; agora ela fecha
  deinit: DiarioViewModel foi embora
depois de fechar
```

No SwiftUI, há um caminho ainda mais curto: pôr o laço no `.task` da view. O sistema cancela a tarefa quando a tela some, e o vazamento nem começa.

## Os suspeitos de sempre

| Quem segura | Por quê | Conserto |
| --- | --- | --- |
| Dois objetos que se apontam | [Ciclo](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift) | `weak` no filho |
| Closure guardada que usa `self` | [Captura forte](/conceitos/closures-que-prendem-objetos-em-swift) | `[weak self]` |
| `Task` com laço sem fim | Ela segura o que usa | `guard` dentro da volta, e `cancel()` |
| `Timer` que se repete | O sistema segura o relógio, que segura a closure | `invalidate()` ao sair |
| `addObserver` com closure | O centro de avisos guarda a closure | Guardar o que ele devolve e remover |
| `CADisplayLink` e `URLSession` com delegate | Seguram o alvo com força | `invalidate()`, `finishTasksAndInvalidate()` |
| Cache sem limite | Ninguém esqueceu, e ninguém limpa | [Teto](/conceitos/time-profiler-e-allocations-em-swift) |

O último não é vazamento no sentido estrito: o objeto ainda pode ser alcançado. A memória, porém, sobe do mesmo jeito, e as ferramentas de vazamento não o acusam.

## Achar quem segura

**Grafo de memória.** Com o aplicativo rodando pelo Xcode, abra e feche a tela três vezes. Clique em **Debug Memory Graph**, na barra de depuração. O programa pausa, e aparece a lista dos objetos vivos. Procure `DiarioViewModel`. Se houver três, vazou. Clique em um, e o Xcode desenha as **setas** de quem o segura.

Para ver também **a linha** que criou o objeto, ligue **Malloc Stack** em Edit Scheme > Run > Diagnostics antes de rodar.

**Instruments.** O modelo **Leaks** acusa ciclos sozinho. O **Allocations**, com [gerações](/conceitos/time-profiler-e-allocations-em-swift), pega também a memória abandonada.

| Ferramenta | Acha o ciclo | Acha o abandonado |
| --- | --- | --- |
| Leaks | Sim | Não |
| Grafo de memória | Sim, com as setas | Sim, se você contar os objetos |
| Allocations com gerações | Sim | Sim |

## Um teste que confere o porta-guarda-chuva

O conserto de hoje se desfaz na próxima refatoração. Uma função pequena garante que, no fim do teste, ninguém ficou:

```swift Conferir.swift
@MainActor
func sumiuDepois(_ usar: () async -> AnyObject) async -> Bool {
    weak var vigiado: AnyObject?
    do {
        let objeto = await usar()
        vigiado = objeto
    }                                        // aqui a referência forte acaba
    try? await Task.sleep(for: .milliseconds(20))
    return vigiado == nil
}
```

```swift main.swift
final class ComCiclo {
    var aoRegar: (() -> Void)?
    var total = 0
    init() { aoRegar = { self.total += 1 } }
}

print("com ciclo, sumiu?", await sumiuDepois { ComCiclo() })
print("diário, sumiu?")
let (chegadas, _) = AsyncStream.makeStream(of: String.self)
print(" ", await sumiuDepois {
    let modelo = DiarioViewModel()
    modelo.comecar(chegadas)
    return modelo
})
```

```text
com ciclo, sumiu? false
diário, sumiu?
  deinit: DiarioViewModel foi embora
  true
```

Em [Swift Testing](/conceitos/swift-testing), a última linha vira `#expect(await sumiuDepois { … })`. Ponha um desses para cada view model que tem tarefa, relógio ou assinatura.

> [!sim] Tenha um deinit durante o desenvolvimento
>
> Uma linha de log no `deinit` das telas principais, só na versão de testes, custa nada e denuncia na hora. O silêncio é a pista.

> [!nao] Não ponha weak em tudo por medo
>
> Uma `Task` curta que segura a tela por meio segundo não vaza: ela acaba, e solta. O problema é o que **não acaba**. Com `weak` em todo lugar, o trabalho às vezes some no meio.

> [!atencao] Structs não vazam, mas carregam quem vaza
>
> Uma view do SwiftUI é struct e não tem `deinit`. O que fica preso é a classe que ela guarda. Procure o view model, e não a view.
