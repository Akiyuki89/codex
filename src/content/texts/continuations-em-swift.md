> [!definicao]
>
> Uma **continuation** é a sua função **pausada**, dentro de um objeto que você pode guardar. Quando a resposta chega por outro caminho, você chama **`resume`**, e a função **acorda** com o valor. É assim que se usa `await` com código que só sabe avisar por um bloco.

> [!analogia] O aparelhinho da praça de alimentação
>
> Você pede o lanche e recebe um aparelhinho. Senta e espera. A cozinha não conhece você: ela só sabe **apertar o botão**. Quando ele vibra, você levanta e busca. Se a cozinha **esquecer** de apertar, você fica sentado até a loja fechar. E ele vibra **uma vez** por pedido.

```animacao
aparelhinho-que-vibra-sw
```

## Do bloco para o await

Muita biblioteca antiga devolve a resposta em um bloco, o *completion handler*:

```swift main.swift
import Foundation

enum FalhaDoSensor: Error { case semBateria }

func lerSensor(_ vaso: Int, aoTerminar: @escaping @Sendable (Result<Int, Error>) -> Void) {
    DispatchQueue.global().asyncAfter(deadline: .now() + 0.05) {
        aoTerminar(vaso == 9 ? .failure(FalhaDoSensor.semBateria) : .success(40 + vaso))
    }
}
```

A ponte tem quatro linhas:

```swift main.swift
func umidade(do vaso: Int) async throws -> Int {
    try await withCheckedThrowingContinuation { continuation in
        lerSensor(vaso) { resposta in
            continuation.resume(with: resposta)
        }
    }
}

print(try await umidade(do: 1))
do {
    print(try await umidade(do: 9))
} catch {
    print("falhou:", error)
}
```

```text
41
falhou: semBateria
```

Passo a passo:

**O caminho de uma resposta**

```fluxo
A função chega ao withChecked… e para
O bloco roda na hora e faz o pedido antigo
O tempo passa, e a thread fica livre
A resposta antiga chega e chama resume
A função acorda na linha do await, com o valor
```

São quatro formas de acordar: `resume(returning:)`, `resume(throwing:)`, `resume(with:)`, que recebe um [`Result`](/conceitos/result-em-swift), e `resume()`, quando não há valor.

## A regra de um

**Um pedido, um `resume`.** Se você esquecer em algum caminho, a tarefa nunca acorda:

```swift main.swift
func esperarPermissao(_ resposta: Bool?) async -> Bool {
    await withCheckedContinuation { continuation in
        if let resposta { continuation.resume(returning: resposta) }
    }
}

let pergunta = Task { await esperarPermissao(nil) }
try await Task.sleep(for: .milliseconds(100))
pergunta.cancel()
print("pedi para parar, e ela continua presa")
```

```text
SWIFT TASK CONTINUATION MISUSE: esperarPermissao(_:) leaked its continuation without resuming it. This may cause tasks waiting on it to remain suspended forever.
pedi para parar, e ela continua presa
```

O aviso de mau uso (*misuse*) existe porque a palavra é **Checked**, “conferida”. Ela percebeu que a continuation foi jogada fora sem ser usada. A tarefa continua presa: o aviso não a solta.

E se acordar duas vezes, o programa cai:

```swift main.swift
func temperatura() async -> Int {
    await withCheckedContinuation { continuation in
        continuation.resume(returning: 28)
        continuation.resume(returning: 31)
    }
}

print(await temperatura())
```

```text
_Concurrency/CheckedContinuation.swift:169: Fatal error: SWIFT TASK CONTINUATION MISUSE: temperatura() tried to resume its continuation more than once, returning 31!
```

Há um caso clássico: a função antiga chama o bloco com erro, **esquece o `return`** e chama de novo com sucesso. Confira os caminhos dela antes de fazer a ponte.

## Quando a resposta chega por um delegate

*Delegate* é o objeto que uma peça antiga [avisa por meio de métodos](/conceitos/delegates-e-data-sources-em-swift). Aqui é preciso **guardar** a continuation até o método ser chamado:

```swift main.swift
@MainActor protocol LocalizadorDelegate: AnyObject {
    func localizou(_ bairro: String)
}

@MainActor final class Localizador {
    weak var delegate: LocalizadorDelegate?
    func pedir() { delegate?.localizou("Casa Amarela") }
}

@MainActor final class OndeEstou: LocalizadorDelegate {
    private let localizador = Localizador()
    private var espera: CheckedContinuation<String, Never>?

    func bairro() async -> String {
        localizador.delegate = self
        return await withCheckedContinuation { continuation in
            espera?.resume(returning: "cancelado")
            espera = continuation
            localizador.pedir()
        }
    }

    func localizou(_ bairro: String) {
        espera?.resume(returning: bairro)
        espera = nil
    }
}

let onde = OndeEstou()
print(await onde.bairro())
```

```text
Casa Amarela
```

Duas linhas evitam problemas:

- `espera = nil` depois do `resume` garante que um segundo aviso não acorde quem já acordou.
- `espera?.resume(returning: "cancelado")` cuida de quem chamou duas vezes seguidas. Sem ela, a primeira espera seria esquecida.

## E o cancelamento?

A continuation **não ouve** o cancelamento da tarefa. Se o pedido antigo tem um botão de parar, junte os dois com [`withTaskCancellationHandler`](/conceitos/task-e-cancelamento-em-swift). O `onCancel` manda parar, e a própria peça antiga responde com erro, que vira o `resume`.

| Você tem | Use |
| --- | --- |
| Um bloco chamado **uma vez** | `withCheckedContinuation` |
| Um bloco com sucesso ou erro | `withCheckedThrowingContinuation` |
| Um bloco chamado **várias vezes** | [`AsyncStream`](/conceitos/asyncstream-em-swift) |

> [!sim] Procure a versão pronta primeiro
>
> O Swift já oferece como `async` muitos métodos em Objective-C que terminam em um *completion handler*. Digite o nome no Xcode e veja se existe a forma com `await` antes de escrever a sua.

> [!nao] Não troque Checked por Unsafe sem medir
>
> `withUnsafeContinuation` tira a conferência. O erro continua lá, e agora sem mensagem: o comportamento passa a ser qualquer um.

> [!atencao] O bloco roda na hora
>
> O que está dentro de `withCheckedContinuation { }` executa **imediatamente**, antes de a função parar. Não há corrida entre fazer o pedido e guardar a continuation: ela já está nas suas mãos quando o pedido sai.
