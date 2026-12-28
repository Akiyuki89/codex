> [!definicao]
>
> Um **`Mutex`** (exclusão mútua) é uma **trava com o valor dentro**: só se chega ao valor passando por ela, um de cada vez. Um **`Atomic`** é um número, ou outro valor pequeno, cuja mudança acontece em **um passo só**, que ninguém interrompe. Os dois vêm no módulo **`Synchronization`**.

> [!analogia] O banheiro do avião
>
> Você entra e **passa o trinco**. O sinal fica vermelho. Quem chega **fica em pé no corredor**, esperando, sem ir a lugar nenhum. Por isso a visita precisa ser **curta**. Se alguém resolver ler um livro lá dentro, a fila toma o avião. Já o contador de passageiros na mão da comissária não precisa de trinco: é **um clique**, e pronto.

```animacao
trinco-do-aviao-sw
```

## Mutex

```swift main.swift
import Dispatch
import Synchronization

final class Diario: Sendable {
    private let regas = Mutex<[String: Int]>([:])

    func anotar(_ planta: String) {
        regas.withLock { $0[planta, default: 0] += 1 }
    }

    func total(de planta: String) -> Int {
        regas.withLock { $0[planta] ?? 0 }
    }
}

let diario = Diario()
DispatchQueue.concurrentPerform(iterations: 1_000) { i in
    diario.anotar(i.isMultiple(of: 2) ? "salsa" : "menta")
}
print(diario.total(de: "salsa"), diario.total(de: "menta"))
```

```text
500 500
```

Três coisas para notar:

- O dicionário mora **dentro** do `Mutex`. Não há como esquecer a trava, porque não há outro caminho.
- `Diario` é [`Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6) de verdade, conferido pelo compilador, sem `@unchecked`.
- `anotar` é uma função **comum**. Quem chama não escreve `await`.

O `let` parece estranho em algo que muda. A trava não é trocada; o que muda é o que está dentro dela.

## O trinco não espera a internet

Dentro de `withLock`, o `await` é proibido:

```swift Errado.swift
import Synchronization

final class Cache: Sendable {
    private let fotos = Mutex<[String: Int]>([:])
    func baixar(_ nome: String) async -> Int { 1 }

    func carregar(_ nome: String) async {
        fotos.withLock { $0[nome] = await baixar(nome) }
    }
}
```

```text
Errado.swift:8:24: error: cannot pass function of type '(inout sending [String : Int]) async -> sending ()' to parameter expecting synchronous function type
 6 |
 7 |     func carregar(_ nome: String) async {
 8 |         fotos.withLock { $0[nome] = await baixar(nome) }
   |                        |            `- note: 'async' inferred from asynchronous operation used here
   |                        `- error: cannot pass function of type '(inout sending [String : Int]) async -> sending ()' to parameter expecting synchronous function type
 9 |     }
10 | }
```

Ainda bem. Quem espera um `Mutex` fica **bloqueado**, segurando uma [thread](/conceitos/task-thread-e-fila-em-swift). Baixe antes, e entre só para guardar:

```swift Certo.swift
import Synchronization

final class Cache: Sendable {
    private let fotos = Mutex<[String: Int]>([:])
    func baixar(_ nome: String) async -> Int { 1 }

    func carregar(_ nome: String) async {
        let foto = await baixar(nome)
        fotos.withLock { $0[nome] = foto }
    }
}
```

## Atomic

Para um contador, a trava é muita coisa:

```swift main.swift
import Dispatch
import Synchronization

let enviadas = Atomic<Int>(0)
let avisou = Atomic<Bool>(false)

DispatchQueue.concurrentPerform(iterations: 1_000) { _ in
    enviadas.add(1, ordering: .relaxed)
    let primeira = avisou.compareExchange(
        expected: false, desired: true, ordering: .acquiringAndReleasing
    ).exchanged
    if primeira { print("este aviso sai uma vez só") }
}
print(enviadas.load(ordering: .relaxed))
```

```text
este aviso sai uma vez só
1000
```

- `add` soma sem perder nenhuma.
- `compareExchange` diz: “**se** ainda for `false`, vire `true` e me conte se fui eu”. De mil tentativas, uma ganha.
- `ordering` diz o que as outras threads enxergam ao redor daquela mudança. `.relaxed` só garante o próprio número, e basta para um contador. Se outros dados dependem dele, o assunto fica difícil, e um `Mutex` é a escolha segura.

## Qual usar

| | `actor` | `Mutex` | `Atomic` |
| --- | --- | --- | --- |
| Quem chama | Espera com `await` | Fica bloqueado, por um instante | Não espera |
| Cabe em função comum | Não | Sim | Sim |
| Pode ter `await` dentro | Sim | Não | Não |
| Protege | Muitos campos e regras | Alguns campos | Um valor pequeno |
| Ideal | Rede, banco, fila de envios | Cache em memória | Contador, chave liga e desliga |

Os dois não podem ser [copiados](/conceitos/tipos-que-nao-podem-ser-copiados-em-swift): uma cópia da trava seria outra trava. Guarde-os em um `let` de uma classe ou no nível do arquivo.

> [!sim] Comece pelo actor
>
> Ele deixa esperar no meio e avisa dos erros. Passe para o `Mutex` quando o `await` não couber: um protocolo que exige função comum, ou uma leitura feita milhares de vezes.

> [!nao] Não chame código dos outros com o trinco passado
>
> Dentro de `withLock`, não chame um bloco recebido por parâmetro. Se ele tentar entrar na mesma trava, espera por si mesmo. O `Mutex` não aceita a mesma pessoa duas vezes.

> [!atencao] Se o aplicativo roda no iOS 17
>
> `Mutex` e `Atomic` não existem lá. `OSAllocatedUnfairLock(initialState:)`, do iOS 16, também guarda o valor dentro e tem `withLock`. Para o que é mais antigo, há a `NSLock`, que não guarda nada: lembrar de usá-la é tarefa sua.
