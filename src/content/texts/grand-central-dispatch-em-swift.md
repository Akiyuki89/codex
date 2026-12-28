> [!definicao]
>
> O **Grand Central Dispatch** (**GCD**) é o sistema de **filas** da Apple. Você entrega um bloco de código a uma `DispatchQueue`, e ela escolhe a thread. Ele existia muito antes do [`async`/`await`](/conceitos/funcoes-assincronas-em-swift), e você vai encontrá-lo em projetos e bibliotecas.

> [!analogia] As cabines do pedágio
>
> Uma estrada tem **uma cabine só**: os carros passam um por um, na ordem. É a fila **serial**. A outra tem **dez cabines**: vários passam juntos, e quem chegou depois pode sair antes. É a **concorrente**. Entregar o carro ao manobrista e ir embora é o `async`. Ficar parado ao lado da cabine até o carro passar é o `sync`.

```animacao
cabines-do-pedagio-sw
```

## O pedaço que você mais vai ver

```swift Antigo.swift
func carregarFoto() {
    DispatchQueue.global(qos: .userInitiated).async {
        let foto = self.decodificar()
        DispatchQueue.main.async {
            self.imagem.image = foto
        }
    }
}
```

Lê-se assim: “faça a conta pesada **no fundo**; quando acabar, volte à **fila principal** e mexa na tela”. A fila `main` é a da [thread principal](/conceitos/task-thread-e-fila-em-swift), a única que pode mexer na tela.

## Serial e concorrente

```swift main.swift
import Foundation

let serial = DispatchQueue(label: "horta.diario")
let grupo = DispatchGroup()

for planta in ["salsa", "menta", "alecrim"] {
    serial.async(group: grupo) {
        Thread.sleep(forTimeInterval: planta == "salsa" ? 0.05 : 0.01)
        print("anotada:", planta)
    }
}
grupo.wait()
print("tudo anotado")
```

```text
anotada: salsa
anotada: menta
anotada: alecrim
tudo anotado
```

A salsa demorou mais, e mesmo assim saiu primeiro. Uma cabine, uma ordem. Com `attributes: .concurrent` na criação da fila, os três começariam juntos, e a salsa sairia por último.

`DispatchGroup` conta quantos trabalhos faltam. `wait()` bloqueia até chegar a zero. Em um aplicativo, prefira `grupo.notify(queue: .main) { }`, que avisa sem travar.

## async e sync

- **`async`**: deixa o bloco na fila e segue adiante. É o normal.
- **`sync`**: deixa o bloco e **fica esperando**. Serve para ler um valor protegido pela fila.

Durante anos, este foi o jeito de proteger um dado:

```swift main.swift
import Dispatch

final class Diario: @unchecked Sendable {
    private let fila = DispatchQueue(label: "horta.diario")
    private var linhas: [String] = []

    func anotar(_ linha: String) { fila.async { self.linhas.append(linha) } }
    var total: Int { fila.sync { linhas.count } }
}

let diario = Diario()
DispatchQueue.concurrentPerform(iterations: 1_000) { diario.anotar("rega \($0)") }
print(diario.total)
```

```text
1000
```

Mil anotações vindas de várias threads, e nenhuma se perdeu. O `@unchecked Sendable` diz ao compilador “confie em mim, eu protejo”. Ele **não confere**. Um [`actor`](/conceitos/actors-em-swift) faz o mesmo papel, e aí o compilador confere.

## O travamento mais famoso

`sync` na **própria** fila: o bloco espera a vez, e a vez só chega quando o bloco terminar.

```swift main.swift
import Dispatch

let fila = DispatchQueue(label: "horta.diario")

fila.sync {
    print("entrei")
    fila.sync { print("nunca chega aqui") }
}
```

No nosso ensaio, o programa imprimiu “entrei” e caiu na segunda chamada, porque a biblioteca percebeu o nó. Com duas filas esperando uma pela outra, ela não percebe, e o aplicativo congela. `DispatchQueue.main.sync` chamado da tela é o mesmo erro.

## Traduzir para o Swift de hoje

| GCD | Hoje |
| --- | --- |
| `DispatchQueue.main.async { }` | Função ou tipo com [`@MainActor`](/conceitos/mainactor-em-swift) |
| `DispatchQueue.global().async { }` | Função `@concurrent`, chamada com `await` |
| Fila serial protegendo um dado | [`actor`](/conceitos/actors-em-swift) ou [`Mutex`](/conceitos/mutex-e-atomics-em-swift) |
| `DispatchGroup` | [`async let` ou `TaskGroup`](/conceitos/async-let-e-taskgroup-em-swift) |
| `asyncAfter(deadline:)` | `try await Task.sleep(for:)` |
| `DispatchSemaphore` para limitar | `TaskGroup` com poucas filhas por vez |
| Bloco no fim (*completion*) | [Continuation](/conceitos/continuations-em-swift), e depois `await` |

O ganho não é só de escrita. Com o GCD, o compilador não sabe qual fila protege qual dado. Com actors, ele sabe, e recusa o erro.

> [!sim] Deixe quieto o que funciona
>
> Uma classe antiga com fila serial, bem testada, pode ficar. Troque quando for mexer nela por outro motivo.

> [!nao] Não crie uma fila concorrente e bloqueie dentro
>
> Cada bloco parado em um `sleep`, em um semáforo ou na rede faz o GCD abrir **mais uma thread**. Com centenas, a memória sobe e o aplicativo fica lento. O nome é explosão de threads.

> [!atencao] main.async não é agora
>
> O bloco entra no fim da fila principal e só roda **depois** que o código atual terminar. É por isso que `DispatchQueue.main.async { }` às vezes “conserta” um defeito de tela: ele só adiou a linha. O defeito de ordem continua lá, esperando um aparelho mais lento.
