> [!definicao]
>
> Uma **`Task`** é um trabalho assíncrono que corre **por fora**, sem segurar quem o criou. Ela devolve um **recibo**: com ele, você espera o resultado ou **pede** que o trabalho pare. O cancelamento é **cooperativo**: quem trabalha é que decide parar.

> [!analogia] O apito e o nadador
>
> O treinador apita na borda da piscina. O nadador, com a cabeça na água, **não para no mesmo instante**. Na próxima vez que levanta o rosto para respirar, ele ouve, e aí sim encosta na borda. Quem nada sem nunca levantar a cabeça **nunca vai ouvir o apito**. Ninguém entra na piscina para puxá-lo pelo pé.

```animacao
apito-e-nadador-sw
```

## Abrir e esperar

```swift main.swift
let busca = Task { () -> Int in
    try? await Task.sleep(for: .milliseconds(50))
    return 12
}

print("a busca corre por fora")
print("fotos encontradas:", await busca.value)
```

```text
a busca corre por fora
fotos encontradas: 12
```

`busca` é o recibo. `busca.value` espera e entrega o resultado. Se o trabalho pode falhar, escreva `try await busca.value`.

## O apito que ninguém ouviu

```swift main.swift
func contarFolhas() -> Int {
    var total = 0
    for _ in 1...5 { total += 1_000 }
    return total
}

let conta = Task { contarFolhas() }
conta.cancel()
print("cancelada?", conta.isCancelled)
print("e mesmo assim:", await conta.value)
```

```text
cancelada? true
e mesmo assim: 5000
```

O pedido foi feito, e a conta foi até o fim. Nada em `contarFolhas` **olha** para o pedido.

## Levantar a cabeça

Há dois jeitos de olhar:

- `try Task.checkCancellation()` lança `CancellationError` se houve pedido. É o mais usado.
- `Task.isCancelled` responde sim ou não. Serve quando você quer devolver **o que já fez**.

```swift main.swift
func organizar(_ fotos: Int) async throws -> Int {
    var prontas = 0
    for _ in 1...fotos {
        try Task.checkCancellation()
        try await Task.sleep(for: .milliseconds(20))
        prontas += 1
    }
    return prontas
}

let trabalho = Task { try await organizar(1_000) }
try await Task.sleep(for: .milliseconds(100))
trabalho.cancel()

do {
    print("prontas:", try await trabalho.value)
} catch is CancellationError {
    print("parou no meio, como pedido")
}
```

```text
parou no meio, como pedido
```

`Task.sleep` também ouve o apito: ele acorda na hora e lança o erro. As buscas da [`URLSession`](/conceitos/urlsession-em-swift) feitas com `await` fazem o mesmo, e a conexão é encerrada. Em código que só espera, o cancelamento sai quase de graça. Em **laço de contas**, a conferência é sua.

## Avisar quem não fala async

Às vezes, o trabalho está nas mãos de uma peça antiga, que tem o próprio botão de parar. `withTaskCancellationHandler` chama um bloco **no instante** do pedido:

```swift main.swift
final class SensorDeUmidade: Sendable {
    func desligar() { print("sensor desligado") }
}

func acompanhar(_ sensor: SensorDeUmidade) async {
    await withTaskCancellationHandler {
        try? await Task.sleep(for: .seconds(60))
        print("fim da leitura")
    } onCancel: {
        sensor.desligar()
    }
}

let leitura = Task { await acompanhar(SensorDeUmidade()) }
try await Task.sleep(for: .milliseconds(50))
leitura.cancel()
await leitura.value
```

```text
sensor desligado
fim da leitura
```

O `onCancel` pode rodar em **outra thread**, ao mesmo tempo que o resto. Deixe-o curto.

## Quando a tela se fecha

A `Task` que você abre à mão **não sabe** que a tela sumiu. Há dois caminhos no SwiftUI:

```swift TelaDaPlanta.swift
struct TelaDaPlanta: View {
    let planta: Planta
    @State private var fotos: [Foto] = []
    @State private var envio: Task<Void, Never>?

    var body: some View {
        ListaDeFotos(fotos: fotos)
            .task { fotos = await planta.buscarFotos() }
            .toolbar {
                Button("Enviar") {
                    envio?.cancel()
                    envio = Task { await planta.enviar(fotos) }
                }
            }
    }
}
```

- [`.task`](/conceitos/task-onappear-e-onchange-em-swift) cancela sozinho quando a tela sai. Prefira-o para carregar dados.
- Uma `Task` de botão é sua. Guarde o recibo se precisar cancelar. Um envio que **deve** terminar pode seguir sem dono.

## O erro que some

```swift main.swift
func enviarFotos() async throws { throw CancellationError() }

Task { try await enviarFotos() }
print("enviado?")
```

```text
main.swift:3:1: warning: unstructured throwing task created by 'init(name:priority:operation:)' is not used, which may accidentally ignore errors thrown inside the task [#NoUseUnstructuredThrowingTask]
1 | func enviarFotos() async throws { throw CancellationError() }
2 |
3 | Task { try await enviarFotos() }
  | |- warning: unstructured throwing task created by 'init(name:priority:operation:)' is not used, which may accidentally ignore errors thrown inside the task [#NoUseUnstructuredThrowingTask]
  | `- note: to silence this warning, handle the error inside the task, or store/discard the task value explicitly
4 | print("enviado?")
5 |

[#NoUseUnstructuredThrowingTask]: <https://docs.swift.org/compiler/documentation/diagnostics/no-use-throwing-unstructured-task>
```

O bloco pode falhar, e ninguém lê o resultado. Até o Swift 6.3, isso passava calado. A partir do 6.4, o compilador avisa. Trate o erro **dentro** da `Task`, com `do` e `catch`.

> [!sim] Trate cancelamento como fim normal
>
> O usuário fechou a tela. Isso não é falha, e não merece alerta. Em um `catch`, separe o `CancellationError`. A `URLSession` lança outro, o `URLError` com código `.cancelled`: separe os dois.

> [!nao] Não engula o cancelamento em um laço
>
> `try? await Task.sleep(…)` dentro de `while true` ignora o erro. Cancelada, a tarefa para de dormir e gira a toda velocidade, gastando bateria. Use `while !Task.isCancelled`.

> [!atencao] A faxina também ouve o apito
>
> Se o trabalho foi cancelado, um `await` dentro da limpeza pode desistir antes de limpar. No iOS 27, com o Swift 6.4, `withTaskCancellationShield { }` esconde o pedido enquanto a faxina termina.
